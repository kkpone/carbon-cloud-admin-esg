export interface AgentChannelItem {
  channelId: number;
  channelCode?: string;
  channelName?: string;
  channelToken?: string;
  registerUrl?: string;
  contactName?: string;
  contactPhone?: string;
  status?: number;
  createByName?: string;
  operatorName?: string;
  userCount?: number | null;
  paidUserCount?: number | null;
  paidOrderCount?: number | null;
  paidAmount?: number | null;
  createTime?: string;
  updateTime?: string;
}

export interface AgentChannelPageParams {
  keyword?: string;
  status?: number;
  pageNum: number;
  pageSize: number;
}

export interface AgentChannelPageData {
  pageNum?: number;
  pageSize?: number;
  total: number;
  rows?: AgentChannelItem[];
  list?: AgentChannelItem[];
}

export interface AgentChannelCreatePayload {
  channelName: string;
  channelCode: string;
  contactName: string;
  contactPhone: string;
  status: number;
}

export interface AgentChannelUpdatePayload {
  channelName: string;
  contactName: string;
  contactPhone: string;
}

export interface AgentChannelUserItem {
  userId: number;
  userName?: string;
  userAccount?: string;
  companyId?: number;
  companyName?: string;
  registerTime?: string;
  bindTime?: string;
  paidOrderCount?: number;
  paidAmount?: number;
}

export interface AgentChannelUsersPageParams {
  keyword?: string;
  pageNum: number;
  pageSize: number;
}

export interface AgentChannelUsersPageData {
  pageNum?: number;
  pageSize?: number;
  total: number;
  rows?: AgentChannelUserItem[];
  list?: AgentChannelUserItem[];
}

export interface AgentChannelOrderItem {
  orderNo?: string;
  userId?: number;
  userName?: string;
  userAccount?: string;
  companyId?: number;
  companyName?: string;
  planCode?: string;
  planName?: string;
  planKind?: string;
  amount?: number;
  currency?: string;
  payChannel?: string;
  payTime?: string;
}

export interface AgentChannelOrdersPageParams {
  keyword?: string;
  startTime?: string;
  endTime?: string;
  pageNum: number;
  pageSize: number;
}

export interface AgentChannelOrdersPageData {
  pageNum?: number;
  pageSize?: number;
  total: number;
  rows?: AgentChannelOrderItem[];
  list?: AgentChannelOrderItem[];
}

export interface AgentDashboardQuery {
  startDate: string;
  endDate: string;
}

export type AgentDashboardNumeric = number | string | null;

export interface AgentDashboardOverview {
  totalUsers?: AgentDashboardNumeric;
  fissionInviteUsers?: AgentDashboardNumeric;
  rechargeOrderCount?: AgentDashboardNumeric;
  rechargeAmount?: AgentDashboardNumeric;
  pageViews?: AgentDashboardNumeric;
  browserUv?: AgentDashboardNumeric;
  loginUserUv?: AgentDashboardNumeric;
  anonymousBrowserUv?: AgentDashboardNumeric;
  newAgentUsers?: AgentDashboardNumeric;
  existingUserLogins?: AgentDashboardNumeric;
  registrationRate?: AgentDashboardNumeric;
  activationRate?: AgentDashboardNumeric;
  d1RetentionRate?: AgentDashboardNumeric;
  d7RetentionRate?: AgentDashboardNumeric;
}

export interface AgentDashboardFunnel {
  anonymousBrowserUv?: AgentDashboardNumeric;
  loginGateClickUv?: AgentDashboardNumeric;
  authModalViewUv?: AgentDashboardNumeric;
  authSubmitUv?: AgentDashboardNumeric;
  authSuccessUv?: AgentDashboardNumeric;
  newAgentUsers?: AgentDashboardNumeric;
  existingUserLogins?: AgentDashboardNumeric;
}

export interface AgentDashboardTrendItem {
  date: string;
  pageViews?: AgentDashboardNumeric;
  browserUv?: AgentDashboardNumeric;
  loginUserUv?: AgentDashboardNumeric;
}

export interface AgentDashboardData {
  channelId?: number;
  channelCode?: string;
  channelName?: string;
  registerUrl?: string;
  startDate?: string;
  endDate?: string;
  timezone?: string;
  dataUpdatedAt?: string;
  overview?: AgentDashboardOverview;
  funnel?: AgentDashboardFunnel;
  trend?: AgentDashboardTrendItem[];
}

export interface AgentDashboardShare {
  channelId?: number;
  enabled?: boolean;
  tokenPrefix?: string;
  accessToken?: string;
  shareUrl?: string;
  createTime?: string;
  updateTime?: string;
}
