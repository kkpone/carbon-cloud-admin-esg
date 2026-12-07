import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  FileProtectOutlined,
  LinkOutlined,
  UploadOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Button, Empty, Input, Modal, Spin, Tag, Timeline } from 'antd';
import html2canvas from 'html2canvas';
import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';

import { RouteMaps } from '@/router';
import Permission from '@/utils/permission';
import { getSaaSAccountInfoUrl } from '@/utils';
import { Toast } from '@/utils/verifty';

import CertificateArtwork, {
  CERTIFICATE_CANVAS_HEIGHT,
  CERTIFICATE_CANVAS_WIDTH,
} from './CertificateArtwork';
import { canvasToPdfFile } from './canvasPdf';
import styles from './index.module.less';
import {
  approveAgentCertificate,
  completeAgentCertificateFinance,
  getAgentCertificateDetail,
  prepareAgentCertificateApproval,
  rejectAgentCertificate,
} from '../service';
import {
  AgentCertificateAuditRecord,
  AgentCertificateApplication,
  AgentCertificateStatus,
  AgentCertificateVersion,
} from '../type';

const STATUS_META: Record<
  AgentCertificateStatus,
  { className: string; icon: JSX.Element; label: string }
> = {
  pending_consult_review: {
    className: styles.statusPending,
    icon: <ClockCircleOutlined />,
    label: '待咨询审核',
  },
  pending_finance_seal: {
    className: styles.statusPending,
    icon: <ClockCircleOutlined />,
    label: '待财务用章',
  },
  consult_rejected: {
    className: styles.statusRejected,
    icon: <WarningOutlined />,
    label: '未通过',
  },
  approved: {
    className: styles.statusApproved,
    icon: <CheckCircleOutlined />,
    label: '已通过',
  },
};

const displayValue = (value?: string | number | null) =>
  value === undefined || value === null || value === '' ? '-' : value;

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const inlineCertificateImages = async (container: HTMLElement) => {
  const images = Array.from(
    container.querySelectorAll<SVGImageElement>('svg image'),
  );

  await Promise.all(
    images.map(async image => {
      const href =
        image.getAttribute('href') ||
        image.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      if (!href || href.startsWith('data:')) return;

      const response = await fetch(href);
      if (!response.ok) {
        throw new Error(`证书图片加载失败（${response.status}）`);
      }
      image.setAttribute('href', await blobToDataUrl(await response.blob()));
    }),
  );
};

const getStatusTag = (detail: AgentCertificateApplication) => {
  const meta = STATUS_META[detail.status as AgentCertificateStatus];

  return (
    <Tag
      icon={meta?.icon}
      className={`${styles.statusTag} ${meta?.className || ''}`}
    >
      {detail.statusName || meta?.label || '-'}
    </Tag>
  );
};

const getRecordColor = (record: AgentCertificateVersion) => {
  if (record.status === 'approved') return 'green';
  if (record.status === 'consult_rejected') return 'red';
  return 'blue';
};

const getAuditRecordColor = (record: AgentCertificateAuditRecord) => {
  if (record.actionCode === 'FINANCE_COMPLETE') return 'green';
  if (record.actionCode === 'CONSULT_REJECT') return 'red';
  return 'blue';
};

