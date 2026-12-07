/**
 * @description 审核/复核列表页面
 */
import { SearchOutlined } from '@ant-design/icons';
import { useRequest } from 'ahooks';
import { Button, GetProp, Input, Select, Table, TableProps, Tabs } from 'antd';
import { FC, useMemo, useRef, useState, type Key } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { RouteMaps } from '@/router';
import Permission from '@/utils/permission';
import { Toast } from '@/utils/verifty';

import { AuditModal } from './Info/AuditModal';
import type { AuditModalRef } from './Info/AuditModal';
import { auditColumns, reviewColumns } from './columns';
import styles from './index.module.less';
import {
  apiBatchSubmitILCDAudit,
  apiBatchSubmitILCDReview,
  apiGetILCDReviewPageList,
  apiGetILCDSecondReviewPageList,
} from './service';
import {
  IlcdReviewRequest,
  IlcdReview,
  AuditStatus,
  ReviewStatus,
} from './type';

type TablePaginationConfig = Exclude<
  GetProp<TableProps, 'pagination'>,
  boolean
>;

type SearchParams = Omit<IlcdReviewRequest, 'pageNum' | 'pageSize'>;

interface TableParams {
  pagination?: TablePaginationConfig;
}

/** 按当前分页为列表行写入跨页连续的序号（覆盖接口可能按页从 1 返回的 index） */
const withListRowIndex = (
  list: IlcdReview[],
  pageNum: number,
  pageSize: number,
): IlcdReview[] => {
  const base = (Math.max(1, pageNum) - 1) * pageSize;
  return list.map((item, i) => ({ ...item, index: base + i + 1 }));
};

/** 审核列表：仅待审核且填写完整可勾选 */
const isAuditListRowSelectable = (record: IlcdReview) =>
  record.isComplete === 1 && record.reviewStatus === AuditStatus.PENDING;

/** 复核列表：仅待复审且填写完整可勾选 */
const isReviewListRowSelectable = (record: IlcdReview) =>
  record.isComplete === 1 && record.reviewStatus === ReviewStatus.PENDING;

/** 初审状态选项 */
const AUDIT_STATUS_OPTIONS: { label: string; value: number | string }[] = [
  { label: '待审核', value: AuditStatus.PENDING },
  { label: '初审不通过', value: AuditStatus.REJECTED },
];

/** 复审状态选项 */
const REVIEW_STATUS_OPTIONS: { label: string; value: number | string }[] = [
  { label: '待复审', value: ReviewStatus.PENDING },
  { label: '复审通过', value: ReviewStatus.PASSED },
  { label: '复审不通过', value: ReviewStatus.REJECTED },
];

