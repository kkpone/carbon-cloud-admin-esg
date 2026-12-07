/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-07-11 21:42:08
 * @LastEditors: hanguoqiang guoqiang@carbonstop.net
 * @LastEditTime: 2023-04-12 11:05:31
 */
import { isNull, isUndefined } from 'lodash-es';

import { BackendResponse, JavaPageResponse } from '@/api/index-types';
import { request } from '@/api/request';
import { RouteMaps } from '@/router';

import { EmissionSourceTypeItem } from './EmissionMineFactorDetail/service';
import {
  AddFactorSource,
  Dicts,
  FactorInfo,
  FactorInfoForms,
  FactorList,
  FactorSources,
  PreviewType,
  SourceFileListType,
  SourceList2Row,
} from './utils/index-type';

// 12 数据字典分类-根据字典标识查询字典分类-批量查询
export function apiListALLByDictTypeBatch(params: { dictTypes: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: any;
    total: number;
  }>({
    url: '/system/data/listALLByDictTypeBatch',
    params,
  });
}
// 标签 分类列表
interface ByLabelType {
  dictType: string;
  dictLabel?: string;
  dictValue?: string;
}
export function apiQsueryListBylableh(params: ByLabelType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/enum/queryListBylable',
    params,
  });
}
// 13 根据字典标识查询字典枚举值-批量查询 没有分页
export function apiMnumListALLByDictTypeBatch(params: { dictTypes: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: { [key: string]: Dicts[] };
    total: number;
  }>({
    method: 'get',
    url: '/system/enum/listALLByDictTypeBatch',
    params,
  });
}
// 因子库–>排放因子-组织因子产品配置-获取产品列表
export function apiGetAllProducts() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: { productId: string; id: string; productName: string }[];
    total: number;
  }>({
    method: 'get',
    url: '/system/prd/getAllProducts',
  });
}
interface BusinessSearchProps {
  businessName?: string;
  businessLabel?: string;
  status?: string;
}
export interface Page {
  pageSize: string | number;
  pageNum: string | number;
}
// 14  因子库–>排放因子-排放因子业务方-查询排放因子业务方列表
export function apiBusinessList(params: BusinessSearchProps & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/business/list',
    params,
  });
}
// 15  因子库–>排放因子-排放因子业务方-新增排放因子业务方
interface BusinessAddProps {
  businessName: string;
  businessLabel: string;
  remark: string;
}
export function apiBusinessAdd(data: BusinessAddProps) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/business/add',
    data,
  });
}
// 16 因子库–>排放因子-排放因子业务方-修改排放因子业务方
export function apiBusinessEdit(
  data: BusinessAddProps & { id: string | number },
) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/business/edit',
    data,
  });
}
// 17 因子库–>排放因子-排放因子业务方-获取排放因子业务方详细信息
export function apiBusinessQuery(params: { id: string | number }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/business/query',
    params,
  });
}
// 18. 因子库–>排放因子-排放因子业务方-启用/禁用排放因子业务方
export function apiBusinessStatus(data: { id: string | number }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/business/editBusinessStatus',
    data,
  });
}
// = ================组织因子配置==================//
// 20. 因子库–>排放因子-组织因子配置-查询组织列表
interface CompanyType {
  companyPhone?: string;
  companyId?: string;
  companyName?: string;
}
export function apiCompanyList(params: CompanyType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/prd/companyList',
    params,
  });
}
// 20因子库–>排放因子-组织因子产品配置-查询组织因子产品配置列表
interface ProListType {
  companyId: string;
}
export function apiProductList(params: ProListType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/prd/list',
    params,
  });
}
// 因子库–>排放因子-组织因子产品配置-获取组织详细信息
export function apiQueryCompany(params: ProListType) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      companyName: string;
      companyId: string;
      companyPhone: string;
      companyNum: string;
    };
  }>({
    method: 'get',
    url: '/system/prd/queryCompany',
    params,
  });
}
// 21. 因子库–>排放因子-组织因子产品配置-获取组织因子产品配置详细信息
export function apiProQuery(params: { id: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: { labelIds: string };
    total: number;
  }>({
    method: 'get',
    url: '/system/prd/query',
    params,
  });
}
// 22. 因子库–>排放因子-组织因子产品配置-新增组织因子产品配置
interface ProAddType {
  productId: string;
  labelIds: string;
  companyId: string;
}
export function apiProAdd(data: ProAddType) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/prd/add',
    data,
  });
}
// 23. 因子库–>排放因子-组织因子产品配置-修改组织因子产品配置

