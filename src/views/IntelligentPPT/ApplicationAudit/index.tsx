import {
  CheckOutlined,
  CloseOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { useRequest } from 'ahooks';
import {
  Button,
  Empty,
  Input,
  Modal,
  Pagination,
  Radio,
  Select,
  Spin,
  Table,
  Tag,
} from 'antd';
import { ColumnsType } from 'antd/es/table';
import { FC, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import backSvg from '../image/back.svg';
import styles from './index.module.less';
import {
  AuditApplicationItem,
  AuditApplicationParams,
  auditApplicationAPI,
  queryAuditApplicationListAPI,
  queryDictListAPI,
  type DictItem,
} from '../service';
import { downloadFile } from '@/components/DownLoadFile';

export const ApplicationAudit: FC = () => {
  const history = useHistory();
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [auditModalVisible, setAuditModalVisible] = useState(false);
  const [currentRecord, setCurrentRecord] =
    useState<AuditApplicationItem | null>(null);
  const [auditStatus, setAuditStatus] = useState<number>(1); // 1: 通过, 2: 不通过
  const [remark, setRemark] = useState(''); // 备注（通过和不通过都需要填写）
  const [publicType, setPublicType] = useState<number>(0); // 0: 公开, 1: 私有
  const [filterStatus, setFilterStatus] = useState<number | undefined>(
    undefined,
  ); // 状态筛选
  const [filterType, setFilterType] = useState<number | undefined>(undefined); // 权限类型筛选

  // 加载行业和业务字典
  const { data: industryData } = useRequest(() => queryDictListAPI(1), {
    manual: false,
  });
  const { data: businessData } = useRequest(() => queryDictListAPI(0), {
    manual: false,
  });

  const industryMap = useMemo(() => {
    const map = new Map<string, string>();
    if (industryData?.data?.data) {
      industryData.data.data.forEach((item: DictItem) => {
        map.set(item.code, item.name);
      });
    }
    return map;
  }, [industryData]);

  const businessMap = useMemo(() => {
    const map = new Map<string, string>();
    if (businessData?.data?.data) {
      businessData.data.data.forEach((item: DictItem) => {
        map.set(item.code, item.name);
      });
    }
    return map;
  }, [businessData]);

  const {
    data,
    loading,
    run: fetchList,
  } = useRequest(
    () =>
      queryAuditApplicationListAPI({
        pageNum,
        pageSize,
      }),
    {
      refreshDeps: [pageNum, pageSize],
    },
  );

  const { loading: auditLoading, run: handleAudit } = useRequest(
    (params: AuditApplicationParams) => auditApplicationAPI(params),
    {
      manual: true,
      onSuccess: () => {
        Toast('success', '审核成功');
        setAuditModalVisible(false);
        setCurrentRecord(null);
        setRemark('');
        setAuditStatus(1);
        setPublicType(0);
        fetchList();
      },
      onError: (error: any) => {
        Toast('error', error?.response?.data?.msg || '审核失败');
      },
    },
  );

  const applicationList =
    (data?.data?.data?.rows as AuditApplicationItem[]) || [];
  const total = data?.data?.data?.total || 0;

  // 筛选后的数据
  const filteredList = useMemo(() => {
    let filtered = [...applicationList];
    if (filterStatus !== undefined) {
      filtered = filtered.filter(item => item.status === filterStatus);
    }
    if (filterType !== undefined) {
      filtered = filtered.filter(item => item.type === filterType);
    }
    return filtered;
  }, [applicationList, filterStatus, filterType]);

  // 分页后的数据
  const paginatedList = useMemo(() => {
    const start = (pageNum - 1) * pageSize;
    const end = start + pageSize;
    return filteredList.slice(start, end);
  }, [filteredList, pageNum, pageSize]);
  const formatDateTime = (time?: string) => {
    if (!time) return '-';
    const date = new Date(time);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(date.getDate()).padStart(2, '0')} ${String(
      date.getHours(),
    ).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  const getStatusTag = (status?: number | null) => {
    const statusMap: Record<number, { color: string; text: string }> = {
      0: { color: 'processing', text: '待审核' },
      1: { color: 'success', text: '已通过' },
      2: { color: 'error', text: '已拒绝' },
    };
    const config = statusMap[status || 0] || {
      color: 'default',
      text: '待审核',
    };
    return <Tag color={config.color}>{config.text}</Tag>;
  };
  const openAuditModal = (record: AuditApplicationItem) => {
    setCurrentRecord(record);
    setAuditStatus(1);
    setRemark('');
    setPublicType(0);
    setAuditModalVisible(true);
  };

  const submitAudit = () => {
    if (!currentRecord?.id) return;

    if (auditStatus === 1) {
      handleAudit({
        id: currentRecord.id,
        status: auditStatus,
        type: publicType,
        remark: remark.trim() || '',
      });
    } else {
      handleAudit({
        id: currentRecord.id,
        status: auditStatus,
        remark: remark.trim() || '',
      });
    }
  };

  const columns: ColumnsType<AuditApplicationItem> = [
    {
      title: '文件名',
      dataIndex: 'fileName',
      key: 'fileName',
      width: 220,
      render: (text: string) => (
        <div style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
          {text || '-'}
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      align: 'center',
      render: status => (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {getStatusTag(status)}
        </div>
      ),
    },
    {
      title: '申请时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
      render: time => formatDateTime(time),
    },
    {
      title: '申请人',
      dataIndex: 'createByName',
      key: 'createByName',
      width: 100,
      render: name => name || '-',
    },
    {
      title: '行业',
      dataIndex: 'industry',
      key: 'industry',
      width: 130,
      render: (code: string) => industryMap.get(code) || code || '-',
    },
    {
      title: '业务',
      dataIndex: 'businessType',
      key: 'businessType',
      width: 130,
      render: (code: string) => businessMap.get(code) || code || '-',
    },
    {
      title: '权限类型',
      dataIndex: 'type',
      key: 'type',
      width: 90,
      render: (type: number | undefined) => {
        if (type === 0) {
          return <span style={{ color: '#52c41a' }}>公开</span>;
        } else if (type === 1) {
          return <span style={{ color: '#ff4d4f' }}>不公开</span>;
        }
        return '-';
      },
    },
    {
      title: '审核人',
      dataIndex: 'updateByName',
      key: 'auditor',
      width: 100,
      render: name => name || '-',
    },
    {
      title: '审核时间',
      dataIndex: 'updateTime',
      key: 'auditTime',
      width: 150,
      render: time => (time ? formatDateTime(time) : '-'),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: 'right',
      render: (_, record) => {
        const { status, fileUrl, fileName } = record;
        console.log(fileName, fileUrl);
        return (
          <div className={styles.operateColumn}>
            {fileUrl && (
              <Button
                className={styles.attachmentDownloadBtn}
                icon={<DownloadOutlined />}
                type='link'
                onClick={() => downloadFile(fileName || 'attachment', fileUrl)}
              >
                下载
              </Button>
            )}
            {!status ? (
              <Button
                type='primary'
                size='small'
                onClick={() => openAuditModal(record)}
              >
                审核
              </Button>
            ) : (
              <span style={{ color: '#026961' }}>审核成功</span>
            )}
          </div>
        );
      },
      // render: (_, record) => {
      //   if (record.status === null || record.status === 0) {
      //     return (
      //       <Button
      //         type='primary'
      //         size='small'
      //         onClick={() => openAuditModal(record)}
      //       >
      //         审核
      //       </Button>
      //     );
      //   }
      //   return <span style={{ color: '#026961' }}>审核成功</span>;
      // },
    },
  ];

  const handlePageChange = (page: number, size: number) => {
    setPageNum(page);
    setPageSize(size);
  };

  // 分页后的数据

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headerActionWrapper}>
          <div
            className={styles.actionItem}
            onClick={() => {
              history.push(RouteMaps.pptHome);
            }}
          >
            <img src={backSvg} alt='' />
            返回
          </div>
        </div>
      </div>
      <div className={styles.content}>
        <div className={styles.title}>
          <div>上传方案审核</div>
        </div>
        <div
          style={{
            marginBottom: 16,
            display: 'flex',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <Select
            placeholder='筛选状态'
            allowClear
            style={{ width: 150 }}
            value={filterStatus}
            onChange={value => {
              setFilterStatus(value);
              setPageNum(1);
            }}
          >
            <Select.Option value={0}>待审核</Select.Option>
            <Select.Option value={1}>已通过</Select.Option>
            <Select.Option value={2}>已拒绝</Select.Option>
          </Select>
          <Select
            placeholder='筛选权限类型'
            allowClear
            style={{ width: 150 }}
            value={filterType}
            onChange={value => {
              setFilterType(value);
              setPageNum(1);
            }}
          >
            <Select.Option value={0}>公开</Select.Option>
            <Select.Option value={1}>不公开</Select.Option>
          </Select>
          <Button
            onClick={() => {
              setFilterStatus(undefined);
              setFilterType(undefined);
              setPageNum(1);
            }}
          >
            重置
          </Button>
        </div>
        <Spin spinning={loading}>
          {filteredList.length > 0 ? (
            <>
              <Table
                columns={columns}
                dataSource={paginatedList}
                rowKey='id'
                pagination={false}
                scroll={{ x: 1200 }}
              />
              <div className={styles.paginationWrapper}>
                <Pagination
                  current={pageNum}
                  pageSize={pageSize}
                  total={filteredList.length}
                  onChange={(page, size) => {
                    setPageNum(page);
                    setPageSize(size);
                  }}
                  showSizeChanger
                  showQuickJumper
                  showTotal={total => `共 ${total} 条`}
                  onShowSizeChange={(page, size) => {
                    setPageNum(1);
                    setPageSize(size);
                  }}
                  pageSizeOptions={['10', '20', '50', '100']}
                />
              </div>
            </>
          ) : (
            <div className={styles.empty}>
              <Empty description='暂无数据' />
            </div>
          )}
        </Spin>
      </div>

      {/* 审核弹窗 */}
      <Modal
        title='审核申请'
        open={auditModalVisible}
        onCancel={() => {
          setAuditModalVisible(false);
          setCurrentRecord(null);
          setRemark('');
          setAuditStatus(1);
          setPublicType(0);
        }}
        onOk={submitAudit}
        confirmLoading={auditLoading}
        okText='确认'
        cancelText='取消'
        width={600}
        bodyStyle={{ paddingBottom: 24 }}
      >
        <div className={styles.auditModalContent}>
          <div className={styles.auditInfo}>
            <p>
              <strong>文件名：</strong>
              {currentRecord?.fileName || '-'}
            </p>
            <p>
              <strong>行业：</strong>
              {currentRecord?.industry
                ? industryMap.get(currentRecord.industry) ||
                  currentRecord.industry
                : '-'}
            </p>
            <p>
              <strong>业务：</strong>
              {currentRecord?.businessType
                ? businessMap.get(currentRecord.businessType) ||
                  currentRecord.businessType
                : '-'}
            </p>
          </div>
          <div className={styles.auditStatus}>
            <p style={{ marginBottom: 12, fontWeight: 500 }}>审核结果：</p>
            <Radio.Group
              value={auditStatus}
              onChange={e => {
                setAuditStatus(e.target.value);
              }}
            >
              <Radio value={1}>
                <CheckOutlined style={{ color: '#52c41a', marginRight: 4 }} />
                通过
              </Radio>
              <Radio value={2}>
                <CloseOutlined style={{ color: '#ff4d4f', marginRight: 4 }} />
                不通过
              </Radio>
            </Radio.Group>
          </div>
          {auditStatus === 1 && (
            <div className={styles.publicType}>
              <p style={{ marginBottom: 12, fontWeight: 500 }}>是否公开：</p>
              <Radio.Group
                value={publicType}
                onChange={e => setPublicType(e.target.value)}
              >
                <Radio value={0}>公开</Radio>
                <Radio value={1}>不公开</Radio>
              </Radio.Group>
            </div>
          )}
          <div className={styles.remarkInput}>
            <p style={{ marginBottom: 8, fontWeight: 500 }}>备注：</p>
            <Input.TextArea
              rows={4}
              placeholder='请填写备注'
              value={remark}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setRemark(e.target.value)
              }
              maxLength={500}
              showCount
            />
          </div>
          <div style={{ height: 24 }}></div>
        </div>
      </Modal>
    </div>
  );
};

export default ApplicationAudit;
