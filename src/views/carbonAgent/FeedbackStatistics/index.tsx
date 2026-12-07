import {
  CommentOutlined,
  DislikeOutlined,
  EyeOutlined,
  FileTextOutlined,
  LikeOutlined,
  LinkOutlined,
  ReloadOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Descriptions,
  Drawer,
  Empty,
  Form,
  GetProp,
  Input,
  InputNumber,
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
import type { Dayjs } from 'dayjs';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from '../ExpertReview/index.module.less';
import {
  getAgentFeedbackDetail,
  getAgentFeedbackPage,
  getAgentFeedbackSummary,
} from '../ExpertReview/service';
import {
  AgentFeedbackItem,
  AgentFeedbackPageParams,
  AgentFeedbackSource,
  AgentFeedbackSummary,
  AgentFeedbackTimeRange,
  AgentFeedbackType,
} from '../ExpertReview/type';

const { RangePicker } = DatePicker;

type TablePaginationConfig = Exclude<
  GetProp<TableProps, 'pagination'>,
  boolean
>;

type FeedbackSearchParams = Omit<
  AgentFeedbackPageParams,
  'pageNum' | 'pageSize'
>;

interface FeedbackFormValues
  extends Partial<Omit<FeedbackSearchParams, 'startTime' | 'endTime'>> {
  dateRange?: [Dayjs, Dayjs] | null;
}

const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';

const DEFAULT_SEARCH_PARAMS: FeedbackSearchParams = {
  startTime: '',
  endTime: '',
  timeRange: '',
  source: '',
  feedbackType: null,
  feedbackCategory: '',
  keyword: '',
  companyId: null,
  userId: null,
};

const TIME_RANGE_OPTIONS: {
  value: AgentFeedbackTimeRange;
  label: string;
}[] = [
  { value: 'week', label: '近一周' },
  { value: 'month', label: '近一月' },
  { value: 'three_month', label: '近三月' },
  { value: 'half_year', label: '近半年' },
];

const SOURCE_OPTIONS: { value: AgentFeedbackSource; label: string }[] = [
  { value: 'agent_web', label: 'Agent Web' },
  { value: 'agent_h5', label: 'Agent H5' },
  { value: 'boss_import', label: 'Boss 导入' },
];

const FEEDBACK_TYPE_OPTIONS: { value: AgentFeedbackType; label: string }[] = [
  { value: 1, label: '点赞' },
  { value: 2, label: '点踩' },
];

const SOURCE_LABEL_MAP: Record<string, string> = SOURCE_OPTIONS.reduce(
  (result, item) => ({ ...result, [item.value]: item.label }),
  {},
);

const FEEDBACK_TYPE_LABEL_MAP: Record<number, string> = {
  1: '点赞',
  2: '点踩',
};

const getCount = (value?: number) => value ?? 0;

const getPageList = (pageData?: {
  list?: AgentFeedbackItem[];
  rows?: AgentFeedbackItem[];
}) => pageData?.rows || pageData?.list || [];

const formatValue = (value?: string | number | null) => {
  if (value === 0) return '0';
  return value || '-';
};

const formatSource = (source?: string) => {
  if (!source) return '-';
  return SOURCE_LABEL_MAP[source] || source;
};

const formatFeedbackType = (type?: number | null) => {
  if (!type) return '-';
  return FEEDBACK_TYPE_LABEL_MAP[type] || `${type}`;
};

const formatStatus = (status?: number) => {
  if (status === 1) return '有效';
  if (status === 0) return '取消';
  return '-';
};

const renderStatusTag = (status?: number) => {
  if (status !== 0 && status !== 1) return '-';

  return (
    <Tag
      className={classNames(styles.statusTag, {
        [styles.feedbackStatusValid]: status === 1,
        [styles.feedbackStatusCancel]: status === 0,
      })}
    >
      {formatStatus(status)}
    </Tag>
  );
};

const normalizeNumber = (value?: number | null) =>
  typeof value === 'number' ? value : null;

const normalizeSearchParams = (
  values: FeedbackFormValues,
): FeedbackSearchParams => {
  const [startTime, endTime] = values.dateRange || [];
  const hasCustomTime = Boolean(startTime && endTime);

  return {
    ...DEFAULT_SEARCH_PARAMS,
    timeRange: hasCustomTime
      ? ''
      : (values.timeRange as AgentFeedbackTimeRange | '') || '',
    startTime: startTime ? startTime.format(DATE_TIME_FORMAT) : '',
    endTime: endTime ? endTime.format(DATE_TIME_FORMAT) : '',
    source: (values.source as AgentFeedbackSource | '') || '',
    feedbackType:
      typeof values.feedbackType === 'number'
        ? (values.feedbackType as AgentFeedbackType)
        : null,
    feedbackCategory: values.feedbackCategory?.trim() || '',
    keyword: values.keyword?.trim() || '',
    companyId: normalizeNumber(values.companyId),
    userId: normalizeNumber(values.userId),
  };
};

const renderFeedbackTypeTag = (type?: number | null) => {
  if (!type) return '-';

  return (
    <Tag
      className={classNames(styles.statusTag, {
        [styles.feedbackTypeLike]: type === 1,
        [styles.feedbackTypeDislike]: type === 2,
      })}
      icon={type === 1 ? <LikeOutlined /> : <DislikeOutlined />}
    >
      {formatFeedbackType(type)}
    </Tag>
  );
};

const renderTableText = (text?: string | null) => (
  <Typography.Text className={styles.tableText} ellipsis={{ tooltip: text }}>
    {text || '-'}
  </Typography.Text>
);

const FeedbackStatistics: FC = () => {
  const history = useHistory();
  const [form] = Form.useForm<FeedbackFormValues>();
  const [summary, setSummary] = useState<AgentFeedbackSummary>({});
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [feedbackList, setFeedbackList] = useState<AgentFeedbackItem[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [submittedSearch, setSubmittedSearch] = useState<FeedbackSearchParams>(
    DEFAULT_SEARCH_PARAMS,
  );
  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: 10,
    total: 0,
  });
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<AgentFeedbackItem>();

  const summaryCards = useMemo(
    () => [
      {
        label: '账号数',
        value: getCount(summary.accountCount),
        icon: <UserOutlined />,
      },
      {
        label: '点赞数',
        value: getCount(summary.likeCount),
        icon: <LikeOutlined />,
      },
      {
        label: '点踩数',
        value: getCount(summary.dislikeCount),
        icon: <DislikeOutlined />,
      },
    ],
    [summary],
  );

  const buildRequestParams = useCallback(
    (pageNum: number, pageSize: number): AgentFeedbackPageParams => ({
      pageNum,
      pageSize,
      ...submittedSearch,
    }),
    [submittedSearch],
  );

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const { data } = await getAgentFeedbackSummary(
        buildRequestParams(1, pager.pageSize),
      );
      setSummary(data.data || {});
    } catch {
      setSummary({});
    } finally {
      setSummaryLoading(false);
    }
  }, [buildRequestParams, pager.pageSize]);

  const fetchFeedbackList = useCallback(async () => {
    setTableLoading(true);
    try {
      const { data } = await getAgentFeedbackPage(
        buildRequestParams(pager.pageNum, pager.pageSize),
      );
      const pageData = data.data;

      setFeedbackList(getPageList(pageData));
      if (pageData?.summary) {
        setSummary(pageData.summary);
      }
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

  const handleSearch = (values: FeedbackFormValues) => {
    setSubmittedSearch(normalizeSearchParams(values));
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleReset = () => {
    form.resetFields();
    setSubmittedSearch(DEFAULT_SEARCH_PARAMS);
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleTableChange: TableProps<AgentFeedbackItem>['onChange'] = (
    pagination: TablePaginationConfig,
  ) => {
    setPager(prev => ({
      ...prev,
      pageNum: pagination.current || 1,
      pageSize: pagination.pageSize || prev.pageSize,
    }));
  };

  const openDetail = async (record: AgentFeedbackItem) => {
    setDetail(record);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const { data } = await getAgentFeedbackDetail(record.id);
      setDetail(data.data?.feedback || record);
    } catch {
      Toast('error', '获取反馈详情失败');
    } finally {
      setDetailLoading(false);
    }
  };

  const columns: TableColumnsType<AgentFeedbackItem> = [
    {
      title: '序号',
      width: 80,
      fixed: 'left',
      render: (_, record, index) =>
        (pager.pageNum - 1) * pager.pageSize + index + 1,
    },
    {
      title: '账号',
      width: 160,
      dataIndex: 'userName',
      render: renderTableText,
    },
    {
      title: '企业',
      width: 180,
      dataIndex: 'companyName',
      render: renderTableText,
    },
    {
      title: '会话标题',
      width: 180,
      dataIndex: 'sessionTitle',
      render: renderTableText,
    },
    {
      title: '问题',
      width: 260,
      dataIndex: 'userContentSnapshot',
      render: renderTableText,
    },
    {
      title: '回复',
      width: 320,
      dataIndex: 'assistantContentSnapshot',
      render: renderTableText,
    },
    {
      title: '反馈类型',
      width: 120,
      dataIndex: 'feedbackType',
      render: renderFeedbackTypeTag,
    },
    {
      title: '点踩原因',
      width: 160,
      dataIndex: 'feedbackCategoryName',
      render: (text, record) =>
        renderTableText(text || record.feedbackCategory || ''),
    },
    {
      title: '反馈详情',
      width: 220,
      dataIndex: 'feedbackDetail',
      render: renderTableText,
    },
    {
      title: '来源',
      width: 120,
      dataIndex: 'source',
      render: formatSource,
    },
    {
      title: '创建时间',
      width: 180,
      dataIndex: 'createTime',
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type='link'
          icon={<EyeOutlined />}
          className={styles.tableAction}
          onClick={() => openDetail(record)}
        >
          详情
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <div className={styles.eyebrow}>碳云 AI agent</div>
          <h1 className={styles.title}>Agent 反馈统计</h1>
          <p className={styles.description}>
            汇总用户对 CarbonAgent 回复的点赞、点踩和具体反馈内容。
          </p>
          <div className={styles.viewTabs}>
            <Button
              className={styles.viewTab}
              onClick={() => history.push(RouteMaps.carbonAgentExpertReview)}
            >
              专家复核任务
            </Button>
            <Button
              icon={<CommentOutlined />}
              className={classNames(styles.viewTab, styles.viewTabActive)}
            >
              反馈统计
            </Button>
            <Button
              icon={<FileTextOutlined />}
              className={styles.viewTab}
              onClick={() => history.push(RouteMaps.carbonAgentIssueFeedback)}
            >
              问题反馈管理
            </Button>
            <Button
              icon={<LinkOutlined />}
              className={styles.viewTab}
              onClick={() => history.push(RouteMaps.carbonAgentChannel)}
            >
              三方渠道
            </Button>
          </div>
        </div>
      </div>

      <div className={styles.filterPanel}>
        <Form<FeedbackFormValues>
          form={form}
          layout='vertical'
          onFinish={handleSearch}
        >
          <div className={styles.filterGrid}>
            <Form.Item name='timeRange' label='快捷时间'>
              <Select
                allowClear
                placeholder='请选择'
                options={TIME_RANGE_OPTIONS}
              />
            </Form.Item>
            <Form.Item name='dateRange' label='自定义时间'>
              <RangePicker
                showTime
                format={DATE_TIME_FORMAT}
                className={styles.fullWidth}
                placeholder={['开始时间', '结束时间']}
              />
            </Form.Item>
            <Form.Item name='source' label='来源'>
              <Select
                allowClear
                placeholder='请选择'
                options={SOURCE_OPTIONS}
              />
            </Form.Item>
            <Form.Item name='feedbackType' label='反馈类型'>
              <Select
                allowClear
                placeholder='请选择'
                options={FEEDBACK_TYPE_OPTIONS}
              />
            </Form.Item>
            <Form.Item name='companyId' label='企业ID'>
              <InputNumber
                min={0}
                precision={0}
                className={styles.fullWidth}
                placeholder='请输入'
              />
            </Form.Item>
            <Form.Item name='userId' label='用户ID'>
              <InputNumber
                min={0}
                precision={0}
                className={styles.fullWidth}
                placeholder='请输入'
              />
            </Form.Item>
            <Form.Item name='keyword' label='关键词'>
              <Input allowClear placeholder='账号、会话、问题或反馈详情' />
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

      <Spin spinning={summaryLoading}>
        <div className={styles.summaryGrid}>
          {summaryCards.map(card => (
            <div className={styles.summaryCard} key={card.label}>
              <div className={styles.summaryIcon}>{card.icon}</div>
              <div className={styles.summaryLabel}>{card.label}</div>
              <div className={styles.summaryValue}>{card.value}</div>
            </div>
          ))}
        </div>
      </Spin>

      <div className={styles.taskPanel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>反馈列表</h2>
          <span className={styles.total}>{pager.total} 条</span>
        </div>

        <Table<AgentFeedbackItem>
          rowKey={record =>
            `${record.id ?? record.feedbackId ?? record.messageId}`
          }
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
          scroll={{ x: 2000 }}
          onChange={handleTableChange}
        />
      </div>

      <Drawer
        title='反馈详情'
        width={860}
        open={detailOpen}
        destroyOnClose
        onClose={() => setDetailOpen(false)}
      >
        <Spin spinning={detailLoading}>
          {detail ? (
            <div className={styles.detailContent}>
              <div className={styles.feedbackOverview}>
                <div className={styles.feedbackOverviewHeader}>
                  <div className={styles.feedbackOverviewTitle}>
                    {renderFeedbackTypeTag(detail.feedbackType)}
                    <span>
                      {detail.feedbackCategoryName ||
                        detail.feedbackCategory ||
                        '未填写反馈原因'}
                    </span>
                  </div>
                  <span className={styles.feedbackOverviewTime}>
                    {formatValue(detail.createTime)}
                  </span>
                </div>
                <Typography.Paragraph className={styles.feedbackOverviewText}>
                  {formatValue(detail.feedbackDetail)}
                </Typography.Paragraph>
                <div className={styles.feedbackOverviewMeta}>
                  <div>
                    <span>账号</span>
                    <strong>{formatValue(detail.userName)}</strong>
                  </div>
                  <div>
                    <span>企业</span>
                    <strong>{formatValue(detail.companyName)}</strong>
                  </div>
                  <div>
                    <span>来源</span>
                    <strong>{formatSource(detail.source)}</strong>
                  </div>
                  <div>
                    <span>状态</span>
                    <strong>{renderStatusTag(detail.status)}</strong>
                  </div>
                </div>
              </div>

              <div className={styles.detailSection}>
                <div className={styles.detailSectionTitle}>对话上下文</div>
                <div className={styles.conversationStack}>
                  <div className={styles.conversationBlock}>
                    <div className={styles.conversationRole}>
                      <UserOutlined />
                      <span>用户问题</span>
                    </div>
                    <Typography.Paragraph className={styles.conversationText}>
                      {formatValue(detail.userContentSnapshot)}
                    </Typography.Paragraph>
                  </div>
                  <div
                    className={classNames(
                      styles.conversationBlock,
                      styles.assistantConversationBlock,
                    )}
                  >
                    <div className={styles.conversationRole}>
                      <CommentOutlined />
                      <span>助手回复</span>
                    </div>
                    <Typography.Paragraph className={styles.conversationText}>
                      {formatValue(detail.assistantContentSnapshot)}
                    </Typography.Paragraph>
                  </div>
                </div>
              </div>

              <div className={styles.detailSection}>
                <div className={styles.detailSectionTitle}>关联信息</div>
              </div>
              <Descriptions
                bordered
                size='small'
                column={2}
                className={styles.detailDescriptions}
              >
                <Descriptions.Item label='反馈ID' span={2}>
                  {formatValue(detail.feedbackId)}
                </Descriptions.Item>
                <Descriptions.Item label='会话ID' span={2}>
                  {formatValue(detail.sessionId)}
                </Descriptions.Item>
                <Descriptions.Item label='消息ID' span={2}>
                  {formatValue(detail.messageId)}
                </Descriptions.Item>
                <Descriptions.Item label='助手回复Turn ID'>
                  {formatValue(detail.assistantTurnId)}
                </Descriptions.Item>
                <Descriptions.Item label='项目ID'>
                  {formatValue(detail.projectId)}
                </Descriptions.Item>
                <Descriptions.Item label='用户ID'>
                  {formatValue(detail.userId)}
                </Descriptions.Item>
                <Descriptions.Item label='企业ID'>
                  {formatValue(detail.companyId)}
                </Descriptions.Item>
                <Descriptions.Item label='会话标题'>
                  {formatValue(detail.sessionTitle)}
                </Descriptions.Item>
                <Descriptions.Item label='会话入口'>
                  {formatValue(detail.entry)}
                </Descriptions.Item>
                <Descriptions.Item label='快捷技能'>
                  {formatValue(detail.quickSkill)}
                </Descriptions.Item>
                <Descriptions.Item label='反馈流水数'>
                  {formatValue(detail.feedbackLogCount)}
                </Descriptions.Item>
                <Descriptions.Item label='更新时间'>
                  {formatValue(detail.updateTime)}
                </Descriptions.Item>
                <Descriptions.Item label='IP 地址'>
                  {formatValue(detail.ipAddress)}
                </Descriptions.Item>
                <Descriptions.Item label='User Agent'>
                  {formatValue(detail.userAgent)}
                </Descriptions.Item>
              </Descriptions>
            </div>
          ) : (
            <Empty />
          )}
        </Spin>
      </Drawer>
    </div>
  );
};

export default FeedbackStatistics;
