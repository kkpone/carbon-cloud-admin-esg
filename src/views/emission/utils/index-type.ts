/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-07-04 18:06:23
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-15 18:22:47
 */
import { Rule } from 'antd/lib/form';
import { RcFile } from 'antd/lib/upload';

import { ServiceLabelItemInfo } from '../EmissionMineFactorDetail/components/CollapseLabel/type';
import { ModalLabel } from '../library/component/modal';
import { AuditInfo, ColUmsType, Formul, GasType } from '../service';

export interface FactorList {
  area: null | string;
  secondClassify: null | string;
  business: string;
  year: string;
  updateTime: string;
  sourceLevel: string;
  countries: string;
  remake: null | string;
  labelFactor: string;
  institution: string;
  unit: string;
  createBy: string;
  cValue: string;
  name: string;
  auditUser: string;
  factorType: string;
  id: string;
  facilities: string;
  firstClassify: null | string;
  status: string;
}

export interface FormJsonItemType {
  title?: string;
  name?: string;
  desc?: string;
  require?: Rule[];
  placeholder?: string;
  type?: string;
  class?: string;
  buttontext?: string;
  value?: string;
  disabled?: boolean;
  select_list?: Dicts[] | { dictValue: string; dictLabel: string }[];
  maxLength?: number;
  isNeedButton?: boolean;
  defaultValue?: string;
  dataSource?: [];
  modelLabel?: ModalLabel;
  allowClear?: boolean;
  mode?: string;
  props?: any;
}

export type UploadFiles = {
  uid: string;
  name: string;
  status?: 'done' | 'error' | 'success' | 'uploading' | 'removed';
  url?: string;
  originFileObj?: RcFile;
  sourceUrlName?: string;
  sourceUrl?: string;
};

export type EmissionFactorMenu = {
  factorDataType?: Dicts[]; // 因子数据类型
  reportArea?: Dicts[]; // 发布地区
  sourceLanguage?: Dicts[]; // 源语音
  sourceLevel?: Dicts[]; // 来源类别
  factorUnitZ?: Dicts[]; // 分子单位
  factorUnitM?: Dicts[]; // 分母单位
  PFCseNUM?: Dicts[]; // 全氟化碳
  HFCsEnum?: Dicts[]; // 氢氟碳化物
  business?: Dicts[]; // 行业
  factorLabel?: Dicts[]; // 因子标签
  reportCountries?: Dicts[]; // 发布国家组织标签
  // formulaUnitM?: Dicts[]; // 公式类分母
  // formulaUnitZ?: Dicts[]; // 数值类分子 二氧化氮
  methaneUnitZ?: Dicts[]; // 甲烷 分子
  nitrousUnitZ?: Dicts[]; // 氧化氮 分子
  hydrofluorocarbonUnitZ?: Dicts[]; // 甲烷 分子
  perfluorocarbonUnitZ?: Dicts[]; // 全氟化碳-因子单位分子 f分子
  sulfurUnitZ?: Dicts[]; // 六氟化硫-因子单位分子
  nitrogenUnitZ?: Dicts[]; // 三氟化氮-因子单位分子
  cequivalentUnitZ?: Dicts[]; // 二氧化碳当量-因子单位分子
  firstClassify?: Dicts[]; // 一级分类
  secondClassify?: Dicts[]; // 二级分类
  placeOfPublication?: Dicts[]; // 出版地
  formulaChance?: Dicts[]; // 公式字典
  documentType?: Dicts[]; // 文献类型
  carrierTypes?: Dicts[]; // 电子文献
  formulaUnitZ?: Dicts[]; // 化石分子
  formulaUnitM?: Dicts[]; // 化石分母
  co2eFormulaUnitZ?: Dicts[]; // 化石二氧化碳当量分子
  forestryUnitZ?: Dicts[]; // 林业分子
  forestryUnitM?: Dicts[]; // 林业分母
  co2eForestryUnitZ?: Dicts[]; // 林业二氧化碳当量分子
  transportationKMZ?: Dicts[]; // 交通公里二氧化碳分子
  co2eTransportationKMZ?: Dicts[]; // 交通公里二氧化碳当量分子
  transportationKMM?: Dicts[]; // 交通公里分母
  transportationTKMZ?: Dicts[]; // 吨公里二氧化碳分子
  co2eTransportationTKMZ?: Dicts[]; // 吨公里二氧化碳当量分子
  transportationTKMM?: Dicts[]; // 吨公里二氧化碳分母
  sourceType?: { dictLabel: string; dictValue: string }[]; // 林业二氧化碳当量分子
  source_project?: Dicts[];
  gwpVersion?: Dicts[];
  emissionSourceType?: Dicts[];
};

