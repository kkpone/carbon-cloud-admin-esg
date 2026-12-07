import { useRequest } from 'ahooks';
import { Button, Empty, Select, Spin, Table, Tag } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { FC, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';

import backSvg from '../image/back.svg';
import styles from '../ApplicationAudit/index.module.less';
import { DownloadApplyItem, queryMyDownloadApplyListAPI } from '../service';

export const MyDownloadApplication: FC = () => {
  const history = useHistory();
  const [filterStatus, setFilterStatus] = useState<number | undefined>(
    undefined,
  ); // 状态筛选

  const { data, loading } = useRequest(() => queryMyDownloadApplyListAPI(), {
    manual: false,
  });

  const applicationList = (data?.data?.data?.rows as DownloadApplyItem[]) || [];

  // 筛选后的数据
  const filteredList = useMemo(() => {
    if (filterStatus === undefined) {
      return applicationList;
    }
    return applicationList.filter(item => item.status === filterStatus);
  }, [applicationList, filterStatus]);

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
  ];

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
          <div>我的下载申请</div>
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
            onChange={value => setFilterStatus(value)}
          >
            <Select.Option value={0}>待审核</Select.Option>
            <Select.Option value={1}>已通过</Select.Option>
            <Select.Option value={2}>已拒绝</Select.Option>
          </Select>
          <Button
            onClick={() => {
              setFilterStatus(undefined);
            }}
          >
            重置
          </Button>
        </div>
        <Spin spinning={loading}>
          {filteredList.length > 0 ? (
            <Table
              columns={columns}
              dataSource={filteredList}
              rowKey='id'
              pagination={false}
              scroll={{ x: 1030 }}
            />
          ) : (
            <div className={styles.empty}>
              <Empty description='暂无数据' />
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
};

export default MyDownloadApplication;
