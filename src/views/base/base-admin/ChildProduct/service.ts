import { request } from '@/api/request';
import { ChildProduct, ProductSku } from './type';
import { TreeItemType } from '../../service';

export const addChildProduct = (data: Omit<ChildProduct, 'id'>) => {
  return request({
    method: 'post',
    url: '/system/saas/addProductChild',
    data,
  });
};

export const editChildProduct = (data: ChildProduct) => {
  return request({
    method: 'post',
    url: '/system/saas/editProduct',
    data,
  });
};

export const getChildProduct = (params: { id: string | number }) => {
  return request<{ data: ChildProduct }>({
    method: 'get',
    url: '/system/saas/getProductInfo',
    params,
  });
};

export const getParentPermissions = (params: {
  productId: string | number;
}) => {
  return request<{ data: TreeItemType[] }>({
    method: 'get',
    url: '/system/saas/parentProductPermissions',
    params,
  });
};

export const getProductSkuList = (params: { productId: string | number }) => {
  return request<{ data: ProductSku[] }>({
    method: 'get',
    url: '/system/saas/skuList',
    params,
  });
};
