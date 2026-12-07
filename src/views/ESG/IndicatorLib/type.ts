import { EsgDimension } from '../FrameworkLib/type';

export type Topic = {
  id: number;
  // 上级议题 id，0 或未传表示挂在 ESG 维度一级分组下
  parentId?: number;
  // 议题名称
  name: string;
  showName?: string;
  // 所属模块
  moduleType: number;
  orderNum?: number;
  updateTime: string;
  updateBy: string;
  children?: Topic[];
};

export type TopicGroup = {
  code: number;
  name: string;
  topicList: Topic[];
};

export type Indicator = {
  id: number;
  code: string;
  showName?: string;
  parentId: number;
  parentIds: number[];
  parentLevel: number;
  isLeaf: boolean;
  level: number;
  name: string;
  /** 指标性质：QUANTITATIVE定量 / QUALITATIVE定性 */
  nature?: 'QUANTITATIVE' | 'QUALITATIVE';
  /** ESG维度：E / S / G / GENERAL */
  esgDimension?: EsgDimension;
  /** 指标分类：管理方法 / 数据绩效 / 目标 / 培训 / 负面清单 */
  indicatorCategory?: string;
  /** 披露要求 */
  disclosureLevel?: string;
  /** 适用行业：平台行业字典 organizationIndustry，默认 ALL（全行业通用），支持多选或单选 */
  industry?: string | string[];
  /** 扩展属性 */
  extraAttrs?: Record<string, string>;
  fillWay?: number;
  yearSummary?: number;
  subCompanySummary?: number;
  /** 下发收资时是否允许企业覆盖默认采集/汇总规则 */
  allowOverrideAtTask?: boolean;
  indicatorType: number;
  unitType: number;
  unit: string[][];
  status: number;
  standard: number[];
  orderNum?: number;
  description: string;
  descriptionEn?: string;
  example?: { name: string; url: string; uid?: string }[];
  indicatorFormula: {
    value: string;
    label: string;
    type: string;
  }[];
  indicatorString: string;
  paramGroup: {
    id: string;
    name: string;
    paramList: {
      paramType: number;
      unitType: number;
      unit: string[][];
    }[];
  }[];
  children?: Indicator[];
};
