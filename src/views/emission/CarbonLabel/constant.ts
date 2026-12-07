import { FormilyStageListValue } from './type';

/** 0 提交申请 1 撤销申请 2 审核通过 3 审核未通过 */
export const AuditForAccountStatus = {
  SUB_APPLY: 0,
  REVOCATION: 1,
  PASS: 2,
  NOT_PASS: 3,
};

/** 状态：0待提交，1待审核，2审核通过，3审核未通过*/
export const ApplyForAccountStatus = {
  TO_BE_SUB: 0,
  TO_BE_REVIEWED: 1,
  PASS: 2,
  NOT_PASS: 3,
};

export const ApplyForAccountStatusLabel = {
  [ApplyForAccountStatus.TO_BE_SUB]: '待提交',
  [ApplyForAccountStatus.TO_BE_REVIEWED]: '待审核',
  [ApplyForAccountStatus.PASS]: '审核通过',
  [ApplyForAccountStatus.NOT_PASS]: '审核未通过',
};

/** 核算标签类型 0 碳足迹标签 1 减碳标签 2 碳中和标签 */
export const ApplyForLabelType = {
  ACCOUNT: 0,
  REDUCE: 1,
  OFFSET: 2,
};
/** 核算标签类型 0 碳足迹标签 1 减碳标签 2 碳中和标签 */
export const ApplyForLabelTypeText = {
  [ApplyForLabelType.ACCOUNT]: '碳足迹标签',
  [ApplyForLabelType.REDUCE]: '减碳标签',
  [ApplyForLabelType.OFFSET]: '碳中和标签',
};

/** 原单位产品排放量分布 */
export const StageListConsts: FormilyStageListValue[] = [
  { stageName: '原材料获取', emissionTotal: null },
  { stageName: '生产制造', emissionTotal: null },
  { stageName: '分销和储存', emissionTotal: null },
  { stageName: '产品使用', emissionTotal: null },
  { stageName: '废弃处置', emissionTotal: null },
];

/** 0 boss 1 sass */
export const AuditForSource = {
  BOSS: 0,
  SAAS: 1,
};

/** 0 boss 1 sass */
export const AuditForSourceText = {
  [AuditForSource.BOSS]: 'BOSS',
  [AuditForSource.SAAS]: '碳云',
};

/** 0 boss 1 sass */
export const AuditForSourceDetailText = {
  [AuditForSource.BOSS]:
    '*本产品碳足迹由企业自主提供产品模型与消耗数据，碳阻迹完成计算',
  [AuditForSource.SAAS]:
    '*本产品碳足迹由企业自主提供产品模型与消耗数据，使用碳云完成计算',
};
