import { request } from '@/api/request';

export const getCertInstitutionList = (params: Record<string, any>) => {
  return request({
    url: '/carbonAuth/institution/list',
    params,
  });
};

export const getCarbonLabelProductType = () =>
  request<{ data: { value: number; label: string }[] }>({
    method: 'get',
    url: '/carbonAuth/institution/productTypes',
  });

export const uploadInternalAuditFile = data =>
  request({
    method: 'POST',
    url: '/carbonAuth/certFiles/upload',
    data,
  });
