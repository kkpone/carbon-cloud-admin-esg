/** 导出状态 */
export const EXPORT_STATUS = {
  /** 导出中 */
  PEDDING: 0,
  /** 导出成功 */
  SUCCESS: 1,
  /** 导出失败 */
  FAILED: 2,
};

const { PEDDING, SUCCESS, FAILED } = EXPORT_STATUS;

export const EXPORT_STATUS_LABEL = {
  [PEDDING]: '生成中',
  [SUCCESS]: '已生成',
  [FAILED]: '生成失败',
};

export const EXPORT_STATUS_COLOR = {
  [PEDDING]: 'orange',
  [SUCCESS]: 'green',
  [FAILED]: 'red',
};
