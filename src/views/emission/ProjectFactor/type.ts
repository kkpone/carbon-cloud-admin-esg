import { SourceInfoSubFormValues } from '@/views/components/FactorAdd/FactorAddTabs/type';

export type ProjectFactorProps = {
  value?: number;
};

/**
 * 列表查询接口参数
 */
export type ProjectFactorListParams = {
  name?: string;
  // 项目负责人
  duty?: string;
  // 开始时间
  periodBegin: CycleYearData['periodBegin'];
  // 结束时间
  periodEnd?: CycleYearData['periodEnd'];
  pageNum: number;
  pageSize: number;
};

/**
 * 导入列表的Data
 */
export type ProjectFactorListData = {
  // 项目ID
  id: number;
  // 项目名称
  name: string;
  // 核算周期
  periodDesc: string;
  // 项目负责人
  duty: string;
  // 因子数
  factorCount: number;
  // 更新人
  updateBy: string;
  // 最近更新时间
  updateTime: string;
  // 核算周期(开始)
  periodBegin: string;
  // 核算周期(结束)
  periodEnd: string;
};

export type CycleYearData = {
  periodBegin?: string | number;
  periodEnd?: string | number;
};

export interface BackTableData<TableData> {
  currSize: number;
  pageNum: number;
  pageSize: number;
  pages: number;
  rows: TableData[];
  total: number;
}

export type ProjectFactorSelectOptions = {
  label: string;
  value: string | number;
};

export interface AddFileData {
  suffix?: string;
  name: string;
  url: {
    name: string;
    url: string;
  };
  uid: string;
}

export interface AddFileDataUrlString {
  suffix?: string;
  name: string;
  url: string;
  uid: string;
}

export type SubFileData = {
  url: string;
  name: string;
  uid: string;
};

/** 新增项目 */
export type CreatProjectFactorData = {
  // 项目名称
  name: string;
  // 核算周期开始时间
  periodBegin: number;
  // 核算周期结束时间
  periodEnd: number;
  // 项目负责人
  duty: string;
  // 结项年份
  finishYear: number;
  // 项目说明
  state: string;
  // 相关文件
  fileList: SubFileData[];
  // 项目临时Id,关联临时因子列表
  itemTemporaryId: number;
};

/**
 * 新建因子表单 - Api接口需要的参数
 */
export type SubFactorTabsApiValues = {
  // 编辑的因子id
  id?: number;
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
  carbonFactorGas: CarbonFactorGasApiValues[];
};

export type CarbonFactorGasApiValues = {
  // 分子单位
  factorUnit: string;
  // 分母单位
  factorUnitM: string;
  // 单位信息
  activeUnit?: {
    numerator: string;
    denominator: string[] | number[];
  };
  // 二氧化碳 - 当量单位
  co2eUnit?: {
    numerator: string;
    denominator: string[] | number[];
  };
  // 二氧化碳当量值
  co2eValue?: string;
  // 气体类型
  greenhouseGasesType: string;
  greenhouseGases: '二氧化碳（CO₂）';
  // 因子值
  factorValue: number;
  // 来源id
  id: number;
  // 气体类型
  type: string;
  // 二氧化碳当量分子单位
  co2eFactorUnit: string;
  // 二氧化碳当量分母单位
  co2eFactorUnitm: string;
};

/** 因子详情返回值 */
export type FactorTabsGetInfo = SubFactorTabsApiValues;
