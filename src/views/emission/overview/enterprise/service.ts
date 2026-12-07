import { request } from '@/api/request';

export const getEnterpriseFactorCount = () => {
  return request<{
    data: {
      scope1: number;
      scope2: number;
      scope3: number;
      scopeAll: number;
    };
  }>({
    url: '/system/factor/getFactorLabelTypeDataEnterAs',
    method: 'get',
  });
};

export const getEnterpriseFactorData = (params: {
  pageNum: number;
  pageSize: number;
}) => {
  return request<{
    data: { counts: number; dictLabel: string; sourceLabel: string }[];
    total: number;
    count: number;
  }>({
    url: '/system/factor/getFactorLabelTypeDataEnter',
    method: 'get',
    params,
  });
};
