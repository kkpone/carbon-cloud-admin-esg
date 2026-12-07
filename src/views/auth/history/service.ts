import { Moment } from 'moment';
import { request } from '@/api/request';
import { PageQueryParams, PageQueryParamsOwer } from '../../../typings';

// 操作日志
export interface OrganSearchParams extends PageQueryParams {
  company_name?: string; // 组织名称
  institutionID?: string; // 组织编号
  phone_numbers?: number; // 负责人电话
}

export interface OrganSearchParamsOwer extends PageQueryParamsOwer {
  company_name?: string; // 组织名称
  institutionID?: string; // 组织编号
  phone_numbers?: number; // 负责人电话
}

// 表格的每一列信息
export interface Column {
  operName: string;
  operTime: string;
  title: string;
  operLogFormat: string;
}

// 查看当前这条列表的详情
export interface ApiOperLogType {
  title: string | null; // 组织名称
  operName: string | null;
  beginTime: [Moment, Moment] | null; // 行业类别
  endTime: [Moment, Moment] | null; // 行业类别; // 行业编号
  pageSize?: number; // 行业规模
  pageNum?: number; // 行业所在地区
}
interface SearchProps {
  title: string | null; // 组织名称
  operName: string | null;
  beginTime: string | Moment | null; // 行业类别
  endTime: string | Moment | null; // 行业类别; // 行业编号
  pageSize?: number; // 行业规模
  pageNum?: number; // 行业所在地区
}
export function apiOperLog(params: SearchProps) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/monitor/operlog/list',
    params,
  });
}
// 2.操作模块数据查询

export function apiOperlogModuleList() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/monitor/operlog/moduleList',
  });
}
