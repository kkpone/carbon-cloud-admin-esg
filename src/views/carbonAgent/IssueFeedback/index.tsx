import {
  BugOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  LikeOutlined,
  MessageOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  Button,
  Empty,
  Form,
  GetProp,
  Input,
  Select,
  Space,
  Spin,
  Table,
  TableColumnsType,
  TableProps,
  Tag,
  Typography,
} from 'antd';
import classNames from 'classnames';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';

import {
  getAgentIssueFeedbackPage,
  getAgentIssueFeedbackSummary,
} from './service';
import {
  AgentIssueFeedbackItem,
  AgentIssueFeedbackPageData,
  AgentIssueFeedbackPageParams,
  AgentIssueFeedbackStatus,
  AgentIssueFeedbackSummary,
  AgentIssueFeedbackType,
} from './type';
import styles from '../ExpertReview/index.module.less';

type TablePaginationConfig = Exclude<
  GetProp<TableProps, 'pagination'>,
  boolean
>;

type IssueFeedbackSearchParams = Omit<
  AgentIssueFeedbackPageParams,
  'pageNum' | 'pageSize'
>;

interface IssueFeedbackFormValues extends Partial<IssueFeedbackSearchParams> {}

const DEFAULT_SEARCH_PARAMS: IssueFeedbackSearchParams = {
  feedbackType: '',
  categoryCode: '',
  status: '',
  keyword: '',
  startTime: '',
  endTime: '',
  companyId: null,
  userId: null,
};

const SUMMARY_REQUEST_PARAMS: AgentIssueFeedbackPageParams = {
  pageNum: 1,
  pageSize: 10,
  ...DEFAULT_SEARCH_PARAMS,
};

const FEEDBACK_TYPE_OPTIONS: {
  value: AgentIssueFeedbackType;
  label: string;
}[] = [
  { value: 'feature', label: '功能建议' },
  { value: 'bug', label: '报错问题' },
];

const STATUS_OPTIONS: {
  value: AgentIssueFeedbackStatus;
  label: string;
}[] = [
  { value: 'pending', label: '待处理' },
  { value: 'adopted', label: '已采纳' },
  { value: 'resolved', label: '已解决' },
  { value: 'not_adopted', label: '未采纳' },
];

const FEEDBACK_TYPE_LABEL_MAP: Record<string, string> = {
  feature: '功能建议',
  bug: '报错问题',
};

const STATUS_LABEL_MAP: Record<string, string> = STATUS_OPTIONS.reduce(
  (result, item) => ({ ...result, [item.value]: item.label }),
  {},
);

const getCount = (value?: number) => value ?? 0;

const getTimeValue = (time?: string) => {
  if (!time) return 0;
  return new Date(time.replace(/-/g, '/')).getTime() || 0;
};

const getPageList = (pageData?: AgentIssueFeedbackPageData) =>
  (pageData?.rows || pageData?.list || [])
    .slice()
    .sort((a, b) => getTimeValue(b.createTime) - getTimeValue(a.createTime));

const formatValue = (value?: string | number | null) => {
  if (value === 0) return '0';
  return value || '-';
};

const normalizeSearchParams = (
  values: IssueFeedbackFormValues,
): IssueFeedbackSearchParams => ({
  ...DEFAULT_SEARCH_PARAMS,
  feedbackType:
    (values.feedbackType as AgentIssueFeedbackType | '') ||
    DEFAULT_SEARCH_PARAMS.feedbackType,
  status:
    (values.status as AgentIssueFeedbackStatus | '') ||
    DEFAULT_SEARCH_PARAMS.status,
  keyword: values.keyword?.trim() || '',
});

const renderTableText = (text?: string | null) => (
  <Typography.Text className={styles.tableText} ellipsis={{ tooltip: text }}>
    {text || '-'}
  </Typography.Text>
);

