/* eslint-disable @typescript-eslint/no-explicit-any */
import { request } from '@/api/request';

export const getAIReportList = (
  params: {
    pageNum: number;
    pageSize: number;
  } & Record<string, any>,
) => {
  return request<{ rows: any[]; total: number }>({
    method: 'get',
    url: '/cdp/model/list',
    params,
  });
};

export const addEditReport = (data: {
  id?: number;
  type: number;
  year: string;
  remark: string;
}) => {
  return request({
    method: 'post',
    url: '/cdp/model/save/or/update',
    data,
  });
};

export const copyReport = (params: {
  id: number;
  type: number;
  year: string;
  remark: string;
}) => {
  return request({
    method: 'get',
    url: '/cdp/model/copy',
    params,
  });
};

export const toggleReportStatus = (data: { id: number; status: number }) => {
  return request({
    method: 'post',
    url: '/cdp/model/status/update',
    data,
  });
};
