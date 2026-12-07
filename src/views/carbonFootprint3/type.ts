import { FactorPatternType } from './constant';

export interface CarbonFootprintBackTableData<TableData> {
  code: number;
  data: {
    rows: TableData[];
    total: number;
  };
}

/** 查询因子表格数据 */
export interface SerachCarbonFactorResult {
  factorPattern?: FactorPatternType;
  fdType: number;
  area?: string;
  business: string;
  factorSource: string;
  year: string;
  isCollectFactor: string;
  description: string;
  updateTime: string;
  sourceLevel: string;
  factorValue: string;
  factorUnitName: string;
  factorSourceName: string;
  factorPublic: string;
  countries: string;
  remake: null;
  url?: string;
  rate?: number;
  institution: string;
  unit: string;
  createTime: string;
  cValue: string;
  name?: string;
  factorType: string;
  otherName: string;
  factorUse: string;
  id: string;
  facilities: string;
  factor?: string | number;
  matchResult?: string | number;
  matchResultName?: string;
  jmatchResultUnit?: string;
  numeratorUnit?: string;
  denominatorUnit?: string;
  /** 1 使用过 0 未使用 */
  useStatus?: 0 | 1;
  factorShow?: 0 | 1;
}

/**
 * 新标准接口分页
 */
export interface FetchNewPage {
  /** 页码 */
  pageNum: number;

  /** 每页条数 */
  pageSize: number;
}

export interface BackTableData<TableData> {
  currSize: number;
  pageNum: number;
  pageSize: number;
  pages: number;
  rows: TableData[];
  total: number;
}
