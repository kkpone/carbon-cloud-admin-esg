import { request } from '@/api/request';

import {
  ApiResponse,
  IPage,
  IlcdReview,
  IlcdReviewRequest,
  CcdbFactorMaster,
  IlcdUprRequest,
  IlcdUprResp,
  IlcdLciaRequest,
  IlcdLciaResultResp,
  IlcdSelectResp,
  FlowSelectReq,
  CcdbFlowMaster,
  CcdbLciaMethodMaster,
} from './type';

/** 初审列表 */
export const apiGetILCDReviewPageList = (params: IlcdReviewRequest) => {
  return request<ApiResponse<IPage<IlcdReview>>>({
    method: 'GET',
    url: '/ilcdReview/page',
    params,
  });
};

/** 复审列表 */
export const apiGetILCDSecondReviewPageList = (params: IlcdReviewRequest) => {
  return request<ApiResponse<IPage<IlcdReview>>>({
    method: 'GET',
    url: '/ilcdReview/secondReviewPage',
    params,
  });
};

/** 审核详情（初审/复审共用） */
export const apiGetILCDFactorDetail = (params: { id: string }) => {
  return request<ApiResponse<IlcdReview>>({
    method: 'GET',
    url: `/ilcdReview/review/${params.id}`,
    params,
  });
};

/** 基本信息/建模和验证详情 */
export const apiGetILCDBasicInfo = (params: { id: number }) => {
  return request<ApiResponse<CcdbFactorMaster>>({
    method: 'GET',
    url: `/ilcdReview/factor/${params.id}`,
    params,
  });
};

/** 编辑基本信息/建模和验证 */
export const apiEditILCDBasicInfo = (data: CcdbFactorMaster) => {
  return request<ApiResponse<number>>({
    method: 'POST',
    url: '/ilcdReview/factor/edit',
    data,
  });
};

/** 完整性校验，data 为逗号拼接的待补全项文案 */
export const apiValidateILCDFactorSaasCompleteness = (params: {
  factorId: string | number;
}) => {
  return request<ApiResponse<string>>({
    method: 'GET',
    url: `/ilcdReview/factor/validateSaasCompleteness/${params.factorId}`,
  });
};

/** UPR 数据列表 */
export const apiGetILCDUprList = (params: IlcdUprRequest) => {
  return request<ApiResponse<IPage<IlcdUprResp>>>({
    method: 'GET',
    url: '/ilcdReview/uprOrLciList',
    params,
  });
};

/** UPR 数据详情 */
export const apiGetILCDUprDetail = (params: { id: string }) => {
  return request<ApiResponse<IlcdUprResp>>({
    method: 'GET',
    url: `/ilcdReview/upr/${params.id}`,
    params,
  });
};

/** 编辑 UPR 数据 */
export const apiEditILCDUprData = (data: IlcdUprResp) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/upr/edit',
    data,
  });
};

/** 删除 UPR 数据 */
export const apiDeleteILCDUprData = (data: { idStr: string }) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/upr/delete',
    data,
  });
};

/** LCIA 结果列表 */
export const apiGetILCDLciaList = (params: IlcdLciaRequest) => {
  return request<ApiResponse<IPage<IlcdLciaResultResp>>>({
    method: 'GET',
    url: '/ilcdReview/factorLciaResult/page',
    params,
  });
};

/** LCIA 结果详情 */
export const apiGetILCDLciaDetail = (params: { id: number }) => {
  return request<ApiResponse<IlcdLciaResultResp>>({
    method: 'GET',
    url: `/ilcdReview/factorLciaResultDetail/${params.id}`,
    params,
  });
};

/** 编辑 LCIA 结果 */
export const apiEditILCDLciaResult = (data: IlcdLciaResultResp) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/factorLciaResult/edit',
    data,
  });
};

/** 删除 LCIA 结果 */
export const apiDeleteILCDLciaResult = (data: { id: number }) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/factorLciaResult/delete',
    data,
  });
};

