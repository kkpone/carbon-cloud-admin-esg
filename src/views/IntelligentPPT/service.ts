import { request } from '@api/request';

import { QueryPPTParams, QueryPPTResponse } from './type';

// 字典项类型
export interface DictItem {
  name: string;
  code: string;
  type: number;
}

// 字典列表响应类型
export interface DictListResponse {
  code: number;
  msg: string;
  data: DictItem[];
}

// 获取字典列表
export function queryDictListAPI(type: 0 | 1) {
  return request<DictListResponse>({
    method: 'GET',
    url: '/pt/ptPage/dictList',
    params: {
      type,
    },
  });
}

export function queryPPTAPI(params: QueryPPTParams) {
  return request<QueryPPTResponse>({
    method: 'GET',
    url: '/pt/ptPage/search',
    params,
  });
}

// 申请下载接口参数
export interface ApplyDownloadParams {
  id: number;
  applyReason: string;
}

// 申请下载响应
export interface ApplyDownloadResponse {
  code: number;
  msg: string;
  data?: any;
}

// 申请下载
export function applyDownloadAPI(params: ApplyDownloadParams) {
  return request<ApplyDownloadResponse>({
    method: 'GET',
    url: '/pt/ptPage/applyDown',
    params,
  });
}

// 下载申请列表项类型
export interface DownloadApplyItem {
  id?: number;
  userId?: number;
  fileId?: number;
  fileName?: string;
  fileUrl?: string;
  applyReason?: string;
  status?: number | null; // 0: 待审核, 1: 已通过, 2: 已拒绝
  remark?: string;
  pageId?: number;
  createBy?: number;
  createByName?: string;
  createTime?: string;
  updateBy?: number;
  updateTime?: string;
  updateByName?: string;
  delFlag?: number;
  [key: string]: any;
}

// 下载申请列表参数
export interface DownloadApplyListParams {
  pageNum: number;
  pageSize: number;
}

// 下载申请列表响应
export interface DownloadApplyListResponse {
  code: number;
  msg: string;
  data: {
    rows: DownloadApplyItem[];
    total: number;
  };
}

// 获取下载申请列表
export function queryDownloadApplyListAPI(params: DownloadApplyListParams) {
  return request<DownloadApplyListResponse>({
    method: 'GET',
    url: '/ptApply/list',
    params,
  });
}

// 获取我的下载申请列表
export function queryMyDownloadApplyListAPI() {
  return request<DownloadApplyListResponse>({
    method: 'GET',
    url: '/ptApply/myList',
  });
}

// 审核下载申请参数
export interface AuditDownloadApplyParams {
  id: number;
  status: number; // 1: 通过, 2: 不通过
  remark?: string; // 备注（拒绝原因）
}

// 审核下载申请
export function auditDownloadApplyAPI(params: AuditDownloadApplyParams) {
  return request({
    method: 'POST',
    url: '/ptApply/audit',
    data: params,
  });
}

export function queryCollectPPTAPI(params: QueryPPTParams) {
  return request<QueryPPTResponse>({
    method: 'GET',
    url: '/pt/ptPage/myStars',
    params,
  });
}

export function queryUploadPPTAPI() {
  return request<QueryPPTResponse>({
    method: 'GET',
    url: '/ptFile/myFiles',
  });
}

// 审核申请列表参数
export interface AuditApplicationListParams {
  pageNum: number;
  pageSize: number;
}

// 审核申请列表项
export interface AuditApplicationItem {
  id?: number;
  type?: number;
  fileName?: string;
  fileType?: string | null;
  fileUrl?: string;
  businessType?: string;
  industry?: string;
  status?: number | null;
  createBy?: number;
  createTime?: string;
  updateBy?: number;
  updateTime?: string;
  updateByName?: string;
  delFlag?: number;
  remark?: string;
  [key: string]: any;
}

