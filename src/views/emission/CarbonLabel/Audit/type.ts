import { CarbonLabelApplyForTableParams } from '../ApplyFor/type';

/**
 * 列表查询接口参数
 */
export type CarbonLabelAuditTableParams = {
  status: number;
} & CarbonLabelApplyForTableParams;

/**
 * 审核列表信息
 */
export type CarbonLabelAuditInfoList = {
  id: number;
  productId: number;
  applyNum: string;
  /** 0 提交申请 1 撤销申请 2 审核通过 3 审核未通过 */
  actType: number;
  /** 审核动作 */
  actDesc: string;
  /** 审核信息 */
  comment: string;
  createBy: number;
  createTime: string;
  updateByName: string;
  delFlag: number;
  labelId: number;
  version?: number;
};
