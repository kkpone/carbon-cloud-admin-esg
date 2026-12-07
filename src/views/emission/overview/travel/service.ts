import { request } from '@/api/request';

export const getTravelFactorOverviewData = () => {
  return request<{
    data: { transportFuelList: { mapx: string[]; mapy: string[] } };
  }>({
    url: '/system/factor/getFactorLabelTypeDataTravel',
    method: 'get',
  });
};
