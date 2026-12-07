import { request } from '@/api/request';

export interface WeightInfo {
  code: number;
  data: {
    code: number;
    data: Datum[];
    msg: string;
  };
  msg: string;
}

export interface Datum {
  companyId: number;
  id: number;
  /**
   * 发布机构字典值
   */
  institutionDictValue: string;
  /**
   * 权重
   */
  weight: number | number;
}

export function getInstitutionWeightInfo(params: {
  companyId: number;
  weightOrder?: 'asc' | 'desc';
}) {
  return request<WeightInfo>({
    method: 'get',
    url: '/system/institution/weight/info',
    params,
  });
}

export function addInstitutionWeight(data: {
  companyId: number;
  institutionDictValue?: string;
  weight?: number;
}) {
  return request({
    method: 'post',
    url: '/system/institution/weight/add',
    data,
  });
}

export function updateInstitutionWeight(data: {
  id: number;
  companyId: number;
  institutionDictValue?: string;
  weight?: number;
}) {
  return request({
    method: 'post',
    url: '/system/institution/weight/update',
    data,
  });
}

export function deleteInstitutionWeight(params: { id: number }) {
  return request({
    method: 'get',
    url: '/system/institution/weight/delete',
    params,
  });
}

export function resetInstitutionWeight(params: { companyId: number }) {
  return request({
    method: 'get',
    url: '/system/institution/weight/reset',
    params,
  });
}
