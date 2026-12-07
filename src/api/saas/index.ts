/**
 * @file 碳云相关接口
 */

import { Moment } from 'moment';
import { request } from '../request';
import {
  CompanyUsers,
  NotificationPage,
  NotificationRow,
  PageResponse,
  SearchFrozensPayload,
  SearchFrozensRow,
  Suggests,
  UserCompanysRow,
} from './type';
import { Page as RequestPage } from '@/views/emission/service';
import { BackendResponse, JavaPageResponseRowInData } from '../index-types';

export type Page = {
  page: string | number;
  size: string | number;
};

export type NewPage = {
  pageNum: string | number;
  pageSize: string | number;
};
export type BackendResponsePage<T> = {
  msg: string;
  code: number;
  data: RowDatas<T>;
};
export interface AddType {
  id?: number | string;
  type: string;
  content: string;
  title: string;
  showType: string;
  publishType: string;
  publish: string;
  recieveType?: string;
  recieveUid?: string;
  startTime: string;
  endTime?: string | Moment;
  pubTime: string;
  imgUrl?: string;
  noticeFile?: string;
}
export interface RowDatas<T> {
  rows: T[];
  total: number;
}
export type UserCompanysProps = {
  userId: string | number;
} & Page;
export const getUserCompanys = (data: UserCompanysProps) =>
  request<BackendResponsePage<UserCompanysRow>>({
    method: 'post',
    data,
    url: `/system/saas/getUserCompanys`,
  });

export type CompanyUsersProps = {
  companyId: string;
} & Page;

export const queryCompanyUsers = (data: CompanyUsersProps) =>
  request<BackendResponsePage<CompanyUsers>>({
    method: 'post',
    data,
    url: `/system/saas/queryCompanyUsers`,
  });

/**
 * @description 意见反馈 list
 */
export const getSuggests = (params: RequestPage) =>
  request<BackendResponse<PageResponse<Suggests>>>({
    url: 'suggestion/list',
    params,
  });
/**
 * @description 意见详情
 */
export const getSuggestsDetail = (params: { id: string }) =>
  request<BackendResponse<Suggests>>({
    url: 'suggestion/queryById',
    params,
  });

/**
 * @description boss组织管理启用禁用
 */
export const creatOrganizationIsDisabled = (
  data: Omit<CompanyUsersProps, 'page' | 'size'>,
) =>
  request<BackendResponse<CompanyUsers>>({
    url: '/system/saas/editCompanyStatus',
    method: 'post',
    data,
  });

/**
 * @description 获取通知公告list
 */
export const apiGetNotificationList = (params: NotificationPage) =>
  request<JavaPageResponseRowInData<NotificationRow>>({
    url: '/system/notice/list_boss',
    method: 'get',
    params,
  });
/**
 * @description 删除通知公告list
 */
export const apiDeleteNotificationList = (params: { id: number }) =>
  request<JavaPageResponseRowInData<NotificationRow>>({
    url: '/system/notice/remove',
    method: 'DELETE',
    params,
  });
/**
 * @description 新增通知公告
 */

export const apiAddNotificationList = (data: AddType) =>
  request<JavaPageResponseRowInData<NotificationRow>>({
    url: '/system/notice/add',
    method: 'post',
    data,
  });

/**
 * @description 新增通知编辑
 */

export const apiAddNotificationEdit = (data: AddType) =>
  request<JavaPageResponseRowInData<NotificationRow>>({
    url: '/system/notice/edit',
    method: 'post',
    data,
  });

/**
 * @description 新增通知详情
 */

export const apiAddNotificationDetail = (params: { id: string | number }) =>
  request<BackendResponse<NotificationRow>>({
    url: '/system/notice/query_boss',
    method: 'get',
    params,
  });
/**
 * @description 冻结列表查询
 */
export const searchFrozenFrozenList = (params: SearchFrozensPayload) =>
  request<PageResponse<SearchFrozensRow>>({
    url: 'system/searchFrozen/frozenList',
    method: 'get',
    params,
  });

/**
 * boss冻结账号列表
 */
export const searchBossFrozenFrozenList = (params: SearchFrozensPayload) => {
  return request<PageResponse<SearchFrozensRow>>({
    url: '/system/user/frozenList',
    method: 'get',
    params,
  });
};

/**
 * @description 异常行为查询列表
 */
export const searchFrozenList = (params: SearchFrozensPayload) =>
  request<PageResponse<SearchFrozensRow>>({
    url: 'system/searchFrozen/list',
    method: 'get',
    params,
  });
/**
 * @description 解冻用户
 */
export const frozenRelieve = (id: string | number) =>
  request<BackendResponse<any>>({
    url: `system/searchFrozen/frozenRelieve?id=${id}`,
    method: 'post',
  });

/**
 * 解冻boss用户
 */
export const frozenRelieveBoss = (id: string | number) =>
  request<BackendResponse<any>>({
    url: `/system/user/frozenCancel`,
    method: 'get',
    params: { id },
  });
