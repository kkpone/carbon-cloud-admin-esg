import {
  ArrowLeftOutlined,
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import {
  Button,
  Empty,
  GetProp,
  Input,
  Modal,
  Space,
  Spin,
  Table,
  TableColumnsType,
  TableProps,
  Tag,
  Typography,
} from 'antd';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';

import { getAgentInvitePage, getAgentInviteRecordsPage } from './service';
import { AgentInviteRecordItem, AgentInviteSummaryItem } from './type';
import styles from '../AgentChannel/index.module.less';

type TablePaginationConfig = Exclude<
  GetProp<TableProps, 'pagination'>,
  boolean
>;

const DEFAULT_PAGE_SIZE = 20;

const getRows = <T,>(pageData?: { rows?: T[]; list?: T[] }) =>
  pageData?.rows || pageData?.list || [];

const formatCount = (value?: number | null) => value ?? 0;

const renderTableText = (text?: string | null) => (
  <Typography.Text className={styles.tableText} ellipsis={{ tooltip: text }}>
    {text || '-'}
  </Typography.Text>
);

const AgentInvite: FC = () => {
  const history = useHistory();
  const [keyword, setKeyword] = useState('');
  const [submittedKeyword, setSubmittedKeyword] = useState('');
  const [list, setList] = useState<AgentInviteSummaryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedInviter, setSelectedInviter] =
    useState<AgentInviteSummaryItem>();
  const [detailKeyword, setDetailKeyword] = useState('');
  const [submittedDetailKeyword, setSubmittedDetailKeyword] = useState('');
  const [detailList, setDetailList] = useState<AgentInviteRecordItem[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailPager, setDetailPager] = useState({
    pageNum: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });

  const fetchList = useCallback(
    async (next?: {
      pageNum?: number;
      pageSize?: number;
      keyword?: string;
    }) => {
      const pageNum = next?.pageNum ?? pager.pageNum;
      const pageSize = next?.pageSize ?? pager.pageSize;
      const requestKeyword = next?.keyword ?? submittedKeyword;

      setLoading(true);
      try {
        const { data } = await getAgentInvitePage({
          keyword: requestKeyword,
          pageNum,
          pageSize,
        });
        const pageData = data.data;

        setList(getRows(pageData));
        setPager({
          pageNum,
          pageSize,
          total: pageData?.total || 0,
        });
      } catch {
        setList([]);
        setPager(prev => ({ ...prev, total: 0 }));
      } finally {
        setLoading(false);
      }
    },
    [pager.pageNum, pager.pageSize, submittedKeyword],
  );

  const fetchDetailList = useCallback(async () => {
    if (!selectedInviter?.inviterUserId) return;

    setDetailLoading(true);
    try {
      const { data } = await getAgentInviteRecordsPage(
        selectedInviter.inviterUserId,
        {
          keyword: submittedDetailKeyword,
          pageNum: detailPager.pageNum,
          pageSize: detailPager.pageSize,
        },
      );
      const pageData = data.data;

      setDetailList(getRows(pageData));
      setDetailPager(prev => ({
        ...prev,
        total: pageData?.total || 0,
      }));
    } catch {
      setDetailList([]);
      setDetailPager(prev => ({ ...prev, total: 0 }));
    } finally {
      setDetailLoading(false);
    }
  }, [
    detailPager.pageNum,
    detailPager.pageSize,
    selectedInviter?.inviterUserId,
    submittedDetailKeyword,
  ]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    if (detailOpen) {
      fetchDetailList();
    }
  }, [detailOpen, fetchDetailList]);

  const handleSearch = (value = keyword) => {
    const nextKeyword = value.trim();
    setKeyword(nextKeyword);
    setSubmittedKeyword(nextKeyword);
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleReset = () => {
    setKeyword('');
    setSubmittedKeyword('');
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const openDetail = (record: AgentInviteSummaryItem) => {
    setSelectedInviter(record);
    setDetailKeyword('');
    setSubmittedDetailKeyword('');
    setDetailList([]);
    setDetailPager({
      pageNum: 1,
      pageSize: DEFAULT_PAGE_SIZE,
      total: record.invitedCount || 0,
    });
    setDetailOpen(true);
  };

  const handleDetailSearch = (value = detailKeyword) => {
    const nextKeyword = value.trim();
    setDetailKeyword(nextKeyword);
    setSubmittedDetailKeyword(nextKeyword);
    setDetailPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleTableChange = (pagination: TablePaginationConfig) => {
    setPager(prev => ({
      ...prev,
      pageNum: pagination.current || 1,
      pageSize: pagination.pageSize || DEFAULT_PAGE_SIZE,
    }));
  };

  const handleDetailTableChange = (pagination: TablePaginationConfig) => {
    setDetailPager(prev => ({
      ...prev,
      pageNum: pagination.current || 1,
      pageSize: pagination.pageSize || DEFAULT_PAGE_SIZE,
    }));
  };

  const columns: TableColumnsType<AgentInviteSummaryItem> = useMemo(
    () => [
      {
        title: '邀请人',
        dataIndex: 'inviterName',
        width: 150,
        fixed: 'left',
        render: renderTableText,
      },
      {
        title: '用户账号',
        dataIndex: 'userAccount',
        width: 160,
        render: renderTableText,
      },
      {
        title: 'Agent 组织',
        dataIndex: 'companyName',
        width: 180,
        render: renderTableText,
      },
      {
        title: '链接创建时间',
        dataIndex: 'linkCreateTime',
        width: 180,
        render: renderTableText,
      },
      {
        title: '复制次数',
        dataIndex: 'copyCount',
        width: 110,
        align: 'right',
        render: formatCount,
      },
      {
        title: '成功邀请',
        dataIndex: 'invitedCount',
        width: 120,
        align: 'right',
        render: (value, record) => (
          <Button
            type='link'
            className={styles.userLink}
            onClick={() => openDetail(record)}
          >
            {formatCount(value)} 人
          </Button>
        ),
      },
      {
        title: '已奖励人数',
        dataIndex: 'rewardedCount',
        width: 120,
        align: 'right',
        render: value => `${formatCount(value)} 人`,
      },
      {
        title: '累计发放积分',
        dataIndex: 'issuedPoints',
        width: 140,
        align: 'right',
        render: value => (
          <span className={styles.amount}>{formatCount(value)} 积分</span>
        ),
      },
      {
        title: '最近邀请时间',
        dataIndex: 'lastInviteTime',
        width: 180,
        render: renderTableText,
      },
      {
        title: '操作',
        key: 'action',
        width: 100,
        fixed: 'right',
        render: (_, record) => (
          <Button
            type='link'
            icon={<EyeOutlined />}
            className={styles.tableAction}
            onClick={() => openDetail(record)}
          >
            明细
          </Button>
        ),
      },
    ],
    [],
  );

  const detailColumns: TableColumnsType<AgentInviteRecordItem> = useMemo(
    () => [
      {
        title: '邀请来源',
        dataIndex: 'inviteChannel',
        width: 180,
        render: (value, record) => (
          <div>
            <Tag>
              {value === 'ccdb_factor_share' ? 'CCDB 因子分享' : '好友邀请'}
            </Tag>
            {record.factorId ? <div>因子 ID：{record.factorId}</div> : null}
          </div>
        ),
      },
      {
        title: '被邀请人',
        dataIndex: 'invitedUserName',
        width: 150,
        render: renderTableText,
      },
      {
        title: '用户账号',
        dataIndex: 'userAccount',
        width: 160,
        render: renderTableText,
      },
      {
        title: 'Agent 组织',
        dataIndex: 'companyName',
        width: 180,
        render: renderTableText,
      },
      {
        title: '注册时间',
        dataIndex: 'agentCreateTime',
        width: 180,
        render: renderTableText,
      },
      {
        title: '奖励状态',
        dataIndex: 'rewardStatus',
        width: 110,
        render: value =>
          value === 'rewarded' ? (
            <Tag color='success'>已发放</Tag>
          ) : (
            <Tag color='warning'>待发放</Tag>
          ),
      },
      {
        title: '双方各得',
        dataIndex: 'rewardPoints',
        width: 110,
        align: 'right',
        render: value => `${formatCount(value)} 积分`,
      },
      {
        title: '发放时间',
        dataIndex: 'rewardTime',
        width: 180,
        render: renderTableText,
      },
    ],
    [],
  );

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <h1 className={styles.title}>好友邀请数据</h1>
          <p className={styles.description}>
            查看每位 Agent 用户的专属链接、成功邀请和积分奖励数据。
          </p>
        </div>
        <Button
          icon={<ArrowLeftOutlined />}
          className={styles.dashboardButton}
          onClick={() => history.push(RouteMaps.carbonAgentChannel)}
        >
          返回三方渠道
        </Button>
      </div>

      <div className={styles.filterPanel}>
        <div className={styles.filterBar}>
          <Input.Search
            allowClear
            className={styles.search}
            value={keyword}
            prefix={<SearchOutlined />}
            placeholder='搜索邀请人、用户账号或 Agent 组织'
            onChange={event => setKeyword(event.target.value)}
            onSearch={handleSearch}
          />
          <Space>
            <Button
              type='primary'
              icon={<SearchOutlined />}
              onClick={() => handleSearch(keyword)}
            >
              查询
            </Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>
      </div>

      <div className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>
            <TeamOutlined /> 个人邀请汇总
          </h2>
          <span className={styles.total}>共 {pager.total} 位邀请人</span>
        </div>
        <Table<AgentInviteSummaryItem>
          rowKey={record => record.inviterUserId}
          columns={columns}
          dataSource={list}
          loading={loading}
          locale={{
            emptyText: (
              <div className={styles.emptyWrap}>
                <Empty description='暂无个人邀请链接数据' />
              </div>
            ),
          }}
          pagination={{
            current: pager.pageNum,
            pageSize: pager.pageSize,
            total: pager.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: total => `共 ${total} 条`,
          }}
          scroll={{ x: 1450 }}
          onChange={handleTableChange}
        />
      </div>

      <Modal
        title={`邀请明细 · ${selectedInviter?.inviterName || '-'}`}
        width={1080}
        open={detailOpen}
        footer={null}
        destroyOnClose
        onCancel={() => setDetailOpen(false)}
      >
        <Spin spinning={detailLoading}>
          <div className={styles.userSummary}>
            <span>
              用户账号
              <strong>{selectedInviter?.userAccount || '-'}</strong>
            </span>
            <span>
              成功邀请
              <strong>{formatCount(selectedInviter?.invitedCount)} 人</strong>
            </span>
            <span>
              已奖励
              <strong>{formatCount(selectedInviter?.rewardedCount)} 人</strong>
            </span>
            <span>
              累计发放
              <strong>{formatCount(selectedInviter?.issuedPoints)} 积分</strong>
            </span>
          </div>
          <div className={styles.modalToolbar}>
            <Input.Search
              allowClear
              value={detailKeyword}
              className={styles.search}
              prefix={<UsergroupAddOutlined />}
              placeholder='搜索被邀请人、账号或 Agent 组织'
              onChange={event => setDetailKeyword(event.target.value)}
              onSearch={handleDetailSearch}
            />
          </div>
          <Table<AgentInviteRecordItem>
            rowKey={record => record.invitedUserId}
            columns={detailColumns}
            dataSource={detailList}
            locale={{
              emptyText: (
                <div className={styles.emptyWrap}>
                  <Empty description='暂无成功邀请记录' />
                </div>
              ),
            }}
            pagination={{
              current: detailPager.pageNum,
              pageSize: detailPager.pageSize,
              total: detailPager.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: total => `共 ${total} 条`,
            }}
            scroll={{ x: 1050 }}
            onChange={handleDetailTableChange}
          />
        </Spin>
      </Modal>
    </div>
  );
};

export default AgentInvite;
