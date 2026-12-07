import { request } from '@/api/request';

export function searchRecordTrackGet(params: {
  trackId: string;
  pageNum: number;
  pageSize: number;
}) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/searchRecordTrack/trackDetailList',
    params,
  });
}