/** 提交审核 */
export const apiSubmitILCDAudit = (data: {
  /**
   * 审核数据ID
   */
  id: number;
  /**
   * 审核意见：1-通过，2-不通过
   */
  reviewOpinion: number;
  /**
   * 审核说明，最多200字
   */
  reviewRemark?: string;
  [property: string]: any;
}) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/firstReview',
    data,
  });
};

/** 批量提交初审 */
export const apiBatchSubmitILCDAudit = (data: {
  /**
   * 审核表主键列表（ilcd_review.id），自动去重；最多500条
   */
  ids: number[];
  /**
   * 审核意见：1-通过（复审通过），2-不通过（复审不通过）
   */
  reviewOpinion: number;
  /**
   * 审核说明，批量共用；最多200字
   */
  reviewRemark?: string;
  [property: string]: any;
}) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/firstReviewBatch',
    data,
  });
};

/** 批量提交复核 */
export const apiBatchSubmitILCDReview = (data: {
  /**
   * 审核表主键列表（ilcd_review.id），自动去重；最多500条
   */
  ids: number[];
  /**
   * 审核意见：1-通过（复审通过），2-不通过（复审不通过）
   */
  reviewOpinion: number;
  /**
   * 审核说明，批量共用；最多200字
   */
  reviewRemark?: string;
  [property: string]: any;
}) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/secondReviewBatch',
    data,
  });
};

/** 提交复核 */
export const apiSubmitILCDReview = (data: {
  /**
   * 审核数据ID
   */
  id: number;
  /**
   * 审核意见：1-通过，2-不通过
   */
  reviewOpinion: number;
  /**
   * 审核说明，最多200字
   */
  reviewRemark?: string;
  [property: string]: any;
}) => {
  return request<ApiResponse<{ [key: string]: any }>>({
    method: 'POST',
    url: '/ilcdReview/secondReview',
    data,
  });
};

/** 下拉枚举的接口 */

/** BasicInfo - 数据集的发布状态及工作流阶段 */
export const apiGetILCDDataSetPublishStatusList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/datasetPublishStatus',
  });
};

/** BasicInfo - 数据集的许可协议类型 */
export const apiGetILCDLicenseTypeList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/licenseType',
  });
};

/** ModelingAndVerification - 生命周期清单（LCI）方法原则 */
export const apiGetILCDLciMethodPrincipleList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/lciaMethodPrinciples',
  });
};

/** ModelingAndVerification - 产品模型的流项完整性 */
export const apiGetILCDProductModelFlowItemIntegrityList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/streamItemCompletenessForProductModel',
  });
};

/** UprData / LciaResult - 不确定性分布类型 */
export const apiGetILCDUncertaintyDistributionTypeList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/uncertaintyDistributionType',
  });
};

/** UprData - 数据来源类型 */
export const apiGetILCDDataSourceTypeList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/dataSourceType',
  });
};

/** UprData - 数据获取方式 */
export const apiGetILCDDataDerivationTypeStatusList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/getNumberMethod',
  });
};

/** LciaResult LCIA方法 */
export const apiGetILCDLciaMethodList = (params: {
  pageNum: number;
  pageSize: number;
}) => {
  return request<ApiResponse<IPage<CcdbLciaMethodMaster>>>({
    method: 'GET',
    url: '/ilcdReview/selectDropdownPage',
    params,
  });
};

/** LciaResult - LCIA方法-影响类别 */
export const apiGetILCDImpactCategoryList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/impactCategory',
  });
};

/** LciaResult - LCIA方法-影响指标 */
export const apiGetILCDImpactIndicatorList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/impactIndicator',
  });
};

/** FlowSelectModal - 流类型下拉 */
export const apiGetILCDFlowTypeList = () => {
  return request<ApiResponse<IlcdSelectResp[]>>({
    method: 'GET',
    url: '/other/flowType',
  });
};

/**
 * 选择流的列表
 */
export const apiGetILCDFlowSelectList = (params: FlowSelectReq) => {
  return request<ApiResponse<IPage<CcdbFlowMaster>>>({
    method: 'GET',
    url: '/ilcdReview/flowxChoicepage',
    params,
  });
};
