/**
 * @file 基础中台 单位换算
 */

import { Page } from '@/views/emission/service';
import { BackendResponse } from '../index-types';
import { request } from '../request';
import { ResponsePages, Units } from './type';

/**
 * @description 查询单位列表
 */
export const getUnits = (params: Page) =>
  request<ResponsePages<Units>>({
    url: `/system/unit/list`,
    params,
  });

export const unitAdd = (data: Omit<Units, 'id'>) =>
  request<BackendResponse<null>>({
    url: `system/unit/add`,
    method: 'post',
    data,
  });

export const unitEdit = (data: Units) =>
  request<BackendResponse<null>>({
    url: `system/unit/edit`,
    method: 'post',
    data,
  });

export const unitDelete = (id: string | number) =>
  request<BackendResponse<null>>({
    url: `/system/unit/remove?id=${id}`,
    method: 'DELETE',
  });
