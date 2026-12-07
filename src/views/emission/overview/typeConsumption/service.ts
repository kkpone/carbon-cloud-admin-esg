import { request } from '@/api/request';

export const getTypeFactorData = (params: {
  pageNum: number;
  pageSize: number;
}) => {
  return request<{
    data: { count: number; lifeCycle: string }[];
    total: number;
    count: number;
  }>({
    url: '/system/factor/getFactorLabelTypeDataEmission',
    method: 'get',
    params,
  });
};
