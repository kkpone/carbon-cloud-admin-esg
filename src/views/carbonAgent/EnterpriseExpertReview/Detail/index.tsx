import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  LinkOutlined,
  PlusOutlined,
  SaveOutlined,
  SendOutlined,
} from '@ant-design/icons';
import {
  Button,
  Empty,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Spin,
  Tag,
  Timeline,
} from 'antd';
import classNames from 'classnames';
import { FC, useCallback, useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';

import { downloadFile } from '@/components/DownLoadFile';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  completeEnterpriseExpertReview,
  getEnterpriseExpertReviewDetail,
  saveEnterpriseExpertReviewDraft,
} from '../service';
import {
  EnterpriseExpertReviewItem,
  EnterpriseExpertReviewSubmitIssue,
  EnterpriseExpertReviewSubmitPayload,
  ReviewStatus,
  Severity,
} from '../type';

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

const SEVERITY_OPTIONS: { value: Severity; label: string }[] = [
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
];

const MODULE_OPTIONS = [
  { value: '核算边界', label: '核算边界' },
  { value: '排放源识别', label: '排放源识别' },
  { value: '活动数据与凭证', label: '活动数据与凭证' },
  { value: '排放因子', label: '排放因子' },
  { value: 'Scope 3 分类', label: 'Scope 3 分类' },
  { value: '数据质量与异常', label: '数据质量与异常' },
  { value: '其他', label: '其他' },
] as const;

const SEVERITY_CONFIG: Record<Severity, { label: string; className: string }> =
  {
    high: { label: '高', className: styles.severityHigh },
    medium: { label: '中', className: styles.severityMedium },
    low: { label: '低', className: styles.severityLow },
  };

const formatValue = (value?: string | number | null) => {
  if (value === 0) return '0';
  return value || '-';
};

