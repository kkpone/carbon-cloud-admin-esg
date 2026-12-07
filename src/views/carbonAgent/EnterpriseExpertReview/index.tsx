import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Button, Empty, Input, Pagination, Spin, Tag } from 'antd';
import classNames from 'classnames';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';

import styles from './index.module.less';
import {
  getEnterpriseExpertReviewPage,
  getEnterpriseExpertReviewSummary,
} from './service';
import {
  EnterpriseExpertReviewItem,
  EnterpriseExpertReviewSummary,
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

const getTaskTitle = (record: EnterpriseExpertReviewItem) => {
  return record.accountName || record.productName || record.reviewNo || '-';
};

const getStatusConfig = (status?: string) => {
  return STATUS_CONFIG[status as ReviewStatus];
};

const getPageList = (pageData?: {
  list?: EnterpriseExpertReviewItem[];
  rows?: EnterpriseExpertReviewItem[];
}) => pageData?.list || pageData?.rows || [];

const renderStatusTag = (record?: EnterpriseExpertReviewItem) => {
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

const EnterpriseExpertReview: FC = () => {
  const history = useHistory();
  const [summary, setSummary] = useState<EnterpriseExpertReviewSummary>({});
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [taskList, setTaskList] = useState<EnterpriseExpertReviewItem[]>([]);
  const [taskLoading, setTaskLoading] = useState(false);
  const [status, setStatus] = useState<StatusFilter>('');
  const [searchText, setSearchText] = useState('');
  const [keyword, setKeyword] = useState('');
  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: 12,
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
      const { data } = await getEnterpriseExpertReviewSummary();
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
      const { data } = await getEnterpriseExpertReviewPage({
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

  const openDetail = (record: EnterpriseExpertReviewItem) => {
    history.push(
      RouteMaps.carbonAgentEnterpriseExpertReviewDetail.replace(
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

  const renderTaskCard = (record: EnterpriseExpertReviewItem) => (
    <div className={styles.taskCard} key={record.reviewId}>
      {renderStatusTag(record)}
      <div className={styles.taskTitle}>{getTaskTitle(record)}</div>
      <div className={styles.taskMeta}>
        核算周期：{record.periodName || '-'}
      </div>
      <div className={styles.taskMeta}>
        核算标准：{record.standardName || '-'}
      </div>
      <div className={styles.taskMeta}>
        核算主体：{record.accountScope || '-'}
      </div>
      <div className={styles.taskMeta}>
        提交时间：{record.createTime || '-'}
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
          <h1 className={styles.title}>企业碳专家复核任务</h1>
          <p className={styles.description}>
            集中处理用户提交的模型与报告快照，进入详情后记录专家意见。
          </p>
        </div>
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
              placeholder='搜索编号、企业'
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

export default EnterpriseExpertReview;
