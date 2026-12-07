import { request } from '@/api/request';

import {
  AgentCertificateApplication,
  AgentCertificatePageData,
  AgentCertificatePageParams,
  AgentCertificateSummary,
} from './type';

export const getAgentCertificateSummary = () =>
  request<{ data: AgentCertificateSummary }>({
    method: 'get',
    url: '/agentCertificate/summary',
  });

export const getAgentCertificatePage = (data: AgentCertificatePageParams) =>
  request<{ data: AgentCertificatePageData }>({
    method: 'post',
    url: '/agentCertificate/page',
    data: {
      ...data,
      ...(data.keyword?.trim() ? { keyword: data.keyword.trim() } : {}),
    },
  });

export const getAgentCertificateDetail = (applicationId: number) =>
  request<{ data: AgentCertificateApplication }>({
    method: 'get',
    url: `/agentCertificate/${applicationId}`,
  });

export const rejectAgentCertificate = (
  applicationId: number,
  currentVersion: number,
  reason: string,
) =>
  request<{ data: AgentCertificateApplication }>({
    method: 'post',
    url: `/agentCertificate/${applicationId}/consult/reject`,
    data: { currentVersion, reason },
  });

export const prepareAgentCertificateApproval = (applicationId: number) =>
  request<{ data: AgentCertificateApplication }>({
    method: 'post',
    url: `/agentCertificate/${applicationId}/consult/approve/prepare`,
  });

export const approveAgentCertificate = (
  applicationId: number,
  currentVersion: number,
  unsignedCertificate: File,
) => {
  const data = new FormData();
  data.append('currentVersion', String(currentVersion));
  data.append('unsignedCertificate', unsignedCertificate);

  return request<{ data: AgentCertificateApplication }>({
    method: 'post',
    url: `/agentCertificate/${applicationId}/consult/approve`,
    data,
  });
};

export const completeAgentCertificateFinance = (
  applicationId: number,
  currentVersion: number,
  finalCertificate: File,
) => {
  const data = new FormData();
  data.append('currentVersion', String(currentVersion));
  data.append('finalCertificate', finalCertificate);

  return request<{ data: AgentCertificateApplication }>({
    method: 'post',
    url: `/agentCertificate/${applicationId}/finance/complete`,
    data,
  });
};
