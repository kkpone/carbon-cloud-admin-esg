import { request } from '@/api/request';

export const getGreenElectricityPolicyList = (params: Record<string, any>) => {
  return request<{ data: { rows: Record<string, any>[]; total: number } }>({
    method: 'get',
    url: '/elec/list',
    params,
  });
};

export const deleteElectricityPolicy = (id: number) => {
  return request<{ data: string }>({
    method: 'delete',
    url: `/elec/delete/${id}`,
  });
};

export const toggleElectricityPolicy = (id: number) => {
  return request<{ data: string }>({
    method: 'post',
    url: `/elec/updateStatus/${id}`,
  });
};