export function apiProEdit(data: ProAddType & { id: string | number }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'POST',
    url: '/system/prd/edit',
    data,
  });
}
// 24. 因子库–>排放因子-组织因子产品配置-删除组织因子产品配置
export function apiProRemove(params: { id: string | number }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'delete',
    url: '/system/prd/remove',
    params,
  });
}

// 因子库–>排放因子-我的因子单据-查询排放因子数据记录列表
interface MarkListType {
  name?: string;
  factorMarkType?: string;
  auditStatus?: string;
}
/**
 * @description 因子库–>排放因子-我的因子单据-查询排放因子数据记录列表
 */
export function apiMarkList(params: MarkListType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/mark/list',
    params,
  });
}
// 新增获取数值和公式类 表格相关数据
export interface ColUmsType {
  factorUnit: string;
  factorUnitM: string;
  greenhouseGasesType: string;
  co2eFactorUnitm: string;
  co2eValue: string;
  co2eFactorUnit: string;
  greenhouseGases: string; // 温室气体
  factorValue: string; // 因子数值
  id: string;
  type: string; // 类型
  activeUnit: string; // 活动数据单位
  calValue: string;
  calValueUnit: string;
}
export interface GasType {
  id?: number;
  paraName?: string;
  paraType?: string;
  paraUnit?: string;
  paraValue?: string;
  type?: string;
  factorUnit: string;
  activeUnit: string; // 活动数据单位
  factorValue: string; // 因子数值
  greenhouseGases: string; // 温室气体
}
export interface Formul {
  activeUnit?: string;
  factorUnit?: string;
  factorUnitM?: any;
  factorValue?: string;
  greenhouseGases?: string;
  greenhouseGasesType?: string;
  id?: number;
  type?: string;
}

export function apiSourceList() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: FactorSources;
    total: number;
  }>({
    method: 'get',
    url: '/system/gas/listGas',
  });
}
// 因子库–>排放因子-我的因子单据-选择因子来源-查询排放因子来源数据列表
export interface ApiSourceList2Type {
  enableStatus?: string; // 0禁用/1启用，必填
  pageNum: string | number; // 必填
  pageSize: string | number; // 必填
  applyYear?: string; // 有效期开始年份
  applyYearEnd?: string; // 截止年份
  institution?: string; // 来源版本名称
  parentName?: string; // 主来源发布机构
  year?: string; // 发布年份
  source?: string; // 来源文件名称
  sourceId?: string; // 数据版本ID
}
/**
 * @description 查询排放因子来源数据列表（新接口）
 */
export function apiSourceList2(params: ApiSourceList2Type) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: SourceList2Row[];
    total: number;
  }>({
    method: 'get',
    url: '/system/sourceMain/listData',
    params,
  });
}

/**
 * @description 查询排放因子来源数据列表（新接口）
 */
export function apiSourceList2SourceLite(params: ApiSourceList2Type) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: SourceList2Row[];
    total: number;
  }>({
    method: 'get',
    url: '/system/source/list',
    params,
  });
}

/**
 * @description 查询排放因子来源数据列表（新接口）
 */
export function apiSourceList2Lite(params: ApiSourceList2Type) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: SourceList2Row[];
    total: number;
  }>({
    method: 'get',
    url: '/system/sourceMain/list',
    params,
  });
}

/**
 * @description 因子来源禁启用
 */
export function toggleSourceEnableStatus(params: {
  id: number;
  enableStatus: number;
}) {
  return request({
    method: 'get',
    url: '/system/source/enableStatus',
    params,
  });
}

/**
 * @description 29. 因子库–>排放因子-我的因子单据-新增排放因子数据记录
 */
export function apiMarkAdd(
  data: Partial<FactorInfoForms>,
  url?: string,
  factorCompanyId?: string,
) {
  let queryUrl = '/system/mark/add';
  if (url && url?.indexOf('copy') >= 0 && factorCompanyId) {
    queryUrl = '/system/mark/addFactorMarkByCopy';
    // eslint-disable-next-line no-param-reassign
    data.factorCompanyId = factorCompanyId;
  }
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'post',
    url: queryUrl,
    data,
  });
}

