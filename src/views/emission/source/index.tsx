/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-05-20 10:38:30
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-15 18:27:04
 */
/**
 * @file 排放因子来源列表
 */
import { IconFont } from '@components/IconFont';
import { Button, FormInstance, Table } from 'antd';
import { useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps, virtualLinkTransform } from '@/router';
import { checkPermissions } from '@/utils';
import { useIndexColumn } from '@/utils/columns';
import Permission from '@/utils/permission';
import useSyncCallback from '@/utils/useSyncCallback';
import { Toast } from '@/utils/verifty';
import SearchForm from '@/views/components/SearchForm';
import {
  FACTOR_SOURCE_STATUS,
  FACTOR_SOURCE_STATUS_LABEL,
} from '@/views/constant';

import AddDataVersionModal from './components/AddDataVersionModal/AddDataVersionModal';
import AddSourceModal from './components/AddSourceModal';
import style from './index.module.scss';
import { useEmissionSourceColumn } from '../library/utils/columns';
import { apiSourceList2, toggleSourceEnableStatus } from '../service';
import { SourceList2Row } from '../utils/index-type';

const Sources = () => {
  const searchForm = useRef<FormInstance>();
  const [firstQuery, setFirstQuery] = useState(true);
  const history = useHistory();
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
  });
  const [emissions, setEmissions] = useState<SourceList2Row[]>([]);
  const [searchParams, setSearchParams] = useState<Record<string, unknown>>();
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
  const [addVersionModalVisible, setAddVersionModalVisible] = useState(false);
  const [selectedInstitution, setSelectedInstitution] =
    useState<SourceList2Row | null>(null);
  const [addSourceModalVisible, setAddSourceModalVisible] = useState(false);
  const [institutionId, setInstitutionId] = useState('');
  const [sourceId, setSourceId] = useState('');
  const readOnly = !checkPermissions('system:sourceMain:edit', true);
  const readOnlyVersion = !checkPermissions('system:source:edit', true);
  const indexColumn = useIndexColumn<SourceList2Row>(
    pagination.pageSize * (pagination.page - 1),
  );
  const columns = useEmissionSourceColumn<SourceList2Row>({
    onEdit: ({ id }) =>
      history.push(
        virtualLinkTransform(RouteMaps.addFactorSource, [':id'], [id]),
      ),
    onShow: ({ id }) =>
      history.push(
        virtualLinkTransform(RouteMaps.showFactorSource, [':id'], [id]),
      ),
    onToggleStatus: ({ id, enableStatus }) => {
      toggleSourceEnableStatus({
        id,
        enableStatus:
          enableStatus == FACTOR_SOURCE_STATUS.ENABLED
            ? FACTOR_SOURCE_STATUS.DISABLED
            : FACTOR_SOURCE_STATUS.ENABLED,
      })
        .then(() => {
          Toast('success', '操作成功');
          // eslint-disable-next-line @typescript-eslint/no-use-before-define
          syncGetData();
        })
        .catch(() => {
          // 错误处理
        });
    },
    onAddVersion: record => {
      // 新增数据版本，打开弹窗
      setSelectedInstitution(record);
      setAddVersionModalVisible(true);
    },
  });

  // 将平面数据转换为树形结构
  // 如果后端返回的数据已经包含 sourceList（子节点），则直接使用
  // 否则按发布机构分组处理
  const convertToTreeData = (flatData: SourceList2Row[]): SourceList2Row[] => {
    // 检查数据是否已经包含树形结构（有 sourceList 字段）
    // console.log(flatData)
    const hasTreeStructure = flatData.some(
      item => item.sourceList && item.sourceList.length > 0,
    );

    if (hasTreeStructure) {
      // 如果后端已经返回树形结构，直接处理
      return flatData.map(item => {
        const parent = {
          ...item,
          isParent: true,
          parentName: item.institution,
          institution: undefined,
        };
        if (item.sourceList && item.sourceList.length > 0) {
          const sortedChildren = [...item.sourceList];
          // 将 SourceListItem 转换为 SourceList2Row 格式
          parent.children = sortedChildren.map(
            child =>
              ({
                ...child,
                // 使用子节点的字段
                sourceId: child.sourceId,
                sourceIdNumber: child.sourceIdNumber || child.sourceId,
                dataVersionName: child.source, // 数据版本名称使用 source 字段
                dataType: child.dataType,
                dataTypeLable: child.dataTypeLable,
                parentId: child.parentId || parent.sourceId,
                // 保留其他字段
                year: child.year,
                source: child.source,
                countriesLable: child.countriesLable,
                areaLable: child.areaLable,
                sourceLevellable: child.sourceLevellable,
                enableStatus: child.enableStatus,
                updateTime: child.updateTime,
                updateBy: child.updateBy,
                // 确保 institution 字段存在（用于显示）
                institution: child.institution || parent.institution,
                // 确保必需的字段存在
                status: child.enableStatus?.toString() || '0',
                sourceList: null,
                createTime: child.updateTime || '',
                createBy: child.updateBy || null,
              } as SourceList2Row),
          );
        }
        return parent;
      });
    }

    return flatData.map(item => ({
      ...item,
      isParent: true,
      parentName: item.institution,
      institution: undefined,
    }));
  };

  const getDataSource = async () => {
    // 构建API参数，确保所有参数都是字符串类型
    const params: any = {
      enableStatus: searchParams?.enableStatus,
      pageNum: String(pagination.page),
      pageSize: String(pagination.pageSize),
      sortKey: searchParams?.sortKey,
      sortOrderBy: searchParams?.sortOrderBy,
    };

    // 添加可选的搜索参数
    if (searchParams && 'applyYear' in searchParams && searchParams.applyYear) {
      params.applyYear = String(searchParams.applyYear);
    }
    if (
      searchParams &&
      'applyYearEnd' in searchParams &&
      searchParams.applyYearEnd
    ) {
      params.applyYearEnd = String(searchParams.applyYearEnd);
    }
    if (
      searchParams &&
      'institution' in searchParams &&
      searchParams.institution
    ) {
      params.institution = String(searchParams.institution);
    }
    if (
      searchParams &&
      'parentName' in searchParams &&
      searchParams.parentName
    ) {
      params.parentName = String(searchParams.parentName);
    }
    if (searchParams && 'year' in searchParams && searchParams.year) {
      params.year = String(searchParams.year);
    }
    if (searchParams && 'source' in searchParams && searchParams.source) {
      params.source = String(searchParams.source);
    }
    if (searchParams && 'sourceId' in searchParams && searchParams.sourceId) {
      params.sourceId = String(searchParams.sourceId);
    }

    const { data } = await apiSourceList2(params);

    // 转换为树形结构
    // 注意：这里假设后端返回的数据已经包含了所需的字段
    // 如果后端还未实现，需要等待后端API更新
    const treeData = convertToTreeData(data?.rows || []);
    console.log(treeData);
    setEmissions(treeData);

    setPagination({
      ...pagination,
      total: data.total || 0,
    });
    setFirstQuery(false);
  };
  const syncGetData = useSyncCallback(getDataSource);

  return (
    <div className={style.source}>
      <SearchForm
        formList={[
          {
            name: 'institution',
            label: '数据版本名称',
            type: 'input',
          },
          {
            name: 'applyYear',
            label: '数据有效年',
            type: 'select',
            searchOptionData: [
              ...Array.from({ length: 50 }, (_, i) => {
                const year = new Date().getFullYear() - i;
                return { label: String(year), value: String(year) };
              }),
            ],
          },
          {
            name: 'year',
            label: '发布年份',
            type: 'select',
            searchOptionData: [
              ...Array.from({ length: 50 }, (_, i) => {
                const year = new Date().getFullYear() - i;
                return { label: String(year), value: String(year) };
              }),
            ],
          },
          {
            name: 'parentName',
            label: '发布机构或出版者',
            type: 'input',
          },
          {
            name: 'source',
            label: '源文件名称',
            type: 'input',
          },
          {
            name: 'sourceId',
            label: '数据版本ID',
            type: 'input',
          },
          {
            name: 'enableStatus',
            label: '数据版本状态',
            type: 'select',
            searchOptionData: [
              {
                value: FACTOR_SOURCE_STATUS.DISABLED,
                label:
                  FACTOR_SOURCE_STATUS_LABEL[FACTOR_SOURCE_STATUS.DISABLED],
              },
              {
                value: FACTOR_SOURCE_STATUS.ENABLED,
                label: FACTOR_SOURCE_STATUS_LABEL[FACTOR_SOURCE_STATUS.ENABLED],
              },
            ],
          },
        ]}
        getForm={() => f => {
          searchForm.current = f;
        }}
        onSearch={v => {
          setPagination({
            ...pagination,
            page: 1,
            pageSize: 10,
          });
          setSearchParams(v);

          syncGetData();
        }}
        className={style.searchWrapper}
      />
      <div className={style.addSource}>
        <Permission flag='system:sourceMain:add'>
          <Button
            type='link'
            icon={<IconFont type='icon-icon-tianjia' />}
            onClick={() => setAddSourceModalVisible(true)}
          >
            新增来源
          </Button>
        </Permission>
      </div>
      <Table
        dataSource={emissions}
        rowKey={(record: any) => String(record.id)}
        expandable={{
          expandedRowKeys,
          onExpandedRowsChange: expandedKeys => {
            setExpandedRowKeys([...expandedKeys]);
          },
          defaultExpandAllRows: false,
        }}
        columns={
          [...indexColumn, ...columns].map(column => {
            return {
              ...column,
              onCell: (record: { id: number; children?: any[] }) => {
                return {
                  onClick: () => {
                    // @ts-ignore
                    if (column.dataIndex === 'actions') {
                      return;
                    }
                    if (record.isParent) {
                      // 点击行进入详情（发布机构或数据版本都是相同的逻辑）
                      if (checkPermissions('system:sourceMain:edit', true)) {
                        setInstitutionId(String(record.id));
                        setAddSourceModalVisible(true);
                      } else if (
                        checkPermissions('system:sourceMain:query', true)
                      ) {
                        setInstitutionId(String(record.id));
                        setAddSourceModalVisible(true);
                      }
                    } else if (checkPermissions('system:source:edit', true)) {
                      setSourceId(String(record.id));
                      setAddVersionModalVisible(true);
                    } else if (checkPermissions('system:source:query', true)) {
                      setSourceId(String(record.id));
                      setAddVersionModalVisible(true);
                    }
                  },
                };
              },
            };
          }) as any
        }
        scroll={{ x: true }}
        pagination={{
          current: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onChange: (page, pageSize) => {
            setPagination({
              ...pagination,
              page,
              pageSize,
            });
            syncGetData();
          },
        }}
        onChange={(
          pager,
          filter,
          sorter:
            | {
                field?: React.Key | readonly React.Key[];
                order?: string | null;
              }
            | {
                field?: React.Key | readonly React.Key[];
                order?: string | null;
              }[],
          extra: { action: string },
        ) => {
          if (extra?.action === 'sort' && sorter && !('length' in sorter)) {
            setSearchParams(s => ({
              ...s,
              sortKey: sorter.field,
              sortOrderBy: sorter.order === 'ascend' ? 'asc' : 'desc',
            }));
            syncGetData();
          }
        }}
      />

      {/* 新增数据版本弹窗 */}
      <AddDataVersionModal
        visible={addVersionModalVisible}
        sourceId={sourceId}
        readOnly={readOnlyVersion}
        institutionInfo={selectedInstitution}
        onCancel={() => {
          setAddVersionModalVisible(false);
          setSelectedInstitution(null);
          setSourceId('');
        }}
        onSuccess={() => {
          setAddVersionModalVisible(false);
          setSelectedInstitution(null);
          syncGetData();
          setSourceId('');
        }}
      />

      {/* 新增发布机构弹窗 */}
      <AddSourceModal
        visible={addSourceModalVisible}
        institutionId={institutionId}
        readOnly={readOnly}
        onCancel={() => {
          setAddSourceModalVisible(false);
          setInstitutionId('');
        }}
        onSuccess={() => {
          setAddSourceModalVisible(false);
          setInstitutionId('');
          syncGetData();
        }}
      />
    </div>
  );
};

export default Sources;
