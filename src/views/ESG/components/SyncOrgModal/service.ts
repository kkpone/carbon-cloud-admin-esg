import { request } from '@/api/request';

export const getCompanies = (data: {
  page: number;
  size: number;
  status: number;
}) => {
  return request<{ data: { rows: Record<string, any>[] } }>({
    method: 'post',
    url: '/system/saas/getAllCompanys',
    data,
  });
};
