/** 碳标签 - 核算表单 - 原单位产品排放量 */
export type FormilyAccountEmissionValue = {
  perEmission: number | null;
  unitCode: string;
  unitName: string;
};

/** 碳标签 - 核算表单 分布类型 -  */
export type FormilyStageListValue = {
  stageName: string;
  emissionTotal: number | null;
};

/** 碳标签 - 碳抵消 - 中和范围 */
export type FormilyOffsetScopeValue = {
  // 单选选中的值
  scopeType: number;
  startEndDate?: string[];
  /** 批次范围 */
  offsetBatch?: string;
  /** 编号范围 */
  offsetCodes?: string;
};

export interface CarbonLabelBackTableData<TableData> {
  code: number;
  data: {
    rows: TableData[];
    total: number;
  };
}

export type CarbonLabelApiFiles = {
  createBy: string;
  createTime: string;
  id: number;
  name: string;
  size: number;
  sourceId: number;
  type: number;
  updateBy: number;
  updateTime: string;
  url: string;
};