//  因子库–>排放因子-我的因子单据-查询排放因子审核列表
interface QueryAuditListType {
  name?: string;
  auditStatus?: string;
  auditUser?: string;
  createBy?: string;
  factorMarkType?: string;
}
export function apiQueryAuditList(data: QueryAuditListType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'post',
    url: '/system/mark/queryAuditList',
    data,
  });
}
interface AuditType {
  commitNumber: string;
  factorIsNew: string;
  fAuditResult: string;
  createBy: string;
}
/** 初审列表
 */
export function apifAuditDetailList(params: AuditType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'GET',
    url: '/system/audit/list/fAuditDetailList',
    params,
  });
}
/** 复审列表
 */
export function apisAuditDetailList(params: AuditType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'GET',
    url: '/system/audit/list/sAuditDetailList',
    params,
  });
}
/** 评估列表
 */
export function apitAuditDetailList(params: AuditType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'GET',
    url: '/system/audit/list/tAuditDetailList',
    params,
  });
}

/**
 * 终评列表
 */
export function getFinalAssessmentList(params: AuditType & Page) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'GET',
    url: '/system/audit/list/fhAuditDetailList',
    params,
  });
}

// 因子库–>排放因子-我的因子单据-获取排放因子数据记录详细信息
// 0 待审核 1审核通过 1 审核不通过
export enum AuditStatus {
  '待审核',
  '审核通过',
  '审核不通过',
}
export enum FactorMarkType {
  'all' = '全部',
  'add' = '新增因子',
  'edit' = '修改因子',
  '全部' = 'all',
  '新增因子' = 'add',
  '修改因子' = 'edit',
}
export interface AuditInfo {
  auditList?: [];
  auditResult?: AuditStatus;
  modifyRecords?: string;
  factorIsNew?: FactorMarkType;
  fauditUser?: string;
}
// system/company/query 组织排放因子数据详情
export function apiMarkQuery(params: { id: string }, url?: string) {
  let apiUrl = '';
  if (
    (url &&
      (url?.includes(RouteMaps.factorExamine) ||
        url.includes(RouteMaps.myFactors))) ||
    url?.includes(RouteMaps.OrganizationFactorRating)
  ) {
    apiUrl = '/system/mark/query';
  }
  if (url && url.includes(RouteMaps.factorLibrary)) {
    // 排放因子库
    apiUrl = '/system/factor/query';
  }
  if (url && url.includes(RouteMaps.factorOrganization)) {
    // 排放因子库
    apiUrl = '/system/company/query';
  }
  if (url && url.includes(RouteMaps.factorOrganizationCopy)) {
    // 排放因子库
    apiUrl = '/system/company/getFactorCompanyInfo';
  }
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: FactorInfo;
    total: number;
  }>({
    method: 'get',
    url: apiUrl,
    params,
  });
}
// 因子库–>排放因子-排放因子库-获取排放因子数据详细信息
export function apiFactorQuery(params: { id: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      business: string;
      auditInfo: AuditInfo;
      labelFactor: string;
      gasData: ColUmsType[];
      formulaData: {
        carbonFactorFormula: GasType[];
        carbonFactorGas: Formul[];
      };
    };
    total: number;
  }>({
    method: 'get',
    url: '/system/factor/query',
    params,
  });
}
/**
 * @description 30. 因子库–>排放因子-我的因子单据-修改排放因子数据记录
 */
export function apiMarkEdit(
  data: Partial<FactorInfoForms & { id: string; factorId: string }>,
  url?: string,
  searchId?: string,
) {
  let pathUrl = '/system/mark/edit';
  if (url && url?.includes(RouteMaps.factorLibraryEdit)) {
    pathUrl = '/system/mark/addByFactor';
    // eslint-disable-next-line no-param-reassign
    data.factorId = searchId;
  } else {
    // eslint-disable-next-line no-param-reassign
    data.id = searchId;
  }

  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      business: string;
      labelFactor: string;
      gasData: ColUmsType[];
      formulaData: {
        carbonFactorFormula: GasType[];
        carbonFactorGas: Formul[];
      };
    };
    total: number;
  }>({
    method: 'POST',
    url: pathUrl,
    data,
  });
}
// 因子库–>排放因子-我的因子单据-查询排放因子审核列表
interface ApiAuditAddType {
  factorMarkId?: string;
  auditResult?: string;
  auditContent?: string;
}
export function apiAuditAdd(data: ApiAuditAddType) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: {
      business: string;
      labelFactor: string;
      gasData: ColUmsType[];
      formulaData: {
        carbonFactorFormula: GasType[];
        carbonFactorGas: Formul[];
      };
    };
    total: number;
  }>({
    method: 'POST',
    url: '/system/audit/add',
    data,
  });
}
// 因子库–>排放因子-排放因子库-查询排放因子数据列表
interface ApiFactorListType {
  cValue?: string;
  name?: string;
  facilities?: string;
  business?: string;
  factorType?: string; // 因子类型 1 数值类 2 公式类
  sourceLevel?: string;
  countries?: string;
  status?: string;
  queryKey?: string;
  unitNames?: string;
  t1?: number | null;
  t2?: number | null;
  unit?: string;
  queryType?: string;
}