// 审核申请参数
export interface AuditApplicationParams {
  id: number;
  status: number; // 1: 通过, 2: 不通过
  type?: number; // 0: 公开, 1: 私有
  remark?: string; // 备注（可选）
}

// 审核申请列表响应
export interface AuditApplicationListResponse {
  code: number;
  msg: string;
  data: {
    rows: AuditApplicationItem[];
    total: number;
  };
}

// 获取审核申请列表
export function queryAuditApplicationListAPI(
  params: AuditApplicationListParams,
) {
  return request<AuditApplicationListResponse>({
    method: 'GET',
    url: '/ptFile/list',
    params,
  });
}

// 审核申请
export function auditApplicationAPI(params: AuditApplicationParams) {
  return request<{ code: number; msg: string; data: any }>({
    method: 'POST',
    url: '/ptFile/audit',
    data: params,
  });
}

export function uploadPPTAPI(file: File, type: number) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', String(type));

  return request({
    method: 'POST',
    url: `/pt/ptPage/upload`,
    data: formData,
  }).catch(error => {
    throw error;
  });
}

export function deletePPTAPI(params: { id: number }) {
  return request({
    method: 'DELETE',
    url: `/ptFile/file/delete/${params.id}`,
  });
}

type DataItem = {
  id: number;
  title: string;
  titleUrl: string;
  ccdbIcon: string;
  content: string;
  jumpUrl: null;
};

type DataInfo = {
  one: DataItem[];
  three: DataItem[];
};

type Response = {
  code: number;
  msg: string;
  data: DataInfo;
  lang: null;
};

// 获取申请选项
export function ccloudCcdbInfo() {
  return request<Response>({
    method: 'GET',
    url: `/management/system/website/ccloudCcdbInfo`,
  });
}

interface List {
  code: number;
  msg: string;
  data: string[];
  lang: null;
}

export function ccdbSearchlist() {
  return request<List>({
    method: 'POST',
    url: `/management/system/factor/ccdbSearchlist`,
  });
}

export function associateWordCcdb(data: { name: string }) {
  return request<List>({
    method: 'POST',
    url: `/management/system/factor/associateWordCcdb`,
    data,
  });
}

export interface IRecommendInfo {
  institution: null | string;
  unit: string;
  year: string | null;
  isCollectFactor: string; // 0 未收藏 1 已收藏
  name: string;
  id: string;
  cValue: string;
  /** 是否加密 */
  isEncryption: '0' | '1';
  /** 0 未开通产品 1 已开通产品  */
  productPermissions: '0' | '1';
}

interface IRecommendList {
  code: number;
  msg: string;
  data: IRecommendInfo[];
  lang: null;
}

export function ccdbRecommendData() {
  return request<IRecommendList>({
    method: 'POST',
    url: `/management/system/factor/ccdbRecommendData`,
  });
}

export function addPPTCollect(params: { id: number }) {
  return request({
    method: 'GET',
    url: '/pt/ptPage/star',
    params,
  });
}
/**
 * 表示响应的数据结构
 */
type TQueryData = {
  /**
   * 页码
   */
  pageNum: number;
  /**
   * 每页的数量
   */
  pageSize: number;
  /**
   * 分母单位
   */
  factorUnitM: string;
  /**
   * 名称
   */
  name: string;
  /**
   * 查询标识 key
   */
  queryKey: string;
  /**
   * 发布年份
   */
  year: string;
  /**
   * 发布国家
   */
  countries: string;
  /**
   * 签名（MD5 加密，由 name + timestamp + 密钥组成）
   */
  sign: string;
  /**
   * 时间戳
   */
  timestamp: string;
  sortField: string; // 排序字段 institution 发布机构 year 年份 cValue 因子值
  sortType: 'asc' | 'desc'; // asc 正序 desc 倒序
  institution: string;
};

/**
 * 表示一行数据的类型
 */
