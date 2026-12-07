// import { BackendResponse, JavaPageResponse } from '@/api/index-types';
import { request } from '@/api/request';
// import { RouteMaps } from '@/router';

/**
 *
 * @param params
 * @returns 模型列表
 */
export function apiModelList(params: any) {
  return request({
    method: 'get',
    url: '/enterprise/model/list',
    params,
  });
}

/**
 *
 * @returns 模型删除
 */
export function apiModelDeleted(id: number) {
  return request({
    method: 'get',
    url: `/enterprise/model/deleted/${id}`,
  });
}
/**
 *
 * @returns 模型新增
 */
export function apiModelAdd(data: any) {
  return request({
    method: 'post',
    url: `/enterprise/model/add`,
    data,
  });
}
/**
 *
 * @returns 模型修改
 */
export function apiModelEdit(data: any) {
  return request({
    method: 'post',
    url: `/enterprise/model/edit`,
    data,
  });
}
/**
 *
 * @returns 模型分类列表
 */
export function apiCategoryList(id: string) {
  return request({
    method: 'get',
    url: `/enterprise/category/list/${id}`,
  });
}
/**
 *
 * @returns 分类id 获取 -> 排放源数据
 */
export function apiCategorySourceList(id: number) {
  return request({
    method: 'get',
    url: `/enterprise/category/source/list/${id}`,
  });
}

/**
 *
 * @param params
 * @returns 保存选择排放源
 */
export function apiModelSourceChose(params: any) {
  return request({
    method: 'get',
    url: '/enterprise/category/chose/source',
    params,
  });
}
/**
 *
 * @param params
 * @returns 默认气体结构,分类
 */
export function apiSourceListDicGas(params: any) {
  return request({
    method: 'get',
    url: '/enterprise/list/custom/gas',
    params,
  });
}

/**
 *
 * @param params
 * @returns 切换分类
 */
export function apiCategoryChange(params: any) {
  return request({
    method: 'get',
    url: '/enterprise/category/change',
    params,
  });
}

/**
 *
 * @param params
 * @returns 分类新增
 */
export function apiCategoryAdd(data: any) {
  return request({
    method: 'POST',
    url: '/enterprise/category/add',
    data,
  });
}

/**
 *
 * @param params
 * @returns 分类编辑
 */
export function apiCategoryEdit(data: any) {
  return request({
    method: 'POST',
    url: '/enterprise/category/edit',
    data,
  });
}

/**
 *
 * @param params
 * @returns 改变分类顺序
 */
export function apiModeChangeSort(data: any) {
  return request({
    method: 'POST',
    url: '/enterprise/category/sort',
    data,
  });
}
/**
 *
 * @param params
 * @returns 分类删除
 */
export function apiModelCategoryDeleted(id: number) {
  return request({
    method: 'get',
    url: `/enterprise/category/deleted/${id}`,
  });
}

/**
 *
 * @returns 模型复制
 */
export function apiModelCopy(data: any) {
  return request({
    method: 'post',
    url: `/enterprise/model/copy`,
    data,
  });
}
/**
 *
 * @returns 模型删除
 */
export function apiModelInfo(id: string) {
  return request({
    method: 'get',
    url: `/enterprise/model/info/${id}`,
  });
}

/**
 *
 * @param params
 * @returns 排放源字典列表
 */
export function apiSourceList(params: any) {
  return request({
    method: 'get',
    url: '/enterprise/source/list',
    params,
  });
}
/**
 *
 * @returns 排放源字典删除
 */
export function apiSourceDeleted(id: number) {
  return request({
    method: 'get',
    url: `/enterprise/source/deleted/${id}`,
  });
}
/**
 *
 * @returns 分类排放源删除
 */
export function apiCategorySourceDeleted(params: any) {
  return request({
    method: 'get',
    url: `/enterprise/category/source/deleted`,
    params,
  });
}
/**
 *
 * @param params
 * @returns 排放源字典详情
 */
export function apiSourceQueryInfo(id: string) {
  return request({
    method: 'get',
    url: `/enterprise/source/info/${id}`,
  });
}

/**
 *
 * @param params
 * @returns 排放源字典复制
 */
export function apiSourceQueryCopy(id: string) {
  return request({
    method: 'get',
    url: `/enterprise/source/info/copy/${id}`,
  });
}

/**
 *
 * @param params
 * @returns 排放源字典编辑
 */
export function apiSourceEdit(data: any) {
  return request({
    method: 'post',
    url: `/enterprise/source/edit`,
    data,
  });
}

/**
 *
 * @param params
 * @returns 排放源字典新增
 */
export function apiSourceAdd(data: any) {
  return request({
    method: 'post',
    url: `/enterprise/source/add`,
    data,
  });
}
/**
 *
 * @param params
 * @returns 排放源字典复制
 */
export function apiSourceCopy(data: any) {
  return request({
    method: 'post',
    url: `/enterprise/source/copy`,
    data,
  });
}

/**
 *
 * @param params
 * @returns 变更分类->分类列表数据
 */
export function apiModeCategoryList(params: any) {
  return request({
    method: 'get',
    url: '/enterprise/category/change/list',
    params,
  });
}
/**
 *
 * @param params
 * @returns 因子列表
 */
export function apiSourceQueryFactor(data: any) {
  return request({
    method: 'post',
    url: `/enterprise/queryFactorDataByBusiness`,
    data,
  });
}
/**
 *
 * @param params
 * @returns 默认气体结构,分类
 */
export function apiSourceListGas(params: any) {
  return request({
    method: 'get',
    url: '/enterprise/list/custom/gas',
    params,
  });
}
/**
 * 单位转换
 */
export function apiUnitExchange(params: any) {
  return request({
    method: 'GET',
    url: `/system/unit/unitExchange`,
    params,
  });
}
/**
 * 单位转换
 */
export function apiModeChange(params: any) {
  return request({
    method: 'GET',
    url: `/enterprise/source/change`,
    params,
  });
}
/**
 * 默认数据
 */
export function apiDefaultValue() {
  return request({
    method: 'GET',
    url: `/enterprise/source/default/value`,
  });
}