export interface Factors {
  area: string;
  sourceLanguageName: string;
  business: string;
  year: string;
  auditInfo: AuditInfo;
  labelFactor: string;
  description: null | string;
  specification: null | any;
  sourceFileList: SourceFileList[];
  sourceLevel: string;
  countries: string;
  source: null | any;
  remake: null | any;
  url: null | string;
  institution: string;
  institutionShort: string;
  name: string;
  factorType: string;
  formula: string;
  otherName: null | string;
  id: string;
  facilities: null | any;
  formulaData: FormulaData1;
  sourceLanguage: null | any;
  gasData: ColUmsType[];
}
export type SourceFileList = {
  uid: string;
  name: string;
  status?: 'done' | 'error' | 'success' | 'uploading' | 'removed';
  url?: string;
  originFileObj?: RcFile;
};
export interface FormulaData1 {
  carbonFactorFormula: GasType[];
  carbonFactorGas: Formul[];
  fossilFormulaData: ForestryFormulaDataClass;
  forestryFormulaData: ForestryFormulaDataClass;
  transportationKMFormulaData: ForestryFormulaDataClass;
  transportationTKMFormulaData: ForestryFormulaDataClass;
}
export interface Dicts {
  dictLabel: string;
  dictValue: string;
  sourceType: string;
  dictSort: number;
  id: number;
  sourceName: string;
  relatedValue?: string;
  dictType: string;
}
export type AddFactorSource = {
  area: string; //	发布地区	无
  countries: string; //	发布国家/组织	不为空
  institution: string; //	发布机构	不为空
  institutionShort: string; //	发布机构(简称)	无
  source: string; //	来源文件名称	无
  sourceLevel: string; //	来源类别	不为空
  url: string; //	网址	无
  sourceUrl: string; //	来源文件地址	无
  year: string; //	发布年份	不为空
  documentType: string; //	来源文献类型	不为空
  publishDate: string; //	发布日期	无
  edition: string; //	卷（期）或版次	无
  unsureDescription: string; //	不确定性描述	无
  startEndPage?: string; //	起止页码	无
  mainPerson: string; //	主要责任者	无
  publish: string; //	出版地	无
  edocumentType: string; //	电子文献的载体类型	无
  sourceFileList: UploadFiles[]; //	源文件list	无
  id: number;
  sourceProject?: string;
  // name: string; //	上传文件名称	无
  // url: string; //	文件地址	无
};
// sourceList 中的子节点数据结构
export interface SourceListItem {
  sourceId: string; // 数据版本ID
  id: number; // 数据版本记录ID
  parentId: string; // 主来源的sourceId
  parentName: string; // 主来源名称
  year: string; // 发布年份
  source: string; // 来源文件名称
  institution: string; // 发布机构或出版者（全称）
  institutionShort: string | null; // 发布机构或出版者（简称）
  countries: string; // 发布国家/组织
  countriesLable: string; // 发布国家/组织标签
  area: string | null; // 发布机构地区
  areaLable: string | null; // 发布机构地区标签
  enableStatus: number; // 0禁用/1启用
  sourceIdNumber: string; // 来源ID（和sourceId相同）
  dataType: string | null; // 数据类型 1活动因子 2经济因子 3活动因子&经济因子
  dataTypeLable: string | null; // 数据类型标签
  sourceLevel: string | null; // 来源级别
  sourceLevellable: string | null; // 来源级别标签
  documentType: DocumentType | null; // 来源文件类型
  publishDate: string | null; // 发布日期
  edition: string | null; // 卷（期）或版次
  startEndPage: string | null; // 起止页码
  mainPerson: string | null; // 主要责任者
  publish: string | null; // 出版地
  edocumentType: string | null; // 电子文献的载体类型
  sourceProject: string | null; // 来源项目
  url: string | null; // 网址资源
  gwp: string | null; // GWP转化标准
  level: string | null; // 级别
  sourceFileList: UploadFiles[] | null; // 源文件列表
  updateTime: string; // 更新时间
  updateBy: string | null; // 更新人
}

export interface SourceList2Row {
  // 主来源（发布机构）的基础字段
  id: number;
  institution: string; // 发布机构或出版者（全称）
  institutionShort: string | null; // 发布机构或出版者（简称）
  countries: string; // 发布国家/组织
  area: string | null; // 发布机构地区
  status: string; // 状态
  sourceId: string; // 主来源ID
  enableStatus: number | null; // 0禁用/1启用
  sourceFileList: UploadFiles[] | null; // 源文件列表
  sourceList: SourceListItem[] | null; // 来源列表（子节点，数据版本列表）
  createTime: string; // 创建时间
  updateTime: string; // 更新时间
  createBy: string | null; // 创建人
  updateBy: string | null; // 更新人

