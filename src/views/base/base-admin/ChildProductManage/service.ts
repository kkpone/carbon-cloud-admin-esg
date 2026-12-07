import { request } from '@/api/request';
import { SearchParams } from './type';
import { ChildProduct } from '../ChildProduct/type';

export const getChildProductList = (
  data: { parentId: number | string } & SearchParams,
) => {
  return request<{ data: { total: number; rows: ChildProduct[] } }>({
    method: 'post',
    url: '/system/saas/getProductsByParentId',
    data,
  });
};

export const updateProductStatus = (data: {
  id: number | string;
  status: number | string;
}) => {
  return request({
    method: 'post',
    url: '/system/saas/updateProductStatus',
    data,
  });
};