const renderContent = (text?: string | null) => (
  <Typography.Paragraph
    className={styles.tableText}
    ellipsis={{ rows: 2, tooltip: text }}
  >
    {text || '-'}
  </Typography.Paragraph>
);

const renderFeedbackTypeTag = (type?: string, typeName?: string) => {
  if (!type && !typeName) return '-';
  const isBug = type === 'bug';

  return (
    <Tag
      icon={isBug ? <BugOutlined /> : <LikeOutlined />}
      className={classNames(styles.statusTag, {
        [styles.feedbackTypeLike]: !isBug,
        [styles.feedbackTypeDislike]: isBug,
      })}
    >
      {typeName || FEEDBACK_TYPE_LABEL_MAP[type || ''] || type}
    </Tag>
  );
};

const renderStatusTag = (status?: string, statusName?: string) => {
  if (!status && !statusName) return '-';

  const classNameMap: Record<string, string> = {
    pending: styles.tagNeedSupplement,
    adopted: styles.tagReviewing,
    resolved: styles.tagCompleted,
    not_adopted: styles.tagDefault,
  };

  return (
    <Tag
      className={classNames(
        styles.statusTag,
        classNameMap[status || ''] || styles.tagDefault,
      )}
    >
      {statusName || STATUS_LABEL_MAP[status || ''] || status}
    </Tag>
  );
};