const CertificateReviewDetail: FC = () => {
  const history = useHistory();
  const { applicationId } = useParams<{ applicationId: string }>();
  const numericApplicationId = Number(applicationId);
  const [detail, setDetail] = useState<AgentCertificateApplication>();
  const [loading, setLoading] = useState(false);
  const [auditLoading, setAuditLoading] = useState(false);
  const [certificateLoading, setCertificateLoading] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const artifactRef = useRef<HTMLDivElement>(null);
  const financeFileInputRef = useRef<HTMLInputElement>(null);

  const loadDetail = useCallback(async () => {
    if (!Number.isFinite(numericApplicationId)) return;
    setLoading(true);
    try {
      const { data } = await getAgentCertificateDetail(numericApplicationId);
      setDetail(data.data);
    } finally {
      setLoading(false);
    }
  }, [numericApplicationId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const periodText = useMemo(
    () =>
      detail
        ? `${displayValue(detail.accountingStartDate)} 至 ${displayValue(
            detail.accountingEndDate,
          )}`
        : '-',
    [detail],
  );

  const records = detail?.records || [];
  const auditRecords = detail?.auditRecords || [];
  const canConsultAudit = detail?.status === 'pending_consult_review';
  const canFinanceAudit = detail?.status === 'pending_finance_seal';

  const goBack = () => history.push(RouteMaps.carbonAgentCertificateReview);

  const openSnapshot = () => {
    if (!detail?.currentSnapAccountId) {
      Toast('error', '核算快照信息不完整，暂时无法查看模型');
      return;
    }
    window.open(
      getSaaSAccountInfoUrl(detail.currentSnapAccountId),
      '_blank',
      'noopener noreferrer',
    );
  };

  const handleReject = async () => {
    const reason = rejectReason.trim();

    if (!reason) {
      Toast('error', '请填写审核不通过原因');
      return;
    }
    setAuditLoading(true);
    try {
      const { data } = await rejectAgentCertificate(
        numericApplicationId,
        detail?.currentVersion || 1,
        reason,
      );
      setDetail(data.data);
      setRejectOpen(false);
      setRejectReason('');
      Toast('success', '已驳回并通知申请人');
    } finally {
      setAuditLoading(false);
    }
  };

  const waitForPaint = () =>
    new Promise<void>(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });

  const exportUnsignedCertificatePdf = async (
    prepared: AgentCertificateApplication,
  ) => {
    setDetail(prepared);
    await waitForPaint();
    if (!artifactRef.current) {
      throw new Error('证书模板尚未完成渲染');
    }

    await Promise.all([
      inlineCertificateImages(artifactRef.current),
      document.fonts?.ready,
    ]);
    await waitForPaint();

    const canvas = await html2canvas(artifactRef.current, {
      backgroundColor: '#ffffff',
      height: CERTIFICATE_CANVAS_HEIGHT,
      logging: false,
      scale: 2,
      useCORS: true,
      width: CERTIFICATE_CANVAS_WIDTH,
    });
    return canvasToPdfFile(
      canvas,
      `${prepared.applicationNo || `certificate-${prepared.id}`}-v${
        prepared.currentVersion || 1
      }-unsigned.pdf`,
    );
  };

  const approve = async () => {
    setAuditLoading(true);
    try {
      const preparedResponse = await prepareAgentCertificateApproval(
        numericApplicationId,
      );
      const prepared = preparedResponse.data.data;
      const unsignedCertificate = await exportUnsignedCertificatePdf(prepared);
      const { data } = await approveAgentCertificate(
        numericApplicationId,
        prepared.currentVersion || 1,
        unsignedCertificate,
      );
      setDetail(data.data);
      Toast('success', '咨询审核通过，未盖章证书已生成，已通知财务处理');
    } catch (error) {
      const message = (error as Error)?.message;
      if (message) Toast('error', message);
      throw error;
    } finally {
      setAuditLoading(false);
    }
  };

  const confirmApprove = () => {
    Modal.confirm({
      title: '确认审核通过',
      content: '通过后将生成未盖章 PDF 并进入财务用章流程，是否继续？',
      okText: '确认通过',
      cancelText: '取消',
      onOk: approve,
    });
  };

  const downloadUnsignedCertificate = async () => {
    if (!detail) return;

    setCertificateLoading(true);
    try {
      const certificate = await exportUnsignedCertificatePdf(detail);
      const certificateUrl = URL.createObjectURL(certificate);
      const link = document.createElement('a');
      link.href = certificateUrl;
      link.download = certificate.name;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(certificateUrl), 60_000);
    } catch (error) {
      Toast('error', (error as Error)?.message || '未盖章证书生成失败');
    } finally {
      setCertificateLoading(false);
    }
  };

  const validateFinanceFile = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !['pdf', 'png', 'jpg', 'jpeg'].includes(extension)) {
      Toast('error', '请上传 PDF、PNG、JPG 或 JPEG 格式的盖章证书');
      return false;
    }
    if (file.size > 20 * 1024 * 1024) {
      Toast('error', '盖章证书不能超过 20MB');
      return false;
    }
    return true;
  };

  const completeFinance = async (file: File) => {
    if (!detail || !validateFinanceFile(file)) return;
    setAuditLoading(true);
    try {
      const { data } = await completeAgentCertificateFinance(
        numericApplicationId,
        detail.currentVersion || 1,
        file,
      );
      setDetail(data.data);
      Toast('success', '盖章证书已上传，申请已完成');
    } finally {
      setAuditLoading(false);
      if (financeFileInputRef.current) financeFileInputRef.current.value = '';
    }
  };

  const handleFinanceFile = (file?: File) => {
    if (!file || !validateFinanceFile(file)) return;
    Modal.confirm({
      title: '确认完成财务用章',
      content: `将“${file.name}”作为最终证书交付给用户，提交后不可再次修改，是否继续？`,
      okText: '确认上传并通过',
      cancelText: '取消',
      onOk: () => completeFinance(file),
    });
  };

  const openCertificate = (url?: string) => {
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  };

  const renderCertificate = () => {
    if (detail?.status === 'approved' && detail.resultImageUrl) {
      const fileName = `${
        detail.resultFileName || detail.resultImageUrl
      }`.toLowerCase();
      const isImage = /\.(png|jpe?g|webp)(\?|$)/.test(fileName);
      return (
        <div className={styles.resultFile}>
          {isImage ? (
            <img
              className={styles.resultImage}
              src={detail.resultImageUrl}
              alt='正式产品碳足迹证书'
            />
          ) : (
            <iframe
              className={styles.resultDocument}
              src={detail.resultImageUrl}
              title='正式产品碳足迹证书'
            />
          )}
          <Button
            type='primary'
            icon={<DownloadOutlined />}
            onClick={() => openCertificate(detail.resultImageUrl)}
          >
            下载最终盖章证书
          </Button>
        </div>
      );
    }

    return detail ? <CertificateArtwork info={detail} /> : null;
  };

  return (
    <div className={styles.page}>
      <Button icon={<ArrowLeftOutlined />} type='text' onClick={goBack}>
        返回申请列表
      </Button>

      <Spin spinning={loading}>
        {detail ? (
          <>
            <header className={styles.hero}>
              <div>
                <div className={styles.titleRow}>
                  <h1>证书审核详情</h1>
                  {getStatusTag(detail)}
                </div>
                <p>
                  核对申请字段、证书类型与核算模型快照，并查看本申请完整版本记录。
                </p>
              </div>
              <div className={styles.versionBox}>
                <span>当前版本</span>
                <strong>版本 {detail.currentVersion || 1}</strong>
              </div>
            </header>

            <div className={styles.layout}>
              <main>
                <section className={styles.card}>
                  <div className={styles.sectionTitle}>
                    <FileProtectOutlined /> 申请概览
                  </div>
                  <div className={styles.overviewGrid}>
                    <div>
                      <span>申请编号</span>
                      <strong>{displayValue(detail.applicationNo)}</strong>
                    </div>
                    <div>
                      <span>证书类型</span>
                      <strong>碳足迹证书</strong>
                    </div>
                    <div>
                      <span>申请组织</span>
                      <strong>{displayValue(detail.companyName)}</strong>
                    </div>
                    <div>
                      <span>申请人</span>
                      <strong>{displayValue(detail.userName)}</strong>
                    </div>
                    <div>
                      <span>支付积分</span>
                      <strong>{displayValue(detail.pointCost)} 积分</strong>
                    </div>
                    <div>
                      <span>提交时间</span>
                      <strong>{displayValue(detail.createTime)}</strong>
                    </div>
                  </div>
                </section>

                <section className={styles.card}>
                  <div className={styles.sectionTitle}>产品与核算信息</div>
                  <div className={styles.detailGrid}>
                    <div>
                      <span>产品名称</span>
                      <strong>{displayValue(detail.productName)}</strong>
                    </div>
                    <div>
                      <span>产品英文名称</span>
                      <strong>{displayValue(detail.productNameEn)}</strong>
                    </div>
                    <div>
                      <span>规格型号</span>
                      <strong>{displayValue(detail.specification)}</strong>
                    </div>
                    <div>
                      <span>规格型号英文</span>
                      <strong>{displayValue(detail.specificationEn)}</strong>
                    </div>
                    <div>
                      <span>功能单位</span>
                      <strong>{displayValue(detail.functionalUnit)}</strong>
                    </div>
                    <div>
                      <span>核算周期</span>
                      <strong>{periodText}</strong>
                    </div>
                    <div>
                      <span>单位排放量</span>
                      <strong>{displayValue(detail.unitEmission)}</strong>
                    </div>
                    <div>
                      <span>核算依据</span>
                      <strong>{displayValue(detail.accountingStandard)}</strong>
                    </div>
                    <div className={styles.fullWidth}>
                      <span>核算边界</span>
                      <strong>{displayValue(detail.accountingBoundary)}</strong>
                    </div>
                  </div>
                  <div className={styles.snapshotBar}>
                    <div>
                      <strong>{displayValue(detail.productName)}</strong>
                      <span>
                        快照编码：{displayValue(detail.currentSnapCode)}
                      </span>
                    </div>
                    <Button icon={<LinkOutlined />} onClick={openSnapshot}>
                      查看模型详细内容
                    </Button>
                  </div>
                </section>

                <section className={styles.card}>
                  <div className={styles.sectionTitle}>企业与申请信息</div>
                  <div className={styles.detailGrid}>
                    <div>
                      <span>企业名称</span>
                      <strong>
                        {displayValue(detail.applicantCompanyName)}
                      </strong>
                    </div>
                    <div>
                      <span>企业英文名称</span>
                      <strong>{displayValue(detail.companyNameEn)}</strong>
                    </div>
                    <div>
                      <span>企业地址</span>
                      <strong>{displayValue(detail.companyAddress)}</strong>
                    </div>
                    <div>
                      <span>企业英文地址</span>
                      <strong>{displayValue(detail.companyAddressEn)}</strong>
                    </div>
                  </div>
                </section>

                <section className={styles.card}>
                  <div className={styles.sectionTitle}>证书样式预览</div>
                  <div className={styles.previewWrap}>
                    {renderCertificate()}
                  </div>
                </section>
              </main>

              <aside>
                <section className={styles.sideCard}>
                  <div className={styles.sideTitle}>
                    <span>申请记录</span>
                    <small>{auditRecords.length || records.length} 条</small>
                  </div>
                  {auditRecords.length ? (
                    <Timeline>
                      {auditRecords.map(record => (
                        <Timeline.Item
                          key={record.id}
                          color={getAuditRecordColor(record)}
                        >
                          <div className={styles.timelineTitle}>
                            {record.actionName || record.actionCode || '-'}
                            <b>版本 {record.version || 1}</b>
                          </div>
                          <div className={styles.timelineMeta}>
                            {record.operateTime || '-'} ·{' '}
                            {record.operatorName || '-'}
                          </div>
                          {record.remark ? (
                            <div className={styles.rejectReason}>
                              {record.remark}
                            </div>
                          ) : null}
                        </Timeline.Item>
                      ))}
                    </Timeline>
                  ) : records.length ? (
                    <Timeline>
                      {records.map(record => (
                        <Timeline.Item
                          key={record.id || record.version}
                          color={getRecordColor(record)}
                        >
                          <div className={styles.timelineTitle}>
                            {record.statusName ||
                              STATUS_META[
                                record.status as AgentCertificateStatus
                              ]?.label ||
                              '提交申请'}
                            <b>版本 {record.version || 1}</b>
                          </div>
                          <div className={styles.timelineMeta}>
                            {record.reviewTime || record.submitTime || '-'} ·{' '}
                            {record.reviewerName || detail.userName || '-'}
                          </div>
                          {record.rejectReason ? (
                            <div className={styles.rejectReason}>
                              {record.rejectReason}
                            </div>
                          ) : null}
                        </Timeline.Item>
                      ))}
                    </Timeline>
                  ) : (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  )}
                </section>

                <section className={styles.sideCard}>
                  <div className={styles.sideTitle}>审核处理</div>
                  <p className={styles.auditHint}>
                    {canFinanceAudit
                      ? '请下载未盖章证书，完成盖章后上传最终文件。'
                      : '请确认申请信息与关联核算模型一致，再提交咨询审核结果。'}
                  </p>
                  {canConsultAudit ? (
                    <Permission flag='agent:certificate:consult-audit'>
                      <div>
                        <Button
                          danger
                          block
                          onClick={() => setRejectOpen(true)}
                        >
                          咨询审核不通过
                        </Button>
                        <Button
                          block
                          type='primary'
                          loading={auditLoading}
                          onClick={confirmApprove}
                        >
                          咨询审核通过
                        </Button>
                      </div>
                    </Permission>
                  ) : null}
                  {canFinanceAudit ? (
                    <Permission flag='agent:certificate:seal-audit'>
                      <div>
                        <Button
                          block
                          icon={<DownloadOutlined />}
                          disabled={!detail.unsignedCertificateUrl}
                          loading={certificateLoading}
                          onClick={downloadUnsignedCertificate}
                        >
                          下载未盖章证书
                        </Button>
                        <Button
                          block
                          type='primary'
                          icon={<UploadOutlined />}
                          loading={auditLoading}
                          onClick={() => financeFileInputRef.current?.click()}
                        >
                          上传盖章证书并通过
                        </Button>
                      </div>
                    </Permission>
                  ) : null}
                  {!canConsultAudit && !canFinanceAudit ? (
                    <div className={styles.auditHint}>当前申请无需处理。</div>
                  ) : null}
                </section>
              </aside>
            </div>
          </>
        ) : (
          <div className={styles.emptyWrap}>
            <Empty />
          </div>
        )}
      </Spin>

      <Modal
        title='审核不通过'
        open={rejectOpen}
        okText='确认不通过'
        cancelText='取消'
        okButtonProps={{ danger: true, loading: auditLoading }}
        onCancel={() => setRejectOpen(false)}
        onOk={handleReject}
      >
        <p>请填写需要申请人修改的具体问题，提交后将通知申请人。</p>
        <Input.TextArea
          showCount
          maxLength={500}
          rows={5}
          value={rejectReason}
          placeholder='请输入审核不通过原因'
          onChange={event => setRejectReason(event.target.value)}
        />
      </Modal>

      <input
        ref={financeFileInputRef}
        hidden
        type='file'
        accept='.pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg'
        onChange={event => handleFinanceFile(event.target.files?.[0])}
      />

      {detail ? (
        <div ref={artifactRef} aria-hidden className={styles.artifactRenderer}>
          <CertificateArtwork info={detail} />
        </div>
      ) : null}
    </div>
  );
};

export default CertificateReviewDetail;
