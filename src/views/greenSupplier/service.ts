import { request } from '@/api/request';
import { GreenSupplierInfo, GreenSupplierListParams, PageReturn } from './type';

// 供应商管理列表
export const apiGetGreenSupplierList = (params: GreenSupplierListParams) => {
  return request<{ data: PageReturn<GreenSupplierInfo> }>({
    method: 'get',
    url: '/system/greenSupplier/list',
    params,
  });
};

// 删除供应商
export const apiDeleteGreenSupplier = (params: { id: number }) => {
  return request<{ data: string }>({
    method: 'get',
    url: '/system/greenSupplier/delete',
    params,
  });
};

// 新增供应商
export const apiAddGreenSupplier = (data: GreenSupplierInfo) => {
  return request<{ data: string }>({
    method: 'POST',
    url: '/system/greenSupplier/add',
    data,
  });
};
// 编辑供应商
export const apiEditGreenSupplier = (data: GreenSupplierInfo) => {
  return request<{ data: string }>({
    method: 'POST',
    url: '/system/greenSupplier/update',
    data,
  });
};
// 供应商详情
export const apiGetGreenSupplierInfo = (params: { id: number }) => {
  return request<{ data: GreenSupplierInfo }>({
    method: 'get',
    url: '/system/greenSupplier/info',
    params,
  });
};
