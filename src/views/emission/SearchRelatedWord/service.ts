import { request } from '@/api/request';

export function relatedWordAiGet(params: {
  trackId: string;
  pageNum: number;
  pageSize: number;
}) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/relatedWordAi/list',
    params,
  });
}

export function relatedWordAiEdit(data: {
  word?: string;
  relatedWord: string;
}) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/relatedWordAi/edit',
    data,
  });
}
