import I18N from '@src/lang/I18N';

export enum CERTIFYPROJECTTYPE {
  // 产品碳足迹报告
  CARBONPRINT_REPORT = 0,
  // 产品对比报告
  COMPARE_REPORT = 1,
  /**
   * 企业碳核算
   */
  CARBON_HANDLING = 2,
  /**
   * 碳标签
   */
  CARBON_LABEL = 3,
}

export enum PAGETAYPE {
  EDIT = 'edit',
  SHOW = 'show',
  ADD = 'add',
}

export const CERTIFYPROJECTTYPE_LABEL = {
  [CERTIFYPROJECTTYPE.CARBONPRINT_REPORT]:
    I18N.Certification.carbonFootprintVerification4,
  [CERTIFYPROJECTTYPE.COMPARE_REPORT]: '产品对比报告',
  [CERTIFYPROJECTTYPE.CARBON_HANDLING]:
    I18N.Certification.corporateCarbonAccounting,
  [CERTIFYPROJECTTYPE.CARBON_LABEL]: '碳标识',
};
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
  /**
   * 提交失败
   */
  FAILURE = 5,
}

export const CERTIFYPROJECTSTATUS_LABEL = {
  [CERTIFYPROJECTSTATUS.AWAIT_AUDIT]: '待提交',
  [CERTIFYPROJECTSTATUS.IN_AUDIT]: '待审核',
  [CERTIFYPROJECTSTATUS.SUCCESS]: '审核通过',
  [CERTIFYPROJECTSTATUS.FAIL]: '审核不通过',
  [CERTIFYPROJECTSTATUS.RETRACT]: '已撤回',
  [CERTIFYPROJECTSTATUS.FAILURE]: '失败',
};
export const CERTIFYPROJECTSTATUS_COLOR = {
  //   [CERTIFYPROJECTSTATUS.AWAIT_AUDIT]: '#6c757d',
  [CERTIFYPROJECTSTATUS.IN_AUDIT]: '#fba93e',
  [CERTIFYPROJECTSTATUS.SUCCESS]: '#0cbf9f',
  [CERTIFYPROJECTSTATUS.FAIL]: '#ED5555',
  [CERTIFYPROJECTSTATUS.RETRACT]: '#FBA93E',
};

export enum IMPORTFILESTATUS {
  // 已导入
  IMPORT = 0,
  //  已删除
  DEL = 1,
}

export const IMPORTFILESTATUS_LABEL = {
  [IMPORTFILESTATUS.IMPORT]: '已导入',
  [IMPORTFILESTATUS.DEL]: '已删除',
};

/** 对比报告区分 */
export const COMPARISON_REPORT_TYPE = {
  TARGET: 0,
  STANDARD: 1,
};

export const COMPARISON_REPORT_TYPE_LABEL = {
  [COMPARISON_REPORT_TYPE.TARGET]: '目标产品',
  [COMPARISON_REPORT_TYPE.STANDARD]: '基准产品',
};

/** 支付状态 */
export enum PAY_STATUS {
  UNPAID = 0,
  PAID = 1,
}

export const PAY_STATUS_LABEL: Record<PAY_STATUS, string> = {
  [PAY_STATUS.UNPAID]: '未支付',
  [PAY_STATUS.PAID]: '已支付',
};
