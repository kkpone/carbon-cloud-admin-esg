export const FRAMEWORK_STATUS = {
  DISABLED: 0,
  ENABLED: 1,
};

export const FRAMEWORK_STATUS_LABEL = {
  [FRAMEWORK_STATUS.DISABLED]: '停用',
  [FRAMEWORK_STATUS.ENABLED]: '启用',
};

export const FRAMEWORK_CATEGORY = {
  REGULATORY: 'REGULATORY',
  DISCLOSURE: 'DISCLOSURE',
  RATING: 'RATING',
  INDUSTRY: 'INDUSTRY',
  INITIATIVE: 'INITIATIVE',
} as const;

export const FRAMEWORK_CATEGORY_LABEL: Record<string, string> = {
  [FRAMEWORK_CATEGORY.REGULATORY]: '监管指引',
  [FRAMEWORK_CATEGORY.DISCLOSURE]: '国际披露准则',
  [FRAMEWORK_CATEGORY.RATING]: 'ESG评级框架',
  [FRAMEWORK_CATEGORY.INDUSTRY]: '行业标准',
  [FRAMEWORK_CATEGORY.INITIATIVE]: '倡议与目标',
};

export const FRAMEWORK_CATEGORY_OPTIONS = Object.entries(
  FRAMEWORK_CATEGORY_LABEL,
).map(([value, label]) => ({ value, label }));

export const FRAMEWORK_VERSION_STATUS = {
  DISABLED: 0,
  ENABLED: 1,
} as const;

export const FRAMEWORK_VERSION_STATUS_LABEL: Record<number, string> = {
  [FRAMEWORK_VERSION_STATUS.DISABLED]: '未开启',
  [FRAMEWORK_VERSION_STATUS.ENABLED]: '已开启',
};

export const FRAMEWORK_VERSION_STATUS_COLOR: Record<number, string> = {
  [FRAMEWORK_VERSION_STATUS.DISABLED]: 'default',
  [FRAMEWORK_VERSION_STATUS.ENABLED]: 'green',
};

export const FRAMEWORK_NODE_TYPE = {
  CATEGORY: 1,
  INDICATOR: 2,
} as const;

export const FRAMEWORK_NODE_TYPE_LABEL: Record<number, string> = {
  [FRAMEWORK_NODE_TYPE.CATEGORY]: '目录分类',
  [FRAMEWORK_NODE_TYPE.INDICATOR]: '指标条款',
};

export const ESG_DIMENSION = {
  E: 'E',
  S: 'S',
  G: 'G',
  GENERAL: 'GENERAL',
} as const;

export const ESG_DIMENSION_LABEL: Record<string, string> = {
  [ESG_DIMENSION.E]: '环境（E）',
  [ESG_DIMENSION.S]: '社会（S）',
  [ESG_DIMENSION.G]: '治理（G）',
  [ESG_DIMENSION.GENERAL]: '综合/通用',
};

export const ESG_DIMENSION_COLOR: Record<string, string> = {
  [ESG_DIMENSION.E]: 'green',
  [ESG_DIMENSION.S]: 'blue',
  [ESG_DIMENSION.G]: 'purple',
  [ESG_DIMENSION.GENERAL]: 'default',
};

export const ESG_DIMENSION_OPTIONS = Object.entries(ESG_DIMENSION_LABEL).map(
  ([value, label]) => ({ value, label }),
);

export const FRAMEWORK_INDICATOR_NATURE = {
  QUANTITATIVE: 'QUANTITATIVE',
  QUALITATIVE: 'QUALITATIVE',
} as const;

export const FRAMEWORK_INDICATOR_NATURE_LABEL: Record<string, string> = {
  [FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE]: '定量指标',
  [FRAMEWORK_INDICATOR_NATURE.QUALITATIVE]: '定性指标',
};

export const FRAMEWORK_INDICATOR_NATURE_OPTIONS = Object.entries(
  FRAMEWORK_INDICATOR_NATURE_LABEL,
).map(([value, label]) => ({ value, label }));

export const FRAMEWORK_INDICATOR_CATEGORY_OPTIONS = [
  { value: '管理方法', label: '管理方法' },
  { value: '数据绩效', label: '数据绩效' },
  { value: '目标', label: '目标' },
  { value: '培训', label: '培训' },
  { value: '负面清单', label: '负面清单' },
];

export const DISCLOSURE_LEVEL_OPTIONS = [
  { value: '强制披露', label: '强制披露' },
  { value: '不遵守就解释', label: '不遵守就解释' },
  {
    value: '不遵守就解释（大型股2026年起强制）',
    label: '不遵守就解释（大型股2026年起强制）',
  },
  { value: '鼓励披露', label: '鼓励披露' },
  { value: '核心披露', label: '核心披露' },
  { value: '标准披露', label: '标准披露' },
  { value: '评级考察', label: '评级考察' },
  { value: '问卷填报', label: '问卷填报' },
  { value: '行业指标', label: '行业指标' },
];

export const FRAMEWORK_INDUSTRY_DICT_TYPE = 'organizationIndustry';

export const FRAMEWORK_INDUSTRY_ALL_VALUE = 'ALL';
export const FRAMEWORK_INDUSTRY_ALL_LABEL = '全行业通用';

export type FrameworkIndustryOption = {
  value: string;
  label: string;
};

