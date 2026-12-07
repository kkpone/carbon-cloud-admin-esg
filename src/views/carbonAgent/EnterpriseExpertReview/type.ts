export type ReviewStatus =
  | 'pending_review'
  | 'reviewing'
  | 'need_supplement'
  | 'completed';

export type Severity = 'high' | 'medium' | 'low';

export interface EnterpriseExpertReviewSummary {
  pendingReviewCount?: number;
  reviewingCount?: number;
  needSupplementCount?: number;
  completedCount?: number;
  totalCount?: number;
}

export interface EnterpriseExpertReviewIssue {
  issueId?: number;
  moduleName?: string;
  severity?: Severity | string;
  severityName?: string;
  issue?: string;
  suggestion?: string;
  sortNo?: number;
}

export interface EnterpriseExpertReviewFile {
  fileId?: string;
  filename?: string;
  mime?: string;
  size?: number;
  downloadUrl?: string;
  createTime?: string;
}

export interface EnterpriseExpertReviewLog {
  logId?: number;
  stepName?: string;
  actionCode?: string;
  actionName?: string;
  content?: string;
  remark?: string;
  operatorName?: string;
  createTime?: string;
}

export interface EnterpriseExpertReviewAuthSnap {
  companyId?: number | string;
  orgId?: number | string;
  period?: number | string;
}

export interface EnterpriseExpertReviewSnapshotData
  extends Record<string, unknown> {
  authSnap?: EnterpriseExpertReviewAuthSnap;
}

export interface EnterpriseExpertReviewItem {
  reviewId: number;
  reviewNo?: string;
  status?: ReviewStatus | string;
  statusName?: string;
  companyName?: string;
  userName?: string;
  periodName?: string;
  standardName?: string;
  accountScope?: string;
  objectType?: string;
  accountId?: number;
  reportId?: number;
  snapCode?: string;
  snapAccountId?: number;
  snapReportId?: number;
  accountName?: string;
  productName?: string;
  functionalUnit?: string;
  totalEmission?: string;
  emissionUnit?: string;
  reportUrl?: string | null;
  reportFileName?: string | null;
  reviewPurpose?: string;
  reviewFocus?: string[];
  pointCost?: number;
  expertOpinion?: string | null;
  internalRemark?: string | null;
  issues?: EnterpriseExpertReviewIssue[];
  files?: EnterpriseExpertReviewFile[];
  logs?: EnterpriseExpertReviewLog[];
  createTime?: string;
  completeTime?: string;
  snapshotData?: EnterpriseExpertReviewSnapshotData;
}

export interface EnterpriseExpertReviewPageParams {
  pageNum: number;
  pageSize: number;
  status?: ReviewStatus | '';
  keyword?: string;
}

export interface EnterpriseExpertReviewPageData {
  total: number;
  pageNum?: number;
  pageSize?: number;
  list?: EnterpriseExpertReviewItem[];
  rows?: EnterpriseExpertReviewItem[];
}

export interface EnterpriseExpertReviewSubmitIssue {
  moduleName?: string;
  severity?: Severity | string;
  issue?: string;
  suggestion?: string;
  sortNo?: number;
}

export interface EnterpriseExpertReviewSubmitPayload {
  expertOpinion?: string | null;
  internalRemark?: string | null;
  issues?: EnterpriseExpertReviewSubmitIssue[];
}
