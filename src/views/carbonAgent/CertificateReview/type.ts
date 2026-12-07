export type AgentCertificateStatus =
  | 'pending_consult_review'
  | 'consult_rejected'
  | 'pending_finance_seal'
  | 'approved';

export interface AgentCertificateSummary {
  total?: number;
  pendingReview?: number;
  pendingConsultReview?: number;
  pendingFinanceSeal?: number;
  rejected?: number;
  approved?: number;
}

export interface AgentCertificateVersion {
  id?: number;
  version?: number;
  status?: AgentCertificateStatus | string;
  statusName?: string;
  snapCode?: string;
  snapAccountId?: number;
  snapReportId?: number;
  rejectReason?: string;
  reviewerName?: string;
  submitTime?: string;
  reviewTime?: string;
}

export interface AgentCertificateAuditRecord {
  id?: number;
  applicationId?: number;
  version?: number;
  actionCode?: string;
  actionName?: string;
  fromStatus?: AgentCertificateStatus | string;
  toStatus?: AgentCertificateStatus | string;
  operatorId?: number;
  operatorName?: string;
  remark?: string;
  operateTime?: string;
}

export interface AgentCertificateApplication {
  id: number;
  accountingBoundaryEn?: string | null;
  applicationNo?: string;
  certificateType?: string;
  companyId?: number;
  companyName?: string;
  userId?: number;
  userName?: string;
  projectId?: number;
  sessionId?: string;
  messageId?: string;
  accountId?: number;
  productName?: string;
  productNameEn?: string;
  functionalUnit?: string;
  specification?: string;
  specificationEn?: string;
  accountingStartDate?: string;
  accountingEndDate?: string;
  unitEmission?: string;
  unitEmissionEn?: string | null;
  accountingStandard?: string;
  accountingBoundary?: string;
  applicantCompanyName?: string;
  companyNameEn?: string;
  companyAddress?: string;
  companyAddressEn?: string;
  currentVersion?: number;
  currentSnapCode?: string;
  currentSnapAccountId?: number;
  currentSnapReportId?: number;
  status?: AgentCertificateStatus | string;
  statusName?: string;
  pointCost?: number;
  pointPaid?: number;
  rejectReason?: string;
  reviewerId?: number;
  reviewerName?: string;
  reviewTime?: string;
  certificateNo?: string;
  unsignedCertificateUrl?: string;
  unsignedCertificateName?: string;
  resultImageUrl?: string;
  resultFileName?: string;
  issueDate?: string;
  validUntil?: string;
  financeReviewerId?: number;
  financeReviewerName?: string;
  financeReviewTime?: string;
  createTime?: string;
  updateTime?: string;
  canSubmit?: boolean;
  disabledReason?: string;
  snapshotData?: Record<string, unknown>;
  records?: AgentCertificateVersion[];
  auditRecords?: AgentCertificateAuditRecord[];
}

export interface AgentCertificatePageParams {
  keyword?: string;
  status?: AgentCertificateStatus | '';
  pageNum: number;
  pageSize: number;
}

export interface AgentCertificatePageData {
  rows?: AgentCertificateApplication[];
  total?: number;
}
