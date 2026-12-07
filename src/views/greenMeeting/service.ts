/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-05-20 10:38:30
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-01-11 19:41:47
 */
// eslint-disable-next-line import/no-cycle
import { AxiosResponse } from 'axios';
import { request } from '@/api/request';

// .........................
export interface ParamsType {
  scriptName: string;
  size?: number;
  page?: number;
}
interface ListResponseType {
  msg: null;
  code: number;
  data: { rows: []; total: number; obj: any };
}
interface OpreationType {
  msg: null;
  code: number;
  data: any | string | [];
}
export interface ListType {
  page: number;
  size: number;
  modelName?: string;
  modelType?: number | string;
  modelId?: number | string | null;
  companyNum?: string;
}

export interface ModalType {
  companyId: number;
  modelName: string;
  modelType: number | string;
  companyNum: string;
  modelId?: number | string;
  companyName?: string | null;
}

// 模型列表和搜索
export function apiTplModelList(
  params: ListType,
): Promise<AxiosResponse<ListResponseType>> {
  return request<ListResponseType>({
    method: 'get',
    url: `/meeting/tplModel/list`,
    params,
  });
}

// 新增模型
export function apiTplModelAdd(
  data: ModalType,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'POST',
    url: `/meeting/tplModel/add`,
    data,
  });
}

// 编辑模型
export function apiTplModeleEdit(
  data: ModalType,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'POST',
    url: `/meeting/tplModel/edit`,
    data,
  });
}

// 复制模型
export function apiTplModeleClone(
  data: ModalType,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'POST',
    url: `/meeting/tplModel/clone`,
    data,
  });
}

// 模型详情
export function apiTplModelInfo(params: {
  modelId: string | number;
}): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'get',
    url: `/meeting/tplModel/info`,
    params,
  });
}

// 分类列表
export function apitplModelClassList(
  params: ListType,
): Promise<AxiosResponse<ListResponseType>> {
  return request<ListResponseType>({
    method: 'get',
    url: `/meeting/tplModelClass/list`,
    params,
  });
}
export interface ClassEidtType {
  parentId: number;
  className: string;
  modelId: number | string;
  orderNum: number | string;
  classId?: number;
}

// 新增分类
export function apitplModelClassAdd(
  data: ClassEidtType,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'post',
    url: `/meeting/tplModelClass/add`,
    data,
  });
}
// 编辑分类
export function apitplModelClassEdit(
  data: ClassEidtType,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'post',
    url: `/meeting/tplModelClass/edit`,
    data,
  });
}

// 删除分类
export function apitplModelClassDelete(
  data: FormData,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'post',
    url: `/meeting/tplModelClass/delete`,
    data,
  });
}

// 排放源列表
export function apiTplModelEmissionList(
  params: ListType,
): Promise<AxiosResponse<any>> {
  return request<any>({
    method: 'get',
    url: `/meeting/tplModelEmission/list`,
    params,
  });
}

// 查看排放因子
export function apiTplModelEmissionFactors(params: {
  emissionId: number;
  page: number;
  size: number;
}): Promise<AxiosResponse<any>> {
  return request<any>({
    method: 'get',
    url: `/meeting/tplModelEmission/factors`,
    params,
  });
}

export interface addEmissionType {
  emissionId?: number | string;
  modelId: number | string;
  emissionName: string;
  classOne: string;
  classOneDesc: string;
  classTwo: string;
  classTwoDesc: string;
  unit: string;
  unitDesc: string;
  guideOne: string;
  guideOneDesc: string;
  guideTwo: string;
  guideTwoDesc: string;
  scope: string;
  scopeDesc: string;
  emissionFactors: EmissionFactor[];
}
export interface EmissionFactor {
  factorId: string;
  id: string;
  name: string;
  specification: string;
  year: string;
  cValue: string;
  unit: string;
  description: string;
  institution: string;
  countries: string;
  rate: string;
  area: string;
  areaDesc: string;
}

// 新增排放源
export function apiTplModelEmissionAdd(
  data: addEmissionType,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'post',
    url: `/meeting/tplModelEmission/add`,
    data,
  });
}

// 编辑排放源
export function apiTplModelEmissionEdit(
  data: addEmissionType,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'post',
    url: `/meeting/tplModelEmission/edit`,
    data,
  });
}

// 删除排放源
export function apiTplModelEmissionDelete(
  data: FormData,
): Promise<AxiosResponse<OpreationType>> {
  return request<OpreationType>({
    method: 'post',
    url: `/meeting/tplModelEmission/delete`,
    data,
  });
}

// 碳排放详情
export function apiTplModelEmissionInfo(params: {
  emissionId: number | string;
}): Promise<AxiosResponse<any>> {
  return request<any>({
    method: 'get',
    url: `/meeting/tplModelEmission/info`,
    params,
  });
}

export interface FactorType {
  pageSize: number;
  pageNum: number;
  name?: string;
  businessLabel?: string;
}
// 添加排放源选择因子
export function apiFactorDataByBusiness(
  data: FactorType,
): Promise<AxiosResponse<any>> {
  return request<any>({
    method: 'POST',
    url: `/meeting/tplModelEmission/queryFactorDataByBusiness`,
    data,
  });
}
