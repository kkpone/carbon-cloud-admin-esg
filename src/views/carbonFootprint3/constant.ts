/** 碳足迹核算 - 核算类型 */
export const FootprintAccountStatusType = {
  QUICK: 0,
  PROCESS: 1,
};

export const FOOTPRINT_ACCOUNT_TYPE_STATUS_LABEL = {
  [FootprintAccountStatusType.QUICK]: '快速核算',
  [FootprintAccountStatusType.PROCESS]: '过程核算',
};

export const FOOTPRINT_ACCOUNT_TYPE_STATUS_OPTION = {
  [FootprintAccountStatusType.QUICK]: '快速',
  [FootprintAccountStatusType.PROCESS]: '过程',
};
/** 碳足迹核算 - 产品详情中 - 核算列表快速tab */
export const FootprintAccountListTypeValue = {
  ALL: 3,
  CREATE: 0,
  MODELING: 1,
  COMPLETE: 2,
};
export const FOOTPRINT_ACCOUNT_LIST_TYPE_LABEL = {
  [FootprintAccountListTypeValue.ALL]: '全部',
  [FootprintAccountListTypeValue.CREATE]: '创建核算',
  [FootprintAccountListTypeValue.MODELING]: '建模中',
  [FootprintAccountListTypeValue.COMPLETE]: '核算完成',
};

export const ACCOUNT_STATUS = {
  CREATED: 0,
  MODELING: 1,
  FINISHED: 2,
};

export const ACCOUNT_STATUS_LABEL = {
  [ACCOUNT_STATUS.CREATED]: '创建核算',
  [ACCOUNT_STATUS.MODELING]: '建模中',
  [ACCOUNT_STATUS.FINISHED]: '完成核算',
};

export const getEvaluationScopeName = (code: number) => {
  const arr = ['原材料获取', '生产制造', '分销和存储', '产品使用', '废弃处置'];
  return arr[code];
};

/** 导入文件弹框对应拿去模板下载的地址字典值 */
export const FOOTPRINT3_IMPORT_MODAL_FILE_KEY = {
  // 快速核算的字典值
  ACCOUNT_EMISSION: 'accountEmission',
  PROCESS_ACCOUNT_IN: 'AccountProcessIn',
  PROCESS_ACCOUNT_OUT: 'AccountProcessOut',
  // 排放源库的字典值
  LIB_EMISSION: 'libEmission',
  PRODUCT: 'product',
};

export const EMISSION_TYPE_OPTIONS = {
  MAIN: 1,
  ASSISTANT: 2,
  PACKAGING: 3,
  RECYCLE: 4,
  ENERGY: 5,
  WATER_ENERGY: 6,
  TRANS: 7,
};
export const EMISSION_TYPE_OPTIONS_LABEL = {
  [EMISSION_TYPE_OPTIONS.MAIN]: '主料',
  [EMISSION_TYPE_OPTIONS.ASSISTANT]: '辅料',
  [EMISSION_TYPE_OPTIONS.PACKAGING]: '包装材料',
  [EMISSION_TYPE_OPTIONS.RECYCLE]: '再生材料',
  [EMISSION_TYPE_OPTIONS.ENERGY]: '能耗',
  [EMISSION_TYPE_OPTIONS.WATER_ENERGY]: '水耗',
  [EMISSION_TYPE_OPTIONS.TRANS]: '运输',
};

/**
 * @description 输出类型
 */
export const EXPORT_TYPE_OPTIONS = {
  GAS_WASTE: 21,
  WATER_WASTE: 22,
  SOLID_WASTE: 23,
  RECYCLED_WASTE: 24,
  OTHER: 41,
};
export const EXPORT_TYPE_OPTIONS_LABEL = {
  [EXPORT_TYPE_OPTIONS.GAS_WASTE]: '废气',
  [EXPORT_TYPE_OPTIONS.WATER_WASTE]: '废水',
  [EXPORT_TYPE_OPTIONS.SOLID_WASTE]: '固体废弃物',
  [EXPORT_TYPE_OPTIONS.RECYCLED_WASTE]: '可再生废料',
  [EXPORT_TYPE_OPTIONS.OTHER]: '其他',
};

/**
 * @description 排放源的所有类型
 */
export const ALL_EMISSION = {
  ...EMISSION_TYPE_OPTIONS,
  ...EXPORT_TYPE_OPTIONS,
};

export const ALL_EMISSION_LABEL = {
  ...EMISSION_TYPE_OPTIONS_LABEL,
  ...EXPORT_TYPE_OPTIONS_LABEL,
};

/** 排放源类别对应的iconFont */
export const QUICK_ACCOUNT_EMISSION_ICONFONT_MAP = {
  [ALL_EMISSION.MAIN]: {
    icon: 'icon-icon_zhuliao',
    color: 'rgb(53,145,251)',
  },
  [ALL_EMISSION.ASSISTANT]: {
    icon: 'icon-icon_fuliao',
    color: 'rgb(53,145,251)',
  },
  [ALL_EMISSION.PACKAGING]: {
    icon: 'icon-icon_baozhuangcailiao',
    color: '#FFD702',
  },
  [ALL_EMISSION.RECYCLE]: {
    icon: 'icon-icon_kezaishengfeiliao',
    color: '#0CBF9F',
  },
  [ALL_EMISSION.ENERGY]: {
    icon: 'icon-icon_nenghao',
    color: '#00C8C5',
  },
  [ALL_EMISSION.WATER_ENERGY]: {
    icon: 'icon-icon_shuihao',
    color: '#00B1F8',
  },
  [ALL_EMISSION.TRANS]: {
    icon: 'icon-icon_yunshu',
    color: '#1287F9',
  },
  [ALL_EMISSION.GAS_WASTE]: {
    icon: 'icon-icon_feiqi',
    color: '#695BE7',
  },
  [ALL_EMISSION.WATER_WASTE]: {
    icon: 'icon-icon_feishui',
    color: '#DEDEDE',
  },
  [ALL_EMISSION.SOLID_WASTE]: {
    icon: 'icon-icon_gutifeiqiwu',
    color: '#F06E6E',
  },
  [ALL_EMISSION.RECYCLED_WASTE]: {
    icon: 'icon-icon_kezaishengfeiliao',
    color: '#3FBA93E',
  },
  [ALL_EMISSION.OTHER]: {
    icon: 'icon-icon_qitapaifangyuan',
    color: '#89A0AC',
  },
};

export enum FactorPatternType {
  eCoinVent = '2',
  ordinaryFactor = '1',
}

/** 排放源列表的展示 - 输入 输出选择排放源时候列表展示的内容不一样 */
export const EMISSION_LIBTYPE = {
  ALL: 0,
  IN: 1,
  OUT: 2,
};
