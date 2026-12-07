import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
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
import { FC, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import backSvg from '../image/back.svg';
import styles from '../ApplicationAudit/index.module.less';
import {
  AuditDownloadApplyParams,
  DownloadApplyItem,
  auditDownloadApplyAPI,
  queryDownloadApplyListAPI,
} from '../service';

export const DownloadAudit: FC = () => {
  const history = useHistory();
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [auditModalVisible, setAuditModalVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<DownloadApplyItem | null>(
    null,
  );
  const [auditStatus, setAuditStatus] = useState<number>(1); // 1: 通过, 2: 不通过
  const [rejectReason, setRejectReason] = useState('');
  const [filterStatus, setFilterStatus] = useState<number | undefined>(
    undefined,
  ); // 状态筛选

  const {
    data,
    loading,
    run: fetchList,
  } = useRequest(
    () =>
      queryDownloadApplyListAPI({
        pageNum,
        pageSize,
      }),
    {
      refreshDeps: [pageNum, pageSize],
    },
  );

  const { loading: auditLoading, run: handleAudit } = useRequest(
    (params: AuditDownloadApplyParams) => auditDownloadApplyAPI(params),
    {
      manual: true,
      onSuccess: () => {
        Toast('success', '审核成功');
        setAuditModalVisible(false);
        setCurrentRecord(null);
        setRejectReason('');
        setAuditStatus(1);
        fetchList();
      },
      onError: (error: any) => {
        Toast('error', error?.response?.data?.msg || '审核失败');
      },
    },
  );

  const applicationList = (data?.data?.data?.rows as DownloadApplyItem[]) || [];
  const total = data?.data?.data?.total || 0;

  // 筛选后的数据
  const filteredList = useMemo(() => {
    if (filterStatus === undefined) {
      return applicationList;
    }
    return applicationList.filter(item => item.status === filterStatus);
  }, [applicationList, filterStatus]);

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

  // 打开审核弹窗
  const openAuditModal = (record: DownloadApplyItem) => {
    setCurrentRecord(record);
    setAuditStatus(1);
    setRejectReason('');
    setAuditModalVisible(true);
  };

  // 提交审核
  const submitAudit = () => {
    if (!currentRecord?.id) return;

    if (auditStatus === 2 && !rejectReason.trim()) {
      Toast('warn', '请填写拒绝原因');
      return;
    }

    handleAudit({
      id: currentRecord.id,
      status: auditStatus,
      remark: auditStatus === 2 ? rejectReason.trim() : undefined,
    });
  };

  const columns: ColumnsType<DownloadApplyItem> = [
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
      title: '申请人',
      dataIndex: 'createByName',
      key: 'createByName',
      width: 100,
      render: name => name || '-',
    },
    {
      title: '申请理由',
      dataIndex: 'applyReason',
      key: 'applyReason',
      width: 180,
      render: (text: string) => (
        <div style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
          {text || '-'}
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
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 150,
      render: (remark: string) => (
        <div style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
          {remark || '-'}
        </div>
      ),
    },
    {
      title: '审核人',
      dataIndex: 'updateByName',
      key: 'updateByName',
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
      width: 100,
      fixed: 'right',
      render: (_, record) => {
        if (record.status === null || record.status === 0) {
          return (
            <Button
              type='primary'
              size='small'
              onClick={() => openAuditModal(record)}
            >
              审核
            </Button>
          );
        }

        return <span style={{ color: '#026961' }}>审核成功</span>;
      },
    },
  ];

  const handlePageChange = (page: number, size: number) => {
    setPageNum(page);
    setPageSize(size);
  };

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
          <div>下载申请审核</div>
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
          <Button
            onClick={() => {
              setFilterStatus(undefined);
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
                scroll={{ x: 1180 }}
              />
              <div className={styles.paginationWrapper}>
                <Pagination
                  current={pageNum}
                  pageSize={pageSize}
                  total={filteredList.length}
                  showSizeChanger
                  showQuickJumper
                  showTotal={total => `共 ${total} 条`}
                  onChange={(page, size) => {
                    setPageNum(page);
                    setPageSize(size);
                  }}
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
        title='审核下载申请'
        open={auditModalVisible}
        onCancel={() => {
          setAuditModalVisible(false);
          setCurrentRecord(null);
          setRejectReason('');
          setAuditStatus(1);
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
              <strong>申请人：</strong>
              {currentRecord?.createByName || '-'}
            </p>
            <p>
              <strong>申请理由：</strong>
              {currentRecord?.applyReason || '-'}
            </p>
          </div>
          <div className={styles.auditStatus}>
            <p style={{ marginBottom: 12, fontWeight: 500 }}>审核结果：</p>
            <Radio.Group
              value={auditStatus}
              onChange={e => {
                setAuditStatus(e.target.value);
                if (e.target.value === 1) {
                  setRejectReason('');
                }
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
          {auditStatus === 2 && (
            <div className={styles.rejectReason}>
              <p style={{ marginBottom: 8, fontWeight: 500 }}>拒绝原因：</p>
              <Input.TextArea
                rows={4}
                placeholder='请填写拒绝原因'
                value={rejectReason}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setRejectReason(e.target.value)
                }
                maxLength={500}
                showCount
              />
            </div>
          )}
          <div style={{ height: 24 }}></div>
        </div>
      </Modal>
    </div>
  );
};

export default DownloadAudit;
