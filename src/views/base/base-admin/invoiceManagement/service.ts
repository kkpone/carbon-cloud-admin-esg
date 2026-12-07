import { AxiosResponse } from 'axios';
import { request } from '@/api/request';
import { FetchPage } from '@/components/TableUtil/types/util';
import {
  InvoiceManagementAddData,
  InvoiceManagementData,
  InvoiceManagementDetailData,
} from './type';

/** 获取发票列表 */
export function getInvoiceManagementList(params: FetchPage) {
  return request<AxiosResponse<InvoiceManagementData>>({
    method: 'get',
    url: `/system/saas/getInvoices`,
    params,
  });
}

/** 上传发票 */
export function postInvoiceManagementAdd(data: InvoiceManagementAddData) {
  return request<{ code: number }>({
    method: 'post',
    url: `/system/saas/uploadInvoice`,
    data,
  });
}

/** 获取发票详情 */
export function getInvoiceManagementDetail(params: { id: string | number }) {
  return request<{ data: InvoiceManagementDetailData }>({
    method: 'get',
    url: `/system/saas/invoiceInfo`,
    params,
  });
}
