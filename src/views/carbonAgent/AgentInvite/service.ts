import { request } from '@/api/request';

import {
  AgentInvitePageData,
  AgentInvitePageParams,
  AgentInviteRecordItem,
  AgentInviteSummaryItem,
} from './type';

const normalizePageParams = (data: AgentInvitePageParams) => {
  const { keyword, ...rest } = data;

  return {
    ...rest,
    ...(keyword?.trim() ? { keyword: keyword.trim() } : {}),
  };
};

export const getAgentInvitePage = (data: AgentInvitePageParams) =>
  request<{ data: AgentInvitePageData<AgentInviteSummaryItem> }>({
    method: 'post',
    url: '/agentInvite/page',
    data: normalizePageParams(data),
  });

export const getAgentInviteRecordsPage = (
  inviterUserId: number,
  data: AgentInvitePageParams,
) =>
  request<{ data: AgentInvitePageData<AgentInviteRecordItem> }>({
    method: 'post',
    url: `/agentInvite/${inviterUserId}/records/page`,
    data: normalizePageParams(data),
  });
