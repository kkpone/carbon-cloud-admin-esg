export type AgentIssueFeedbackType = 'feature' | 'bug';

export type AgentIssueFeedbackStatus =
  | 'pending'
  | 'adopted'
  | 'resolved'
  | 'not_adopted';

export type AgentIssueRewardStatus =
  | 'not_eligible'
  | 'pending'
  | 'granted'
  | 'failed'
  | string;

export interface AgentIssueFeedbackSummary {
  totalCount?: number;
  pendingCount?: number;
  adoptedCount?: number;
  resolvedCount?: number;
  notAdoptedCount?: number;
  rewardGrantedCount?: number;
}

export interface AgentIssueFeedbackItem {
  feedbackNo: string;
  companyId?: number;
  companyName?: string;
  userId?: number;
  userName?: string;
  userEmail?: string | null;
  userMobile?: string | null;
  feedbackType?: AgentIssueFeedbackType | string;
  feedbackTypeName?: string;
  categoryCode?: string;
  categoryName?: string;
  content?: string;
  sessionId?: string | null;
  sessionTitle?: string | null;
  sourcePath?: string;
  source?: string;
  allowContact?: boolean;
  contactEmail?: string | null;
  status?: AgentIssueFeedbackStatus | string;
  statusName?: string;
  officialReply?: string | null;
  rewardPoints?: number;
  rewardStatus?: AgentIssueRewardStatus;
  rewardRecordId?: number;
  rewardRetryCount?: number;
  rewardError?: string | null;
  fileCount?: number;
  handlerName?: string;
  handlerId?: number;
  handleTime?: string;
  replyTime?: string;
  createTime?: string;
  updateTime?: string;
}

export interface AgentIssueFeedbackFile {
  id?: number;
  fileId?: number | string;
  fileName?: string;
  filename?: string;
  name?: string;
  originalName?: string;
  url?: string;
  fileUrl?: string;
  downloadUrl?: string;
  mime?: string;
  mimeType?: string;
  contentType?: string;
  fileType?: string;
  size?: number;
  fileSize?: number;
  createTime?: string;
}

export interface AgentIssueFeedbackDownloadFileData {
  fileId?: string;
  status?: string;
  filename?: string;
  mime?: string;
  size?: number;
  sessionId?: string;
  projectId?: number;
  downloadUrl?: string;
  expiresAt?: string;
}

export interface AgentIssueFeedbackSessionSharePayload {
  sessionId?: string;
}

export interface AgentIssueFeedbackSessionShareData {
  shareId?: string;
  shareUrl?: string;
  sessionId?: string;
  title?: string;
  readonly?: boolean;
  status?: number;
  expireTime?: string;
  viewCount?: number;
}

export interface AgentIssueFeedbackLog {
  id: number;
  feedbackId?: number;
  feedbackNo?: string;
  eventType?: string;
  fromStatus?: AgentIssueFeedbackStatus | string | null;
  toStatus?: AgentIssueFeedbackStatus | string | null;
  replySnapshot?: string | null;
  rewardStatus?: AgentIssueRewardStatus;
  rewardPoints?: number;
  operatorId?: number | null;
  operatorName?: string | null;
  remark?: string;
  createTime?: string;
}

export interface AgentIssueFeedbackPageParams {
  pageNum: number;
  pageSize: number;
  feedbackType: AgentIssueFeedbackType | '';
  categoryCode: string;
  status: AgentIssueFeedbackStatus | '';
  keyword: string;
  startTime: string;
  endTime: string;
  companyId?: number | null;
  userId?: number | null;
}

export interface AgentIssueFeedbackPageData {
  total: number;
  summary?: AgentIssueFeedbackSummary;
  rows?: AgentIssueFeedbackItem[];
  list?: AgentIssueFeedbackItem[];
}

export interface AgentIssueFeedbackDetailData {
  feedback?: AgentIssueFeedbackItem;
  files?: AgentIssueFeedbackFile[];
  logs?: AgentIssueFeedbackLog[];
}

export interface AgentIssueFeedbackHandlePayload {
  status: AgentIssueFeedbackStatus;
  officialReply: string;
}
