/* eslint-disable */
import { AddPermissionType, TreeItemType } from '../../src/views/base/service';
import { BasicReq } from './type';

export const fet = <T = any>({
  method,
  url,
  basicReq,
  body,
  headers,
}: {
  url: string;
  method?: string;
  body?: BodyInit;
  basicReq: BasicReq;
  headers?: any;
}): Promise<T> =>
  fetch(basicReq.uri + url, {
    method: method || 'get',
    body: body || null,
    headers: {
      'Content-Type': 'application/json',
      authorization: basicReq.token,
      ...(headers || {}),
    },
  }).then(r => r.json());

/** 获取权限树 */
export const getAuths = (basicReq: BasicReq) => {
  return fet({
    url: `/system/saas/getAllPermissions?status=10`,
    basicReq,
  });
};

/** 修改权限树 */
export function editAddPermission(
  data: AddPermissionType & { id: number },
  basicReq: BasicReq,
) {
  return fet<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: TreeItemType[];
  }>({
    method: 'post',
    url: '/system/saas/editPermission',
    // @ts-ignore
    body: JSON.stringify(data),
    basicReq,
  });
}
/** 添加权限 */
export function apiAddPermission(data: AddPermissionType, basicReq: BasicReq) {
  return fet<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: TreeItemType[];
  }>({
    method: 'post',
    url: '/system/saas/addPermission',
    // @ts-ignore
    body: JSON.stringify(data),
    basicReq,
  });
}

// 删除
export function apiDeleteTreeById(
  data: { permissionId: number },
  basicReq: BasicReq,
) {
  const newData = new FormData();
  newData.append('permissionId', `${data.permissionId}`);
  return fet<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: TreeItemType[];
  }>({
    method: 'post',
    url: '/system/saas/deleteTreeById',
    // @ts-ignore
    data: newData,
    basicReq,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}
