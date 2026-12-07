import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileProtectOutlined,
  SearchOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Button, Input, Pagination, Select, Spin, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';

import styles from './index.module.less';
import { getAgentCertificatePage, getAgentCertificateSummary } from './service';
import {
  AgentCertificateApplication,
  AgentCertificateStatus,
  AgentCertificateSummary,
} from './type';

type StatusFilter = AgentCertificateStatus | '';

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
  { label: '全部审核状态', value: '' },
  { label: '待咨询审核', value: 'pending_consult_review' },
  { label: '待财务用章', value: 'pending_finance_seal' },
  { label: '咨询审核未通过', value: 'consult_rejected' },
  { label: '审核已通过', value: 'approved' },
];

const STATUS_META: Record<
  AgentCertificateStatus,
  { className: string; label: string }
> = {
  pending_consult_review: {
    className: styles.statusPending,
    label: '待咨询审核',
  },
  pending_finance_seal: {
    className: styles.statusPending,
    label: '待财务用章',
  },
  consult_rejected: { className: styles.statusRejected, label: '未通过' },
  approved: { className: styles.statusApproved, label: '已通过' },
};

const getStatusTag = (record: AgentCertificateApplication) => {
  const meta = STATUS_META[record.status as AgentCertificateStatus];

  return (
    <Tag className={`${styles.statusTag} ${meta?.className || ''}`}>
      {record.statusName || meta?.label || '-'}
    </Tag>
  );
};

const CertificateReview: FC = () => {
  const history = useHistory();
  const [summary, setSummary] = useState<AgentCertificateSummary>({});
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [rows, setRows] = useState<AgentCertificateApplication[]>([]);
  const [status, setStatus] = useState<StatusFilter>('');
  const [searchText, setSearchText] = useState('');
  const [keyword, setKeyword] = useState('');
  const [pager, setPager] = useState({ pageNum: 1, pageSize: 20, total: 0 });

  const summaryCards = useMemo(
    () => [
      {
        icon: <FileProtectOutlined />,
        label: '申请总数',
        value: summary.total || 0,
      },
      {
        icon: <ClockCircleOutlined />,
        label: '待办审核',
        value: summary.pendingReview || 0,
      },
      {
        icon: <WarningOutlined />,
        label: '审核未通过',
        value: summary.rejected || 0,
      },
      {
        icon: <CheckCircleOutlined />,
        label: '审核已通过',
        value: summary.approved || 0,
      },
    ],
    [summary],
  );

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const { data } = await getAgentCertificateSummary();
      setSummary(data.data || {});
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const loadPage = useCallback(async () => {
    setListLoading(true);
    try {
      const { data } = await getAgentCertificatePage({
        keyword,
        pageNum: pager.pageNum,
        pageSize: pager.pageSize,
        status,
      });
      const pageData = data.data;

      setRows(pageData?.rows || []);
      setPager(previous => ({
        ...previous,
        total: pageData?.total || 0,
      }));
    } finally {
      setListLoading(false);
    }
  }, [keyword, pager.pageNum, pager.pageSize, status]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const openDetail = (record: AgentCertificateApplication) => {
    history.push(
      RouteMaps.carbonAgentCertificateReviewDetail.replace(
        ':applicationId',
        String(record.id),
      ),
    );
  };

  const columns: ColumnsType<AgentCertificateApplication> = [
    {
      title: '申请编号',
      dataIndex: 'applicationNo',
      width: 176,
      render: value => (
        <span className={styles.applicationNo}>{value || '-'}</span>
      ),
    },
    {
      title: '证书类型',
      dataIndex: 'certificateType',
      width: 130,
      render: () => <Tag className={styles.typeTag}>碳足迹证书</Tag>,
    },
    {
      title: '产品 / 核算模型',
      dataIndex: 'productName',
      width: 230,
      render: (value, record) => (
        <div>
          <div className={styles.productName}>{value || '-'}</div>
          <div className={styles.secondaryText}>
            {record.functionalUnit || '-'}
          </div>
        </div>
      ),
    },
    {
      title: '申请企业',
      width: 190,
      render: (_, record) =>
        record.applicantCompanyName || record.companyName || '-',
    },
    {
      title: '申请人',
      dataIndex: 'userName',
      width: 120,
      render: value => value || '-',
    },
    {
      title: '提交时间',
      dataIndex: 'createTime',
      width: 168,
      render: value => value || '-',
    },
    {
      title: '版本',
      dataIndex: 'currentVersion',
      width: 86,
      align: 'center',
      render: value => `版本 ${value || 1}`,
    },
    {
      title: '审核状态',
      width: 112,
      render: (_, record) => getStatusTag(record),
    },
    {
      title: '操作',
      fixed: 'right',
      width: 104,
      render: (_, record) => (
        <Button
          type='link'
          className={styles.detailAction}
          onClick={() => openDetail(record)}
        >
          查看详情
        </Button>
      ),
    },
  ];

  const handleSearch = () => {
    setKeyword(searchText.trim());
    setPager(previous => ({ ...previous, pageNum: 1 }));
  };

  const handleReset = () => {
    setSearchText('');
    setKeyword('');
    setStatus('');
    setPager(previous => ({ ...previous, pageNum: 1 }));
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.eyebrow}>CERTIFICATE REVIEW</div>
        <h1>证书审核管理</h1>
        <p>
          集中审核 Agent 碳足迹证书申请，核对申请字段、核算模型快照与历史版本。
        </p>
      </header>

      <Spin spinning={summaryLoading}>
        <section className={styles.summaryGrid}>
          {summaryCards.map(card => (
            <article className={styles.summaryCard} key={card.label}>
              <span className={styles.summaryIcon}>{card.icon}</span>
              <div>
                <div className={styles.summaryLabel}>{card.label}</div>
                <strong>{card.value}</strong>
              </div>
            </article>
          ))}
        </section>
      </Spin>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>证书申请</h2>
            <span>当前显示 {pager.total} 条申请记录</span>
          </div>
          <div className={styles.toolbar}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              value={searchText}
              placeholder='搜索申请编号、产品、企业或申请人'
              onChange={event => setSearchText(event.target.value)}
              onPressEnter={handleSearch}
            />
            <Select
              value={status}
              options={STATUS_OPTIONS}
              onChange={(value: StatusFilter) => {
                setStatus(value);
                setPager(previous => ({ ...previous, pageNum: 1 }));
              }}
            />
            <Button type='primary' onClick={handleSearch}>
              查询
            </Button>
            <Button onClick={handleReset}>重置</Button>
          </div>
        </div>

        <Table
          rowKey='id'
          columns={columns}
          dataSource={rows}
          loading={listLoading}
          pagination={false}
          scroll={{ x: 1280 }}
        />

        {pager.total > 0 ? (
          <div className={styles.pagination}>
            <Pagination
              showSizeChanger
              current={pager.pageNum}
              pageSize={pager.pageSize}
              total={pager.total}
              showTotal={total => `共 ${total} 条`}
              onChange={(pageNum, pageSize) =>
                setPager(previous => ({ ...previous, pageNum, pageSize }))
              }
            />
          </div>
        ) : null}
      </section>
    </div>
  );
};

export default CertificateReview;