// 碳足迹因子
export function apiFactorList(params: ApiFactorListType & Page) {
  return request<JavaPageResponse<FactorList>>({
    method: 'get',
    url: '/system/factor/list',
    params,
  });
}
//  因子库–>排放因子-排放因子库-启用/禁用排放因子
export function apiEditFactorStatus(data: { id: number }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    rows: [];
    total: number;
  }>({
    method: 'post',
    url: '/system/factor/editFactorStatus',
    data,
  });
}
// 组织排放因子 列表
interface ApiPompanyListType {
  startTime?: string;
  endTime?: string;
  statisticsType?: number;
}

export function apiPompanyList(params: ApiPompanyListType & Page) {
  return request<JavaPageResponse<FactorList>>({
    method: 'get',
    url: '/system/company/list',
    params,
  });
}

// . 因子库–>排放因子-因子概览-因子概览数据
export interface SourceType {
  labelTypeList?: {
    mapy: string[];
    mapx: {
      dictLabel: string;
      labelType: string;
    }[];
  }; // 排放因子类别
  dayNewFactorCounts?: number; // 今日新增因子
  auditFactorCounts?: number; // 待审核因子
  monthRankingList?: []; // 月榜
  monthNewFactorCounts?: number; // 本月新增
  allFactorCounts?: number; // 总条数
  allRankingList?: []; // 总榜
  quarterRankingList?: []; // 季度榜
  firstCounts?: number;
  secondCounts?: number;
  tfCounts?: number;
  fourCounts?: number;
  quarterNewFactorCounts?: number;
}
export function apiGetFactorStatisticalData() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: { data: SourceType };
    total: number;
  }>({
    method: 'get',
    url: '/system/factor/getFactorDataOverview',
  });
}
// 因子库–>排放因子-组织排放因子-获取组织排放因子数据详细信息
// /system/enum/listALLByDictTypeData
export function apiListALLByDictTypeData(params: { dictType: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/enum/listDictTypeAndDataByType',
    params,
  });
}

// 因子库–>排放因子-组织排放因子-获取组织排放因子数据详细信息
// /system/enum/listALLByDictTypeData
export function apiGetUnitDefault() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/enum/getUnitDefault',
    // params,
  });
}

// 因子库–>排放因子-组织排放因子-获取组织排放因子数据详细信息
// /system/enum/listALLByDictTypeData
export function apiGetCountriesDefault() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/enum/getCountriesDefault',
    // params,
  });
}

// 因子库–>排放因子-组织排放因子-获取组织排放因子数据详细信息
// /system/enum/listALLByDictTypeData
export function apiGetCountries() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: [];
    total: number;
  }>({
    method: 'get',
    url: '/system/enum/getCountriesData',
    // params,
  });
}

/**
 * @description 31. 因子库–>排放因子-我的因子单据-选择因子来源-获取排放因子来源数据详细信息
 */
export const getFactorSourceQuery = (params: { id: string | number }) =>
  request<BackendResponse<SourceList2Row>>({
    url: `/system/source/query`,
    params,
  });

/**
 * @description 31. 因子库–>排放因子-我的因子单据-选择因子来源-获取排放因子来源数据详细信息
 */
export const getFactorSourceQueryMain = (params: { id: string | number }) =>
  request<BackendResponse<SourceList2Row>>({
    url: `/system/sourceMain/query`,
    params,
  });
/**
 * @description 检查发布机构名称是否重复
 */
export const checkInstitutionDuplicate = (params: { institution: string }) =>
  request<BackendResponse<{ isDuplicate: boolean }>>({
    url: `/system/source/checkDuplicate`,
    method: 'get',
    params,
  });

/**
 * @description 29. 因子库–>排放因子-我的因子单据-选择因子来源-新增因子来源
 */
