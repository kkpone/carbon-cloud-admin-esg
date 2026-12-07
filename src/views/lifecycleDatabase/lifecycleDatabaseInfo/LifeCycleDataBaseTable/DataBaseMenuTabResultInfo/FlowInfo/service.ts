import { request } from '@/api/request';
import { FlowPropertyPageRequest } from './type';

/**
 * @returns 获取流数据集-流特性列表数据
 */
export const getFlowDetailTableApi = (params: FlowPropertyPageRequest) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdFlowData/flowPropertyPage`,
    params,
  });
};
