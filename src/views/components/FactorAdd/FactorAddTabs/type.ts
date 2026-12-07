import { Dicts } from '@/views/emission/utils/index-type';

/** 级联单位显示 */
export type CascadeDicts = {
  id: number;
  dictLabel: string;
  dictType: string;
  dictValue: string | number;
  enumList: CascadeDicts[];
};

/** @description 因子单位选项 */
export const selectOptionMap = {
  // CO₂e
  'CO₂e': 'cequivalentUnitZ',
  // 二氧化碳（CO₂）
  'CO₂': 'factorUnitZ',
  // 甲烷
  'CH₄': 'methaneUnitZ',
  // 氧化亚氮（N₂O）
  'N₂O': 'nitrousUnitZ',
  // 氢氟碳化物（HFCs）
  HFCs: 'hydrofluorocarbonUnitZ',
  // 全氢氟碳化物（PFCs）
  PFCs: 'perfluorocarbonUnitZ',
  // 六氟化硫（SF₆）
  'SF₆': 'sulfurUnitZ',
  // 三氟化氮（NF₃） n b
  'NF₃': 'nitrogenUnitZ',
};

/**
 * 新建因子表格需要的字典集合字段
 */
export type FactorAddTabsDicts = {
  //  CO₂e
  cequivalentUnitZ: Dicts[];
  HFCsEnum: Dicts[];
  PFCseNUM: Dicts[];
  sourceLevel: Dicts[];
  reportCountries: Dicts[];
  unitM: CascadeDicts[];
} & Record<string, Dicts[] | CascadeDicts[]>;

/**
 * 新建因子表单 - 提交的参数
 */
export type SubFactorTabsValues = {
  itemTemporaryId: number;
  // 排放源名称
  sourceName: string;
  // 因子名称
  name: string;
  // 因子名称（源语言）
  sourceLanguageName?: string;
  // 规格型号
  specification?: string;
  // 起止页码
  startEndPage?: string;
  // 网址资源
  url?: string;
  // 适用场景
  description?: string;
  // 其他数值-因子数值
  otherFcValue?: string;
  // 其他数值-因子单位
  otherFcUnit?: string;
  // 选择来源形式 1-项目计算值 / 2-其他机构或出版社(选择来源) / 3自建来源
  sourceType: number;
  // 来源信息
  itemFactorSourceDto?: SourceInfoSubFormValues;
  // 表格数据
  array: CarbonFactorGasFormValues[];
};

export type CarbonFactorGasFormValues = {
  // 分子单位
  // factorUnit: string;
  // 分母单位
  // factorUnitM: string;
  // 单位信息
  activeUnit: {
    numerator: string;
    denominator: string[] | number[];
  } | null;
  // 二氧化碳 - 当量单位
  co2eUnit: {
    numerator: string;
    denominator: string[] | number[];
  } | null;
  // 气体类型
  greenhouseGasesType: string;
  greenhouseGases: '二氧化碳（CO₂）';
  // 因子值
  factorValue: number;
  // 来源id
  id: number;
  // 气体类型
  type: string;
  // co2Unit: 't'; //二氧化碳当量分子单位
  // co2eFactorUnitm: '1,1'; //二氧化碳当量分母单位
};

/** 来源信息 */
export type SourceInfoSubFormValues = {
  sourceType: number;
  // 来源id
  id: number;
  // 来源文献类型
  documentType?: string;
  // 来源级别
  sourceLevel?: string;
  // 文献类发布机构或出版者（全称）
  institution: string;
  // 发布机构或出版者（简称）
  institutionShort?: string;
  // 发布
  year: string;
  // 发布日期
  publishDate?: string;
  // 发布国家
  countries: string;
  // 来源文件名称
  source?: string;
  // 源文件列表
  fileList?: {
    sourceId: string;
    sourceUrl: string;
    sourceUrlName: string;
  }[];
};
