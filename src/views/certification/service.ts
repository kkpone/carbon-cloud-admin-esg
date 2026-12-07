import { request } from '@/api/request';
import {
  ApplyInfoReturn,
  ApplyListParams,
  ApplyRecordsReturn,
  AuditParams,
  CarbonAuthInfoData,
  PageReturn,
  ReportResp,
  UploadFilesListReturn,
} from './type';

// 认证申请列表
export const apiGetApplyList = (params: ApplyListParams) => {
  return request<{ data: PageReturn<ApplyInfoReturn> }>({
    method: 'get',
    url: '/carbonAuth/apply/list',
    params,
  });
};

// 认证申请详情
export const apiGetApplyInfo = (params: { id: number }) => {
  return request<{ data: ApplyInfoReturn }>({
    method: 'get',
    url: '/carbonAuth/apply/info',
    params,
  });
};

// 审批记录
export function apiGetApplyAuditRecords(params: { applyNo: number }) {
  return request<{
    data: ApplyRecordsReturn[];
  }>({
    method: 'GET',
    url: `/carbonAuth/apply/auditRecords`,
    params,
  });
}
// 审批
export function apiPostApplyAudit(data: AuditParams) {
  return request<{
    data: string;
  }>({
    method: 'POST',
    url: `/carbonAuth/apply/audit`,
    data,
  });
}
// 上传文件
export function apiPostUploadFiles(data: {
  applyId: number;
  fileList: {
    name?: string;
    url?: string;
  }[];
}) {
  return request<{
    data: {
      name: string;
      url: string;
    }[];
  }>({
    method: 'POST',
    url: `/carbonAuth/apply/uploadFiles`,
    data,
  });
}
// 历史记录置为删除状态
export function apiDeleteFile(params: { id: number }) {
  return request<{
    data: string;
  }>({
    method: 'GET',
    url: `/carbonAuth/apply/deleteFile`,
    params,
  });
}

// 导入历史
export const apiGetUploadFilesList = (params: { id: number }) => {
  return request<{
    data: PageReturn<UploadFilesListReturn>;
  }>({
    method: 'get',
    url: '/carbonAuth/apply/authFiles',
    params,
  });
};
// 报告详情快照
export const apiGetReportSnapInfo = (params: { id: number }) => {
  return request<{
    data: ReportResp;
  }>({
    method: 'get',
    url: '/carbonAuth/apply/snapInfo',
    params,
  });
};

export const apiGetCarbonAuthInfo = (params: { id: string }) => {
  return request<{
    data: CarbonAuthInfoData;
  }>({
    method: 'get',
    url: '/carbonAuth/apply/carbonAuthDetail',
    params,
  });
};

// 认证项目列表
export function apiGETCarbonAuthList(params: any) {
  const hostname = window.location.hostname;
  // 拆分域名部分
  const parts = hostname.split('.');
  // 判断是否有二级域名，并检查是否包含 'business'
  const hasBusiness = parts.length > 2 && parts[0].includes('business');
  return request<any>({
    method: 'GET',
    url: `/carbonAuth/apply/list`,
    params: {
      ...params,
      type: hasBusiness ? 2 : undefined,
    },
  });
}

export const getDataBoardOrg = (params: { cYear: number | string }) =>
  request<{ data: any[] }>({
    method: 'get',
    url: '/enterprise/computation/task/dataBoard/orgTree',
    // debounced: true,
    params,
  });

/**
 * 获取组织树
 */
export function getOrgTree(params: { userId: number }) {
  return request<{ data: { tree: any[] } }>({
    method: 'GET',
    url: `/management/companyOrg/tree`,
    params,
  });
}

export const getAccountingSetting = () =>
  request<{ data: any }>({
    method: 'get',
    url: '/enterprise/fiscal/year/info',
  });

export const getAuthInfo = (params: { id: number }) =>
  request<{ data: any }>({
    method: 'get',
    url: '/carbonAuth/apply/info',
    params,
  });