const IssueFeedback: FC = () => {
  const history = useHistory();
  const [form] = Form.useForm<IssueFeedbackFormValues>();
  const [summary, setSummary] = useState<AgentIssueFeedbackSummary>({});
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [feedbackList, setFeedbackList] = useState<AgentIssueFeedbackItem[]>(
    [],
  );
  const [tableLoading, setTableLoading] = useState(false);
  const [submittedSearch, setSubmittedSearch] =
    useState<IssueFeedbackSearchParams>(DEFAULT_SEARCH_PARAMS);
  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: 10,
    total: 0,
  });

  const summaryCards = useMemo(
    () => [
      {
        label: '全部反馈',
        value: getCount(summary.totalCount),
        icon: <MessageOutlined />,
      },
      {
        label: '待处理',
        value: getCount(summary.pendingCount),
        icon: <ClockCircleOutlined />,
      },
    ],
    [summary],
  );

  const buildRequestParams = useCallback(
    (pageNum: number, pageSize: number): AgentIssueFeedbackPageParams => ({
      pageNum,
      pageSize,
      ...submittedSearch,
    }),
    [submittedSearch],
  );

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const { data } = await getAgentIssueFeedbackSummary(
        SUMMARY_REQUEST_PARAMS,
      );
      setSummary(data.data || {});
    } catch {
      setSummary({});
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const fetchFeedbackList = useCallback(async () => {
    setTableLoading(true);
    try {
      const { data } = await getAgentIssueFeedbackPage(
        buildRequestParams(pager.pageNum, pager.pageSize),
      );
      const pageData = data.data;

      setFeedbackList(getPageList(pageData));
      setPager(prev => ({
        ...prev,
        total: pageData?.total || 0,
      }));
    } catch {
      setFeedbackList([]);
      setPager(prev => ({ ...prev, total: 0 }));
    } finally {
      setTableLoading(false);
    }
  }, [buildRequestParams, pager.pageNum, pager.pageSize]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  useEffect(() => {
    fetchFeedbackList();
  }, [fetchFeedbackList]);

  const handleSearch = (values: IssueFeedbackFormValues) => {
    setSubmittedSearch(normalizeSearchParams(values));
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleReset = () => {
    form.resetFields();
    setSubmittedSearch(DEFAULT_SEARCH_PARAMS);
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleTableChange: TableProps<AgentIssueFeedbackItem>['onChange'] = (
    pagination: TablePaginationConfig,
  ) => {
    setPager(prev => ({
      ...prev,
      pageNum: pagination.current || 1,
      pageSize: pagination.pageSize || prev.pageSize,
    }));
  };

  const openDetail = (record: AgentIssueFeedbackItem) => {
    history.push(
      RouteMaps.carbonAgentIssueFeedbackDetail.replace(
        ':feedbackNo',
        record.feedbackNo,
      ),
    );
  };

  const columns: TableColumnsType<AgentIssueFeedbackItem> = [
    {
      title: '反馈人',
      width: 180,
      dataIndex: 'userName',
      render: (text, record) => (
        <div>
          <div>{renderTableText(text)}</div>
          <Typography.Text type='secondary'>
            {formatValue(record.userMobile || record.userEmail)}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: '所属组织',
      width: 180,
      dataIndex: 'companyName',
      render: renderTableText,
    },
    {
      title: '反馈时间',
      width: 170,
      dataIndex: 'createTime',
      render: formatValue,
      sorter: false,
      defaultSortOrder: 'descend',
    },
    {
      title: '反馈类型',
      width: 130,
      dataIndex: 'feedbackType',
      render: (_, record) =>
        renderFeedbackTypeTag(record.feedbackType, record.feedbackTypeName),
    },
    {
      title: '问题分类',
      width: 150,
      dataIndex: 'categoryName',
      render: (text, record) =>
        renderTableText(text || record.categoryCode || ''),
    },
    {
      title: '问题描述',
      width: 360,
      dataIndex: 'content',
      render: renderContent,
    },
    {
      title: '状态',
      width: 110,
      dataIndex: 'status',
      render: (_, record) => renderStatusTag(record.status, record.statusName),
    },
    {
      title: '操作',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type='link'
          icon={<EyeOutlined />}
          className={styles.tableAction}
          onClick={() => openDetail(record)}
        >
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <h1 className={styles.title}>问题反馈管理</h1>
        </div>
      </div>

      <Spin spinning={summaryLoading}>
        <div
          className={classNames(styles.summaryGrid, styles.issueSummaryGrid)}
        >
          {summaryCards.map(card => (
            <div className={styles.summaryCard} key={card.label}>
              <div className={styles.summaryIcon}>{card.icon}</div>
              <div className={styles.summaryLabel}>{card.label}</div>
              <div className={styles.summaryValue}>{card.value}</div>
            </div>
          ))}
        </div>
      </Spin>

      <div className={styles.filterPanel}>
        <Form<IssueFeedbackFormValues>
          form={form}
          layout='vertical'
          onFinish={handleSearch}
        >
          <div className={styles.filterGrid}>
            <Form.Item name='keyword' label='关键词'>
              <Input allowClear placeholder='搜索反馈人、账号、组织或内容' />
            </Form.Item>
            <Form.Item name='feedbackType' label='类型'>
              <Select
                allowClear
                showSearch
                optionFilterProp='label'
                placeholder='全部类型'
                options={FEEDBACK_TYPE_OPTIONS}
              />
            </Form.Item>
            <Form.Item name='status' label='状态'>
              <Select
                allowClear
                showSearch
                optionFilterProp='label'
                placeholder='全部状态'
                options={STATUS_OPTIONS}
              />
            </Form.Item>
          </div>
          <div className={styles.filterActions}>
            <Space>
              <Button
                type='primary'
                htmlType='submit'
                icon={<SearchOutlined />}
              >
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </div>
        </Form>
      </div>

      <div className={styles.taskPanel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>反馈列表</h2>
          <span className={styles.total}>共 {pager.total} 条</span>
        </div>

        <Table<AgentIssueFeedbackItem>
          rowKey={record => record.feedbackNo}
          columns={columns}
          dataSource={feedbackList}
          loading={tableLoading}
          locale={{
            emptyText: (
              <div className={styles.emptyWrap}>
                <Empty />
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
          scroll={{ x: 1400 }}
          onChange={handleTableChange}
        />
      </div>
    </div>
  );
};

export default IssueFeedback;
