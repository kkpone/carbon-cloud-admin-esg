import { request } from '@/api/request';
import { SearchParams, Statistics } from './type';

export const getQaList = (
  params: SearchParams & {
    pageNum: number;
    pageSize: number;
  },
) => {
  return request<{ data: { list: unknown[]; total: number } }>({
    method: 'get',
    url: '/carbonAI/qaList',
    params,
  });
};

export const getStatistics = (params: SearchParams) => {
  return request<{ data: Statistics }>({
    method: 'get',
    url: '/carbonAI/statistics',
    params,
  });
};

export const exportQaList = (params: SearchParams) => {
  return request<{ data: string }>({
    method: 'get',
    url: '/carbonAI/export/qaList',
    params,
  });
};

export const getEnumList = (params: { enumName: string }) => {
  return request<{ data: { code: number; name: string }[] }>({
    method: 'get',
    url: '/carbonAI/enums',
    params,
  });
};
