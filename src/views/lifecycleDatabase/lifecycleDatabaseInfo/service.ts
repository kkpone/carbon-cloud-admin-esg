import { AxiosResponse } from 'axios';

import { request } from '@/api/request';

import {
  DownloadRecordResq,
  LifeCycleMenuDatum,
  LifeCyclePageRequest,
  LifeCyclePageResponse,
} from './type';

/**
 * @param params
 * @returns 获取联系人数据集
 */
export const getPageContactDataApi = (params: LifeCyclePageRequest) => {
  return request<LifeCyclePageResponse<unknown>>({
    method: 'get',
    url: '/ilcdContactData/page',
    params,
  });
};

/**
 * @param params
 * @returns 获取流数据集
 */
export const getPageFlowDataApi = (params: LifeCyclePageRequest) => {
  return request<LifeCyclePageResponse<unknown>>({
    method: 'get',
    url: '/ilcdFlowData/page',
    params,
  });
};

/**
 * @param params
 * @returns 获取过程数据集
 */
export const getPageProcessDataApi = (params: LifeCyclePageRequest) => {
  return request<AxiosResponse<LifeCyclePageResponse<unknown>>>({
    method: 'get',
    url: '/ilcdProcessData/page',
    params,
  });
};

/**
 * @param params
 * @returns 获取LCIA方法数据集
 */
export const getPageLciaMethodDataApi = (params: LifeCyclePageRequest) => {
  return request<AxiosResponse<LifeCyclePageResponse<unknown>>>({
    method: 'get',
    url: '/ilcdLciaMethodData/page',
    params,
  });
};

/**
 * @param params
 * @returns 获取单位组数据集
 */
export const getPageUnitGroupDataApi = (params: LifeCyclePageRequest) => {
  return request<AxiosResponse<LifeCyclePageResponse<unknown>>>({
    method: 'get',
    url: '/ilcdUnitGroupData/page',
    params,
  });
};

/**
 * @param params
 * @returns 获取来源数据集
 */
export const getPageSourceDataApi = (params: LifeCyclePageRequest) => {
  return request<AxiosResponse<LifeCyclePageResponse<unknown>>>({
    method: 'get',
    url: '/ilcdSourceData/page',
    params,
  });
};

/**
 * @param params
 * @returns 获取流特性数据集
 */
export const getPageFlowPropertyDataApi = (params: LifeCyclePageRequest) => {
  return request<AxiosResponse<LifeCyclePageResponse<unknown>>>({
    method: 'get',
    url: '/ilcdFlowPropertyData/page',
    params,
  });
};

/**
 *
 * @param params
 * @returns 获取左侧数据库菜单数据
 */
export const getLifeCycleMenuApi = () => {
  return request<{ data: LifeCycleMenuDatum[] }>({
    method: 'get',
    url: '/ilcdDb/tree',
  });
};

/**
 * @param params
 * @returns 新增数据库
 */
export const postLifeCycleMenuApi = (data: { name: string }) => {
  return request<{ data: LifeCycleMenuDatum }>({
    method: 'post',
    url: '/ilcdDb/add',
    data,
  });
};

/**
 * @param params
 * @returns 获取数据库详情
 */
export const getLifeCycleMenuDetailApi = (id: string) => {
  return request<{ data: { name: string } }>({
    method: 'get',
    url: `/ilcdDb/${id}`,
  });
};

/**
 * @param params
 * @returns 更新数据库
 */
export const putLifeCycleMenuApi = (data: { id: number; name: string }) => {
  return request<{ data: LifeCycleMenuDatum }>({
    method: 'post',
    url: `/ilcdDb/edit`,
    data,
  });
};

/**
 * @param params
 * @returns 删除数据库
 */
export const deleteLifeCycleMenuApi = (id: string) => {
  return request({
    method: 'POST',
    url: `/ilcdDb/delete`,
    data: {
      id,
    },
  });
};

/**
 * @returns 获取导入历史数据
 */
export const getLifeCycleMenuImportHistoryApi = (
  params: Pick<LifeCyclePageRequest, 'pageNum' | 'pageSize'> & {
    db: number;
  },
) => {
  return request<{ data: { list: unknown[]; total: number } }>({
    method: 'get',
    url: '/ilcdImportHistory/page',
    params,
  });
};

/**
 * @returns 下载导入模版
 */
export const getLifeCycleMenuImportTemplateApi = () => {
  return request<{ data: any }>({
    method: 'get',
    url: '/ilcdDb/importTemplate',
  });
};

/**
 * @returns 导入数据库
 */
export const postLifeCycleMenuImportApi = (data: {
  db: number;
  fileName: string;
  fileUrl: string;
}) => {
  return request({
    method: 'post',
    url: '/ilcdDb/uploadFile',
    data,
  });
};

/**
 * @returns 联系人详情
 */
export const getContactDetailApi = (id: number) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdContactData/${id}`,
  });
};

/**
 * @returns 流详情
 */
export const getFlowDetailApi = (id: number) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdFlowData/${id}`,
  });
};

/**
 * @returns LCIA详情
 */
export const getLciaDetailApi = (id: number) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdLciaMethodData/${id}`,
  });
};

/**
 * @returns 过程详情
 */
export const getProcessDetailApi = (id: number) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdProcessData/${id}`,
  });
};

/**
 * @returns 单位组详情
 */
export const getUnitGroupDetailApi = (id: number) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdUnitGroupData/${id}`,
  });
};

/**
 * @returns 来源详情
 */
export const getSourceDetailApi = (id: number) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdSourceData/${id}`,
  });
};

/**
 * @returns 流特性详情
 */
export const getFlowPropertyDetailApi = (id: number) => {
  return request<{ data: any }>({
    method: 'get',
    url: `/ilcdFlowPropertyData/${id}`,
  });
};

/**
 * @returns 导出过程
 */
export const getProcessExport = (data: {
  fileName?: string;
  db: number;
  /** 导出过程数据ids */
  processIds?: React.Key[];
  /** 是否全部导出, 0:非全部导出, 1: 全部导出 */
  allHasData: number;
}) => {
  return request<{ data: any }>({
    method: 'POST',
    url: `/ilcdDb/exportXml`,
    data,
  });
};

/**
 * @returns 下载记录列表
 */
export const getProcessDownloadRecordList = (params: {
  fileName?: string;
  pageNum: number;
  pageSize: number;
}) => {
  return request<LifeCyclePageResponse<DownloadRecordResq>>({
    method: 'GET',
    url: `ilcdExportHistory/page`,
    params,
  });
};
