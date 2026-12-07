import {
  getProcessDetailApi,
  getContactDetailApi,
  getFlowDetailApi,
  getLciaDetailApi,
  getUnitGroupDetailApi,
  getSourceDetailApi,
  getFlowPropertyDetailApi,
  getPageContactDataApi,
  getPageFlowDataApi,
  getPageFlowPropertyDataApi,
  getPageLciaMethodDataApi,
  getPageProcessDataApi,
  getPageSourceDataApi,
  getPageUnitGroupDataApi,
} from './service';

export const titleMapping = {
  add: '新增数据库',
  edit: '编辑数据库',
  show: '数据库详情',
};

/** 数据库-过程集类型 */
export const MENU_ENUM = {
  /** 过程 */
  PROCESS: 4,
  /** 流 */
  FLOW: 1,
  /** 流特性 */
  FLOW_PROPERTY: 2,
  /** LCIA方法 */
  LCIA: 3,
  /** 单位组 */
  UNIT: 6,
  /** 联系人 */
  CONTACT: 0,
  /** 来源 */
  SOURCE: 5,
};

/** 数据过程集查看详情对应的接口 */
export const apiDetailMap = {
  [MENU_ENUM.PROCESS]: getProcessDetailApi,
  [MENU_ENUM.CONTACT]: getContactDetailApi,
  [MENU_ENUM.FLOW]: getFlowDetailApi,
  [MENU_ENUM.LCIA]: getLciaDetailApi,
  [MENU_ENUM.UNIT]: getUnitGroupDetailApi,
  [MENU_ENUM.SOURCE]: getSourceDetailApi,
  [MENU_ENUM.FLOW_PROPERTY]: getFlowPropertyDetailApi,
};

/** 不同数据过程集分页对应的接口 */
export const ApiGetPageMap = {
  [MENU_ENUM.PROCESS]: getPageProcessDataApi,
  [MENU_ENUM.CONTACT]: getPageContactDataApi,
  [MENU_ENUM.FLOW]: getPageFlowDataApi,
  [MENU_ENUM.LCIA]: getPageLciaMethodDataApi,
  [MENU_ENUM.UNIT]: getPageUnitGroupDataApi,
  [MENU_ENUM.SOURCE]: getPageSourceDataApi,
  [MENU_ENUM.FLOW_PROPERTY]: getPageFlowPropertyDataApi,
};
