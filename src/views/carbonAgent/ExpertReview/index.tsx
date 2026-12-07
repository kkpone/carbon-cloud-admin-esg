import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CommentOutlined,
  DownloadOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  LinkOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Button, Empty, Input, Pagination, Spin, Tag } from 'antd';
import classNames from 'classnames';
import { saveAs } from 'file-saver';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  exportTodayAgentExpertReview,
  getAgentExpertReviewPage,
  getAgentExpertReviewSummary,
} from './service';
import {
  AgentExpertReviewItem,
  AgentExpertReviewSummary,
  ReviewStatus,
} from './type';

type StatusFilter = ReviewStatus | '';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: '', label: '全部' },
  { value: 'pending_review', label: '待复核' },
  { value: 'reviewing', label: '复核中' },
  // { value: 'need_supplement', label: '待补充' },
  { value: 'completed', label: '已完成' },
];

const STATUS_CONFIG: Record<
  ReviewStatus,
  { label: string; className: string; icon: JSX.Element }
> = {
  pending_review: {
    label: '待接单',
    className: styles.tagPending,
    icon: <ClockCircleOutlined />,
  },
  reviewing: {
    label: '复核中',
    className: styles.tagReviewing,
    icon: <EditOutlined />,
  },
  need_supplement: {
    label: '待补充',
    className: styles.tagNeedSupplement,
    icon: <ExclamationCircleOutlined />,
  },
  completed: {
    label: '已完成',
    className: styles.tagCompleted,
    icon: <CheckCircleOutlined />,
  },
};

const getCount = (value?: number) => value ?? 0;

const getTaskTitle = (record: AgentExpertReviewItem) => {
  return record.accountName || record.productName || record.reviewNo || '-';
};

const getStatusConfig = (status?: string) => {
  return STATUS_CONFIG[status as ReviewStatus];
};

const getPageList = (pageData?: {
  list?: AgentExpertReviewItem[];
  rows?: AgentExpertReviewItem[];
}) => pageData?.list || pageData?.rows || [];

const getFilenameFromDisposition = (disposition?: string) => {
  if (!disposition) return '';

  const utf8Filename = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (utf8Filename) {
    try {
      return decodeURIComponent(utf8Filename);
    } catch {
      return utf8Filename;
    }
  }

  return disposition.match(/filename="?([^";]+)"?/i)?.[1]?.trim() || '';
};

const renderStatusTag = (record?: AgentExpertReviewItem) => {
  const config = getStatusConfig(record?.status);

  return (
    <Tag
      icon={config?.icon || <FileTextOutlined />}
      className={classNames(
        styles.statusTag,
        config?.className || styles.tagDefault,
      )}
    >
      {record?.statusName || config?.label || '-'}
    </Tag>
  );
};

