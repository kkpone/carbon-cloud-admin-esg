import {
  ArrowLeftOutlined,
  PaperClipOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Modal, Space, Table, Tag, Tooltip } from 'antd';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import { getFrameworkIndicatorTree } from '../FrameworkIndicator/service';
import { exportFrameworkVersionToExcel } from '../FrameworkLib/excelUtils';
import {
  addFrameworkVersion,
  deleteFrameworkVersion,
  editFrameworkVersion,
  getFrameworkIndustryOptions,
  getFrameworkInfo,
  getFrameworkVersionList,
  setDefaultFrameworkVersion,
  updateFrameworkVersionStatus,
} from '../FrameworkLib/service';
import {
  Framework,
  FrameworkAttachment,
  FrameworkVersion,
} from '../FrameworkLib/type';
import FrameworkVersionModal from '../components/FrameworkVersionModal';
import {
  FRAMEWORK_CATEGORY_LABEL,
  FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
  FrameworkIndustryOption,
  FRAMEWORK_VERSION_STATUS,
  FRAMEWORK_VERSION_STATUS_COLOR,
  FRAMEWORK_VERSION_STATUS_LABEL,
  resolveFrameworkIndustryLabel,
} from '../constant';

const FrameworkVersionPage: FC = () => {
  const params = useParams<{ id: string }>();
  const history = useHistory();
  const frameId = Number(params.id);

  const [loading, setLoading] = useState(false);
  const [framework, setFramework] = useState<Framework>();
  const [versions, setVersions] = useState<FrameworkVersion[]>([]);
  const [industryOptions, setIndustryOptions] = useState<
    FrameworkIndustryOption[]
  >(FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVersion, setEditingVersion] = useState<FrameworkVersion>();
  const [cloneSourceId, setCloneSourceId] = useState<number>();
  const pageRef = useRef<HTMLDivElement>(null);
  const [tableScrollY, setTableScrollY] = useState<number>(420);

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
        240,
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
  }, [versions.length]);

  const fetchData = useCallback(async () => {
    if (!frameId) {
      return;
    }
    try {
      setLoading(true);
      const [fwRes, verRes] = await Promise.all([
        getFrameworkInfo({ id: frameId }),
        getFrameworkVersionList({ frameId }),
      ]);
      setFramework(fwRes.data.data);
      setVersions(verRes.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [frameId]);

  useEffect(() => {
    fetchData();
    getFrameworkIndustryOptions().then(setIndustryOptions);
  }, [fetchData]);

  const closeModal = () => {
    setModalOpen(false);
    setEditingVersion(undefined);
    setCloneSourceId(undefined);
  };

  const handleModalConfirm = async (payload: {
    id?: number;
    versionCode: string;
    versionName?: string;
    effectiveDate?: string;
    releaseNote?: string;
    officialAttachment?: FrameworkAttachment | null;
    sourceVersionId?: number;
  }) => {
    try {
      if (payload.id) {
        await editFrameworkVersion({
          id: payload.id,
          versionCode: payload.versionCode,
          versionName: payload.versionName,
          effectiveDate: payload.effectiveDate,
          releaseNote: payload.releaseNote,
          officialAttachment: payload.officialAttachment,
        });
        Toast('success', '更新成功');
      } else {
        await addFrameworkVersion({
          frameId,
          versionCode: payload.versionCode,
          versionName: payload.versionName,
          effectiveDate: payload.effectiveDate,
          releaseNote: payload.releaseNote,
          officialAttachment: payload.officialAttachment,
          sourceVersionId: payload.sourceVersionId,
        });
        Toast('success', '创建成功');
      }
      closeModal();
      fetchData();
    } catch (err) {
      Toast('error', (err as Error)?.message || '操作失败');
    }
  };

  const handleExportVersion = async (version: FrameworkVersion) => {
    if (!framework) {
      return;
    }
    try {
      const { data } = await getFrameworkIndicatorTree({
        frameId,
        versionId: version.id,
      });
      await exportFrameworkVersionToExcel({
        framework,
        version,
        indicators: data.data || [],
        industryLabel: resolveFrameworkIndustryLabel(
          framework.industry,
          industryOptions,
        ),
      });
      Toast('success', '导出成功');
    } catch {
      Toast('error', '导出失败');
    }
  };

  const goToIndicators = (version: FrameworkVersion) => {
    history.push(
      RouteMaps.ESGFrameworkVersionIndicator.replace(':id', String(frameId)).replace(
        ':versionId',
        String(version.id),
      ),
    );
  };

  return (
    <div ref={pageRef} className={styles.pageWrapper}>
      <FrameworkVersionModal
        open={modalOpen}
        versions={versions}
        editingVersion={editingVersion}
        defaultSourceVersionId={cloneSourceId}
        onCancel={closeModal}
        onConfirm={handleModalConfirm}
      />

      <Card className={styles.headerCard} size='small'>
        <div className={styles.topBar}>
          <Space size={10} wrap>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => history.push(RouteMaps.ESGFrameworkLib)}
            >
              返回
            </Button>
            <span className={styles.title}>
              {framework?.name || '版本管理'}
            </span>
            {framework?.code && <Tag>{framework.code}</Tag>}
            {framework?.category && (
              <Tag color='cyan'>
                {FRAMEWORK_CATEGORY_LABEL[framework.category] || framework.category}
              </Tag>
            )}
            {framework?.industry && (
              <Tag>
                {resolveFrameworkIndustryLabel(
                  framework.industry,
                  industryOptions,
                )}
              </Tag>
            )}
          </Space>
          <Button
            type='primary'
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingVersion(undefined);
              setCloneSourceId(undefined);
              setModalOpen(true);
            }}
          >
            新建版本
          </Button>
        </div>
      </Card>

      <Card title='版本列表' size='small' className={styles.tableCard}>
        <Table<FrameworkVersion>
          rowKey='id'
          loading={loading}
          dataSource={versions}
          pagination={false}
          scroll={{ x: 1500, y: tableScrollY }}
          columns={[
            {
              dataIndex: 'versionCode',
              title: '版本号',
              width: 150,
              fixed: 'left',
              render: (_, record) => (
                <Space size={6}>
                  <span className={styles.versionCode}>{record.versionCode}</span>
                  {record.isDefault && <Tag color='green'>默认</Tag>}
                </Space>
              ),
            },
            {
              dataIndex: 'versionName',
              title: '版本名称',
              width: 240,
              ellipsis: true,
              render: val =>
                val ? (
                  <Tooltip title={val} placement='topLeft'>
                    <span>{val}</span>
                  </Tooltip>
                ) : (
                  '-'
                ),
            },
            {
              dataIndex: 'effectiveDate',
              title: '生效日期',
              width: 115,
              render: val => val || '-',
            },
            {
              dataIndex: 'officialAttachment',
              title: '官方附件',
              width: 210,
              ellipsis: true,
              render: (_, record) =>
                record.officialAttachment?.url ? (
                  <Tooltip title={record.officialAttachment.name} placement='topLeft'>
                    <a
                      href={record.officialAttachment.url}
                      target='_blank'
                      rel='noreferrer'
                      download={record.officialAttachment.name}
                      className={styles.attachmentLink}
                    >
                      <PaperClipOutlined />
                      <span>{record.officialAttachment.name}</span>
                    </a>
                  </Tooltip>
                ) : (
                  <Button
                    type='link'
                    size='small'
                    icon={<UploadOutlined />}
                    style={{ padding: 0 }}
                    onClick={() => {
                      setEditingVersion(record);
                      setCloneSourceId(undefined);
                      setModalOpen(true);
                    }}
                  >
                    上传附件
                  </Button>
                ),
            },
            {
              dataIndex: 'indicatorCount',
              title: '指标数',
              width: 85,
            },
            {
              dataIndex: 'quantitativeCount',
              title: '定量 / 定性',
              width: 110,
              render: (_, record) =>
                `${record.quantitativeCount ?? 0} / ${record.qualitativeCount ?? 0}`,
            },
            {
              dataIndex: 'status',
              title: '状态',
              width: 90,
              render: (_, record) => (
                <Tag color={FRAMEWORK_VERSION_STATUS_COLOR[record.status]}>
                  {FRAMEWORK_VERSION_STATUS_LABEL[record.status]}
                </Tag>
              ),
            },
            {
              dataIndex: 'updateTime',
              title: '更新时间',
              width: 165,
            },
            {
              dataIndex: 'updateBy',
              title: '更新人',
              width: 115,
              ellipsis: true,
            },
            {
              dataIndex: 'operate',
              title: '操作',
              width: 320,
              fixed: 'right',
              render: (_, record) => (
                <div className={styles.operateColumn}>
                  <Button type='link' onClick={() => goToIndicators(record)}>
                    指标维护
                  </Button>
                  <Button
                    type='link'
                    onClick={() => {
                      setEditingVersion(undefined);
                      setCloneSourceId(record.id);
                      setModalOpen(true);
                    }}
                  >
                    复制
                  </Button>
                  <Button
                    type='link'
                    onClick={() => handleExportVersion(record)}
                  >
                    导出
                  </Button>
                  <Button
                    type='link'
                    onClick={() => {
                      setEditingVersion(record);
                      setCloneSourceId(undefined);
                      setModalOpen(true);
                    }}
                  >
                    编辑
                  </Button>
                  {record.status === FRAMEWORK_VERSION_STATUS.DISABLED && (
                    <Button
                      type='link'
                      onClick={() => {
                        Modal.confirm({
                          title: '开启版本',
                          content: `确认开启「${record.versionCode}」？`,
                          onOk: async () => {
                            await updateFrameworkVersionStatus({
                              id: record.id,
                              status: FRAMEWORK_VERSION_STATUS.ENABLED,
                            });
                            Toast('success', '开启成功');
                            fetchData();
                          },
                        });
                      }}
                    >
                      开启
                    </Button>
                  )}
                  {record.status === FRAMEWORK_VERSION_STATUS.ENABLED &&
                    !record.isDefault && (
                      <Button
                        type='link'
                        onClick={async () => {
                          await setDefaultFrameworkVersion({ id: record.id });
                          Toast('success', '设置成功');
                          fetchData();
                        }}
                      >
                        设为默认
                      </Button>
                    )}
                  {record.status === FRAMEWORK_VERSION_STATUS.ENABLED && (
                    <Button
                      type='link'
                      onClick={() => {
                        Modal.confirm({
                          title: '关闭版本',
                          content: `确认关闭「${record.versionCode}」？`,
                          onOk: async () => {
                            await updateFrameworkVersionStatus({
                              id: record.id,
                              status: FRAMEWORK_VERSION_STATUS.DISABLED,
                            });
                            Toast('success', '关闭成功');
                            fetchData();
                          },
                        });
                      }}
                    >
                      关闭
                    </Button>
                  )}
                  {record.status === FRAMEWORK_VERSION_STATUS.DISABLED && (
                    <Button
                      type='link'
                      danger
                      onClick={() => {
                        Modal.confirm({
                          title: '删除版本',
                          content: `确认删除版本「${record.versionCode}」？`,
                          onOk: async () => {
                            await deleteFrameworkVersion({ id: record.id });
                            Toast('success', '删除成功');
                            fetchData();
                          },
                        });
                      }}
                    >
                      删除
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default FrameworkVersionPage;
