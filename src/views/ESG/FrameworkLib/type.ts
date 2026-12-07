export type FrameworkLogo = {
  name: string;
  url: string;
};

export type FrameworkAttachment = {
  uid?: string;
  name: string;
  url: string;
  size?: number;
};

export type FrameworkCategory =
  | 'REGULATORY'
  | 'DISCLOSURE'
  | 'RATING'
  | 'INDUSTRY'
  | 'INITIATIVE';

export type EsgDimension = 'E' | 'S' | 'G' | 'GENERAL';

export type FrameworkIndicatorNature = 'QUANTITATIVE' | 'QUALITATIVE';

export type FrameworkVersionStatus = 0 | 1;

export type FrameworkNodeType = 1 | 2;

export type Framework = {
  id: number;
  code?: string;
  name: string;
  nameEn?: string;
  category?: FrameworkCategory;
  industry?: string;
  publisher?: string;
  region?: string;
  description?: string;
  lgList: FrameworkLogo[];
  frameVersion: string;
  frameOrder: number;
  versionCount?: number;
  defaultVersionId?: number;
  defaultVersionCode?: string;
  totalIndicatorCount?: number;
  updateTime: string;
  updateBy: string;
  lgUrl?: string;
  status: number;
  /** 创建框架时是否同步初始化首个版本 */
  initVersion?: boolean;
  initVersionCode?: string;
  initEffectiveDate?: string;
};

export type FrameworkVersion = {
  id: number;
  frameId: number;
  versionCode: string;
  versionName?: string;
  effectiveDate?: string;
  releaseNote?: string;
  officialAttachment?: FrameworkAttachment | null;
  /** 0未开启 1已开启 */
  status: FrameworkVersionStatus;
  isDefault: boolean;
  sourceVersionId?: number;
  sourceVersionCode?: string;
  indicatorCount: number;
  quantitativeCount?: number;
  qualitativeCount?: number;
  createTime?: string;
  updateTime: string;
  updateBy: string;
};

export type FrameworkIndicator = {
  id: number;
  // 框架id
  frameId: number;
  // 版本id
  versionId?: number;
  // 上级指标id 首次新增为0
  parentId: number;
  // 1目录分类 2指标条款
  nodeType?: FrameworkNodeType;
  // 指标/目录名称
  name: string;
  nameEn?: string;
  // 编号
  number: string;
  // 披露内容描述
  disclosureDesc?: string;
  // 披露内容与释义说明-英文
  disclosureDescEn?: string;
  // ESG维度 E / S / G / GENERAL
  esgDimension?: EsgDimension;
  // 指标性质 QUANTITATIVE / QUALITATIVE
  nature?: FrameworkIndicatorNature;
  // 指标类型 管理方法 / 数据绩效 / 目标 / 培训 / 负面清单
  indicatorCategory?: string;
  // 披露责任要求
  disclosureLevel?: string;
  // 框架扩展属性
  extraAttrs?: Record<string, string>;
  // 排序
  orderNum: number;
  createTime?: string;
  updateTime?: string;
  createBy?: string;
  updateBy?: string;
  children?: FrameworkIndicator[];
};

export type FrameworkIndicatorFlatRow = {
  level1: string;
  level2?: string;
  level3?: string;
  number: string;
  name: string;
  nameEn?: string;
  disclosureDesc?: string;
  disclosureDescEn?: string;
  esgDimension: EsgDimension;
  nature: FrameworkIndicatorNature;
  indicatorCategory?: string;
  disclosureLevel?: string;
  extraAttrs?: Record<string, string>;
  orderNum: number;
};

export type FrameworkImportMode = 'overwrite' | 'incremental';

export type FrameworkImportRowValidation = {
  rowIndex: number;
  raw: FrameworkIndicatorFlatRow;
  action: 'create' | 'update' | 'error';
  errors: string[];
  warnings: string[];
};

export type FrameworkImportValidationResult = {
  totalRows: number;
  validRows: number;
  createCount: number;
  updateCount: number;
  errorCount: number;
  warningCount: number;
  categoryCount: number;
  rows: FrameworkImportRowValidation[];
};
