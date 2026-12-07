import { request } from '@/api/request';

import { CBAMParameter } from '../type';

export const getCBAMList = (params: { pageNum: number; pageSize: number }) => {
  return request<{ data: { records: CBAMParameter[]; total: number } }>({
    url: '/cbam/innerPage',
    params,
  });
};

export const updateCBAM = (data: CBAMParameter) => {
  return request({
    url: '/cbam/inner/update',
    method: 'PUT',
    data,
  });
};
