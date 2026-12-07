export interface QueryByTree {
  id: null | any;
  defaultModules: DefaultModule[];
  hasModuleIds: any[];
  defaultProcessModels: DefaultProcessModel[];
  dischargeModels: any[];
  hasProcesses: null | any;
  feignId: null | any;
  classifyId: null | any;
  industryId: null | any;
  companyId: null | any;
  classifyName: null | any;
  moduleName: null | any;
  industryName: null | any;
}

export interface DefaultModule {
  moduleId: number;
  moduleName: string;
  industryId: null | any;
  delflag: null | any;
  page: null | any;
  size: null | any;
}

export interface DefaultProcessModel {
  modelId: number;
  modelName: string;
  type: number;
  parentId: number;
  status: number;
  classifyId: null | any;
  dischargeModels: null | any;
  delflag: number;
  industryId: null | any;
  grandpaId: number;
  discharge: null | any;
  dischargeAll: null | any;
  rate: null | any;
  realDischarge: null | any;
  stageRate: null | any;
  sceneDischarge: null | any;
  sceneDischargeAll: null | any;
  reduction: null | any;
  reductionAll: null | any;
  reductionPercent: null | any;
  reductionPercentAll: null | any;
  id: number | null;
  ordernum: number;
}

export interface IndustryQueryByPage {
  classifyId: number;
  classifyName: string;
  // 接口没有返回，但是在使用 TODO ，不知道什么问题
  industryName: string;
  identify: string;
  industryId: number;
  page: null | number;
  size: null | number;
}
