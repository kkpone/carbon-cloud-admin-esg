import { request } from '@/api/request';

export const getGreenElectricityPriceList = (params: Record<string, any>) => {
  return request<{ data: { rows: Record<string, any>[]; total: number } }>({
    method: 'get',
    url: '/elecGreenPrice/list',
    params,
  });
};

export const getSupplierList = () => {
  return request<{ data: Record<string, any>[] }>({
    method: 'get',
    url: '/elecGreenPrice/supplyList',
  });
};

export const addSupplier = (data: { supplyName: string }) => {
  return request<{ data: string }>({
    method: 'post',
    url: '/elecGreenPrice/supplyAdd',
    data,
  });
};

export const deleteSupplier = (id: number) => {
  return request<{ data: Record<string, any> }>({
    method: 'delete',
    url: `/elecGreenPrice/supplyDelete/${id}`,
  });
};
export const getGreenElectricityPriceInfo = (params: { id: number }) => {
  return request<{ data: Record<string, any> }>({
    method: 'get',
    url: '/elecGreenPrice/info',
    params,
  });
};

export const addGreenElectricityPrice = (data: Record<string, any>) => {
  return request<{ data: Record<string, any> }>({
    method: 'post',
    url: '/elecGreenPrice/add',
    data,
  });
};

export const editGreenElectricityPrice = (data: Record<string, any>) => {
  return request<{ data: Record<string, any> }>({
    method: 'post',
    url: '/elecGreenPrice/edit',
    data,
  });
};

export const deleteGreenElectricityPrice = (id: number) => {
  return request<{ data: Record<string, any> }>({
    method: 'delete',
    url: `/elecGreenPrice/delete/${id}`,
  });
};
