// eslint-disable-next-line import/no-cycle
import { AxiosResponse } from 'axios';
import { request } from '@/api/request';

/**
 * GoodList 商品列表
 * **/
export type GoodListType = {
  goodsName?: string;
  status?: string;
  goodsId?: string;
};
export type SearchGoodType = {
  page: number;
  size: number;
  goodsName?: string;
  status?: string;
  time?: string[];
  beginTime?: string;
  endTime?: string;
  proofFlag?: string;
};
/**
 * 产品列表
 * **/
export function goodsList(
  params: SearchGoodType,
  history: string,
): Promise<AxiosResponse<any>> {
  let url = `/neutral/goods/list`;
  if (
    history.indexOf('record') >= 0 ||
    history.includes('writeoffVoucher/add') ||
    history.includes('writeoffVoucher/detail') ||
    history.includes('writeoffVoucher/edit')
  ) {
    url = `/neutral/orders/list`;
  } else if (history.includes('writeoffVoucher')) {
    // 注销凭证管理口地址
    url = `/neutral/proof/list`;
  }
  if (history.includes('inventoryHistory')) {
    // 库存记录接口地址
    url = `/neutral/stockRecord/list`;
  }

  return request<{
    data: { rows: []; total: number };
    code: number;
  }>({
    method: 'get',
    url,
    params,
  });
}
/**
 * 上下架\
 * "goodsId": 6, //id
 * "status": "0" //0未上架， 1上架
 */
export type GoodsUpdateStatusType = {
  goodsId: string;
  status: string;
};
export function goodsUpdateStatus(
  data: GoodsUpdateStatusType,
): Promise<AxiosResponse<any>> {
  return request<{
    data: { rows: GoodListType[]; total: number };
    code: number;
  }>({
    method: 'post',
    url: `/neutral/goods/updateStatus`,
    data,
  });
}
/**
 *商品详情接口
 * **/
export type GoodInfoType = {
  goodsId?: string;
  id?: string;
};
/**
 * 商品详情图 type
 *
 */
export type DetailImgs = {
  uid: string;
  name: string;
  url: string;
  // src: string;
};
export function goodsInfo(
  params: GoodInfoType,
  history: string,
): Promise<AxiosResponse<any>> {
  let url = `/neutral/goods/info`;
  if (history.indexOf('record') >= 0) {
    url = `/neutral/orders/info`;
  }
  return request<{
    data: { data: { detailImgs: DetailImgs[]; imgPath: DetailImgs[] } };
    code: number;
  }>({
    method: 'get',
    url,
    params,
  });
}
/**
 * 商品添加 接口
 */
const obj = {
  goodsName: '商品84', //商品名称
  price: 25, //价格
  amount: 37, //库存
  type: 'miez0w', //商品类型
  info: '4b6449', //商品简介
  imgPath: 'vswuxv', //商品缩略图
  itemName: 'jerry.rodriguez', //商品抵消项目名称
  itemPrice: 85, //项目购买单价
  itemAmount: 603, //项目购买量
  itemInfo: 'e72g95', //项目概述
  itemRemark: 'bn26e', //备注2
  remark: 'zir74s', //备注1
  detailImgs: [
    {
      url: 'path1',
    },
    {
      url: 'path2',
    },
  ], //商品详情图
};
export type GoodAddType = typeof obj;
export function goodsAdd(
  data: GoodAddType,
  history: string,
): Promise<AxiosResponse<any>> {
  let url = `/neutral/goods/add`;
  if (history.indexOf('record') >= 0) {
    url = `/neutral/orders/add`;
  }
  return request<{
    data: { data: { detailImgs: DetailImgs[]; imgPath: DetailImgs[] } };
    code: number;
  }>({
    method: 'post',
    url,
    data,
  });
}
/***
 * 编辑 商品接口
 *
 */
