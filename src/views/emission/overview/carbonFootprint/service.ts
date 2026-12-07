import { request } from '@/api/request';

export const getCarbonFootprintFactorData = (params: {
  pageNum: number;
  pageSize: number;
}) => {
  return request<{
    data: { count: number; lifeCycle: string }[];
    total: number;
    count: number;
  }>({
    url: '/system/factor/getFactorLabelTypeDataFoot',
    method: 'get',
    params,
  });
};
