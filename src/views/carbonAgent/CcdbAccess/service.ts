import { request } from '@/api/request';

import {
  AgentOAuthClientItem,
  AgentOAuthClientPayload,
  CcdbAccessPolicyItem,
  CcdbAccessPolicyPayload,
  OAuthClientStatus,
} from './type';

export const getOAuthClients = () =>
  request<{ data: AgentOAuthClientItem[] }>({
    method: 'get',
    url: '/agentCcdbAccess/clients',
  });

export const getOAuthClientsPage = (params: {
  pageNum: number;
  pageSize: number;
  source: string;
}) =>
  request<{ data: { rows: AgentOAuthClientItem[]; total: number } }>({
    method: 'get',
    url: '/agentCcdbAccess/clients/page',
    params,
  });

export const saveOAuthClient = (data: AgentOAuthClientPayload) =>
  request<{ data: AgentOAuthClientItem }>({
    method: 'post',
    url: '/agentCcdbAccess/clients',
    data,
  });

export const updateOAuthClientStatus = (
  id: number,
  status: OAuthClientStatus,
) =>
  request<void>({
    method: 'post',
    url: `/agentCcdbAccess/clients/${id}/status`,
    params: { status },
  });

export const getAccessPolicies = () =>
  request<{ data: CcdbAccessPolicyItem[] }>({
    method: 'get',
    url: '/agentCcdbAccess/policies',
  });

export const saveAccessPolicy = (data: CcdbAccessPolicyPayload) =>
  request<{ data: CcdbAccessPolicyItem }>({
    method: 'post',
    url: '/agentCcdbAccess/policies',
    data,
  });

export const updateAccessPolicyStatus = (id: number, status: number) =>
  request<void>({
    method: 'post',
    url: `/agentCcdbAccess/policies/${id}/status`,
    params: { status },
  });

export const deleteAccessPolicy = (id: number) =>
  request<void>({
    method: 'delete',
    url: `/agentCcdbAccess/policies/${id}`,
  });
