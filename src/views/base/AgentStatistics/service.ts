import { request } from '@/api/request';

export interface AgentStatisticsQuery {
  startDate?: string;
  endDate?: string;
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
}

export const getAgentStatisticsOverview = (data: AgentStatisticsQuery) => {
  return request<{ data: any }>({
    method: 'post',
    url: '/agentStatistics/overview',
    data,
  });
};

export const getAgentPointTop10 = (data: AgentStatisticsQuery) => {
  return request<{ data: any }>({
    method: 'post',
    url: '/agentStatistics/pointTop10',
    data,
  });
};

export const getAgentPaidOrders = (data: AgentStatisticsQuery) => {
  return request<{ data: any }>({
    method: 'post',
    url: '/agentStatistics/paidOrders',
    data,
  });
};

export const notifyAgentStatistics = (data: AgentStatisticsQuery) => {
  return request<{ data: any }>({
    method: 'post',
    url: '/agentStatistics/notify',
    data,
  });
};