export const addFactorSource = (data: AddFactorSource) =>
  request<BackendResponse<null>>({
    url: `/system/source/add`,
    method: 'post',
    data,
  });

export type AddFactorSourceMain = {
  institution: string;
  countries: string;
};

/**
 * @description 29. 因子库–>排放因子-我的因子单据-选择因子来源-新增因子来源
 */
export const addFactorSourceMain = (data: AddFactorSourceMain) =>
  request<BackendResponse<null>>({
    url: `/system/sourceMain/add`,
    method: 'post',
    data,
  });
/**
 * @description 29. 因子库–>排放因子-我的因子单据-选择因子来源-修改因子来源
 */
export const editFactorSource = (data: AddFactorSource) =>
  request<BackendResponse<null>>({
    url: `/system/source/edit`,
    method: 'post',
    data,
  });

/**
 * @description 29. 因子库–>排放因子-我的因子单据-选择因子来源-修改因子来源
 */
export const editFactorSourceMain = (
  data: AddFactorSourceMain & {
    id: number;
  },
) =>
  request<BackendResponse<null>>({
    url: `/system/sourceMain/edit`,
    method: 'post',
    data,
  });
/** **证书管理(CertificateManage)***/
const returnCertifyStr = () => {
  return '';
};
/**
 * @description 证书管理分页查询列表
 * **/
type CertificateManageListType = {
  certificateNum?: string; // 证书编号
  companyNum?: string; // 组织编号
  companyName?: string;
  status?: string; // 1正常 2冻结
  pageNum: number;
  pageSize: number;
};
export const certificateManageList = (params: CertificateManageListType) =>
  request<
    BackendResponse<{
      rows: [];
      total: number;
    }>
  >({
    url: `${returnCertifyStr()}/certificateManage/`,
    method: 'GET',
    params,
  });
/**
 * @description 通过主键查询单条数据
 * **/

/**
 * @description 新增证书
 * **/
type CertificateManageAddType = {
  certificateName?: string;
  status?: number;
  certificatePath?: string;
  certificateNum?: string;
  companyName?: string;
  certificateType?: string;
  companyNum?: string;
};
export const certificateManageId = (id: string) =>
  request<BackendResponse<CertificateManageAddType & { id: string }>>({
    url: `${returnCertifyStr()}/certificateManage/${id}`,
    method: 'GET',
  });
export const certificateManageAdd = (data: CertificateManageAddType) =>
  request<BackendResponse<null>>({
    url: `${returnCertifyStr()}/certificateManage/`,
    method: 'post',
    data,
  });
/**
 *
 * @description 编辑证书
 * **/
export const certificateManageEdit = (
  data: CertificateManageAddType & { id: number },
) =>
  request<BackendResponse<null>>({
    url: `${returnCertifyStr()}/certificateManage/`,
    method: 'put',
    data,
  });

/**
 * @description 删除数据
 * **/

export const certificateManageDel = (params: { id: number }) =>
  request<BackendResponse<null>>({
    url: `${returnCertifyStr()}/certificateManage/`,
    method: 'DELETE',
    params,
  });

/**
 * @description 通过 证书编号查询证书详情
 * **/
export const queryCertificateByNum = (data: { icertificateByNumd: string }) =>
  request<BackendResponse<null>>({
    url: `${returnCertifyStr()}/certificateManage/`,
    method: 'GET',
    data,
  });

/** **
 * 组织排放因子审核
 * **/

/**
 * @description 审核列表
 * **/
type AapiSaasFactorManageType = {
  factorName?: string;
  userName?: string;
  type?: string; // 1 pc 2 小程序
  beginTime?: string | null; // 开始时间
  endTime?: string | null; // 结束时间
  opStatus?: string;
  pageNum: number;
  pageSize: number;
};
export const apiSaasFactorManage = (data: AapiSaasFactorManageType) =>
  request<
    BackendResponse<{
      rows: [];
      total: number;
    }>
  >({
    url: `${returnCertifyStr()}/saas/factorManage/queryByPage`,
    method: 'post',
    data,
  });
/**
 * @description 查询审核记录
 * **/
export const apiSassOperate = (data: { facId: string }) =>
  request<BackendResponse<{ operateId?: string; opFlag?: string }[]>>({
    url: `${returnCertifyStr()}/saas/operate/queryByPage`,
    method: 'post',
    data,
  });

