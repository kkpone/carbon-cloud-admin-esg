import { request } from '@/api/request';
import { NewPage } from '@/api/saas';
import { FactorListData, FactorListParams } from './type';
import { JavaPageResponse } from '@/api/index-types';

// 碳足迹因子
export function factorTableList(params: FactorListParams & NewPage) {
  return request<JavaPageResponse<FactorListData>>({
    method: 'get',
    url: '/system/item/factor/list',
    params,
  });
}
