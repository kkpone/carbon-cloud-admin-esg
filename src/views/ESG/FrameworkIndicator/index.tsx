import {
  ArrowLeftOutlined,
  DeleteOutlined,
  DownloadOutlined,
  FolderAddOutlined,
  FolderOutlined,
  PaperClipOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Dropdown,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { isNil } from 'lodash-es';
import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  addFrameworkIndicator,
  confirmImportFrameworkIndicators,
  deleteFrameworkIndicator,
  editFrameworkIndicator,
  getFrameworkIndicatorTree,
} from './service';
import {
  collectIndicatorLeafNodes,
  computeIndicatorStats,
  downloadStandardImportTemplate,
  exportFrameworkVersionToExcel,
} from '../FrameworkLib/excelUtils';
import {
  getFrameworkIndustryOptions,
  getFrameworkInfo,
  getFrameworkVersionList,
} from '../FrameworkLib/service';
import {
  Framework,
  FrameworkImportMode,
  FrameworkImportValidationResult,
  FrameworkIndicator as FrameworkIndicatorType,
  FrameworkNodeType,
  FrameworkVersion,
} from '../FrameworkLib/type';
import FrameworkIndicatorImportModal from '../components/FrameworkIndicatorImportModal';
import FrameworkIndicatorModal from '../components/FrameworkIndicatorModal';
import {
  DISCLOSURE_LEVEL_OPTIONS,
  ESG_DIMENSION_COLOR,
  ESG_DIMENSION_LABEL,
  ESG_DIMENSION_OPTIONS,
  FRAMEWORK_INDICATOR_CATEGORY_OPTIONS,
  FRAMEWORK_INDICATOR_NATURE_LABEL,
  FRAMEWORK_INDICATOR_NATURE_OPTIONS,
  FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
  FrameworkIndustryOption,
  FRAMEWORK_NODE_TYPE,
  FRAMEWORK_VERSION_STATUS_COLOR,
  FRAMEWORK_VERSION_STATUS_LABEL,
  resolveFrameworkIndustryLabel,
} from '../constant';

type FilterState = {
  keyword: string;
  esgDimension?: string;
  nature?: string;
  indicatorCategory?: string;
  disclosureLevel?: string;
};

const isCategoryNode = (node: FrameworkIndicatorType) =>
  node.nodeType === FRAMEWORK_NODE_TYPE.CATEGORY ||
  (node.children && node.children.length > 0);

const filterIndicatorTree = (
  nodes: FrameworkIndicatorType[],
  filter: FilterState,
): FrameworkIndicatorType[] => {
  const hasFilter =
    Boolean(filter.keyword.trim()) ||
    Boolean(filter.esgDimension) ||
    Boolean(filter.nature) ||
    Boolean(filter.indicatorCategory) ||
    Boolean(filter.disclosureLevel);
  if (!hasFilter) {
    return nodes;
  }
  const kw = filter.keyword.trim().toLowerCase();

  const matchLeaf = (node: FrameworkIndicatorType) => {
    if (kw) {
      const haystack = [
        node.number,
        node.name,
        node.nameEn,
        node.disclosureDesc,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(kw)) {
        return false;
      }
    }
    if (filter.esgDimension && node.esgDimension !== filter.esgDimension) {
      return false;
    }
    if (filter.nature && node.nature !== filter.nature) {
      return false;
    }
    if (
      filter.indicatorCategory &&
      node.indicatorCategory !== filter.indicatorCategory
    ) {
      return false;
    }
    if (
      filter.disclosureLevel &&
      node.disclosureLevel !== filter.disclosureLevel
    ) {
      return false;
    }
    return true;
  };

  const walk = (list: FrameworkIndicatorType[]): FrameworkIndicatorType[] => {
    const out: FrameworkIndicatorType[] = [];
    list.forEach(node => {
      if (isCategoryNode(node)) {
        const nextChildren = walk(node.children || []);
        if (nextChildren.length > 0) {
          out.push({ ...node, children: nextChildren });
        }
      } else if (matchLeaf(node)) {
        out.push(node);
      }
    });
    return out;
  };

  return walk(nodes);
};

const collectAllCategoryIds = (nodes: FrameworkIndicatorType[]): number[] => {
  const ids: number[] = [];
  const walk = (list: FrameworkIndicatorType[]) => {
    list.forEach(node => {
      if (isCategoryNode(node)) {
        ids.push(node.id);
        walk(node.children || []);
      }
    });
  };
  walk(nodes);
  return ids;
};

