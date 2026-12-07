import {
  ArrowLeftOutlined,
  BugOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  FileImageOutlined,
  FileTextOutlined,
  GiftOutlined,
  LinkOutlined,
  MailOutlined,
  MessageOutlined,
  SaveOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Descriptions,
  Empty,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Spin,
  Tag,
  Timeline,
  Typography,
} from 'antd';
import classNames from 'classnames';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';

import { downloadFile } from '@/components/DownLoadFile';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  createAgentIssueFeedbackSessionShare,
  getAgentIssueFeedbackDetail,
  getAgentIssueFeedbackFileDownloadUrl,
  handleAgentIssueFeedback,
} from '../service';
import {
  AgentIssueFeedbackDetailData,
  AgentIssueFeedbackFile,
  AgentIssueFeedbackHandlePayload,
  AgentIssueFeedbackItem,
  AgentIssueFeedbackLog,
  AgentIssueFeedbackStatus,
} from '../type';

interface HandleFormValues {
  status?: AgentIssueFeedbackStatus;
  officialReply: string;
}

const FEEDBACK_TYPE_LABEL_MAP: Record<string, string> = {
  feature: '功能建议',
  bug: '报错问题',
};

const STATUS_OPTIONS: { value: AgentIssueFeedbackStatus; label: string }[] = [
  { value: 'pending', label: '待处理' },
  { value: 'adopted', label: '已采纳' },
  { value: 'resolved', label: '已解决' },
  { value: 'not_adopted', label: '未采纳' },
];

const HANDLE_STATUS_OPTIONS: {
  value: AgentIssueFeedbackStatus;
  label: string;
}[] = [
  { value: 'adopted', label: '已采纳' },
  { value: 'resolved', label: '已解决' },
  { value: 'not_adopted', label: '未采纳' },
];

const STATUS_LABEL_MAP: Record<string, string> = STATUS_OPTIONS.reduce(
  (result, item) => ({ ...result, [item.value]: item.label }),
  {},
);

const REWARD_STATUS_LABEL_MAP: Record<string, string> = {
  not_eligible: '未发放',
  pending: '发放中',
  granted: '已发放',
  failed: '发放失败',
};

