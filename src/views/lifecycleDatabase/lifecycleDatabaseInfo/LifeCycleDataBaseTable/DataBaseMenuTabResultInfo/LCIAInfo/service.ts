import { request } from '@/api/request';
import { LCIARequest } from './type';

/**
 * @returns 获取LCIA数据集-特征因子列表数据
 */
export const getLCIADetailTableApi = (params: LCIARequest) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdLciaMethodData/factorPage`,
    params,
  });
};
