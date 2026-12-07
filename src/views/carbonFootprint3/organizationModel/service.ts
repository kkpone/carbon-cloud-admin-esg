import { AxiosResponse } from 'axios';
import { BackendResponse } from '@/api/index-types';
import { request } from '@/api/request';
import { AccountProduct, OrgModelListParams } from './type';

/** 排放源库 - 菜单分类列表 */
export function getOrgModelList(params: OrgModelListParams) {
  return request<AxiosResponse<BackendResponse<AccountProduct[]>>>({
    method: 'get',
    url: `/footprint3/account/list`,
    params,
  });
}

/** 排放源库 - 菜单分类列表 */
export function getCopyData(params: { id: number }) {
  return request<AxiosResponse<AccountProduct>>({
    method: 'get',
    url: `/footprint3/account/info`,
    params,
  });
}