const FrameworkIndicator: FC = () => {
  const routeParams = useParams<{ id: string; versionId?: string }>();
  const history = useHistory();
  const frameId = Number(routeParams.id);
  const routeVersionId = routeParams.versionId
    ? Number(routeParams.versionId)
    : undefined;

  const [loading, setLoading] = useState(false);
  const [framework, setFramework] = useState<Framework>();
  const [versions, setVersions] = useState<FrameworkVersion[]>([]);
  const [industryOptions, setIndustryOptions] = useState<
    FrameworkIndustryOption[]
  >(FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS);
  const [activeVersionId, setActiveVersionId] = useState<number | undefined>(
    routeVersionId,
  );
  const [indicatorTree, setIndicatorTree] = useState<FrameworkIndicatorType[]>(
    [],
  );
  const [expandedRowKeys, setExpandedRowKeys] = useState<number[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const [filters, setFilters] = useState<FilterState>({ keyword: '' });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<FrameworkIndicatorType>();
  const [defaultParentId, setDefaultParentId] = useState<number>();
  const [defaultNodeType, setDefaultNodeType] = useState<FrameworkNodeType>(
    FRAMEWORK_NODE_TYPE.INDICATOR,
  );
  const [allowNodeTypeSwitch, setAllowNodeTypeSwitch] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const [tableScrollY, setTableScrollY] = useState<number>(360);

  const activeVersion = useMemo(
    () => versions.find(v => v.id === activeVersionId),
    [versions, activeVersionId],
  );

  const loadMeta = useCallback(async () => {
    if (!frameId) {
      return;
    }
    const [fwRes, verRes] = await Promise.all([
      getFrameworkInfo({ id: frameId }),
      getFrameworkVersionList({ frameId }),
    ]);
    const fw = fwRes.data.data;
    const verList = verRes.data.data || [];
    setFramework(fw);
    setVersions(verList);

    const resolved =
      (routeVersionId && verList.some(v => v.id === routeVersionId)
        ? routeVersionId
        : undefined) ||
      fw?.defaultVersionId ||
      verList[0]?.id;
    setActiveVersionId(resolved);
  }, [frameId, routeVersionId]);

  const loadIndicators = useCallback(
    async (versionId?: number) => {
      if (!frameId || !versionId) {
        setIndicatorTree([]);
        return;
      }
      try {
        setLoading(true);
        const { data } = await getFrameworkIndicatorTree({
          frameId,
          versionId,
        });
        const tree = data.data || [];
        setIndicatorTree(tree);
        setExpandedRowKeys(collectAllCategoryIds(tree));
        setSelectedRowKeys([]);
      } finally {
        setLoading(false);
      }
    },
    [frameId],
  );

  useEffect(() => {
    loadMeta();
    getFrameworkIndustryOptions().then(setIndustryOptions);
  }, [loadMeta]);

  useEffect(() => {
    if (activeVersionId) {
      loadIndicators(activeVersionId);
    }
  }, [activeVersionId, loadIndicators]);

  const filteredTree = useMemo(
    () => filterIndicatorTree(indicatorTree, filters),
    [indicatorTree, filters],
  );

  useEffect(() => {
    const calcHeight = () => {
      const wrapper = pageRef.current;
      if (!wrapper) {
        return;
      }
      const thead = wrapper.querySelector('.ant-table-thead') as HTMLElement | null;
      if (!thead) {
        return;
      }
      const nextHeight = Math.max(
        220,
        Math.floor(window.innerHeight - thead.getBoundingClientRect().bottom - 52),
      );
      setTableScrollY(nextHeight);
    };
    const timer = window.setTimeout(calcHeight, 50);
    window.addEventListener('resize', calcHeight);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', calcHeight);
    };
  }, [filteredTree.length]);

  const stats = useMemo(
    () => computeIndicatorStats(indicatorTree),
    [indicatorTree],
  );

  const existingNumbers = useMemo(() => {
    const leaves = collectIndicatorLeafNodes(indicatorTree);
    return new Set(leaves.map(item => item.number));
  }, [indicatorTree]);

  const hasActiveFilter =
    Boolean(filters.keyword.trim()) ||
    Boolean(filters.esgDimension) ||
    Boolean(filters.nature) ||
    Boolean(filters.indicatorCategory) ||
    Boolean(filters.disclosureLevel);

  const handleVersionChange = (nextVersionId: number) => {
    setActiveVersionId(nextVersionId);
    history.replace(
      RouteMaps.ESGFrameworkVersionIndicator.replace(':id', String(frameId)).replace(
        ':versionId',
        String(nextVersionId),
      ),
    );
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingNode(undefined);
    setDefaultParentId(undefined);
    setAllowNodeTypeSwitch(false);
  };

  const handleSaveNode = async (payload: Partial<FrameworkIndicatorType>) => {
    if (!activeVersionId) {
      return;
    }
    try {
      if (isNil(payload.id)) {
        await addFrameworkIndicator({
          ...payload,
          frameId,
          versionId: activeVersionId,
        });
      } else {
        await editFrameworkIndicator({
          ...payload,
          id: payload.id,
          versionId: activeVersionId,
        });
      }
      closeDrawer();
      Toast('success', '保存成功');
      await Promise.all([loadMeta(), loadIndicators(activeVersionId)]);
    } catch (err) {
      Toast('error', (err as Error)?.message || '保存失败');
    }
  };

  const handleDeleteNode = (node: FrameworkIndicatorType) => {
    if (!activeVersionId) {
      return;
    }
    Modal.confirm({
      title: '确认删除',
      content: `确认删除「${node.number} ${node.name}」？`,
      onOk: async () => {
        await deleteFrameworkIndicator({
          id: node.id,
          versionId: activeVersionId,
        });
        Toast('success', '删除成功');
        await Promise.all([loadMeta(), loadIndicators(activeVersionId)]);
      },
    });
  };

  const handleBatchDelete = () => {
    if (!activeVersionId || selectedRowKeys.length === 0) {
      return;
    }
    Modal.confirm({
      title: '批量删除',
      content: `确认删除已勾选的 ${selectedRowKeys.length} 项？`,
      onOk: async () => {
        await deleteFrameworkIndicator({
          ids: selectedRowKeys,
          versionId: activeVersionId,
        });
        Toast('success', '删除成功');
        await Promise.all([loadMeta(), loadIndicators(activeVersionId)]);
      },
    });
  };

  const handleConfirmImport = async (importPayload: {
    mode: FrameworkImportMode;
    validation: FrameworkImportValidationResult;
  }) => {
    if (!activeVersionId) {
      return;
    }
    try {
      const validRows = importPayload.validation.rows
        .filter(item => item.action !== 'error')
        .map(item => item.raw);
      await confirmImportFrameworkIndicators({
        versionId: activeVersionId,
        mode: importPayload.mode,
        rows: validRows,
      });
      setImportModalOpen(false);
      Toast('success', `导入成功（${validRows.length} 条）`);
      await Promise.all([loadMeta(), loadIndicators(activeVersionId)]);
    } catch (err) {
      Toast('error', (err as Error)?.message || '导入失败');
    }
  };

  const handleExport = async (filteredOnly: boolean) => {
    if (!framework || !activeVersion) {
      return;
    }
    await exportFrameworkVersionToExcel({
      framework,
      version: activeVersion,
      indicators: filteredOnly ? filteredTree : indicatorTree,
      filteredOnly,
      industryLabel: resolveFrameworkIndustryLabel(
        framework.industry,
        industryOptions,
      ),
    });
    Toast('success', '导出成功');
  };

  const renderDimensionCell = (record: FrameworkIndicatorType) => {
    if (isCategoryNode(record) || !record.esgDimension) {
      return '-';
    }
    return (
      <Tag color={ESG_DIMENSION_COLOR[record.esgDimension]}>
        {ESG_DIMENSION_LABEL[record.esgDimension] || record.esgDimension}
      </Tag>
    );
  };

  const renderNatureCell = (record: FrameworkIndicatorType) => {
    if (isCategoryNode(record) || !record.nature) {
      return '-';
    }
    return (
      <Tag color={record.nature === 'QUANTITATIVE' ? 'geekblue' : 'gold'}>
        {FRAMEWORK_INDICATOR_NATURE_LABEL[record.nature]}
      </Tag>
    );
  };

  const renderDisclosureLevelCell = (record: FrameworkIndicatorType) => {
    if (isCategoryNode(record) || !record.disclosureLevel) {
      return '-';
    }
    return (
      <Tooltip title={record.disclosureLevel}>
        <Tag color={record.disclosureLevel.includes('强制') ? 'red' : 'default'}>
          {record.disclosureLevel}
        </Tag>
      </Tooltip>
    );
  };

  return (
    <div ref={pageRef} className={styles.pageWrapper}>
      <FrameworkIndicatorModal
        open={drawerOpen}
        treeData={indicatorTree}
        editingNode={editingNode}
        defaultParentId={defaultParentId}
        defaultNodeType={defaultNodeType}
        allowNodeTypeSwitch={allowNodeTypeSwitch}
        onCancel={closeDrawer}
        onConfirm={handleSaveNode}
      />

      <FrameworkIndicatorImportModal
        open={importModalOpen}
        version={activeVersion}
        existingNumbers={existingNumbers}
        onCancel={() => setImportModalOpen(false)}
        onConfirmImport={handleConfirmImport}
      />

      <Card size='small' className={styles.headerCard}>
        <div className={styles.topRow}>
          <Space size={10} wrap>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() =>
                history.push(
                  RouteMaps.ESGFrameworkVersion.replace(':id', String(frameId)),
                )
              }
            >
              返回
            </Button>
            <span className={styles.frameworkTitle}>
              {framework?.name || '版本指标'}
            </span>
            <Select
              style={{ width: 200 }}
              value={activeVersionId}
              placeholder='选择版本'
              onChange={handleVersionChange}
              options={versions.map(ver => ({
                value: ver.id,
                label: `${ver.versionCode}${ver.isDefault ? '（默认）' : ''}`,
              }))}
            />
            {activeVersion && (
              <Tag color={FRAMEWORK_VERSION_STATUS_COLOR[activeVersion.status]}>
                {FRAMEWORK_VERSION_STATUS_LABEL[activeVersion.status]}
              </Tag>
            )}
            {activeVersion?.officialAttachment?.url && (
              <Tooltip title={`下载官方附件：${activeVersion.officialAttachment.name}`}>
                <Button
                  size='small'
                  icon={<PaperClipOutlined />}
                  href={activeVersion.officialAttachment.url}
                  target='_blank'
                  rel='noreferrer'
                  download={activeVersion.officialAttachment.name}
                >
                  {activeVersion.officialAttachment.name}
                </Button>
              </Tooltip>
            )}
          </Space>

          <Space wrap>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => downloadStandardImportTemplate()}
            >
              下载模板
            </Button>
            <Button
              icon={<UploadOutlined />}
              disabled={!activeVersionId}
              onClick={() => setImportModalOpen(true)}
            >
              初始化导入
            </Button>
            <Dropdown
              disabled={!activeVersionId}
              menu={{
                items: [
                  {
                    key: 'all',
                    label: `导出全量（${stats.total}）`,
                    onClick: () => handleExport(false),
                  },
                  {
                    key: 'filtered',
                    label: '导出筛选结果',
                    disabled: !hasActiveFilter,
                    onClick: () => handleExport(true),
                  },
                ],
              }}
            >
              <Button type='primary' ghost icon={<DownloadOutlined />}>
                导出
              </Button>
            </Dropdown>
          </Space>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>指标总数</span>
            <span className={styles.statValue}>{stats.total}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>环境（E）</span>
            <span className={styles.statValueGreen}>{stats.eCount}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>社会（S）</span>
            <span className={styles.statValueBlue}>{stats.sCount}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>治理（G）</span>
            <span className={styles.statValuePurple}>{stats.gCount}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>定量 / 定性</span>
            <span className={styles.statValue}>
              {stats.quantitativeCount} / {stats.qualitativeCount}
            </span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>强制披露</span>
            <span className={styles.statValue}>{stats.mandatoryCount}</span>
          </div>
        </div>
      </Card>

      <Card size='small' className={styles.tableCard}>
        <div className={styles.toolbar}>
          <Space wrap size={8}>
            <Input.Search
              allowClear
              style={{ width: 220 }}
              placeholder='搜索指标编码或名称'
              value={filters.keyword}
              onChange={e =>
                setFilters(prev => ({ ...prev, keyword: e.target.value }))
              }
            />
            <Select
              allowClear
              style={{ width: 120 }}
              placeholder='ESG维度'
              value={filters.esgDimension}
              options={ESG_DIMENSION_OPTIONS}
              onChange={val =>
                setFilters(prev => ({ ...prev, esgDimension: val }))
              }
            />
            <Select
              allowClear
              style={{ width: 120 }}
              placeholder='指标性质'
              value={filters.nature}
              options={FRAMEWORK_INDICATOR_NATURE_OPTIONS}
              onChange={val => setFilters(prev => ({ ...prev, nature: val }))}
            />
            <Select
              allowClear
              style={{ width: 120 }}
              placeholder='指标类型'
              value={filters.indicatorCategory}
              options={FRAMEWORK_INDICATOR_CATEGORY_OPTIONS}
              onChange={val =>
                setFilters(prev => ({ ...prev, indicatorCategory: val }))
              }
            />
            <Select
              allowClear
              style={{ width: 150 }}
              placeholder='披露要求'
              value={filters.disclosureLevel}
              options={DISCLOSURE_LEVEL_OPTIONS}
              onChange={val =>
                setFilters(prev => ({ ...prev, disclosureLevel: val }))
              }
            />
            {hasActiveFilter && (
              <Button onClick={() => setFilters({ keyword: '' })}>重置</Button>
            )}
          </Space>

          <Space wrap>
            <Button
              onClick={() => {
                if (expandedRowKeys.length > 0) {
                  setExpandedRowKeys([]);
                } else {
                  setExpandedRowKeys(collectAllCategoryIds(filteredTree));
                }
              }}
            >
              {expandedRowKeys.length > 0 ? '全部折叠' : '全部展开'}
            </Button>
            {selectedRowKeys.length > 0 && (
              <Button danger icon={<DeleteOutlined />} onClick={handleBatchDelete}>
                批量删除（{selectedRowKeys.length}）
              </Button>
            )}
            <Button
              icon={<FolderAddOutlined />}
              disabled={!activeVersionId}
              onClick={() => {
                setEditingNode(undefined);
                setDefaultParentId(undefined);
                setDefaultNodeType(FRAMEWORK_NODE_TYPE.CATEGORY);
                setAllowNodeTypeSwitch(false);
                setDrawerOpen(true);
              }}
            >
              新增议题
            </Button>
            <Button
              type='primary'
              icon={<PlusOutlined />}
              disabled={!activeVersionId}
              onClick={() => {
                setEditingNode(undefined);
                setDefaultParentId(undefined);
                setDefaultNodeType(FRAMEWORK_NODE_TYPE.INDICATOR);
                setAllowNodeTypeSwitch(false);
                setDrawerOpen(true);
              }}
            >
              新增指标
            </Button>
          </Space>
        </div>

        <Table<FrameworkIndicatorType>
          rowKey='id'
          size='middle'
          loading={loading}
          pagination={false}
          dataSource={filteredTree}
          scroll={{ x: 1220, y: tableScrollY }}
          expandable={{
            expandedRowKeys,
            onExpandedRowsChange: keys => setExpandedRowKeys(keys as number[]),
          }}
          rowSelection={{
            selectedRowKeys,
            onChange: keys => setSelectedRowKeys(keys as number[]),
          }}
          columns={[
            {
              dataIndex: 'number',
              title: '指标/议题编码',
              width: 190,
              fixed: 'left',
              render: (_, record) =>
                isCategoryNode(record) ? (
                  <Space size={6} className={styles.categoryCode}>
                    <FolderOutlined />
                    <span>{record.number}</span>
                  </Space>
                ) : (
                  <span className={styles.indicatorCode}>{record.number}</span>
                ),
            },
            {
              dataIndex: 'name',
              title: '指标/议题名称',
              width: 280,
              ellipsis: true,
              render: (_, record) => (
                <Tooltip
                  title={record.disclosureDesc || record.name}
                  placement='topLeft'
                >
                  <span
                    className={
                      isCategoryNode(record)
                        ? styles.categoryTitle
                        : styles.indicatorTitle
                    }
                  >
                    {record.name}
                  </span>
                </Tooltip>
              ),
            },
            {
              dataIndex: 'esgDimension',
              title: 'ESG维度',
              width: 100,
              render: (_, record) => renderDimensionCell(record),
            },
            {
              dataIndex: 'nature',
              title: '指标性质',
              width: 96,
              render: (_, record) => renderNatureCell(record),
            },
            {
              dataIndex: 'indicatorCategory',
              title: '指标类型',
              width: 100,
              render: (_, record) =>
                isCategoryNode(record) ? '-' : record.indicatorCategory || '-',
            },
            {
              dataIndex: 'disclosureLevel',
              title: '披露要求',
              width: 165,
              ellipsis: true,
              render: (_, record) => renderDisclosureLevelCell(record),
            },
            {
              dataIndex: 'operate',
              title: '操作',
              width: 205,
              fixed: 'right',
              render: (_, record) => (
                <div className={styles.operateColumn}>
                  {isCategoryNode(record) && (
                    <Button
                      type='link'
                      onClick={() => {
                        setEditingNode(undefined);
                        setDefaultParentId(record.id);
                        setDefaultNodeType(FRAMEWORK_NODE_TYPE.INDICATOR);
                        setAllowNodeTypeSwitch(true);
                        setDrawerOpen(true);
                      }}
                    >
                      新增下级
                    </Button>
                  )}
                  <Button
                    type='link'
                    onClick={() => {
                      setEditingNode(record);
                      setDefaultParentId(undefined);
                      setAllowNodeTypeSwitch(false);
                      setDrawerOpen(true);
                    }}
                  >
                    编辑
                  </Button>
                  <Button
                    type='link'
                    danger
                    onClick={() => handleDeleteNode(record)}
                  >
                    删除
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default FrameworkIndicator;
