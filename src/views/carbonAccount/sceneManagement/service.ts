import { AxiosResponse } from 'axios';
import { request } from '@/api/request';
import { FetchPage } from '@/components/TableUtil/types/util';
import {
  ApiGetSceneManagement,
  SceneManagementItemSub,
  sceneManagementTableItem,
} from './type';

// 兑换记录的列表
export function ApiSceneManagementdListGet(params: FetchPage) {
  return request<AxiosResponse<ApiGetSceneManagement>>({
    method: 'get',
    url: `/account/sceneTpl/list`,
    params,
  });
}

// 兑换记录的启用或停用
export function ApiSceneManagementdListPostStatus(data: {
  id: number;
  sceneStatus: 0 | 1;
}) {
  return request<{ code: number; msg: string }>({
    method: 'post',
    url: `/account/sceneTpl/updateStatus`,
    data,
  });
}

// 兑换记录的列表-详情
export function ApiSceneManagementdListGetInfo(params: { id: number }) {
  return request<{ code: number; msg: string; data: sceneManagementTableItem }>(
    {
      method: 'get',
      url: `/account/sceneTpl/info`,
      params,
    },
  );
}

// 兑换记录的表单修改
export function ApiSceneManagementdListPostForm(data: SceneManagementItemSub) {
  return request<{ code: number; msg: string }>({
    method: 'post',
    url: `/account/sceneTpl/edit`,
    data,
  });
}
