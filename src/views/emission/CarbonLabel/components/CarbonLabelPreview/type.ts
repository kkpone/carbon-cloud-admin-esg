export type LabelViewData = {
  equalObj: {
    car: number;
    electricity: number;
    emissionTotal: number;
    tree: number;
    unitName: string;
  };
  stageRates: stageRatesData[];
  tagProduct: FormApplyForSubApi;
};

export type stageRatesData = {
  name: string;
  rateAccount: number;
  rateOffset: number;
  rateReduce: number;
  rateLeft: string;
};

/**
 * 提交申请表单接口所需参数信息
 */
export type CarbonLabelSubApiData = {
  id?: number | string;
  /**
   * 核算对象
   */
  accountId?: number;
  applyNum?: string;
  /**
   * 功能单位
   */
  accountName: string;
  /**
   * 产品id
   */
  productId: number;
  /**
   * 产品名称
   */
  productName: string;
  /**
   * 产品图片路径
   */
  productPic: string;
  /**
   * 标签类型
   */
  labelType: number;
  /**
   * 品牌
   */
  brand: string;
  /**
   * 核算周期-开始时间
   */
  startTime: string;
  /**
   * 核算周期-结束时间
   */
  endTime: string;
  /**
   * 核算周期显隐 1显0隐
   */
  periodShow: number;
  /**
   * 产品规格
   */
  specs?: string;
  /**
   * 产品规格显隐 1显0隐
   */
  specsShow: number;
  /**
   * 碳排放类比-显隐：1显，0隐
   */
  contrastShow: number;
  /**
   * 碳排放类比项勾选项字符串：1,2
   */
  contrastValues: string;

  /**
   * 单位
   */
  unitName?: string;
};

/** 版本历史对比信息 */
export type VersionDiffInfo = {
  /** 品牌名称修改 */
  brandChange?: number;
  /** 碳排放类别修改 */
  contrastChange?: number;
  /** 按足迹排放量修改 */
  perEmissionChange?: number;
  /** 核算周期：0隐藏，1显示，2修改核算周期 */
  accountPeriodChange?: number;
  /** 产品修改 */
  productChange?: number;
  /** 产品图片修改 */
  productPicChange?: number;
  /** 规格型号修改 */
  specsChange?: number;
  /** 碳排放分布：1修改碳排放分布，2数据变化 */
  stageChange?: number;
  /** 核算信息 */
  accountObj: AccountObj;
  /** 减碳对象 */
  reduceObj?: {
    perEmission: number | null;
    unitCode: string;
    unitName: string;
    // 减碳说明
    reduceDesc: string;
    reducePic?: string;
    /**
     * 排放量分布
     */
    stageList?: StageObj[];
  };
  /** 碳抵消对象 */
  offsetObj?: {
    perEmission: number | null;
    unitCode: string;
    unitName: string;
    scopeType: number | string;
    startTime?: string;
    endTime?: string;
    /** 批次范围 */
    offsetBatch?: string;
    /** 编号范围 */
    offsetCodes?: string;
    offsetPic?: string;
    /**
     * 排放量分布
     */
    stageList?: StageObj[];
  };
} & CarbonLabelSubApiData;

/**
 * 碳标签 - 申请表单接口所需参数
 */
export type FormApplyForSubApi = {
  id?: number;
  labelType: number;
  productName: string;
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
    /**
     * 排放量分布
     */
    stageList?: StageObj[];
  };
  /** 减碳对象 */
  reduceObj?: {
    perEmission: number | null;
    unitCode: string;
    unitName: string;
    // 减碳说明
    reduceDesc: string;
    reducePic?: string;
    /**
     * 排放量分布
     */
    stageList?: StageObj[];
  };
  /** 碳抵消对象 */
  offsetObj?: {
    perEmission: number | null;
    unitCode: string;
    unitName: string;
    scopeType: number | string;
    startTime?: string;
    endTime?: string;
    /** 批次范围 */
    offsetBatch?: string;
    /** 编号范围 */
    offsetCodes?: string;
    offsetPic?: string;
    /**
     * 排放量分布
     */
    stageList?: StageObj[];
  };
};

/** 碳标签 - 核算表单 分布类型 -  */
export type FormilyStageListValue = {
  stageName: string;
  emissionTotal: number | null;
};

export type AccountObj = {
  /**
   * 碳排放类比 列表
   */
  equalList: EqualObj[];
  /**
   * 核算单位产品排放量
   */
  perEmission?: number;
  /**
   * 排放量分布
   */
  stageList?: StageObj[];
  /**
   * 单位标识
   */
  unitCode?: string;
  /**
   * 单位名称
   */
  unitName?: string;
};

export interface EqualObj {
  /**
   * 相当于多少
   */
  amount: number;
  code: number;
  name: string;
  unitName: string;
}

export interface StageObj {
  stage: number;
  change: number;
  stageName: string;
  emissionTotal: number;
  rateAccount: number;
  rateOffset: number;
  rateReduce: number;
  rateLeft: string;
}