const ILCDFactorReview: FC = () => {
  const history = useHistory();
  const location = useLocation();

  const auditBatchModalRef = useRef<AuditModalRef>(null);
  const reviewBatchModalRef = useRef<AuditModalRef>(null);

  /** 当前激活的 Tab：audit-审核列表 | review-复核列表，支持从 URL ?tab= 初始化 */
  const initialTab = new URLSearchParams(location.search).get('tab');
  const [activeTab, setActiveTab] = useState<string>(
    initialTab === 'review' ? 'review' : 'audit',
  );

  /** 初审列表批量勾选 */
  const [auditSelectedRowKeys, setAuditSelectedRowKeys] = useState<Key[]>([]);
  /** 复审列表批量勾选 */
  const [reviewSelectedRowKeys, setReviewSelectedRowKeys] = useState<Key[]>([]);

  /** 搜索表单的实时输入值（未提交） */
  const [searchForm, setSearchForm] = useState<SearchParams>({
    submitNo: '',
    factorName: '',
    reviewStatus: undefined,
    submitUnit: '',
  });

  /** 审核列表的分页参数 */
  const [auditTableParams, setAuditTableParams] = useState<TableParams>({
    pagination: { current: 1, pageSize: 10 },
  });

  /** 复核列表的分页参数 */
  const [reviewTableParams, setReviewTableParams] = useState<TableParams>({
    pagination: { current: 1, pageSize: 10 },
  });

  /** 已提交的搜索条件（点击查询后生效，作为接口请求的依赖） */
  const [submittedSearch, setSubmittedSearch] = useState<SearchParams>({});

  /** 审核列表数据请求（仅在 audit Tab 激活时发起） */
  const {
    data: auditData,
    loading: auditLoading,
    refresh: refreshAuditList,
  } = useRequest(
    () => {
      const { reviewStatus, submitNo, factorName, submitUnit } =
        submittedSearch;
      return apiGetILCDReviewPageList({
        pageNum: auditTableParams.pagination?.current ?? 1,
        pageSize: auditTableParams.pagination?.pageSize ?? 10,
        submitNo: submitNo || undefined,
        factorName: factorName || undefined,
        submitUnit: submitUnit || undefined,
        reviewStatus,
      });
    },
    {
      ready: activeTab === 'audit',
      refreshDeps: [
        activeTab,
        submittedSearch,
        auditTableParams.pagination?.current,
        auditTableParams.pagination?.pageSize,
      ],
    },
  );

  /** 复审列表数据请求（仅在 review Tab 激活时发起） */
  const {
    data: reviewData,
    loading: reviewLoading,
    refresh: refreshReviewList,
  } = useRequest(
    () => {
      const { reviewStatus, submitNo, factorName, submitUnit } =
        submittedSearch;
      return apiGetILCDSecondReviewPageList({
        pageNum: reviewTableParams.pagination?.current ?? 1,
        pageSize: reviewTableParams.pagination?.pageSize ?? 10,
        submitNo: submitNo || undefined,
        factorName: factorName || undefined,
        submitUnit: submitUnit || undefined,
        reviewStatus,
      });
    },
    {
      ready: activeTab === 'review',
      refreshDeps: [
        activeTab,
        submittedSearch,
        reviewTableParams.pagination?.current,
        reviewTableParams.pagination?.pageSize,
      ],
    },
  );

  const auditList = useMemo(
    () =>
      withListRowIndex(
        auditData?.data?.data?.list ?? [],
        auditTableParams.pagination?.current ?? 1,
        auditTableParams.pagination?.pageSize ?? 10,
      ),
    [
      auditData?.data?.data?.list,
      auditTableParams.pagination?.current,
      auditTableParams.pagination?.pageSize,
    ],
  );

  const reviewList = useMemo(
    () =>
      withListRowIndex(
        reviewData?.data?.data?.list ?? [],
        reviewTableParams.pagination?.current ?? 1,
        reviewTableParams.pagination?.pageSize ?? 10,
      ),
    [
      reviewData?.data?.data?.list,
      reviewTableParams.pagination?.current,
      reviewTableParams.pagination?.pageSize,
    ],
  );

  /** 点击查询：将表单值提交为查询条件，并将两个列表分页重置到第一页 */
  const handleSearch = () => {
    setAuditSelectedRowKeys([]);
    setReviewSelectedRowKeys([]);
    setAuditTableParams(prev => ({
      ...prev,
      pagination: { ...prev.pagination, current: 1 },
    }));
    setReviewTableParams(prev => ({
      ...prev,
      pagination: { ...prev.pagination, current: 1 },
    }));
    setSubmittedSearch({ ...searchForm });
  };

  /** 点击重置：清空表单、分页及已提交的搜索条件 */
  const handleReset = () => {
    const empty: SearchParams = {
      submitNo: '',
      factorName: '',
      reviewStatus: undefined,
      submitUnit: '',
    };
    setSearchForm(empty);
    setAuditTableParams({ pagination: { current: 1, pageSize: 10 } });
    setReviewTableParams({ pagination: { current: 1, pageSize: 10 } });
    setSubmittedSearch({});
    setAuditSelectedRowKeys([]);
    setReviewSelectedRowKeys([]);
  };

  /** 审核列表分页/排序变化 */
  const handleAuditTableChange: TableProps<IlcdReview>['onChange'] =
    pagination => {
      setAuditTableParams({ pagination });
    };

  /** 复审列表分页/排序变化 */
  const handleReviewTableChange: TableProps<IlcdReview>['onChange'] =
    pagination => {
      setReviewTableParams({ pagination });
    };

  const handleBatchAuditOk = async (values: {
    result: string;
    remark?: string;
  }) => {
    const ids = auditSelectedRowKeys.map(k => Number(k));
    const res = await apiBatchSubmitILCDAudit({
      ids,
      reviewOpinion: Number(values.result),
      reviewRemark: values.remark,
    });
    if (res?.data?.code !== 200) {
      Toast('error', res?.data?.msg || '批量审核失败');
      throw new Error(res?.data?.msg || '批量审核失败');
    }
    Toast('success', res?.data?.msg || '批量审核成功');
    setAuditSelectedRowKeys([]);
    refreshAuditList();
  };

  const handleBatchReviewOk = async (values: {
    result: string;
    remark?: string;
  }) => {
    const ids = reviewSelectedRowKeys.map(k => Number(k));
    const res = await apiBatchSubmitILCDReview({
      ids,
      reviewOpinion: Number(values.result),
      reviewRemark: values.remark,
    });
    if (res?.data?.code !== 200) {
      Toast('error', res?.data?.msg || '批量复核失败');
      throw new Error(res?.data?.msg || '批量复核失败');
    }
    Toast('success', res?.data?.msg || '批量复核成功');
    setReviewSelectedRowKeys([]);
    refreshReviewList();
  };

  return (
    <div className={styles.wrapper}>
      <Tabs
        activeKey={activeTab}
        onChange={key => {
          setActiveTab(key);
          handleReset();
        }}
        tabBarStyle={{ marginBottom: 0 }}
        items={[
          { key: 'audit', label: '审核列表' },
          { key: 'review', label: '复核列表' },
        ]}
      />
      <div className={styles.searchBar}>
        <div className={styles.searchItem}>
          <label>提交编号</label>
          <Input
            placeholder='请输入'
            className={styles.searchInput}
            value={searchForm.submitNo}
            onChange={e =>
              setSearchForm(prev => ({ ...prev, submitNo: e.target.value }))
            }
            allowClear
          />
        </div>
        <div className={styles.searchItem}>
          <label>因子名称</label>
          <Input
            placeholder='请输入'
            className={styles.searchInput}
            value={searchForm.factorName}
            onChange={e =>
              setSearchForm(prev => ({ ...prev, factorName: e.target.value }))
            }
            allowClear
          />
        </div>
        <div className={styles.searchItem}>
          <label>审核状态</label>
          <Select
            className={styles.searchSelect}
            placeholder='请选择'
            value={searchForm.reviewStatus ?? undefined}
            onChange={val =>
              setSearchForm(prev => ({
                ...prev,
                reviewStatus: val ?? undefined,
              }))
            }
            options={
              activeTab === 'audit'
                ? AUDIT_STATUS_OPTIONS
                : REVIEW_STATUS_OPTIONS
            }
            allowClear
          />
        </div>
        <div className={styles.searchItem}>
          <label>提交单位</label>
          <Input
            placeholder='请输入'
            className={styles.searchInput}
            value={searchForm.submitUnit}
            onChange={e =>
              setSearchForm(prev => ({ ...prev, submitUnit: e.target.value }))
            }
            allowClear
          />
        </div>
        <div className={styles.searchBtns}>
          <Button icon={<SearchOutlined />} onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </div>
      </div>
      <div className={styles.tableWrapper}>
        {activeTab === 'audit' && (
          <>
            <div className={styles.tableToolbar}>
              <Permission flag='emission:ILCDFactor:fBatchAudit'>
                <Button
                  type='primary'
                  disabled={auditSelectedRowKeys.length === 0}
                  onClick={() => auditBatchModalRef.current?.open()}
                >
                  批量审核
                </Button>
              </Permission>
            </div>
            <Table<IlcdReview>
              rowKey='id'
              rowSelection={{
                preserveSelectedRowKeys: true,
                selectedRowKeys: auditSelectedRowKeys,
                onChange: setAuditSelectedRowKeys,
                getCheckboxProps: record => ({
                  disabled: !isAuditListRowSelectable(record),
                }),
              }}
              columns={auditColumns({
                onDetail: record =>
                  history.push(
                    `${RouteMaps.ilcdFactorReviewDetail}?id=${record.id}&type=audit`,
                  ),
                onAudit: record =>
                  history.push(
                    `${RouteMaps.ilcdFactorReviewDetail}?id=${record.id}&type=auditOp`,
                  ),
              })}
              dataSource={auditList}
              loading={auditLoading}
              pagination={{
                ...auditTableParams.pagination,
                total: auditData?.data?.data?.total ?? 0,
                showSizeChanger: true,
                showQuickJumper: true,
              }}
              onChange={handleAuditTableChange}
              scroll={{ x: 1800 }}
            />
          </>
        )}
        {activeTab === 'review' && (
          <>
            <div className={styles.tableToolbar}>
              <Permission flag='emission:ILCDFactor:sBatchAudit'>
                <Button
                  type='primary'
                  disabled={reviewSelectedRowKeys.length === 0}
                  onClick={() => reviewBatchModalRef.current?.open()}
                >
                  批量审核
                </Button>
              </Permission>
            </div>
            <Table<IlcdReview>
              rowKey='id'
              rowSelection={{
                preserveSelectedRowKeys: true,
                selectedRowKeys: reviewSelectedRowKeys,
                onChange: setReviewSelectedRowKeys,
                getCheckboxProps: record => ({
                  disabled: !isReviewListRowSelectable(record),
                }),
              }}
              columns={reviewColumns({
                onDetail: record =>
                  history.push(
                    `${RouteMaps.ilcdFactorReviewDetail}?id=${record.id}&type=review`,
                  ),
                onReview: record =>
                  history.push(
                    `${RouteMaps.ilcdFactorReviewDetail}?id=${record.id}&type=reviewOp`,
                  ),
              })}
              dataSource={reviewList}
              loading={reviewLoading}
              pagination={{
                ...reviewTableParams.pagination,
                total: reviewData?.data?.data?.total ?? 0,
                showSizeChanger: true,
                showQuickJumper: true,
              }}
              onChange={handleReviewTableChange}
              scroll={{ x: 1800 }}
            />
          </>
        )}
      </div>
      <AuditModal
        ref={auditBatchModalRef}
        type='audit'
        title='批量审核'
        onOk={handleBatchAuditOk}
      />
      <AuditModal
        ref={reviewBatchModalRef}
        type='review'
        title='批量审核'
        onOk={handleBatchReviewOk}
      />
    </div>
  );
};

export default ILCDFactorReview;
