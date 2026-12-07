import { request } from '@/api/request';

import {
  AgentFeedbackDetailData,
  AgentFeedbackPageData,
  AgentFeedbackPageParams,
  AgentFeedbackSummary,
  AgentExpertReviewItem,
  AgentExpertReviewPageData,
  AgentExpertReviewPageParams,
  AgentExpertReviewSubmitPayload,
  AgentExpertReviewSummary,
} from './type';

export const getAgentExpertReviewSummary = () => {
  return request<{ data: AgentExpertReviewSummary }>({
    method: 'get',
    url: '/agentExpertReview/summary',
    params: {
      businessType: 'footprint',
    },
  });
};

export const exportTodayAgentExpertReview = () => {
  return request<ArrayBuffer>({
    method: 'get',
    url: '/agentExpertReview/exportToday',
    responseType: 'arraybuffer',
  });
};

export const getAgentExpertReviewPage = (
  params: AgentExpertReviewPageParams,
) => {
  const { status, ...rest } = params;

  return request<{ data: AgentExpertReviewPageData }>({
    method: 'post',
    url: '/agentExpertReview/page',
    data: {
      ...rest,
      businessType: 'footprint',
      ...(status ? { status } : {}),
    },
  });
};

export const getAgentExpertReviewDetail = (reviewId: number) => {
  return request<{ data: AgentExpertReviewItem }>({
    method: 'get',
    url: `/agentExpertReview/detail/${reviewId}`,
  });
};

export const saveAgentExpertReviewDraft = (
  reviewId: number,
  data: AgentExpertReviewSubmitPayload,
) => {
  return request<{ data: AgentExpertReviewItem }>({
    method: 'post',
    url: `/agentExpertReview/draft/${reviewId}`,
    data,
  });
};

export const completeAgentExpertReview = (
  reviewId: number,
  data: AgentExpertReviewSubmitPayload,
) => {
  return request<{ data: AgentExpertReviewItem }>({
    method: 'post',
    url: `/agentExpertReview/complete/${reviewId}`,
    data,
  });
};

export const getAgentFeedbackSummary = (data: AgentFeedbackPageParams) => {
  return request<{ data: AgentFeedbackSummary }>({
    method: 'post',
    url: '/agentFeedback/summary',
    data,
  });
};

export const getAgentFeedbackPage = (data: AgentFeedbackPageParams) => {
  return request<{ data: AgentFeedbackPageData }>({
    method: 'post',
    url: '/agentFeedback/page',
    data,
  });
};

export const getAgentFeedbackDetail = (id: number) => {
  return request<{ data: AgentFeedbackDetailData }>({
    method: 'get',
    url: `/agentFeedback/detail/${id}`,
  });
};
