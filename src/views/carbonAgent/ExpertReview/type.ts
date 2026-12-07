export type ReviewStatus =
  | 'pending_review'
  | 'reviewing'
  | 'need_supplement'
  | 'completed';

export type Severity = 'high' | 'medium' | 'low';

export interface AgentExpertReviewSummary {
  pendingReviewCount?: number;
  reviewingCount?: number;
  needSupplementCount?: number;
  completedCount?: number;
  totalCount?: number;
}

export interface AgentExpertReviewIssue {
  issueId?: number;
  moduleName?: string;
  severity?: Severity | string;
  severityName?: string;
  issue?: string;
  suggestion?: string;
  sortNo?: number;
}

export interface AgentExpertReviewFile {
  fileId?: string;
  filename?: string;
  mime?: string;
  size?: number;
  downloadUrl?: string;
  createTime?: string;
}

export interface AgentExpertReviewLog {
  logId?: number;
  stepName?: string;
  actionCode?: string;
  actionName?: string;
  content?: string;
  remark?: string;
  operatorName?: string;
  createTime?: string;
}

export interface AgentExpertReviewItem {
  reviewId: number;
  reviewNo?: string;
  status?: ReviewStatus | string;
  statusName?: string;
  companyName?: string;
  userName?: string;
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
  issues?: AgentExpertReviewIssue[];
  files?: AgentExpertReviewFile[];
  logs?: AgentExpertReviewLog[];
  createTime?: string;
  completeTime?: string;
  snapshotData?: Record<string, unknown>;
}

export interface AgentExpertReviewPageParams {
  pageNum: number;
  pageSize: number;
  status?: ReviewStatus | '';
  keyword?: string;
}

export interface AgentExpertReviewPageData {
  total: number;
  pageNum?: number;
  pageSize?: number;
  list?: AgentExpertReviewItem[];
  rows?: AgentExpertReviewItem[];
}

export interface AgentExpertReviewSubmitIssue {
  moduleName?: string;
  severity?: Severity | string;
  issue?: string;
  suggestion?: string;
  sortNo?: number;
}

export interface AgentExpertReviewSubmitPayload {
  expertOpinion?: string | null;
  internalRemark?: string | null;
  issues?: AgentExpertReviewSubmitIssue[];
}

export type AgentFeedbackSource = 'agent_web' | 'agent_h5' | 'boss_import';

export type AgentFeedbackType = 1 | 2;

export type AgentFeedbackTimeRange =
  | 'week'
  | 'month'
  | 'three_month'
  | 'half_year';

export interface AgentFeedbackSummary {
  accountCount?: number;
  likeCount?: number;
  dislikeCount?: number;
}

export interface AgentFeedbackItem {
  id: number;
  feedbackId?: string;
  sessionId?: string;
  messageId?: string;
  assistantTurnId?: number;
  projectId?: number;
  companyId?: number;
  companyName?: string;
  userId?: number;
  userName?: string;
  sessionTitle?: string;
  entry?: string;
  quickSkill?: string | null;
  feedbackType?: AgentFeedbackType | number;
  feedbackCategory?: string;
  feedbackCategoryName?: string;
  feedbackDetail?: string;
  userContentSnapshot?: string;
  assistantContentSnapshot?: string;
  source?: AgentFeedbackSource | string;
  status?: number;
  ipAddress?: string;
  userAgent?: string;
  feedbackLogCount?: number;
  createTime?: string;
  updateTime?: string;
}

export interface AgentFeedbackPageParams {
  pageNum: number;
  pageSize: number;
  startTime: string;
  endTime: string;
  timeRange: AgentFeedbackTimeRange | '';
  source: AgentFeedbackSource | '';
  feedbackType: AgentFeedbackType | null;
  feedbackCategory: string;
  keyword: string;
  companyId: number | null;
  userId: number | null;
}

export interface AgentFeedbackPageData {
  total: number;
  summary?: AgentFeedbackSummary;
  rows?: AgentFeedbackItem[];
  list?: AgentFeedbackItem[];
}

export interface AgentFeedbackDetailData {
  feedback?: AgentFeedbackItem;
}
