import { request } from '@/api/request';

export const getEnergyConsumptionFactorCount = () => {
  return request<{
    data: {
      allCounts: number;
      fossilCounts: number;
      otherCounts: number;
      eleCounts: number;
      hotCounts: number;
    };
  }>({
    url: '/system/factor/getFactorLabelTypeDataEnergyAs',
    method: 'get',
  });
};

export const getEnergyConsumptionFactorData = (params: {
  pageNum: number;
  pageSize: number;
}) => {
  return request<{
    data: { counts: number; dictLabel: string; sourceLabel: string }[];
    total: number;
    count: number;
  }>({
    url: '/system/factor/getFactorLabelTypeDataEnergy',
    method: 'get',
    params,
  });
};
