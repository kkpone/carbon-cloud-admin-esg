import { request } from '@/api/request';

import {
  EnterpriseExpertReviewItem,
  EnterpriseExpertReviewPageData,
  EnterpriseExpertReviewPageParams,
  EnterpriseExpertReviewSubmitPayload,
  EnterpriseExpertReviewSummary,
} from './type';

export const getEnterpriseExpertReviewSummary = () =>
  request<{ data: EnterpriseExpertReviewSummary }>({
    method: 'get',
    url: '/agentExpertReview/summary',
    params: {
      businessType: 'enterprise',
    },
  });

export const getEnterpriseExpertReviewPage = (
  params: EnterpriseExpertReviewPageParams,
) => {
  const { status, ...rest } = params;

  return request<{ data: EnterpriseExpertReviewPageData }>({
    method: 'post',
    url: '/agentExpertReview/page',
    data: {
      ...rest,
      businessType: 'enterprise',
      ...(status ? { status } : {}),
    },
  });
};

export const getEnterpriseExpertReviewDetail = (reviewId: number) => {
  return request<{ data: EnterpriseExpertReviewItem }>({
    method: 'get',
    url: `/agentExpertReview/detail/${reviewId}`,
  });
};

export const saveEnterpriseExpertReviewDraft = (
  reviewId: number,
  data: EnterpriseExpertReviewSubmitPayload,
) => {
  return request<{ data: EnterpriseExpertReviewItem }>({
    method: 'post',
    url: `/agentExpertReview/draft/${reviewId}`,
    data,
  });
};

export const completeEnterpriseExpertReview = (
  reviewId: number,
  data: EnterpriseExpertReviewSubmitPayload,
) => {
  return request<{ data: EnterpriseExpertReviewItem }>({
    method: 'post',
    url: `/agentExpertReview/complete/${reviewId}`,
    data,
  });
};