const EVENT_TYPE_LABEL_MAP: Record<string, string> = {
  submitted: '用户提交反馈',
  handled: 'Boss处理反馈',
  reward_granted: '反馈奖励已发放',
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

const getFileName = (file: AgentIssueFeedbackFile) =>
  file.fileName || file.filename || file.name || file.originalName || '附件';

const getFileUrl = (file: AgentIssueFeedbackFile) =>
  file.downloadUrl || file.fileUrl || file.url || '';

const getFileMime = (file: AgentIssueFeedbackFile) =>
  file.mime || file.mimeType || file.contentType || file.fileType || '';

const isImageFile = (file: AgentIssueFeedbackFile) =>
  getFileMime(file).includes('image') ||
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(getFileName(file));

const isVideoFile = (file: AgentIssueFeedbackFile) =>
  getFileMime(file).includes('video') ||
  /\.(mp4|mov|m4v|webm|avi)$/i.test(getFileName(file));

const getFormValues = (
  feedback?: AgentIssueFeedbackItem,
): HandleFormValues => ({
  status:
    feedback?.status === 'adopted' ||
    feedback?.status === 'resolved' ||
    feedback?.status === 'not_adopted'
      ? (feedback.status as AgentIssueFeedbackStatus)
      : undefined,
  officialReply: feedback?.officialReply || '',
});

const normalizePayload = (
  values: HandleFormValues,
): AgentIssueFeedbackHandlePayload => ({
  status: values.status as AgentIssueFeedbackStatus,
  officialReply: values.officialReply.trim(),
});

const renderFeedbackTypeTag = (feedback?: AgentIssueFeedbackItem) => {
  const type = feedback?.feedbackType || '';
  const isBug = type === 'bug';

  return (
    <Tag
      icon={isBug ? <BugOutlined /> : <MessageOutlined />}
      className={classNames(styles.statusTag, {
        [styles.featureTag]: !isBug,
        [styles.bugTag]: isBug,
      })}
    >
      {feedback?.feedbackTypeName ||
        FEEDBACK_TYPE_LABEL_MAP[type] ||
        type ||
        '-'}
    </Tag>
  );
};

const renderStatusTag = (status?: string, statusName?: string) => {
  const classNameMap: Record<string, string> = {
    pending: styles.pendingTag,
    adopted: styles.adoptedTag,
    resolved: styles.resolvedTag,
    not_adopted: styles.notAdoptedTag,
  };

  return (
    <Tag
      className={classNames(
        styles.statusTag,
        classNameMap[status || ''] || styles.defaultTag,
      )}
    >
      {statusName || STATUS_LABEL_MAP[status || ''] || status || '-'}
    </Tag>
  );
};

const renderRewardText = (
  feedback?: AgentIssueFeedbackItem,
  selectedStatus?: AgentIssueFeedbackStatus | '',
) => {
  const rewardStatus = feedback?.rewardStatus || 'not_eligible';
  const rewardText = REWARD_STATUS_LABEL_MAP[rewardStatus] || rewardStatus;

  if (selectedStatus === 'adopted' || selectedStatus === 'resolved') {
    if (rewardStatus === 'granted') return `${rewardText} 100 积分`;
    if (rewardStatus === 'failed') {
      return `${rewardText}：${feedback?.rewardError || '请稍后重试'}`;
    }
    return '保存后自动发放 100 积分';
  }

  return rewardText;
};

const renderLogTitle = (log: AgentIssueFeedbackLog) =>
  EVENT_TYPE_LABEL_MAP[log.eventType || ''] ||
  log.remark ||
  log.eventType ||
  '-';

const IssueFeedbackDetail: FC = () => {
  const history = useHistory();
  const { feedbackNo } = useParams<{ feedbackNo: string }>();
  const [form] = Form.useForm<HandleFormValues>();
  const [detail, setDetail] = useState<AgentIssueFeedbackDetailData>();
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [downloadLoadingFileId, setDownloadLoadingFileId] = useState('');
  const [sessionShareLoading, setSessionShareLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<
    AgentIssueFeedbackStatus | ''
  >('');

  const feedback = detail?.feedback;
  const decodedFeedbackNo = useMemo(
    () => decodeURIComponent(feedbackNo || ''),
    [feedbackNo],
  );

  const fetchDetail = useCallback(async () => {
    if (!decodedFeedbackNo) return;
    setLoading(true);
    try {
      const { data } = await getAgentIssueFeedbackDetail(decodedFeedbackNo);
      setDetail(data.data || {});
      const nextValues = getFormValues(data.data?.feedback);
      form.setFieldsValue(nextValues);
      setCurrentStatus(nextValues.status || '');
    } catch {
      Toast('error', '获取反馈详情失败');
    } finally {
      setLoading(false);
    }
  }, [decodedFeedbackNo, form]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const goBack = () => {
    history.push(RouteMaps.carbonAgentIssueFeedback);
  };

  const saveFeedback = async (values: HandleFormValues) => {
    if (!decodedFeedbackNo) return;
    setSaveLoading(true);
    try {
      await handleAgentIssueFeedback(
        decodedFeedbackNo,
        normalizePayload(values),
      );
      Toast('success', '保存成功');
      await fetchDetail();
    } catch {
      Toast('error', '保存失败');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleSave = async () => {
    const values = await form.validateFields();

    if (values.status === 'not_adopted') {
      await saveFeedback(values);
      return;
    }

    Modal.confirm({
      title:
        values.status === 'adopted'
          ? '确认采纳并发放 100 积分？'
          : '确认解决并发放 100 积分？',
      content:
        '保存后将同步更新 Agent 端反馈状态，并向用户自动发放 100 积分。积分发放后不可撤回。',
      okText: values.status === 'adopted' ? '确认采纳并发放' : '确认解决并发放',
      cancelText: '取消',
      onOk: () => saveFeedback(values),
    });
  };

  const handleDownloadFile = async (file: AgentIssueFeedbackFile) => {
    const fileId = file.fileId ? String(file.fileId) : '';
    const directUrl = getFileUrl(file);
    const fileName = getFileName(file);

    if (directUrl) {
      downloadFile(fileName, directUrl);
      return;
    }

    if (!fileId) {
      Toast('error', '附件缺少文件标识，无法下载');
      return;
    }

    setDownloadLoadingFileId(fileId);
    try {
      const { data } = await getAgentIssueFeedbackFileDownloadUrl(fileId);
      const downloadUrl = data.data?.downloadUrl;
      if (!downloadUrl) {
        Toast('error', '获取附件下载地址失败');
        return;
      }
      downloadFile(data.data?.filename || fileName, downloadUrl);
    } catch {
      Toast('error', '获取附件下载地址失败');
    } finally {
      setDownloadLoadingFileId('');
    }
  };

  const openSessionShare = async () => {
    if (!decodedFeedbackNo || !feedback) return;

    setSessionShareLoading(true);
    try {
      const { data } = await createAgentIssueFeedbackSessionShare(
        decodedFeedbackNo,
        {
          sessionId: feedback.sessionId || '',
        },
      );
      const shareUrl = data.data?.shareUrl;

      if (!shareUrl) {
        Toast('error', '获取会话分享地址失败');
        return;
      }

      window.open(shareUrl, '_blank', 'noopener noreferrer');
    } catch {
      Toast('error', '获取会话分享地址失败');
    } finally {
      setSessionShareLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <Button
            type='link'
            icon={<ArrowLeftOutlined />}
            className={styles.backLink}
            onClick={goBack}
          >
            返回反馈列表
          </Button>
          <h1 className={styles.title}>反馈详情</h1>
          <p className={styles.description}>
            查看完整反馈信息并更新处理状态、积分发放结果与用户答复。
          </p>
        </div>
        <div className={styles.heroMeta}>
          {renderStatusTag(feedback?.status, feedback?.statusName)}
          <span>提交于 {formatValue(feedback?.createTime)}</span>
        </div>
      </div>

      <Spin spinning={loading}>
        {feedback ? (
          <div className={styles.layout}>
            <div>
              <div className={styles.card}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    <UserOutlined />
                    反馈人信息
                  </h2>
                  <span className={styles.feedbackNo}>
                    {formatValue(feedback.feedbackNo)}
                  </span>
                </div>
                <Descriptions
                  bordered
                  size='small'
                  column={3}
                  className={styles.descriptions}
                >
                  <Descriptions.Item label='反馈人'>
                    {formatValue(feedback.userName)}
                  </Descriptions.Item>
                  <Descriptions.Item label='所属组织'>
                    {formatValue(feedback.companyName)}
                  </Descriptions.Item>
                  <Descriptions.Item label='账号信息'>
                    {formatValue(feedback.userMobile || feedback.userEmail)}
                  </Descriptions.Item>
                  <Descriptions.Item label='用户ID'>
                    {formatValue(feedback.userId)}
                  </Descriptions.Item>
                  <Descriptions.Item label='企业ID'>
                    {formatValue(feedback.companyId)}
                  </Descriptions.Item>
                  <Descriptions.Item label='联系邮箱'>
                    <Space size={6}>
                      <MailOutlined />
                      {formatValue(feedback.contactEmail)}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label='来源页面' span={2}>
                    {formatValue(feedback.sourcePath)}
                  </Descriptions.Item>
                  <Descriptions.Item label='提交来源'>
                    {formatValue(feedback.source)}
                  </Descriptions.Item>
                </Descriptions>
              </div>

              <div className={styles.card}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    <FileTextOutlined />
                    反馈内容
                  </h2>
                  <span className={styles.sectionHint}>
                    {formatValue(feedback.createTime)}
                  </span>
                </div>

                <div className={styles.feedbackOverview}>
                  <div className={styles.feedbackTags}>
                    {renderFeedbackTypeTag(feedback)}
                    <Tag className={styles.categoryTag}>
                      {feedback.categoryName || feedback.categoryCode || '-'}
                    </Tag>
                  </div>

                  {feedback.sessionId || feedback.sessionTitle ? (
                    <button
                      type='button'
                      className={styles.sessionBox}
                      disabled={sessionShareLoading}
                      onClick={openSessionShare}
                    >
                      <LinkOutlined />
                      <span>关联会话</span>
                      <strong>
                        {feedback.sessionTitle || feedback.sessionId || '-'}
                      </strong>
                      <span className={styles.sessionAction}>
                        {sessionShareLoading ? '打开中...' : '查看'}
                      </span>
                    </button>
                  ) : null}

                  <Typography.Paragraph className={styles.contentText}>
                    {formatValue(feedback.content)}
                  </Typography.Paragraph>
                </div>
              </div>

              <div className={styles.card}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    <FileImageOutlined />
                    附件
                  </h2>
                  <span className={styles.sectionHint}>
                    {detail.files?.length || feedback.fileCount || 0} 个附件
                  </span>
                </div>

                {detail.files?.length ? (
                  <div className={styles.fileGrid}>
                    {detail.files.map((file, index) => {
                      const fileUrl = getFileUrl(file);
                      const fileName = getFileName(file);
                      const isImage = isImageFile(file);
                      const isVideo = isVideoFile(file);
                      let filePreview = <FileTextOutlined />;
                      if (isVideo) {
                        filePreview = <VideoCameraOutlined />;
                      }
                      if (isImage && fileUrl) {
                        filePreview = <img src={fileUrl} alt={fileName} />;
                      }

                      return (
                        <div
                          className={styles.fileItem}
                          key={file.fileId || file.id || fileUrl || index}
                        >
                          <div className={styles.filePreview}>
                            {filePreview}
                          </div>
                          <div className={styles.fileInfo}>
                            <div className={styles.fileName}>{fileName}</div>
                            <div className={styles.fileMeta}>
                              {getFileMime(file) || '-'} ·{' '}
                              {formatFileSize(file.size || file.fileSize)}
                            </div>
                          </div>
                          <Button
                            icon={<DownloadOutlined />}
                            disabled={!fileUrl && !file.fileId}
                            loading={
                              Boolean(file.fileId) &&
                              downloadLoadingFileId === String(file.fileId)
                            }
                            onClick={() => handleDownloadFile(file)}
                          >
                            下载
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className={styles.emptyWrap}>
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  </div>
                )}
              </div>

              <div className={styles.card}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>
                    <ClockCircleOutlined />
                    处理记录
                  </h2>
                  <span className={styles.sectionHint}>
                    {detail.logs?.length || 0} 条
                  </span>
                </div>

                {detail.logs?.length ? (
                  <Timeline className={styles.timeline}>
                    {detail.logs.map((log, index) => (
                      <Timeline.Item
                        key={log.id || log.createTime || index}
                        color={
                          log.eventType === 'reward_granted' ? 'green' : 'blue'
                        }
                      >
                        <div className={styles.logStep}>
                          {renderLogTitle(log)}
                        </div>
                        <div className={styles.logContent}>
                          {log.fromStatus || '-'} → {log.toStatus || '-'}
                          {log.replySnapshot
                            ? `；答复：${log.replySnapshot}`
                            : ''}
                        </div>
                        <div className={styles.logMeta}>
                          {formatValue(log.operatorName)} ·{' '}
                          {formatValue(log.createTime)}
                        </div>
                        <div className={styles.logMeta}>
                          奖励状态：
                          {REWARD_STATUS_LABEL_MAP[log.rewardStatus || ''] ||
                            log.rewardStatus ||
                            '-'}
                          {typeof log.rewardPoints === 'number'
                            ? `，${log.rewardPoints} 积分`
                            : ''}
                        </div>
                      </Timeline.Item>
                    ))}
                  </Timeline>
                ) : (
                  <div className={styles.emptyWrap}>
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  </div>
                )}
              </div>
            </div>

            <div className={styles.handleCard}>
              <div className={styles.handleHeader}>
                <div>
                  <h2 className={styles.sectionTitle}>处理与答复</h2>
                  <p>采纳或解决都会自动发放 100 积分并同步给用户。</p>
                </div>
                <GiftOutlined />
              </div>

              <Form<HandleFormValues>
                form={form}
                layout='vertical'
                onValuesChange={(_, allValues) => {
                  if (allValues.status) setCurrentStatus(allValues.status);
                }}
              >
                <Form.Item
                  label='反馈状态'
                  name='status'
                  rules={[{ required: true, message: '请选择反馈状态' }]}
                >
                  <Select
                    options={HANDLE_STATUS_OPTIONS}
                    placeholder='请选择'
                  />
                </Form.Item>

                {(currentStatus === 'adopted' ||
                  currentStatus === 'resolved') && (
                  <>
                    <div className={styles.rewardBox}>
                      <div className={styles.rewardLabel}>积分发放结果</div>
                      <strong>
                        {renderRewardText(feedback, currentStatus)}
                      </strong>
                      {feedback.rewardRecordId ? (
                        <span>流水ID：{feedback.rewardRecordId}</span>
                      ) : null}
                    </div>

                    <Alert
                      showIcon
                      type='info'
                      className={styles.rewardAlert}
                      message='保存后将自动发放 100 积分'
                    />
                  </>
                )}

                <Form.Item
                  label='反馈答复'
                  name='officialReply'
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: '请输入反馈答复',
                    },
                  ]}
                >
                  <Input.TextArea
                    rows={8}
                    showCount
                    maxLength={500}
                    placeholder='请输入面向用户的处理结果或补充说明'
                  />
                </Form.Item>

                <Button
                  block
                  type='primary'
                  icon={<SaveOutlined />}
                  loading={saveLoading}
                  className={styles.primaryButton}
                  onClick={handleSave}
                >
                  保存处理结果
                </Button>
              </Form>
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

export default IssueFeedbackDetail;