export function goodsEdit(
  data: GoodAddType & { goodsId: string },
  history: string,
): Promise<AxiosResponse<any>> {
  let url = `/neutral/goods/edit`;
  if (history.indexOf('record') >= 0) {
    url = `/neutral/orders/edit`;
  }
  return request<{
    data: { data: { detailImgs: DetailImgs[]; imgPath: DetailImgs[] } };
    code: number;
  }>({
    method: 'post',
    url,
    data,
  });
}
/**
 *
 *确认支付接口
 * @export
 * @param {{
 *   id: string;
 *   payImgPath: string;
 * }} data
 * @return {*}  {Promise<AxiosResponse<any>>}
 */
export function ordersUpdateStatus(data: {
  id: string;
  payImgPath: string;
}): Promise<AxiosResponse<any>> {
  return request<{
    data: { data: { detailImgs: DetailImgs[]; imgPath: DetailImgs[] } };
    code: number;
  }>({
    method: 'post',
    url: `/neutral/orders/updateStatus`,
    data,
  });
}
const getUserObj = {
  companyId: '1000000947183860',
  page: '1',
  size: '10',
};
type GetUserType = typeof getUserObj;
/**
 *  获取所有用户
 *
 * @export
 * @param {GetUserType} data
 * @return {*}  {Promise<AxiosResponse<any>>}
 */
export function getAllUser(params: GetUserType): Promise<AxiosResponse<any>> {
  return request<{
    data: { rows: [] };
    code: number;
  }>({
    method: 'get',
    url: `system/saas/getAllStaffs`,
    params,
  });
}
interface OutStockType {
  goodsId: string;
  amount: string;
  remark: string;
  costPrice?: string;
}
/**
 *  出库
 *
 * @export
 * @param {OutStockType} data
 * @return {*}  {Promise<AxiosResponse<any>>}
 */
export function apiOutStock(data: OutStockType): Promise<AxiosResponse<any>> {
  return request<{
    data: number;
    code: number;
    msg: string;
  }>({
    method: 'POST',
    url: `neutral/goods/outStock`,
    data,
  });
}
/**
 *  入库
 *
 * @export
 * @param {OutStockType} data
 * @return {*}  {Promise<AxiosResponse<any>>}
 */
export function apiInStock(data: OutStockType): Promise<AxiosResponse<any>> {
  return request<{
    data: number;
    code: number;
    msg: string;
  }>({
    method: 'POST',
    url: `neutral/goods/inStock`,
    data,
  });
}
// 关联订单
export function apiOrdersByProof(params: {
  id: number | string;
}): Promise<AxiosResponse<any>> {
  return request<{
    data: number;
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: `neutral/proof/ordersByProof`,
    params,
  });
}

/**
 *  注销凭证详情
 *
 * @export
 * @param {} data
 * @return {*}  {Promise<AxiosResponse<any>>}
 */
export function apiProofInfo(params: {
  id: string;
}): Promise<AxiosResponse<any>> {
  return request<{
    data: number;
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: `neutral/proof/info`,
    params,
  });
}

interface proofEditType {
  proofCode: string;
  proofName: string;
  type: string;
  price: string | number;
  amount: string;
  money: string | number;
  operator: string;
  proofImgs: string;
  proofOrders: { orderId: string }[];
  id?: number | string;
}

//关联订单列表
/**
 *  注销凭证编辑
 *
 * @export
 * @param {} data
 * @return {*}  {Promise<AxiosResponse<any>>}
 */
export function apiProofEdit(data: proofEditType): Promise<AxiosResponse<any>> {
  return request<{
    data: number;
    code: number;
    msg: string;
  }>({
    method: 'POST',
    url: `neutral/proof/edit`,
    data,
  });
}

/**
 *  注销凭证添加
 *
 * @export
 * @param {} data
 * @return {*}  {Promise<AxiosResponse<any>>}
 */
export function apiProofAdd(data: proofEditType): Promise<AxiosResponse<any>> {
  return request<{
    data: number;
    code: number;
    msg: string;
  }>({
    method: 'POST',
    url: `neutral/proof/add`,
    data,
  });
}