/** 本地预览或字典接口不可用时的兜底行业字典（与平台 organizationIndustry 保持一致结构） */
export const FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS: FrameworkIndustryOption[] = [
  { value: FRAMEWORK_INDUSTRY_ALL_VALUE, label: FRAMEWORK_INDUSTRY_ALL_LABEL },
  { value: '1', label: '农、林、牧、渔业' },
  { value: '2', label: '采矿业' },
  { value: '3', label: '制造业' },
  { value: '4', label: '纺织服装、服饰业' },
  { value: '5', label: '电力、热力、燃气及水生产和供应业' },
  { value: '6', label: '建筑业' },
  { value: '7', label: '批发和零售业' },
  { value: '8', label: '交通运输、仓储和邮政业' },
  { value: '9', label: '住宿和餐饮业' },
  { value: '10', label: '信息传输、软件和信息技术服务业' },
  { value: '11', label: '金融业' },
  { value: '12', label: '房地产业' },
  { value: '13', label: '租赁和商务服务业' },
  { value: '14', label: '科学研究和技术服务业' },
  { value: '15', label: '水利、环境和公共设施管理业' },
  { value: '16', label: '教育' },
  { value: '17', label: '卫生和社会工作' },
  { value: '18', label: '文化、体育和娱乐业' },
  { value: '19', label: '其他行业' },
];

export const resolveFrameworkIndustryLabel = (
  value?: string | number | null,
  options: FrameworkIndustryOption[] = FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
): string => {
  if (value === undefined || value === null || value === '') {
    return FRAMEWORK_INDUSTRY_ALL_LABEL;
  }
  const text = String(value);
  if (
    text === FRAMEWORK_INDUSTRY_ALL_VALUE ||
    text === FRAMEWORK_INDUSTRY_ALL_LABEL
  ) {
    return FRAMEWORK_INDUSTRY_ALL_LABEL;
  }
  const matched = options.find(
    item => item.value === text || item.label === text,
  );
  return matched?.label || text;
};

export const INDICATOR_NATURE_TYPE = {
  BOOLEAN: 0,
  ABSTRACT: 1,
  NUMERIC: 2,
  TEXT: 3,
  ENERGY_COMPONENT: 4,
  EMISSION_COMPONENT: 5,
  TABLE: 6,
};

export const INDICATOR_NATURE_TYPE_LABEL = {
  [INDICATOR_NATURE_TYPE.BOOLEAN]: '判断型',
  [INDICATOR_NATURE_TYPE.ABSTRACT]: '目录型',
  [INDICATOR_NATURE_TYPE.NUMERIC]: '数值型',
  [INDICATOR_NATURE_TYPE.TEXT]: '文字型',
  [INDICATOR_NATURE_TYPE.TABLE]: '表格型',
  [INDICATOR_NATURE_TYPE.ENERGY_COMPONENT]: '能源组件',
  [INDICATOR_NATURE_TYPE.EMISSION_COMPONENT]: '排放组件',
};

export const INDICATOR_FILL_WAY = {
  MANUAL: 0,
  AC: 1,
};

export const INDICATOR_FILL_WAY_LABEL = {
  [INDICATOR_FILL_WAY.MANUAL]: '手动录入',
  [INDICATOR_FILL_WAY.AC]: '自动计算',
};

export const INDICATOR_UNIT_TYPE = {
  SINGLE: 1,
  MULTI: 2,
  PERCENT: 3,
};

export const INDICATOR_YEAR_SUMMARY_TYPE = {
  SUMMARY: 0,
  LATEST: 1,
  NOT_SUMMARY: 2,
};

export const INDICATOR_YEAR_SUMMARY_TYPE_LABEL = {
  [INDICATOR_YEAR_SUMMARY_TYPE.SUMMARY]: '累计值',
  [INDICATOR_YEAR_SUMMARY_TYPE.LATEST]: '最新值',
  [INDICATOR_YEAR_SUMMARY_TYPE.NOT_SUMMARY]: '不汇总',
};

export const INDICATOR_SUB_COMPANY_SUMMARY_TYPE = {
  SUMMARY: 0,
  NOT_SUMMARY: 1,
};

export const INDICATOR_SUB_COMPANY_SUMMARY_TYPE_LABEL = {
  [INDICATOR_SUB_COMPANY_SUMMARY_TYPE.SUMMARY]: '汇总',
  [INDICATOR_SUB_COMPANY_SUMMARY_TYPE.NOT_SUMMARY]: '不汇总',
};

export const INDICATOR_UNIT_TYPE_LABEL = {
  [INDICATOR_UNIT_TYPE.SINGLE]: '单体单位',
  [INDICATOR_UNIT_TYPE.MULTI]: '复合单位',
  [INDICATOR_UNIT_TYPE.PERCENT]: '百分比%',
};

export const PARAM_TYPE = {
  NUMBER: 1,
  TEXT: 2,
  DATE: 3,
  SELECT: 4,
};

export const PARAM_TYPE_LABEL = {
  [PARAM_TYPE.NUMBER]: '数值',
  [PARAM_TYPE.TEXT]: '文本',
  [PARAM_TYPE.DATE]: '日期',
  [PARAM_TYPE.SELECT]: '选择',
};

export const INDICATOR_STATUS = {
  DISABLED: 0,
  ENABLED: 1,
};

export const INDICATOR_STATUS_LABEL = {
  [INDICATOR_STATUS.DISABLED]: '禁用',
  [INDICATOR_STATUS.ENABLED]: '启用',
};
