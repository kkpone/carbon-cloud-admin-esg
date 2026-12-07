import { request } from '@/api/request';

export interface ParamsType {
  userName: string;
  page?: number;
  size?: number;
}

export interface Column {
  operName: string;
  operTime: string;
  title: string;
  operLogFormat: string;
}
// saas登录
export function selectLastLogin(data: ParamsType) {
  return request<{
    code: number;
    msg: string;
    data: { total: number; rows: [] };
  }>({
    method: 'POST',
    url: '/saas/loginLog/selectLastLogin',
    data,
  });
}

// 根据名字统计登录
export function apiAnalysisLogin(data: {
  userName: string;
  page: number | string;
  size: number | string;
}) {
  return request<{
    code: number;
    msg: string;
    data: { total: number; rows: [] };
  }>({
    method: 'post',
    url: '/saas/loginLog/analysisLogin',
    data,
  });
}
