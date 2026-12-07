import { request } from '@/api/request';

import {
  AgentChannelCreatePayload,
  AgentChannelItem,
  AgentChannelOrdersPageData,
  AgentChannelOrdersPageParams,
  AgentChannelPageData,
  AgentChannelPageParams,
  AgentChannelUpdatePayload,
  AgentChannelUsersPageData,
  AgentChannelUsersPageParams,
  AgentDashboardData,
  AgentDashboardQuery,
  AgentDashboardShare,
} from './type';

export const getAgentChannelPage = (data: AgentChannelPageParams) => {
  const { keyword, status, ...rest } = data;

  return request<{ data: AgentChannelPageData }>({
    method: 'post',
    url: '/agentChannel/page',
    data: {
      ...rest,
      ...(keyword ? { keyword } : {}),
      ...(typeof status === 'number' ? { status } : {}),
    },
  });
};

export const createAgentChannel = (data: AgentChannelCreatePayload) => {
  return request<{ data: AgentChannelItem }>({
    method: 'post',
    url: '/agentChannel/create',
    data,
  });
};

export const updateAgentChannel = (
  channelId: number,
  data: AgentChannelUpdatePayload,
) => {
  return request<{ data: AgentChannelItem }>({
    method: 'post',
    url: `/agentChannel/update/${channelId}`,
    data,
  });
};

export const updateAgentChannelStatus = (
  channelId: number,
  data: { status: number },
) => {
  return request<{ data: AgentChannelItem }>({
    method: 'post',
    url: `/agentChannel/status/${channelId}`,
    data,
  });
};

export const getAgentChannelUsersPage = (
  channelId: number,
  data: AgentChannelUsersPageParams,
) => {
  const { keyword, ...rest } = data;

  return request<{ data: AgentChannelUsersPageData }>({
    method: 'post',
    url: `/agentChannel/users/${channelId}/page`,
    data: {
      ...rest,
      ...(keyword ? { keyword } : {}),
    },
  });
};

export const getAgentChannelOrdersPage = (
  channelId: number,
  data: AgentChannelOrdersPageParams,
) => {
  const { keyword, startTime, endTime, ...rest } = data;

  return request<{ data: AgentChannelOrdersPageData }>({
    method: 'post',
    url: `/agentChannel/orders/${channelId}/page`,
    data: {
      ...rest,
      ...(keyword ? { keyword } : {}),
      ...(startTime ? { startTime } : {}),
      ...(endTime ? { endTime } : {}),
    },
  });
};

export const getAgentChannelDashboard = (
  channelId: number,
  data: AgentDashboardQuery,
) =>
  request<{ data: AgentDashboardData }>({
    method: 'post',
    url: `/agentChannel/${channelId}/dashboard`,
    data,
  });

export const getAgentGlobalDashboard = (data: AgentDashboardQuery) =>
  request<{ data: AgentDashboardData }>({
    method: 'post',
    url: '/agentChannel/dashboard/all',
    data,
  });

export const getAgentPublicDashboard = (
  accessToken: string,
  data: AgentDashboardQuery,
) =>
  request<{ data: AgentDashboardData }>({
    method: 'post',
    url: `/agentChannel/public/dashboard/${encodeURIComponent(accessToken)}`,
    data,
  });

export const getAgentDashboardShareStatus = (channelId: number) =>
  request<{ data: AgentDashboardShare }>({
    method: 'post',
    url: `/agentChannel/${channelId}/dashboard/share/status`,
  });

export const createAgentDashboardShare = (channelId: number) =>
  request<{ data: AgentDashboardShare }>({
    method: 'post',
    url: `/agentChannel/${channelId}/dashboard/share/create`,
  });

export const disableAgentDashboardShare = (channelId: number) =>
  request<{ data: AgentDashboardShare }>({
    method: 'post',
    url: `/agentChannel/${channelId}/dashboard/share/disable`,
  });