const formatFileSize = (size?: number) => {
  if (typeof size !== 'number') return '-';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

const getTaskTitle = (detail?: EnterpriseExpertReviewItem) =>
  detail?.accountName || detail?.productName || detail?.reviewNo || '-';

const getModuleLabel = (moduleName?: string) =>
  MODULE_OPTIONS.find(item => item.value === moduleName)?.label ||
  moduleName ||
  '-';

const getFormValues = (
  detail?: EnterpriseExpertReviewItem,
): EnterpriseExpertReviewSubmitPayload => ({
  expertOpinion: detail?.expertOpinion,
  internalRemark: detail?.internalRemark,
  issues: (detail?.issues || []).map((issue, index) => ({
    moduleName: issue.moduleName?.trim(),
    severity: issue.severity,
    issue: issue.issue,
    suggestion: issue.suggestion,
    sortNo: issue.sortNo || index + 1,
  })),
});

const normalizePayload = (
  values: EnterpriseExpertReviewSubmitPayload,
): EnterpriseExpertReviewSubmitPayload => ({
  expertOpinion: values.expertOpinion?.trim(),
  internalRemark: values.internalRemark?.trim(),
  issues: (values.issues || []).map((issue, index) => ({
    moduleName: issue.moduleName?.trim(),
    severity: issue.severity,
    issue: issue.issue?.trim(),
    suggestion: issue.suggestion?.trim(),
    sortNo: issue.sortNo || index + 1,
  })),
});

const renderStatusTag = (detail?: EnterpriseExpertReviewItem) => {
  const config = STATUS_CONFIG[detail?.status as ReviewStatus];

  return (
    <Tag
      icon={config?.icon || <FileTextOutlined />}
      className={classNames(
        styles.statusTag,
        config?.className || styles.tagDefault,
      )}
    >
      {detail?.statusName || config?.label || '-'}
    </Tag>
  );
};

const renderSeverityTag = (severity?: string) => {
  const config = SEVERITY_CONFIG[severity as Severity];

  return (
    <Tag className={classNames(styles.statusTag, config?.className)}>
      {config?.label || severity || '-'}
    </Tag>
  );
};

const EnterpriseExpertReviewDetail: FC = () => {
  const history = useHistory();
  const { reviewId } = useParams<{ reviewId: string }>();
  const [form] = Form.useForm<EnterpriseExpertReviewSubmitPayload>();
  const [detail, setDetail] = useState<EnterpriseExpertReviewItem>();
  const [loading, setLoading] = useState(false);
  const [draftLoading, setDraftLoading] = useState(false);
  const [completeLoading, setCompleteLoading] = useState(false);

  const id = Number(reviewId);
  const canEdit = detail?.status !== 'completed';

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const { data } = await getEnterpriseExpertReviewDetail(id);
      setDetail(data.data);
      form.setFieldsValue(getFormValues(data.data));
    } catch {
      Toast('error', '获取详情失败');
    } finally {
      setLoading(false);
    }
  }, [form, id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const goBack = () => {
    history.push(RouteMaps.carbonAgentEnterpriseExpertReview);
  };

  const handleSaveDraft = async () => {
    if (!id) return;

    setDraftLoading(true);
    try {
      const values = form.getFieldsValue(true);
      const { data } = await saveEnterpriseExpertReviewDraft(
        id,
        normalizePayload(values),
      );

      setDetail(data.data);
      form.setFieldsValue(getFormValues(data.data));
      Toast('success', '保存成功');
    } catch {
      Toast('error', '保存失败');
    } finally {
      setDraftLoading(false);
    }
  };

  const handleCompleteReview = async () => {
    if (!id) return;

    setCompleteLoading(true);
    try {
      const values = await form.validateFields();
      const { data } = await completeEnterpriseExpertReview(
        id,
        normalizePayload(values),
      );

      setDetail(data.data);
      form.setFieldsValue(getFormValues(data.data));
      Toast('success', '提交成功');
    } catch (error) {
      if ((error as { errorFields?: unknown[] })?.errorFields) {
        throw error;
      }
      Toast('error', '提交失败');
      throw error;
    } finally {
      setCompleteLoading(false);
    }
  };

  const confirmCompleteReview = () => {
    Modal.confirm({
      title: '提交专家复核意见',
      content: '确认提交当前专家复核意见？',
      okText: '提交',
      cancelText: '取消',
      onOk: handleCompleteReview,
    });
  };

  const openAccountDetail = () => {
    if (!detail?.reportId) return;

    const { companyId, orgId, period } = detail.snapshotData?.authSnap || {};
    if (!companyId || !orgId || !period) {
      Toast('error', '核算快照信息不完整，暂时无法查看核算');
      return;
    }

    const params = new URLSearchParams({
      companyId: `${companyId}`,
      reportId: `${detail.reportId}`,
      orgId: `${orgId}`,
      year: `${period}`,
    });

    window.open(
      `${
        import.meta.env.REACT_APP_SAAS_URL
      }/enterpriseCarbonAccounting/share?${params.toString()}`,
      '_blank',
      'noopener noreferrer',
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <div className={styles.eyebrow}>碳云 AI agent</div>
          <h1 className={styles.title}>企业碳复核任务详情</h1>
          <p className={styles.description}>
            查看用户提交信息、附件材料、问题建议和完整步骤日志。
          </p>
        </div>
        <Button
          icon={<ArrowLeftOutlined />}
          className={styles.backButton}
          onClick={goBack}
        >
          返回任务列表
        </Button>
      </div>

      <Spin spinning={loading}>
        {detail ? (
          <div className={styles.layout}>
            <div>
              <div className={styles.card}>
                <div className={styles.taskHeader}>
                  <div>
                    <div className={styles.reviewNo}>
                      {formatValue(detail.reviewNo)}
                    </div>
                    <h2 className={styles.taskTitle}>{getTaskTitle(detail)}</h2>
                  </div>
                  {renderStatusTag(detail)}
                </div>

                <div className={styles.metaGrid}>
                  <div className={styles.metaItem}>
                    <div className={styles.metaLabel}>核算企业</div>
                    <div className={styles.metaValue}>
                      {formatValue(detail.companyName)}
                    </div>
                  </div>
                  <div className={styles.metaItem}>
                    <div className={styles.metaLabel}>申请人</div>
                    <div className={styles.metaValue}>
                      {formatValue(detail.userName)}
                    </div>
                  </div>
                  <div className={styles.metaItem}>
                    <div className={styles.metaLabel}>提交时间</div>
                    <div className={styles.metaValue}>
                      {formatValue(detail.createTime)}
                    </div>
                  </div>
                  <div className={styles.metaItem}>
                    <div className={styles.metaLabel}>核算周期</div>
                    <div className={styles.metaValue}>
                      {formatValue(detail.periodName)}
                    </div>
                  </div>
                  <div className={styles.metaItem}>
                    <div className={styles.metaLabel}>核算标准</div>
                    <div className={styles.metaValue}>
                      {formatValue(detail.standardName)}
                    </div>
                  </div>
                  <div className={styles.metaItem}>
                    <div className={styles.metaLabel}>核算主体</div>
                    <div className={styles.metaValue}>
                      {formatValue(detail.accountScope)}
                    </div>
                  </div>
                </div>

                <div className={styles.purpose}>
                  <div className={styles.metaLabel}>复核目的</div>
                  {detail.reviewPurpose || '-'}
                </div>

                <Space className={styles.enterpriseActions}>
                  <Button
                    type='primary'
                    disabled={!detail.reportId}
                    onClick={openAccountDetail}
                  >
                    查看核算
                  </Button>
                  <Button
                    disabled={!detail.reportUrl}
                    onClick={() =>
                      detail.reportUrl &&
                      downloadFile(
                        detail.reportFileName || '企业碳复核报告',
                        detail.reportUrl,
                      )
                    }
                  >
                    查看报告
                  </Button>
                </Space>
              </div>

              <div className={styles.card}>
                <div className={styles.sectionHeader}>
                  <h3 className={styles.sectionTitle}>用户上传附件</h3>
                  <span className={styles.sectionHint}>
                    {detail.files?.length || 0} 个附件
                  </span>
                </div>
                {detail.files?.length ? (
                  <div className={styles.fileList}>
                    {detail.files.map((file, index) => (
                      <div
                        className={styles.fileItem}
                        key={file.fileId || file.downloadUrl || index}
                      >
                        <Space size={10}>
                          <LinkOutlined />
                          <div>
                            <div className={styles.fileName}>
                              {file.filename || '-'}
                            </div>
                            <div className={styles.fileMeta}>
                              {file.mime || '-'} · {formatFileSize(file.size)} ·{' '}
                              {file.createTime || '-'}
                            </div>
                          </div>
                        </Space>
                        <Button
                          icon={<DownloadOutlined />}
                          disabled={!file.downloadUrl}
                          onClick={() =>
                            file.downloadUrl &&
                            downloadFile(file.filename || '', file.downloadUrl)
                          }
                        >
                          查看
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.emptyWrap}>
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  </div>
                )}
              </div>

              <Form form={form} layout='vertical'>
                <Form.List
                  name='issues'
                  rules={[
                    {
                      validator: async (
                        _,
                        issues?: EnterpriseExpertReviewSubmitIssue[],
                      ) => {
                        if (!issues?.length) {
                          throw new Error('请至少添加一条问题与建议');
                        }
                      },
                    },
                  ]}
                >
                  {(fields, { add, remove }, { errors }) => (
                    <div className={styles.card}>
                      <div className={styles.sectionHeader}>
                        <h3 className={styles.sectionTitle}>问题与建议</h3>
                        {canEdit && (
                          <Button
                            icon={<PlusOutlined />}
                            className={styles.addIssue}
                            onClick={() =>
                              add({
                                severity: 'medium',
                                sortNo: fields.length + 1,
                              })
                            }
                          >
                            新增问题
                          </Button>
                        )}
                      </div>

                      <div className={styles.issueTable}>
                        <div className={styles.issueHeader}>
                          <div className={styles.issueCell}>模块</div>
                          <div className={styles.issueCell}>级别</div>
                          <div className={styles.issueCell}>问题</div>
                          <div className={styles.issueCell}>建议</div>
                          <div className={styles.issueCell} />
                        </div>
                        {fields.length ? (
                          fields.map(field => (
                            <div className={styles.issueRow} key={field.key}>
                              <div className={styles.issueCell}>
                                <Form.Item
                                  name={[field.name, 'moduleName']}
                                  rules={[
                                    { required: true, message: '请选择模块' },
                                  ]}
                                >
                                  {canEdit ? (
                                    <Select
                                      options={[...MODULE_OPTIONS]}
                                      placeholder='请选择模块'
                                    />
                                  ) : (
                                    getModuleLabel(
                                      form.getFieldValue([
                                        'issues',
                                        field.name,
                                        'moduleName',
                                      ]),
                                    )
                                  )}
                                </Form.Item>
                              </div>
                              <div className={styles.issueCell}>
                                <Form.Item
                                  name={[field.name, 'severity']}
                                  rules={[
                                    { required: true, message: '请选择级别' },
                                  ]}
                                >
                                  {canEdit ? (
                                    <Select
                                      options={SEVERITY_OPTIONS}
                                      placeholder='级别'
                                    />
                                  ) : (
                                    renderSeverityTag(
                                      form.getFieldValue([
                                        'issues',
                                        field.name,
                                        'severity',
                                      ]),
                                    )
                                  )}
                                </Form.Item>
                              </div>
                              <div className={styles.issueCell}>
                                <Form.Item
                                  name={[field.name, 'issue']}
                                  rules={[
                                    { required: true, message: '请输入问题' },
                                  ]}
                                >
                                  <Input.TextArea
                                    autoSize
                                    maxLength={200}
                                    bordered={canEdit}
                                    disabled={!canEdit}
                                    placeholder='问题'
                                  />
                                </Form.Item>
                              </div>
                              <div className={styles.issueCell}>
                                <Form.Item
                                  name={[field.name, 'suggestion']}
                                  rules={[
                                    { required: true, message: '请输入建议' },
                                  ]}
                                >
                                  <Input.TextArea
                                    autoSize
                                    maxLength={200}
                                    bordered={canEdit}
                                    disabled={!canEdit}
                                    placeholder='建议'
                                  />
                                </Form.Item>
                              </div>
                              <div
                                className={classNames(
                                  styles.issueCell,
                                  styles.issueActions,
                                )}
                              >
                                {canEdit && (
                                  <Button
                                    type='text'
                                    icon={<DeleteOutlined />}
                                    onClick={() => remove(field.name)}
                                  />
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className={styles.emptyWrap}>
                            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                          </div>
                        )}
                      </div>
                      <div className={styles.issueListError}>
                        <Form.ErrorList errors={errors} />
                      </div>
                    </div>
                  )}
                </Form.List>

                <div className={styles.card}>
                  <div className={styles.opinionHeader}>
                    <h3 className={styles.sectionTitle}>专家意见</h3>
                    <span className={styles.autoSave}>草稿手动保存</span>
                  </div>
                  <Form.Item
                    label='返回给用户的总意见'
                    name='expertOpinion'
                    rules={[{ required: true, message: '请输入专家意见' }]}
                  >
                    <Input.TextArea
                      rows={6}
                      showCount
                      maxLength={1000}
                      disabled={!canEdit}
                      placeholder='请输入专家复核意见'
                    />
                  </Form.Item>
                  <Form.Item label='内部备注' name='internalRemark'>
                    <Input.TextArea
                      rows={6}
                      showCount
                      maxLength={1000}
                      disabled={!canEdit}
                      placeholder='仅专家与运营可见，可记录沟通、凭证缺口或复核依据。'
                    />
                  </Form.Item>
                  <div className={styles.actions}>
                    <Button onClick={goBack}>返回</Button>
                    <Button
                      icon={<SaveOutlined />}
                      loading={draftLoading}
                      disabled={!canEdit}
                      onClick={handleSaveDraft}
                    >
                      保存草稿
                    </Button>
                    <Button
                      type='primary'
                      icon={<SendOutlined />}
                      className={styles.primaryAction}
                      loading={completeLoading}
                      disabled={!canEdit}
                      onClick={confirmCompleteReview}
                    >
                      提交复核意见
                    </Button>
                  </div>
                </div>
              </Form>
            </div>

            <div className={styles.logsCard}>
              <div className={styles.logsHeader}>
                <span className={styles.logTitle}>步骤日志</span>
                <span className={styles.logCount}>
                  {detail.logs?.length || 0} 条
                </span>
              </div>
              {detail.logs?.length ? (
                <Timeline>
                  {detail.logs.map((log, index) => (
                    <Timeline.Item
                      key={log.logId || log.createTime || index}
                      color={
                        log.actionCode === 'supplement' ? 'orange' : 'green'
                      }
                    >
                      <div className={styles.logStep}>
                        {log.stepName || log.actionName || '-'}
                      </div>
                      <div className={styles.logContent}>
                        {log.content || log.remark || '-'}
                      </div>
                      <div className={styles.logMeta}>
                        {log.createTime || '-'} · {log.operatorName || '-'}
                      </div>
                    </Timeline.Item>
                  ))}
                </Timeline>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}
            </div>
          </div>
        ) : (
          <div className={styles.card}>
            <Empty />
          </div>
        )}
      </Spin>
    </div>
  );
};

export default EnterpriseExpertReviewDetail;