/**
 * @description 新增审核
 * **/
type ApiSassOperateAddType = {
  status: string; // 1审核通过 2 审核不通过
  facId: string; // 提交ID
  opRate: string; // 评级
  awardType: string; // 奖励类型 : 1 现金 2 次数
  awardNum: string; // 奖励的值
  opFlag: string; // 审核说迷宫
};
export const apiSassOperateAdd = (data: ApiSassOperateAddType) =>
  request<
    BackendResponse<{
      rows: [];
      total: number;
    }>
  >({
    url: `${returnCertifyStr()}/saas/operate`,
    method: 'POST',
    data,
  });
/**
 *
 * @param params
 * @returns 搜索记录列表
 */
export function apiSearchRecordList(params: ApiPompanyListType & Page) {
  return request<JavaPageResponse<FactorList>>({
    method: 'get',
    url: '/system/searchRecord/list',
    params,
  });
}

/**
 *
 * @param params
 * @returns 搜索记录列表
 */
export function apiSearchRecordListNew(params: ApiPompanyListType & Page) {
  return request<JavaPageResponse<FactorList>>({
    method: 'get',
    url: '/system/searchRecordTrack/list',
    params,
  });
}
/**
 *
 * @param params
 * @returns 搜索统计列表
 */
export function apiSearchRecordListCalculate(
  params: ApiPompanyListType & Page,
) {
  return request<JavaPageResponse<FactorList>>({
    method: 'get',
    url: '/system/searchRecord/listCalculate',
    params,
  });
}

/**
 *
 * @param params
 * @returns 使用记录列表
 */
export function apiUseRecordList(params: ApiPompanyListType & Page) {
  return request<JavaPageResponse<FactorList>>({
    method: 'get',
    url: '/system/useRecord/list',
    params,
  });
}
/**
 *
 * @param params
 * @returns 使用统计列表
 */
export function apiUseRecordListCalculate(params: ApiPompanyListType & Page) {
  return request<JavaPageResponse<FactorList>>({
    method: 'get',
    url: '/system/useRecord/listCalculate',
    params,
  });
}
// boss-获取活动因子数据详细信息 副本
export function apiaddProgram(params: { id: string }) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: FactorInfo;
    total: number;
  }>({
    method: 'get',
    url: '/system/company/queryActivityFactor',
    params,
  });
}
// boss-因子导入模板下载
export function apiImportTemplate() {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: { name: string; url: string };
    total: number;
  }>({
    method: 'get',
    url: '/system/factor/import/template',
  });
}

// boss-来源导入预览

export function apiImportPreview(data: FormData) {
  return request<{
    code: number;
    msg: string;
    page: number;
    pageSize: number;
    data: PreviewType;
    total: number;
  }>({
    method: 'post',
    url: '/system/source/import/preview',
    data,
  });
}

// boss-导入来源数据
export function apiImportSource(data: FormData) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'POST',
    url: '/system/source/import/source',
    data,
  });
}

// 源文件查看
export function apiPreviewList(params: { id: number; thisKey: string }) {
  return request<{
    code: number;
    msg: string;
    data: { sourceFileList: SourceFileListType[] };
  }>({
    method: 'GET',
    url: '/system/source/import/preview/list',
    params,
  });
}
interface UploadParamsType {
  id: number;
  thisKey: string;
  sourceUrl?: string;
  sourceName?: string;
}
// 导入来源数据预览 -> 源文件上传
export function apiPreviewListUpload(params: UploadParamsType) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/source/import/preview/upload',
    params,
  });
}
// 导入来源数据预览 -> 源文件删除
export function apiPreviewDelete(
  params: UploadParamsType & { sourceFileId: string },
) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/source/import/preview/delete',
    params,
  });
}

