export type ServiceLabelItemInfo = {
  /** 标签分类 字典 labelType */
  labelType?: string;
  /** 运输方式 字典 多选 transportType */
  transportType?: string;
  /** 计算方式 */
  computeType?: string;
  /** 运输燃料 字典 transportFuel */
  transportFuel?: string;
  /** 运输工具 transportTool 要配合运输方式使用 -非必填，下拉多选，不同运输方式可选不同工具 */
  transportTool?: string;
  /** 运输工具型号 */
  transportModel?: string;
  /** 是否冷藏 0 非冷藏 1 冷藏 默认 非冷藏 */
  coldStorageStatus: string;
};

export type FormLabelItemInfo = {
  /** 标签分类 字典 labelType */
  labelType?: string;
  /** 运输方式 字典 多选 transportType */
  transportType?: string;
  /** 计算方式 */
  computeType?: string;
  /** 运输燃料 字典 transportFuel */
  transportFuel?: string[];
  /** 运输工具 transportTool 要配合运输方式使用 -非必填，下拉多选，不同运输方式可选不同工具 */
  transportTool?: string[];
  /** 运输工具型号 */
  transportModel?: string;
  /** 是否冷藏 0 非冷藏 1 冷藏 默认 非冷藏 */
  coldStorageStatus: string;
};
