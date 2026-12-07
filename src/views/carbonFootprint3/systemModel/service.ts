import { request } from '@/api/request';
import {
  OrgSelectTableData,
  OrgSelectTableParams,
  PostOpenOrgData,
  SystemModelListData,
  SystemModelListParams,
} from './type';
import { BackTableData } from '../type';

/** 排放源库 - 列表数据 */
export function getEmissionSoureLibraryTableData(
  params: Partial<SystemModelListParams> & {
    pageNum: number;
    pageSize: number;
  },
) {
  return request<BackTableData<SystemModelListData>>({
    method: 'get',
    url: `/footprint3/model/list`,
    params,
  });
}

/**
 * 获取基本信息的接口
 */
export function getBasicFormInfo(params: { id: string | number }) {
  return request<{ data: SystemModelListData }>({
    method: 'get',
    url: `/footprint3/model/info`,
    params,
  });
}

export function getAllCompanys(data: OrgSelectTableParams) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      total: number;
      rows: OrgSelectTableData[];
    };
  }>({
    method: 'post',
    url: '/system/saas/getAllCompanys',
    data,
  });
}

/** 开通组织 - 批量开通 */
export function postOpenByCompanyOne(data: PostOpenOrgData) {
  return request<{ data: number; code: number; msg: string }>({
    method: 'post',
    url: `/footprint3/model/openByCompanys`,
    data,
  });
}

/** 开通组织 - 批量开通 */
export function postOpenByCompanys(data: PostOpenOrgData) {
  return request<{ data: number; code: number; msg: string }>({
    method: 'post',
    url: `/footprint3/model/openBatchByCompanys`,
    data,
  });
}

/** 开通组织 - 已开通的组织 */
export function getOpenedCompanys(params: { id: number }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: string[];
  }>({
    method: 'get',
    url: `/footprint3/model/openedCompanys`,
    params,
  });
}

/** 开通组织 - 批量开通 */
export function postUpdateStateList(data: { id: number; state: number }) {
  return request<{ data: number; code: number; msg: string }>({
    method: 'post',
    url: `/footprint3/model/updateState`,
    data,
  });
}
