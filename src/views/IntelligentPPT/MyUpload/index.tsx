import { DeleteOutlined, DownloadOutlined } from '@ant-design/icons';
import { useRequest } from 'ahooks';
import {
  Button,
  Empty,
  Modal,
  Pagination,
  Select,
  Spin,
  Table,
  Tag,
} from 'antd';
import { ColumnsType } from 'antd/es/table';
import saveAs from 'file-saver';
import { FC, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import backSvg from './back.svg';
import styles from './index.module.less';
import {
  AuditApplicationItem,
  deletePPTAPI,
  queryUploadPPTAPI,
  queryDictListAPI,
  type DictItem,
} from '../service';

export interface IHomeProps {}

export const MyUpload: FC<IHomeProps> = () => {
  const history = useHistory();
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filterStatus, setFilterStatus] = useState<number | undefined>(
    undefined,
  ); // 状态筛选
  const [filterUploadStatus, setFilterUploadStatus] = useState<
    number | undefined
  >(undefined); // 上传状态筛选
  const [filterPublicType, setFilterPublicType] = useState<number | undefined>(
    undefined,
  ); // 公开状态筛选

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
    data: uploadData,
    loading,
    run: fetchList,
  } = useRequest(queryUploadPPTAPI);

  const uploadList = (uploadData?.data?.data as AuditApplicationItem[]) || [];

  // 筛选后的数据
  const filteredList = useMemo(() => {
    let filtered = [...uploadList];
    if (filterStatus !== undefined) {
      filtered = filtered.filter(item => item.status === filterStatus);
    }
    if (filterUploadStatus !== undefined) {
      filtered = filtered.filter(
        item => item.uploadStatus === filterUploadStatus,
      );
    }
    if (filterPublicType !== undefined) {
      filtered = filtered.filter(item => item.type === filterPublicType);
    }
    return filtered;
  }, [uploadList, filterStatus, filterUploadStatus, filterPublicType]);

  const total = filteredList.length;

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

  const getUploadStatusTag = (uploadStatus?: number | null) => {
    const statusMap: Record<number, { color: string; text: string }> = {
      0: { color: 'processing', text: '上传中' },
      1: { color: 'success', text: '成功' },
      2: { color: 'error', text: '失败' },
    };
    const config = statusMap[uploadStatus ?? 1] || {
      color: 'default',
      text: '成功',
    };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const handleDelete = (record: AuditApplicationItem) => {
    Modal.confirm({
      title: '提示',
      content: (
        <div>
          确认删除该文件：
          <span style={{ fontWeight: 500 }}>{record.fileName}</span>？
          <div style={{ color: '#999', marginTop: 8 }}>
            注：删除后，其他用户将无法搜索到该文件
          </div>
        </div>
      ),
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          await deletePPTAPI({ id: Number(record.id) });
          Toast('success', '删除成功');
          fetchList();
        } catch (error) {
          Toast('error', '删除失败，请稍后再试');
        }
      },
    });
  };

  const handleDownload = (record: AuditApplicationItem) => {
    if (record.fileUrl && record.fileName) {
      Toast('success', '文件下载中');
      saveAs(record.fileUrl, record.fileName);
    } else {
      Toast('error', '文件地址不存在');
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
      title: '上传状态',
      dataIndex: 'uploadStatus',
      key: 'uploadStatus',
      width: 100,
      align: 'center',
      render: uploadStatus => (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          {getUploadStatusTag(uploadStatus)}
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
      title: '上传时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
      render: time => formatDateTime(time),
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
      title: '公开状态',
      dataIndex: 'type',
      key: 'type',
      width: 90,
      render: (type: number | undefined) => {
        if (type === 0) {
          return <span style={{ color: '#52c41a' }}>公开</span>;
        } else if (type === 1) {
          return <span style={{ color: '#ff4d4f' }}>不公开</span>;
        }
        return <span style={{ color: '#999' }}>待审核</span>;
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
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 12 }}>
          <Button
            type='link'
            size='small'
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(record)}
            style={{ padding: 0 }}
          >
            下载
          </Button>
          <Button
            type='link'
            size='small'
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
            style={{ padding: 0 }}
          >
            删除
          </Button>
        </div>
      ),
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
          <div>我的上传</div>
          <div className={styles.totalInfo}>共 {total} 个文件</div>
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
            placeholder='筛选上传状态'
            allowClear
            style={{ width: 150 }}
            value={filterUploadStatus}
            onChange={value => {
              setFilterUploadStatus(value);
              setPageNum(1);
            }}
          >
            <Select.Option value={0}>上传中</Select.Option>
            <Select.Option value={1}>成功</Select.Option>
            <Select.Option value={2}>失败</Select.Option>
          </Select>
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
            placeholder='筛选公开状态'
            allowClear
            style={{ width: 150 }}
            value={filterPublicType}
            onChange={value => {
              setFilterPublicType(value);
              setPageNum(1);
            }}
          >
            <Select.Option value={0}>公开</Select.Option>
            <Select.Option value={1}>不公开</Select.Option>
          </Select>
          <Button
            onClick={() => {
              setFilterUploadStatus(undefined);
              setFilterStatus(undefined);
              setFilterPublicType(undefined);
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
                  total={total}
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
              <Empty description='暂无上传记录' />
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
};

export default MyUpload;