  // 兼容字段（可能在主来源中存在）
  year?: string; // 发布年份
  documentType?: DocumentType;
  startEndPage?: string;
  countriesLable?: string; // 发布国家/组织标签
  publishDate?: string;
  edition?: string;
  mainPerson?: string;
  sourceLevel?: string;
  source?: string; // 来源文件名称
  areaLable?: string; // 发布机构地区标签
  publish?: string;
  edocumentType?: string;
  sourceLevellable?: string; // 来源级别标签
  sourceProject?: string;
  sourceIdNumber?: string; // 来源ID（兼容字段）

  // 新增字段
  dataVersionName?: string; // 数据版本名称
  validYear?: string; // 数据有效年
  factorCount?: number; // 因子数量
  dataType?: string; // 数据类型
  dataTypeLable?: string; // 数据类型标签

  // 树形结构字段
  parentId?: string | number; // 父节点ID（用于树形结构）
  children?: SourceList2Row[]; // 子节点（用于树形结构，从sourceList转换而来）
}

export type FactorSources = {
  gasData: ColUmsType[];
  formulaData: FormulaData1;
  //  {
  //   carbonFactorFormula: GasType[];
  //   carbonFactorGas: Formul[];
  // };
};

// export interface FormulaData {

// }

export interface ForestryFormulaDataClass {
  carbonFactorFormula: CarbonFactorFormula[];
  carbonFactorGas: GasDatum[];
}

export interface CarbonFactorFormula {
  paraUnit: string;
  paraValue: string;
  id: number;
  type: string;
  paraType: string;
  activeUnit: null | string;
  paraName: string;
  greenhouseGases?: string;
  factorUnit?: string;
}

export interface GasDatum {
  factorUnit: null | string;
  factorUnitM: null | string;
  greenhouseGasesType: string;
  greenhouseGases: string;
  factorValue: string;
  id: number;
  type: string;
  activeUnit: null | string;
}

export type FactorInfo = {
  auditInfo?: AuditInfo;
  secondClassify: null | string;
  applyYear?: string;
  englishName: null | string;
  year: string;
  documentType: null | string;
  efirstClassify: null | string;
  publishDate: null | string;
  description: string;
  sourceUserName?: string;
  productName?: string;
  edition: null | string;
  sourceLevel: string;
  source: string;
  sourceUrl: string;
  labelFactor: string;
  institution: string;
  cValue: string;
  esecondClassify: null | string;
  factorType: string;
  id: string;
  firstClassify: null | string;
  sourceLanguage: null | string;
  area: null | string;
  sourceLanguageName: null | string;
  business: string;
  unsureDescription: null | string;
  startEndPage: null | string;
  specification: null | string;
  mainPerson: null | string;
  sourceFileList: FactorFile[];
  countries: string;
  remake: null | string;
  sourceProject?: string;
  url: string;
  unit: string;
  institutionShort: string;
  publish: null | string;
  name: string;
  edocumentType: null | string;
  formula: string;
  otherName: null | string;
  facilities: string;
  formulaData: FormulaData1;
  gasData: ColUmsType[];
  relationFactorList: Factors[];
  factorId?: string;
  factorOpen: string;
  carbonFactorLabelList: ServiceLabelItemInfo[];
};

export type FactorInfoForms = FactorInfo & {
  carbonFactorGas?: ColUmsType[] | GasDatum[];
  carbonFactorFormula?: CarbonFactorFormula[];
  factorCompanyId?: string;
  applyYear?: string;
  // 不需要的字段，上传组件自动生成的
  multipartFileList?: any;
};

export type FactorFile = {
  uid: string;
  name: string;
  status?: 'done' | 'error' | 'success' | 'uploading' | 'removed';
  url?: string;
  originFileObj?: RcFile;
};
export type SourceFileListType = {
  id: string;
  name: string;
  url: string;
  sourceUrl?: string;
  sourceUrlName?: string;
};

interface PreviewResult {
  id: number;
  documentType: string;
  edocumentType: string;
  sourceLevel: string;
  institution: string; // 发布机构或出版者（全称）
  source: string; // 来源文件名称
  year: string; // 发布年份
  edition: string;
  countries: string; // 发布国家
  area: string;
  sourceProject: string;
  url: string;
  sourceFileList: SourceFileListType[];
}
export interface PreviewType {
  result: PreviewResult[];
  total: number;
  thisKey: string;
}