// excel导入列表历史
export function apiExcelList(params: {
  type: number;
  pageSize: number;
  pageNum: number;
}) {
  return request<{
    code: number;
    rows: [];
    msg: string;
    total: number;
  }>({
    method: 'GET',
    url: '/system/source/excel/list',
    params,
  });
}
interface AuditInfoDataType {
  searchValue: null;
  createBy: string;
  createTime: Date;
  updateBy: string;
  updateTime: Date;
  remark: null;
  id: number;
  auditResult: string;
  status: string;
  commitNumber: string;
  fAuditTime: Date;
  sAuditTime: null;
  tAuditTime: null;
  factorIsNew: 'add' | 'edit';
  createBySelf: null;
  auditNum: null;
  markList: MarkList[];
  pageNum: null;
  pageSize: null;
  fauditContent: string;
  fauditUser: string;
  fauditResult: number;
  fauditTime: Date;
  sauditContent: string;
  sauditResult: number;
  sauditUser: string;
  sfactorLevel: string;
  tauditContent: null;
  tauditResult: number;
  tauditUser: null;
  tfactorLevel: null;
  tauditTime: null;
  sauditTime: null;
  fhAuditResult: number;
}
export interface MarkList {
  createTime: Date;
  updateTime: Date;
  id: string;
  factorId: null;
  name: string;
  year: string;
  sourceLanguageName: null;
  cValue: string;
  unit: string;
  sourceLanguage: null;
  factorSourceId: null;
  institution: string;
  countries: string;
  commitNumber: string;
  carbonFactorGas: null;
  carbonFactorFormula: null;
  multipartFileList: null;
  sourceFileList: null;
  factorMarkType: null;
  relationFactorList: null;
}
interface AuditOpreationType {
  id: string;
  auditType: number;
  auditContent: string;
}
// 初审详情
export function apifAuditInfo(params: { id: string }) {
  return request<{
    code: number;
    data: AuditInfoDataType;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/fAuditInfo',
    params,
  });
}
// 初审
export function apiFirstAudit(params: any) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/firstAudit',
    params,
  });
}

// 复审详情
export function apisAuditInfo(params: { id: string }) {
  return request<{
    code: number;
    data: AuditInfoDataType;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/sAuditInfo',
    params,
  });
}
// 复审
export function apiSecondAudit(
  params: AuditOpreationType & { sFactorLevel: string },
) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/secondAudit',
    params,
  });
}

// 评估详情
export function apitAuditInfo(params: { id: string }) {
  return request<{
    code: number;
    data: AuditInfoDataType;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/tAuditInfo',
    params,
  });
}

// 终评详情
export function apifhAuditInfo(params: { id: string }) {
  return request<{
    code: number;
    data: AuditInfoDataType;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/fhAuditInfo',
    params,
  });
}

// 评估
export function apiThirdAudit(
  params: AuditOpreationType & { createBy: string; tFactorLevel: string },
) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/thirdAudit',
    params,
  });
}

// 终评
export function finalAssess(
  params: AuditOpreationType & { createBy: string; fhFactorLevel: string },
) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/audit/fhAudit',
    params,
  });
}

// 导入因子
export function apiImportFactor(data: FormData) {
  return request<{
    code: number;
    msg: string;
    data: { url: string };
  }>({
    method: 'POST',
    url: '/system/factor/import/factor',
    data,
  });
}

// 申请公开
export function apiOpenFactor(params: { id: string }) {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'GET',
    url: '/system/mark/open/factor',
    params,
  });
}

// 审核信息中的因子列表
export const getAuditFactorList = (params: {
  id: number | string;
  infoType?: number | null;
  pageNum: number;
  pageSize: number;
}) => {
  if (isNull(params.infoType) || isUndefined(params.infoType)) {
    return Promise.resolve({ data: { rows: [], total: 0 } }) as any;
  }
  return request<{ rows: MarkList[]; total: number }>({
    method: 'GET',
    url: '/system/audit/info/list/factor',
    params,
  });
};

export interface GetFactorLabelTypeDataResponse {
  msg: string;
  code: number;
  data: {
    transportFuelList: {
      mapy: string[];
      mapx: string[];
    };
    computeTypeList: {
      dictLabel: string;
      dictValue: string;
      counts: number;
    }[];
    transportToolList: {
      mapy: string[];
      mapx: string[];
    };
    transportTypeList: {
      dictLabel: string;
      dictValue: string;
      counts: number;
    }[];
    allFactorCounts: number;
  };
}

export const getFactorLabelTypeData = (params?: {
  labelType?: string;
  transportType?: string;
  computeType?: string;
}) => {
  return request<GetFactorLabelTypeDataResponse>({
    method: 'GET',
    url: '/system/factor/getFactorLabelTypeData',
    params,
  });
};

// 搜索记录统计数据
export interface SearchRecordStatisticsResponse {
  msg: string;
  code: number;
  data: {
    totalSearches: string;
    conversionRate: string;
    homepageConversionRate: string;
    clickRate: string;
    firstHitRate: string;
    zeroResultRate: string;
    avgSearchTime: string;
    avgSelectionTime: string;
  };
}

