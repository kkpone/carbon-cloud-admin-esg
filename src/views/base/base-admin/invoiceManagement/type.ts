/*
 * @Author: 张明尧
 * @string: 2022-10-19 16:41:41
 */
import { Moment } from 'moment';
import { FetchPage } from '@/components/TableUtil/types/util';

/** 发票列表返回Data */
export interface InvoiceManagementData {
  code: number;
  msg: string;
  data: {
    rows: InvoiceManagementList[];
    total: number;
  };
}

/** 发票列表数据 */
export interface InvoiceManagementList {
  id: number;
  companyId: number;
  companyNum: string;
  companyName: string;
  invoiceTitile: string;
  taxCode: string;
  invoiceType: number;
  type: number;
  money: number;
  content: string;
  registeredAddress: string;
  registeredPhone: string;
  bank: string;
  bankAccount: string;
  phone: string;
  filePath: string;
  status: number;
  createBy: string;
  createTime: string;
  upstringBy: string;
  upstringTime: string;
  remark: string;
  delFlag: number;
  orderList: string;
}

/** 发票列表搜索数据 */
export interface InvoiceManagementSearch extends FetchPage {
  companyNum?: string;
  status?: string | number;
  applyForTime?: Moment[];
  startTime?: string;
  endTime?: string;
}
/** 上传发票的data */
export interface InvoiceManagementAddData {
  id?: number;
  status: number;
  filePath?: string;
}
/** 发票详情返回 */
export interface InvoiceManagementDetailData {
  id: number;
  companyId: number;
  companyNum: string;
  companyName: string;
  invoiceTitile: string;
  taxCode: string;
  invoiceType: number;
  type: number;
  money: number;
  content: string;
  registeredAddress: string;
  registeredPhone: string;
  bank: string;
  bankAccount: string;
  phone: string;
  filePath: string;
  status: number;
  createBy: string;
  createTime: string;
  upstringBy: string;
  upstringTime: string;
  remark: string;
  delFlag: number;
  orderList: OrderList[];
}
/** 订单详情 */
export interface OrderList {
  id: number;
  companyId: number;
  companyName: string;
  companyNum: string;
  orderId: string;
  orderName: string;
  orderInfo: string;
  testFlag: number;
  totalMoney: string;
  recieveMoney: number;
  realMoney: number;
  cutMoney: number;
  status: string;
  createBy: string;
  createTime: string;
  payTime: string;
  payCode: string;
  payStatus: string;
  payWay: string;
  codeUrl: string;
  invoiceFlag: number;
  auditState: string;
  auditBy: string;
  auditTime: string;
  auditRemark: string;
  delflag: number;
  upstringBy: string;
  upstringTime: string;
  origin: string;
  period: string;
  remark: string;
  orderIds: string;
  page: number;
  size: number;
  sort: string;
  beginTime: string;
  endTime: string;
  orderGoods: string;
  orderAuditRecords: string;
}
