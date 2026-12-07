import { request } from '@/api/request';
import { DBDetailParamsRequest } from './type';

/**
 * @returns 获取过程数据集-输入输出流列表数据
 */
export const getProcessDetailTableApi = (params: DBDetailParamsRequest) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdProcessData/exchanges`,
    params,
  });
};

/**
 * @returns 获取过程数据集-LCIA结果数据
 */
export const getProcessDetailLciaTableApi = (params: DBDetailParamsRequest) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdProcessData/LciaResultPage`,
    params,
  });
};