export type Row = {
  /**
   * 因子模式
   */
  factorPattern: string;
  /**
   * 年份
   */
  year: string | null;
  /**
   * 分数
   */
  scores: number;
  /**
   * 是否收集因子
   */
  isCollectFactor: string;
  /**
   * 描述
   */
  description: string | null;
  /**
   * 国家
   */
  countries: string | null;
  /**
   * 排放因子
   */
  emission_factor: string;
  /**
   * 机构
   */
  institution: string | null;
  /**
   * 单位
   */
  unit: string;
  /**
   * C 值
   */
  cValue: string;
  /**
   * 名称
   */
  name: string;
  /**
   * ID
   */
  id: string;
  /**
   * 因子
   */
  factor: string;

  /**
   * 规格/型号
   */
  specification: string;
  /** 是否加密 */
  isEncryption: '0' | '1';
  /** 0 未开通产品 1 已开通产品  */
  productPermissions: '0' | '1';
};

/**
 * 表示机构列表中的一项
 */
type InstitutionItem = {
  /**
   * 机构名称
   */
  institution: string;
  /**
   * 数量
   */
  counts: number;
  id: number;
};

/**
 * 整体的响应类型
 */
type SearchResponse = {
  /**
   * 总数
   */
  total: number;
  /**
   * 数据行数组
   */
  rows: Row[];
  /**
   * 状态码
   */
  code: number;
  /**
   * 消息
   */
  msg: string;
  /**
   * 查询标识 key
   */
  queryKey: string;
  /**
   * 总和总数
   */
  sumTotal: number;
  /**
   * 机构列表
   */
  institutionsList: InstitutionItem[];
};

export function factorCcdbListSearch(data: Partial<TQueryData>) {
  return request<SearchResponse>({
    method: 'POST',
    url: '/management/system/factor/factorCcdbListSearch',
    data,
  });
}

/**
 * 表示该数据结构的类型
 */
type NextData = {
  /**
   * 因子 ID
   */
  factorId: string;
  /**
   * 分母单位
   */
  factorUnitM: string;
  /**
   * 名称
   */
  name: string;
  /**
   * 发布年份
   */
  year: string;
  /**
   * 发布国家
   */
  countries: string;
  /**
   * 排序字段
   */
  sortField: 'institution' | 'year' | 'cValue';
  /**
   * 搜索方向
   */
  searchNext: 'up' | 'down';
};

/**
 * 表示气体数据的类型
 */
type GasData = {
  /**
   * 因子单位
   */
  factorUnit: string;
  /**
   * 分母单位
   */
  factorUnitM: string;
  /**
   * 温室气体类型
   */
  greenhouseGasesType: string;
  /**
   * 因子值
   */
  factorValue: string;
  /**
   * ID
   */
  id: number;
  /**
   * 类型
   */
  type: string;
  /**
   * 有效单位
   */
  activeUnit: any;
};

/**
 * 表示主要数据的类型
 */
export type DataMain = {
  /**
   * 源 ID
   */
  sourceId: number;
  /**
   * 区域
   */
  area: any;
  /**
   * 因子模式
   */
  factorPattern: string;
  /**
   * 业务
   */
  business: any;
  /**
   * 年份
   */
  year: string;
  /**
   * 文档类型
   */
  documentType: any;
  /**
   * 描述
   */
  description: string;
  /**
   * 规格
   */
  specification: string;
  /**
   * 源级别
   */
  sourceLevel: any;
  /**
   * 国家
   */
  countries: string;
  /**
   * 源
   */
  source: string;
  /**
   * 机构
   */
  institution: string;
  /**
   * 单位
   */
  unit: string;
  /**
   * C 值
   */
  cValue: string;
  /**
   * 名称
   */
  name: string;
  /**
   * 因子类型
   */
  factorType: string;
  /**
   * 公式
   */
  formula: any;
  /**
   * ID
   */
  id: string;
  /**
   * 气体数据
   */
  gasData: GasData[];
  /** 是否加密 */
  isEncryption: '0' | '1';
  /** 0 未开通产品 1 已开通产品  */
  productPermissions: '0' | '1';
};