export const getSearchRecordStatistics = (params: {
  statisticsType?: number;
  startTime: string;
  endTime: string;
}) => {
  return request<SearchRecordStatisticsResponse>({
    method: 'GET',
    url: '/system/searchRecordTrack/statisticalData',
    params,
  });
};

/**
 * 排放源类型统计数据接口返回类型
 */
export interface EmissionSourceTypeStatisticsItem {
  dictLabel: string;
  dictValue: string;
  sourceType: string;
  FactorCounts: number;
  id: number;
  dictType: string;
}

/**
 * 获取排放源类型统计数据
 */
export const getEmissionSourceTypeStatistics = () => {
  return request<EmissionSourceTypeStatisticsItem[]>({
    method: 'get',
    url: '/system/account/configList',
  });
};

/**
 * 获取产品碳足迹的排放源类型数据
 */
export const getFactorLabelTypeDataFoot = (params?: {
  pageNum?: number;
  pageSize?: number;
}) => {
  return request<{
    code: number;
    msg: string;
    data: EmissionSourceTypeItem[];
  }>({
    method: 'get',
    url: '/system/factor/getFactorLabelTypeDataFoot',
    params,
  });
};

/**
 * 获取企业碳核算的排放源类型数据
 */
export const getFactorLabelTypeDataEnter = (params?: {
  pageNum?: number;
  pageSize?: number;
}) => {
  return request<{
    code: number;
    msg: string;
    data: EmissionSourceTypeItem[];
  }>({
    method: 'get',
    url: '/system/factor/getFactorLabelTypeDataEnter',
    params,
  });
};

/**
 * 标签列表项
 */
export interface LabelListItem {
  dictLabel: string;
  dictValue: string;
  sourceType: string;
  FactorCounts: number;
  id: number;
  dictType: string;
}

/**
 * 获取标签列表（用于因子配置弹窗）
 */
export const getLabelList = (params: {
  id: number;
  type: 'ghg' | 'lca' | 'emission';
  labelName?: string;
}) => {
  return request<{
    code: number;
    msg: string;
    data: {
      data?: LabelListItem[];
      list?: LabelListItem[];
    };
  }>({
    method: 'get',
    url: '/system/account/configList',
    params,
  });
};

/**
 * 获取核算场景详情（用于回填弹窗选中项）
 */
export const getAccountDetail = (params: { id: number }) => {
  return request<{
    data: {
      data: {
        accountType: string;
        typeName: string;
        id: number;
        type: string;
        lcaLabels: string | null;
        emissionLabels: string | null;
        ghgLabels: string | null;
      };
    };
  }>({
    method: 'get',
    url: '/system/account/query',
    params,
  });
};

/**
 * 核算场景列表项
 */
export interface AccountListItem {
  accountType: string; // 核算业务：1-企业碳核算，2-产品碳足迹
  typeName: string; // 核算场景名称
  factorCounts: string; // 覆盖因子数量
  id: number;
  type: string; // 核算场景类型
  lcaLabels: string | null; // LCA阶段标签（逗号分隔）
  emissionLabels: string | null; // 排放源类型标签（逗号分隔）
  ghgLabels: string | null; // GHG范围标签（逗号分隔）
  status?: number; // 状态：1-启用，0-禁用
}

/**
 * 获取核算场景列表
 */
export const getAccountList = (params: {
  accountType?: string;
  type?: string;
  ghgLabels?: string;
  emissionLabels?: string;
  pageNum?: number;
  pageSize?: number;
}) => {
  return request<{
    code: number;
    msg: string;
    data: {
      data?: AccountListItem[];
      list?: AccountListItem[];
      total?: number;
    };
    total?: number;
  }>({
    method: 'get',
    url: '/system/account/list',
    params,
  });
};

/**
 * 更新核算场景状态（启用/禁用）
 */
export const updateAccountStatus = (params: {
  id: number;
  status: number; // 1-启用，0-禁用
}) => {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'get',
    url: '/system/account/enableStatus',
    params,
  });
};

/**
 * 保存核算场景配置
 */
export const saveAccountConfig = (params: {
  id: number;
  type: 'ghg' | 'lca' | 'emission';
  dictValueList: number[];
}) => {
  return request<{
    code: number;
    msg: string;
  }>({
    method: 'post',
    url: '/system/account/update',
    data: params,
  });
};
