import { request } from '@/api/request';

export interface UserLoginData {
  account: string;
  password: string;
}
export interface RequestListType {
  total: number;
  rows: Parmas[];
  code: number;
  msg: string;
  page: number;
  pageSize: number;
}
export interface Parmas {
  createTimeFormat?: Date;
  orgName: string;
  clientName: string;
  sourceType?: string;
  nickName?: string;
  clewId?: number | null;
  phonenumber: string;
  endTime: string;
  beginTime: string;
  createType: string | null;
  sourceTypeFormat: string | null;
  pageNum: number;
  pageSize: number;
}

export interface ClewListType {
  createTimeFormat: Date;
  orgName: string;
  clientName: string;
  sourceType: string;
  nickName: string;
  clewId: number;
  phonenumber: string;
  createType: string;
}
// 获取用户线索列表
export function apiClewList(params: Parmas) {
  return request<RequestListType>({
    method: 'get',
    url: '/system/clew/list',
    params,
  });
}
export interface EnumList {
  dictLabel: string;
  dictValue: string;
  dictType: string;
  enumList: EnumList[];
}

export interface DicType {
  map: any;
  msg: null;
  code: number;
  data: EnumList[];
}

// 字典->渠道来源
export function apiClewSource() {
  return request<DicType>({
    method: 'get',
    url: '/system/clew/source',
  });
}
export interface DetailType {
  title: string;
  name?: string;
  placeholder?: string;
  type?: string;
  class?: string;
  buttontext?: string;
  value?: string;
  disabled?: boolean;
  select_list?: {
    dictLabel?: string;
    dictValue?: string;
    id?: string | number;
    name?: string;
  }[];
  maxLength?: number;
  isNeedButton?: boolean;
  defaultValue?: string;
  dataSource?: [];
  modelLabel?: string;
  allowClear?: boolean;
}
interface BeasType {
  msg: null;
  code: number;
  data: any;
}

// 线索详情
export function apiClewDetail(clewId: string | null) {
  return request<BeasType>({
    method: 'get',
    url: `/system/clew/${clewId || ''}`,
  });
}
// export function apiGetVerifyCode(data: MobileLoginiData) {
//   return request({
//     method: 'POST',
//     url: '/sms',
//     data,
//   });
// }
export interface AddType {
  orgName: string;
  clientName: string;
  phonenumber: string;
  email: string;
  deptName: string;
  postName: string;
  projectStage: string;
  remark: string;
}
export function apiClewAll(data: AddType) {
  return request<{
    msg: null | string;
    code: number;
  }>({
    method: 'post',
    url: `system/clew/add`,
    data,
  });
}