const ExpertReview: FC = () => {
  const history = useHistory();
  const [summary, setSummary] = useState<AgentExpertReviewSummary>({});
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [taskList, setTaskList] = useState<AgentExpertReviewItem[]>([]);
  const [taskLoading, setTaskLoading] = useState(false);
  const [status, setStatus] = useState<StatusFilter>('');
  const [searchText, setSearchText] = useState('');
  const [keyword, setKeyword] = useState('');
  const [exportLoading, setExportLoading] = useState(false);
  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: 10,
    total: 0,
  });

  const summaryCards = useMemo(
    () => [
      { label: '待复核', value: getCount(summary.pendingReviewCount) },
      { label: '复核中', value: getCount(summary.reviewingCount) },
      // { label: '待补充', value: getCount(summary.needSupplementCount) },
      { label: '已完成', value: getCount(summary.completedCount) },
    ],
    [summary],
  );

  const fetchSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const { data } = await getAgentExpertReviewSummary();
      setSummary(data.data || {});
    } catch {
      setSummary({});
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const fetchTaskList = useCallback(async () => {
    setTaskLoading(true);
    try {
      const { data } = await getAgentExpertReviewPage({
        pageNum: pager.pageNum,
        pageSize: pager.pageSize,
        status,
        keyword,
      });
      const pageData = data.data;

      setTaskList(getPageList(pageData));
      setPager(prev => ({
        ...prev,
        pageNum: pageData?.pageNum || prev.pageNum,
        pageSize: pageData?.pageSize || prev.pageSize,
        total: pageData?.total || 0,
      }));
    } catch {
      setTaskList([]);
      setPager(prev => ({ ...prev, total: 0 }));
    } finally {
      setTaskLoading(false);
    }
  }, [keyword, pager.pageNum, pager.pageSize, status]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  useEffect(() => {
    fetchTaskList();
  }, [fetchTaskList]);

  const openDetail = (record: AgentExpertReviewItem) => {
    history.push(
      RouteMaps.carbonAgentExpertReviewDetail.replace(
        ':reviewId',
        `${record.reviewId}`,
      ),
    );
  };

  const handleStatusChange = (nextStatus: StatusFilter) => {
    setStatus(nextStatus);
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleSearch = (value: string) => {
    setKeyword(value.trim());
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleExportToday = async () => {
    setExportLoading(true);
    try {
      const { data, headers } = await exportTodayAgentExpertReview();
      const filename =
        getFilenameFromDisposition(headers['content-disposition']) ||
        '专家复核今日任务.csv';
      const blob = new Blob([data], {
        type: headers['content-type'] || 'text/csv;charset=utf-8',
      });

      saveAs(blob, filename);
    } catch {
      Toast('error', '导出失败');
    } finally {
      setExportLoading(false);
    }
  };

  const renderTaskCard = (record: AgentExpertReviewItem) => (
    <div className={styles.taskCard} key={record.reviewId}>
      {renderStatusTag(record)}
      <div className={styles.taskTitle}>{getTaskTitle(record)}</div>
      <div className={styles.taskCompany}>{record.companyName || '-'}</div>
      <div className={styles.taskMeta}>
        {record.reviewNo || '-'} · {record.createTime || '-'}
      </div>
      <Button
        type='link'
        className={styles.detailLink}
        onClick={() => openDetail(record)}
      >
        查看详情
      </Button>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <div className={styles.eyebrow}>碳云 AI agent</div>
          <h1 className={styles.title}>产品碳专家复核任务</h1>
          <p className={styles.description}>
            集中处理用户提交的模型与报告快照，进入详情后记录专家意见。
          </p>
          <div className={styles.viewTabs}>
            <Button
              icon={<FileTextOutlined />}
              className={classNames(styles.viewTab, styles.viewTabActive)}
            >
              产品碳专家复核任务
            </Button>
            <Button
              icon={<CommentOutlined />}
              className={styles.viewTab}
              onClick={() => history.push(RouteMaps.carbonAgentFeedback)}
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
        <Button
          type='primary'
          icon={<DownloadOutlined />}
          className={styles.exportButton}
          loading={exportLoading}
          onClick={handleExportToday}
        >
          导出今日任务
        </Button>
      </div>

      <Spin spinning={summaryLoading}>
        <div className={styles.summaryGrid}>
          {summaryCards.map(card => (
            <div className={styles.summaryCard} key={card.label}>
              <div className={styles.summaryLabel}>{card.label}</div>
              <div className={styles.summaryValue}>{card.value}</div>
            </div>
          ))}
        </div>
      </Spin>

      <div className={styles.taskPanel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>复核任务</h2>
          <div className={styles.toolbar}>
            <span className={styles.total}>{pager.total} 条</span>
            <Input.Search
              allowClear
              className={styles.search}
              value={searchText}
              prefix={<SearchOutlined />}
              placeholder='搜索编号、产品'
              onChange={event => setSearchText(event.target.value)}
              onSearch={handleSearch}
            />
            <div className={styles.statusTabs}>
              {STATUS_OPTIONS.map(item => (
                <Button
                  key={item.value || 'all'}
                  className={classNames(styles.statusTab, {
                    [styles.statusTabActive]: item.value === status,
                  })}
                  onClick={() => handleStatusChange(item.value)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <Spin spinning={taskLoading}>
          {taskList.length ? (
            <div className={styles.taskGrid}>
              {taskList.map(renderTaskCard)}
            </div>
          ) : (
            <div className={styles.emptyWrap}>
              <Empty />
            </div>
          )}
        </Spin>

        {pager.total > pager.pageSize && (
          <div className={styles.pagination}>
            <Pagination
              showSizeChanger
              current={pager.pageNum}
              pageSize={pager.pageSize}
              total={pager.total}
              showTotal={total => `共 ${total} 条`}
              onChange={(pageNum, pageSize) =>
                setPager(prev => ({ ...prev, pageNum, pageSize }))
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpertReview;