/**
 * 整体的响应类型
 */
type QueryCcdbNextResponse = {
  /**
   * 消息
   */
  msg: string;
  /**
   * 代码
   */
  code: number;
  /**
   * 数据
   */
  data: DataMain;
};

export function queryCcdbNext(data: Partial<NextData>) {
  return request<QueryCcdbNextResponse>({
    method: 'POST',
    url: '/management/system/factor/queryCcdbNext',
    data,
  });
}

export function queryCcdbinfo(params: { id: string }) {
  return request<QueryCcdbNextResponse>({
    method: 'GET',
    url: '/management/system/factor/queryCcdbinfo',
    params,
  });
}

export enum EDelType {
  word = '1',
  all = '2',
}

export interface IDelSearch {
  searchKeywords?: string;
  delType?: EDelType; // 1 搜索词清除 2 全部搜索记录清除
}

export function ccdbSearchDel(data: IDelSearch) {
  return request<QueryCcdbNextResponse>({
    method: 'POST',
    url: '/management/system/factor/ccdbSearchDel',
    data,
  });
}

type SortType = 'asc' | 'desc';

interface ICollectList {
  pageNum: number;
  /**
   * 每页大小
   */
  pageSize: number;
  /**
   * 名称
   */
  name?: string;
  /**
   * 排序字段
   */
  sortField?: string;
  /**
   * 排序类型
   */
  sortType?: SortType;
}

export function ccdbCollectList(data: ICollectList) {
  return request<SearchResponse>({
    method: 'POST',
    url: '/management/system/factor/ccdbCollectList',
    data,
  });
}

// 表示反馈信息的类型
type FeedbackInfo = {
  // 反馈的内容
  content: string;
  // 反馈的类型，1 表示因子反馈，2 表示其它反馈，3 表示官网因子反馈
  type: 1 | 2 | 3;
  // 产品分类，字典Carbon_Footprint中的值，此处示例为"CCDB"
  productType: string;
  // 联系人姓名
  clientName: string;
  // 公司/机构名称
  orgName: string;
  // 手机号码
  mobile: string;
  // 电子邮箱地址
  email: string;
  // 建议相关的文件数组
  suggestionFiles?: {
    // 文件名称
    name: string;
    // 文件对应的URL地址
    url: string;
  }[];
};

export const postSuggestion = (data: FeedbackInfo) =>
  request<{
    data: { code: number };
  }>({
    method: 'POST',
    data,
    url: '/management/suggestion/add',
  });

/**
 * 申请状态枚举
 */
/**
 * 申请状态（后端返回数字）
 */
export enum ApplicationStatus {
  /** 待审核 */
  PENDING = 0,
  /** 已通过 */
  APPROVED = 1,
  /** 已拒绝 */
  REJECTED = 2,
}

/**
 * 申请列表项类型（后端数据结构）
 */
export interface ApplicationItem {
  id: number;
  userId: number;
  fileId: number;
  fileName: string;
  fileUrl: string;
  applyReason: string;
  status: number;
  remark: string | null;
  pageId: number;
  createBy: number;
  createTime: string;
  updateBy: number;
  updateTime: string;
  updateByName: string;
  delFlag: number;
}

/**
 * 申请列表查询参数
 */
export interface QueryApplicationParams {
  status?: number;
  pageNum?: number;
  pageSize?: number;
}

/**
 * 申请列表响应
 */
export interface QueryApplicationResponse {
  code: number;
  msg: string;
  data: {
    rows: ApplicationItem[];
    total: number;
  };
}

/**
 * 查询我的申请列表
 */
export function queryMyApplicationAPI(params?: QueryApplicationParams) {
  return request<QueryApplicationResponse>({
    method: 'GET',
    url: '/ptApply/myList',
    params,
  });
}
