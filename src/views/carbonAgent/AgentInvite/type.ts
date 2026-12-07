export interface AgentInvitePageParams {
  keyword?: string;
  pageNum: number;
  pageSize: number;
}

export interface AgentInviteSummaryItem {
  inviterUserId: number;
  inviterName?: string;
  userAccount?: string;
  companyName?: string;
  inviteCode?: string;
  linkCreateTime?: string;
  copyCount?: number;
  invitedCount?: number;
  rewardedCount?: number;
  issuedPoints?: number;
  lastInviteTime?: string;
}

export interface AgentInviteRecordItem {
  invitedUserId: number;
  invitedUserName?: string;
  userAccount?: string;
  companyName?: string;
  agentCreateTime?: string;
  rewardStatus?: 'registered' | 'rewarded' | string;
  rewardTime?: string;
  rewardPoints?: number;
  inviteChannel?: string;
  sourceShareId?: string;
  factorId?: string;
}

export interface AgentInvitePageData<T> {
  pageNum?: number;
  pageSize?: number;
  total?: number;
  rows?: T[];
  list?: T[];
}
