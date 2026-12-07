import { request } from '@/api/request';

import {
  AgentIssueFeedbackDetailData,
  AgentIssueFeedbackDownloadFileData,
  AgentIssueFeedbackHandlePayload,
  AgentIssueFeedbackItem,
  AgentIssueFeedbackPageData,
  AgentIssueFeedbackPageParams,
  AgentIssueFeedbackSessionShareData,
  AgentIssueFeedbackSessionSharePayload,
  AgentIssueFeedbackSummary,
} from './type';

export const getAgentIssueFeedbackSummary = (
  data: AgentIssueFeedbackPageParams,
) => {
  return request<{ data: AgentIssueFeedbackSummary }>({
    method: 'post',
    url: '/agentIssueFeedback/summary',
    data,
  });
};

export const getAgentIssueFeedbackPage = (
  data: AgentIssueFeedbackPageParams,
) => {
  return request<{ data: AgentIssueFeedbackPageData }>({
    method: 'post',
    url: '/agentIssueFeedback/page',
    data,
  });
};

export const getAgentIssueFeedbackDetail = (feedbackNo: string) => {
  return request<{ data: AgentIssueFeedbackDetailData }>({
    method: 'get',
    url: `/agentIssueFeedback/detail/${feedbackNo}`,
  });
};

export const getAgentIssueFeedbackFileDownloadUrl = (fileId: string) => {
  return request<{ data: AgentIssueFeedbackDownloadFileData }>({
    method: 'get',
    url: `/agentIssueFeedback/file/downloadUrl/${encodeURIComponent(fileId)}`,
  });
};

export const createAgentIssueFeedbackSessionShare = (
  feedbackNo: string,
  data: AgentIssueFeedbackSessionSharePayload,
) => {
  return request<{ data: AgentIssueFeedbackSessionShareData }>({
    method: 'post',
    url: `/agentIssueFeedback/${encodeURIComponent(feedbackNo)}/sessionShare`,
    data,
  });
};

export const handleAgentIssueFeedback = (
  feedbackNo: string,
  data: AgentIssueFeedbackHandlePayload,
) => {
  return request<{ data: AgentIssueFeedbackItem }>({
    method: 'post',
    url: `/agentIssueFeedback/handle/${feedbackNo}`,
    data,
  });
};
