import { Moment } from 'moment';
import { request } from '@/api/request';
import { PageQueryParams, PageQueryParamsOwer } from './typings';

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
export interface SearchProps {
  dictType: string | null; // 字典标识
  dictName: string | null; // 字典名称
}
interface Page {
  pageSize: string | number;
  pageNum: string | number;
}
export function apiSystemTypeList(params: SearchProps & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/type/list',
    params,
  });
}

// 新增字典
export function apiSystemTypeAdd(data: SearchProps) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/type/add',
    data,
  });
}
// 修改字典
export function apiSystemTypeEdit(
  data: SearchProps & { id?: string | number | null },
) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/type/edit',
    data,
  });
}

// 数据字典分类-查询字典分类数据列表
export function apiListByDictType(params: { dictType: string } & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'GET',
    url: '/system/data/listByDictType',
    params,
  });
}
export interface DataAddType {
  dictLabel: string;
  dictValue: string;
  dictType: string;
  dictSort: string;
  id?: string | number;
}
// 新增字典分类数据
export function apiDataAdd(data: DataAddType) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'post',
    url: '/system/data/add',
    data,
  });
}
// 修改字典分类数据
export function apiDataEdit(
  data: DataAddType & { id: string | number | null },
) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/data/edit',
    data,
  });
}
// 枚举值 数据列表
export interface MenuListTYpe {
  dictType?: string | null;
  dictLabel?: string | null;
  dictValue?: string | null;
  sourceType?: string | null;
}
export function apiSystemTypeMenuList(params: MenuListTYpe & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: {
      dictSort?: string;
      relatedValue?: string;
      dictType?: string | null;
      dictLabel?: string;
      dictValue?: string;
      sourceType?: string;
      id?: string;
    }[];
    total: number;
  }>({
    method: 'get',
    url: '/system/enum/list',
    params,
  });
}
// 分类api
export function apilistALLByDictType(params: { dictType: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/data/listALLByDictType',
    params,
  });
}
// 新增字典枚举值数据
export type AddMenyType = {
  dictSort?: string;
  relatedValue?: string;
  dictType?: string | null;
  dictLabel?: string;
  dictValue?: string;
  sourceType?: string;
  id?: string;
};
export function apiSystemTypeMenuAdd(data: AddMenyType) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'post',
    url: '/system/enum/add',
    data,
  });
}
// 编辑
// 新增字典枚举值数据
export function apiSystemTypeMenuEdit(data: AddMenyType) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'post',
    url: '/system/enum/edit',
    data,
  });
}
