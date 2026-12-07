import { request } from '@/api/request';

import { CBAMParameter } from '../../type';

export const getCBAMParameterDetails = (id: number) => {
  return request<{ data: CBAMParameter }>({
    url: `/cbam/inner/info/${id}`,
  });
};
