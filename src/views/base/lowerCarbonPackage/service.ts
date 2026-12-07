import { request } from '@/api/request';

// 咨询列表
export function apiInformationList(params: any) {
  return request({
    method: 'GET',
    url: `/job/information/list`,
    params,
  });
}
// 添加咨询
export function apiInformationAdd(data: any) {
  return request({
    method: 'POST',
    url: `/job/information/add`,
    data,
  });
}
// 咨询详情
export function apiInformationInfo(id: any) {
  return request({
    method: 'GET',
    url: `/job/${id}`,
  });
}

// 咨询编辑
export function apiInformationEdit(data: any) {
  return request({
    method: 'POST',
    url: `job/information/edit`,
    data,
  });
}
// 删除咨询
export function apiInformationDelete(id: number) {
  return request({
    method: 'GET',
    url: `job/information/remove/${id}`,
  });
}

// 资讯来源列表
export function apiSourceList(params: any) {
  return request({
    method: 'GET',
    url: `/job/source/list`,
    params,
  });
}
// 资讯来源详情
export function apiSourceInfo(id: string) {
  return request({
    method: 'GET',
    url: `/job/source/${id}`,
  });
}

// 碳价列表
export function apiCarbonPriceList(params: any) {
  return request({
    method: 'GET',
    url: `/job/carbon/price/list`,
    params,
  });
}
// 碳价详情
export function apiCarbonPriceInfo(id: any) {
  return request({
    method: 'GET',
    url: `/job/source/info/${id}`,
  });
}
// 碳价详情
export function apiCarbonPriceAdd(data: any) {
  return request({
    method: 'POST',
    url: `/job/add/carbon/price`,
    data,
  });
}
// 碳价编辑
export function apiCarbonPriceEdit(data: any) {
  return request({
    method: 'POST',
    url: `/job/edit/carbon/price`,
    data,
  });
}
// 碳价删除
export function apiCarbonPriceDelete(id: any) {
  return request({
    method: 'GET',
    url: `/job/del/price/${id}`,
  });
}
// 交易产品
export function apiListDictTypeAndDataByType(params: any) {
  return request({
    method: 'GET',
    url: `/system/enum/listDictTypeAndDataByType`,
    params,
  });
}
