import { request } from '@/api/request';

export const getGreenElectricityPolicyInfo = (params: { id: string }) => {
  return request<{ data: Record<string, any> }>({
    method: 'get',
    url: '/elec/info',
    params,
  });
};

export const getProvince = (params: { level: number }) => {
  return request<{ data: Record<string, any>[] }>({
    url: '/elec/addressTree',
    params,
  });
};

export const addGreenElectricityPolicy = (data: Record<string, any>) => {
  return request<{ data: Record<string, any> }>({
    method: 'post',
    url: '/elec/add',
    data,
  });
};

export const updateGreenElectricityPolicy = (data: Record<string, any>) => {
  return request<{ data: Record<string, any> }>({
    method: 'post',
    url: '/elec/edit',
    data,
  });
};
