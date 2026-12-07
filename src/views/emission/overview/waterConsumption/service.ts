import { request } from '@/api/request';

export const getWaterConsumptionFactorOverviewData = () => {
  return request<{
    data: { transportFuelList: { mapx: string[]; mapy: string[] } };
  }>({
    url: '/system/factor/getFactorLabelTypeDataWater',
    method: 'get',
  });
};
