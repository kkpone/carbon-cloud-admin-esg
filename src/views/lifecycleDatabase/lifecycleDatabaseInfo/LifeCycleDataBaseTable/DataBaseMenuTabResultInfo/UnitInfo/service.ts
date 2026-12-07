import { request } from '@/api/request';
import { UnitPageRequest } from './type';

/**
 * @returns 获取单位组数据集-流特性列表数据
 */
export const getUnitDetailTableApi = (params: UnitPageRequest) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdUnitGroupData/unitPage`,
    params,
  });
};
