import { BackendResponse } from '@/api/index-types';
import { request } from '@/api/request';

export const listALLByDictTypeBatch = <T>({
  dictTypes,
}: {
  dictTypes: string;
}) =>
  request<BackendResponse<T>>({
    url: `/system/enum/listALLByDictTypeBatch`,
    method: 'GET',
    params: { dictTypes },
  });
