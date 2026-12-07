import { AddFileDataExtends } from '@/components/Formily/FileUpload/type';
import {
  CarbonLabelApiFiles,
  FormilyAccountEmissionValue,
  FormilyOffsetScopeValue,
  FormilyStageListValue,
} from '../type';

/**
 * 列表查询接口参数
 */
export type CarbonLabelApplyForTableParams = {
  productName?: string;
  // 项目负责人
  brand?: string;
  pageNum: number;
  pageSize: number;
};

/** 项目列表接口返回值 */
export type CabonLabelApplyForTableData = {
  id: number;
  /** 产品名称 */
  productName: string;
  /** 品牌名称 */
  brand: string;
  /** 规格型号 */
  specs: string;
  /** 单位排放量 */
  accountPerEmission: string;
  /** 单位信息 */
  accountUnitName: string;
  /** 核算周期 - 开始*/
  startTime: string;
  /** 核算周期 - 结束*/
  endTime: string;
  /** 核算类型 */
  labelType: number;
  /** 申请人 */
  updateByName: string;
  /** 申请状态 */
  // 状态：0待提交，1待审核，2审核通过，3审核未通过
  status: number;
  /** 申请时间 */
  applyTime: string;
  /** 申请编号 */
  applyNum: number;
  /** 是否是自己的数据 0 否 1 是 */
  selfFlag: number;
  unitName?: string;
};

/**
 * 碳标签 - 申请表单接口所需参数
 */
export type FormApplyForSubApi = {
  id?: number;
  labelType: number;
  productName: string;
  contrastValues: string;
  specs: string;
  /** 单位信息 - 核算单位 */
  unitCode: string;
  unitName: string;
  unitCodeArr: string;
  startTime: string;
  endTime: string;
  brand: string;
  productPic: string;
  /** 碳标签核算对象 */
  accountObj: {
    perEmission: number | null;
    unitCode: string;
    unitName: string;
    accountPic?: string;
    stageList: FormilyStageListValue[];
  };
  /** 减碳对象 */
  reduceObj?: {
    perEmission: number | null;
    unitCode: string;
    unitName: string;
    // 减碳说明
    reduceDesc: string;
    reducePic?: string;
    stageList: FormilyStageListValue[];
  };
  /** 碳抵消对象 */
  offsetObj?: {
    perEmission: number | null;
    unitCode: string;
    unitName: string;
    scopeType: number;
    startTime?: string;
    endTime?: string;
    /** 批次范围 */
    offsetBatch?: string;
    /** 编号范围 */
    offsetCodes?: string;
    offsetPic?: string;
  };

  /** 碳核算相关文件 */
  accountFiles: AddFileDataExtends[];
  /** 减碳相关文件 */
  reduceFiles: AddFileDataExtends[];
  /** 碳信用抵消相关文件 */
  offsetFiles: AddFileDataExtends[];
};

/**
 * 碳标签 - 申请表单提交 - 未整理成接口所需数据
 */
export type FormApplyForSubFormData = {
  labelType: number;
  productName: string;
  specs: string;
  /** 单位信息 - 核算单位 */
  unitCodeArr: string[];
  /** 核算周期 */
  startEndTime: string[];
  brand: string;
  /** 相当于的选中 */
  contrastValues: string;
  /** 产品图片 */
  productPicFile: AddFileDataExtends[];
  /** 碳标签核算对象 */
  accountObj: {
    perEmissionObj: FormilyAccountEmissionValue;
    stageList: FormilyStageListValue[];
    accountPic: AddFileDataExtends[];
    /** 碳核算相关文件 */
    accountFiles: AddFileDataExtends[];
  };

  /** 减碳对象 */
  reduceObj?: {
    perEmissionObj: FormilyAccountEmissionValue;
    // 减碳说明
    reduceDesc: string;
    stageList: FormilyStageListValue[];
    reducePic: AddFileDataExtends[];
    reduceFiles: AddFileDataExtends[];
  };

  /** 碳信用抵消 */
  offsetObj?: {
    perEmissionObj: FormilyAccountEmissionValue;
    /** 1 时间范围  2 批次范围  3 产品编号范围 */
    offsetScope: FormilyOffsetScopeValue;
    offsetPic: AddFileDataExtends[];
    offsetFiles: AddFileDataExtends[];
  };
};

/** 详情接口返回值 */
export type FormApplyApiInfo = {
  /** 申请来源 */
  source: number;
  /** 打开SaaS分享页面要用到的核算id */
  accountId?: number;
  id: number;
  unitCodeArr: string;
  accountFiles: CarbonLabelApiFiles[];
  reduceFiles: CarbonLabelApiFiles[];
  offsetFiles: CarbonLabelApiFiles[];
  // 申请编号
  applyNum?: string;
  // 申请人
  updateByName?: string;
  // 申请时间
  applyTime?: string;

  applyName?: string;
  // 申请组织
  companyName?: string;
  // 版本号
  version?: number;
} & Omit<FormApplyForSubApi, 'accountFiles' | 'reduceFiles' | 'offsetFiles'>;

export type FilteredValuesData = {
  labelTypeList: null | React.Key[];
  updateByName: null | React.Key[];
  statusList: null | React.Key[];
  applyNum: null | React.Key[];
};
