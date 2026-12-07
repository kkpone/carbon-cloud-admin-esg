import { request } from '@/api/request';

export interface UpdateNotice {
  id?: number | string;
  title: string;
  content: string;
  publishTime: string;
  status?: number;
  updateTime?: string;
}
export const getNoticePage = (pageNum: number, pageSize: number) =>
  request<{ data: { list: UpdateNotice[]; total: number } }>({
    method: 'get',
    url: '/ccdbUpdateNotice/page',
    params: { pageNum, pageSize },
  });
export const saveNotice = (data: UpdateNotice) =>
  request({
    method: 'post',
    url: '/ccdbUpdateNotice/save',
    data,
  });
export const changeNotice = (
  id: number | string,
  action: 'publish' | 'withdraw' | 'delete',
) =>
  request({
    method: 'post',
    url: `/ccdbUpdateNotice/${id}/${action}`,
  });
