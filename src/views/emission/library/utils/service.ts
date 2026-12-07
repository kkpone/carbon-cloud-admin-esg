import { request } from '@/api/request';

export function apiMarkSubmit(data: { id: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    total: number;
  }>({
    method: 'post',
    url: '/system/mark/submit',
    data,
  });
}
