export interface ApplyListParams {
  companyName?: string;
  pageNum?: number;
  pageSize?: number;
  projectName?: string;
  projectNo?: string;
  reportName?: string;
  status?: number;
  authType?: number;
}

export const ACCOUNT_WAY = {
  CALENDAR_YEAR: 1,
  FINANCIAL_YEAR: 2,
} as const;

export interface CarbonAuthInfoReturn {
  /**
   * SaaS 认证记录id
   */
  authId?: number;
  /**
   * 申请编号
   */
  applyNo?: string;
  /**
   * 认证项目
   */
  authType?: number;
  /**
   * 组织id
   */
  companyId?: number;
  /**
   * 组织id
   */
  companyName?: string;

  /**
   * 附件
   */
  fileList?: FileListType[];
  /**
   * id
   */
  id: number;
  /**
   * 项目名称
   */
  projectName: string;
  /**
   * 项目ID
   */
  projectNo?: string;
  reportId?: number;
  reportInfo?: ReportResp;
  reportName?: string;
  reportUrl?: string;
  status: number;
  /** 支付状态：0未支付，1已支付 */
  payStatus?: number;
  updateTime?: string;
}

export interface AuditParams {
  id?: number;
  status?: number;
  comment?: string;
}

export interface PageReturn<T> {
  rows: T[];
  total: number;
}

export interface ApplyInfoReturn {
  /**
   * 申请编号
   */
  applyNo?: string;
  /**
   * 认证项目
   */
  authType?: number;
  /**
   * 组织id
   */
  companyId?: number;
  /**
   * 组织id
   */
  companyName?: string;

  /**
   * 附件
   */
  fileList?: FileListType[];
  /**
   * id
   */
  id: number;
  // 导入历史id
  authId: number;
  /**
   * 项目名称
   */
  projectName: string;
  /**
   * 项目ID
   */
  projectNo?: string;
  reportId?: number;
  reportInfo?: ReportResp;
  reportName?: string;
  reportUrl?: string;
  status: number;
  updateTime?: string;
  fileUrls?: string[];
}

export interface ApplyRecordsReturn {
  /**
   * 操作描述
   */
  actDesc?: string;
  /**
   * 操作类型
   */
  actType?: number;
  /**
   * 申请编号
   */
  applyNo?: string;
  /**
   * 标签id
   */
  authApplyId?: number;
  /**
   * 审核意见
   */
  comment?: string;
  id?: number;
  /**
   * 产品id
   */
  reportId?: number;
  // 创建时间
  createTime?: string;
  updateByName?: string;
}

export interface UploadFilesListReturn {
  companyId?: number;
  companyName?: string;
  id?: number;
  name?: string;
  size?: number;
  sourceId?: number;
  type?: number;
  url?: string;
  updateByName: string;
  updateTime: string;
  // 状态
  delFlag: number;
}

export enum CERTIFYPROJECTSTATUS {
  // 待提交
  AWAIT_AUDIT = 0,
  // 审核中
  IN_AUDIT = 1,
  // 审核通过
  SUCCESS = 2,
  // 审核不通过
  FAIL = 3,
  // 已撤回
  RETRACT = 4,
}

export interface FileListType {
  companyId?: number;
  createBy?: number;
  createTime?: Date;
  delFlag?: number;
  id?: number;
  name?: string;
  size?: number;
  sourceId?: number;
  type?: Type;
  updateBy?: number;
  updateTime?: Date;
  url?: string;
}

export enum Type {
  The0 = '0',
  The1 = '1',
  The2 = '2',
  The3 = '3',
  The4 = '4',
  The5 = '5',
}

export interface ReportResp {
  accountSnapList?: ReportAccountSnap[];
  accountType?: number;
  companyId?: number;
  companyProfile?: string;
  createBy?: number;
  createTime?: Date;
  delFlag?: number;
  description?: string;
  extra?: string;
  fileName?: string;
  fileUrl?: string;
  id?: number;
  productCount?: number;
  reportActivityList?: ReportActivitySnap[];
  reportFactoryList?: ReportFactorySnap[];
  reportId?: number;
  reportName?: string;
  snapCode?: string;
  suppose?: string;
  type?: number;
  updateBy?: number;
  updateTime?: Date;
}

/**
 * ReportAccountSnap
 */
export interface ReportAccountSnap {
  accountId?: number;
  accountName?: string;
  baseType?: number;
  companyId?: number;
  createBy?: number;
  createTime?: Date;
  delFlag?: number;
  emissionTotal?: string;
  endTime?: string;
  factor?: string;
  factorUnit?: string;
  id?: number;
  productId?: number;
  productName?: string;
  reportId?: number;
  snapId?: number;
  specification?: string;
  startTime?: string;
  updateBy?: number;
  updateTime?: Date;
}

/**
 * ReportActivitySnap
 */
export interface ReportActivitySnap {
  activityType?: ActivityType;
  dataType?: DataType;
  delFlag?: number;
  descs?: string;
  grade?: string;
  id?: number;
  snapId?: number;
  dataType_name?: string;
  activityType_name?: string;
}

export enum ActivityType {
  The1 = '1',
  The2 = '2',
  The3 = '3',
  The4 = '4',
}

export enum DataType {
  The0 = '0',
  The1 = '1',
  The2 = '2',
  The3 = '3',
  The4 = '4',
}

/**
 * ReportFactorySnap
 */
export interface ReportFactorySnap {
  datas?: ActivityType;
  dataType?: DataType;
  delFlag?: number;
  descs?: string;
  id?: number;
  methodology?: Methodology;
  region?: Methodology;
  snapId?: number;
  technology?: Methodology;
  times?: ActivityType;
  dataType_name?: string;
  times_name?: string;
  technology_name?: string;
  region_name?: string;
  methodology_name?: string;
  datas_name?: string;
}

export enum Methodology {
  The1 = '1',
  The2 = '2',
  The3 = '3',
}

/**
 * 表示数据的类型
 */
export type CarbonAuthInfoData = {
  /**
   * ID
   */
  id: number;
  /**
   * 快照代码
   */
  snapCode: string;
  /**
   * 公司 ID
   */
  companyId: number;
  /**
   * 报告 ID
   */
  reportId: number;
  /**
   * 报告名称
   */
  reportName: string;
  /**
   * 文件 URL
   */
  fileUrl: any;
  /**
   * 期间
   */
  period: string;
  /**
   * 组织 ID
   */
  orgId: number;
  /**
   * 类型
   */
  type: number;
  /**
   * 组织名称
   */
  orgName: any;
  /**
   * 主要计数
   */
  mainCounts: number;
  /**
   * 时间类型
   */
  timeType: number;
  /**
   * 总数量
   */
  totalQuantity: string;
  /**
   * 基准年
   */
  baseYear: string;
  /**
   * 基准数量
   */
  baseQuantity: string;
  /**
   * 全球增温潜势
   */
  gwp: string;
  /**
   * 文件名称
   */
  fileName: any;
  /**
   * 创建者
   */
  createBy: string;
  /**
   * 更新者
   */
  updateBy: string;
  /**
   * 删除标志
   */
  delFlag: number;

  updateTime: string;
};

/**
 * 整体的响应类型
 */
export type CarbonAuthInfoResponse = {
  /**
   * 代码
   */
  code: number;
  /**
   * 消息
   */
  msg: string;
  /**
   * 数据
   */
  data: CarbonAuthInfoData;
};
