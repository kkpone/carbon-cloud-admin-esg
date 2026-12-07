import { IsItemCcalculation } from '../FactorAdd/FactorAddTabs/constants';

export type FactorListParams = {
  // 编辑要用的id
  itemId?: number;
  // 新增临时id
  itemTemporaryId?: number;
  name?: string;
  facilities?: string;
  business?: string;
  // 因子类型 1 数值类 2 公式类
  factorType?: string;
  sourceLevel?: string;
  countries?: string;
  status?: string;
  queryKey?: string;
  unitNames?: string;
  t1?: number | null;
  t2?: number | null;
  unit?: string;
};

export type FactorListData = {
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
};

/** 是否为项目计算值 */
// prettier-ignore
export type IsItemCcalculationType =
  typeof IsItemCcalculation[keyof typeof IsItemCcalculation];
