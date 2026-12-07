import { request } from '@/api/request';
import {
  FormMulliteWebsiteArticleDeviceData,
  WebsiteArticleDataType,
  WebsiteArticleRequest,
} from './type';

/**
 * @param params
 * @returns 获取文章列表
 */
export const getPageWebsiteArticleApi = (params: WebsiteArticleRequest) => {
  return request<WebsiteArticleRequest>({
    method: 'get',
    url: '/websiteArticle/page',
    params,
  });
};
/**
 * @param params
 * @returns 新增文章
 */
export const addWebsiteArticleApi = (
  data: FormMulliteWebsiteArticleDeviceData,
) => {
  return request<{ code: number | string; msg: string }>({
    method: 'post',
    url: '/websiteArticle/add',
    data,
  });
};

/**
 * @param params
 * @returns 修改文章
 */
export const editWebsiteArticleApi = (
  data: FormMulliteWebsiteArticleDeviceData,
) => {
  return request<{ code: number | string; msg: string }>({
    method: 'post',
    url: '/websiteArticle/edit',
    data,
  });
};

/**
 * @param params
 * @returns 删除文章
 */
export const deleteWebsiteArticleApi = (data: { id: number }) => {
  return request({
    method: 'post',
    url: '/websiteArticle/delete',
    data,
  });
};

/**
 * @param params
 * @returns 获取文章详情
 */
export const getWebsiteArticleApi = (params: { id: number }) => {
  return request<{ data: WebsiteArticleDataType }>({
    method: 'get',
    url: `/websiteArticle/detail?id=${params?.id}`,
  });
};
