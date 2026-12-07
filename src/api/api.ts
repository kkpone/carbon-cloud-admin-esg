/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 17:32:29
 */
import { Dicts } from '@/views/emission/utils/index-type';
import { permissionListFace } from '@/views/WinSystemSettings/indexjson';
import { BackendResponse } from './index-types';
import { request, Qrequest, QBossrequest, wenborequest } from './request';
import { IndustryQueryByPage, QueryByTree } from './saas/plastic/type';
import { encrypt } from '@/utils/encrypt';

export const middleLogin = (params: { password: string; username: string }) => {
  return request({
    url: '/login',
    data: { requestData: encrypt(JSON.stringify(params)) },
    method: 'post',
  });
};

export const logoutSend = () => {
  return request({
    url: '/logout',
    method: 'GET',
  });
};

// 获取权限管理的tree信息
export const apiGetTreeList = <T>(params: { status: string }) => {
  return request<T>({
    url: '/system/menu/list',
    method: 'get',
    params,
  });
};
//
export const apiRoleAdd = <T>(data: {
  menuIds: number[];
  roleName: string;
  remark: string;
}) => {
  return request<T>({
    url: '/system/role/add',
    method: 'POST',
    data,
  });
};
//
export const apiRoleDelete = (params: { roleId: number | undefined }) => {
  return request<{ code: number; msg: string }>({
    url: '/system/role/delete',
    method: 'GET',
    params,
  });
};
export const apiRoleCheck = <T>(params: number | string) => {
  return request<T>({
    url: `/system/role/${params}`,
    method: 'GET',
  });
};
export const apiRoleEdit = <T>(data: {
  roleId: number | undefined;
  roleName: string;
  menuIds: number[];
  remark: string;
}) => {
  return request<T>({
    url: `system/role/edit`,
    method: 'POST',
    data,
  });
};
// 新增权限管理的权限
export const apiAddTreeList = (params: {
  parentId: string | number | null;
  menuType: string | number;
  orderNum: string | number;
  perms?: string;
  path?: string;
  status?: string;
  remark?: string;
  title: string;
}) => {
  return request<{ code: number; msg: string }>({
    url: '/system/menu/add',
    data: params,
    method: 'post',
  });
};

// 修改权限管理的权限
export const apiEditTreeList = (params: {
  title: string;
  key: string | number;
  menuType: string | number;
  orderNum: string | number;
  perms?: string;
  path?: string;
  component?: string;
  status?: string;
  remark?: string;
  isFrame?: number | string;
}) => {
  return request<{ code: number | string; msg: string }>({
    url: `/system/menu/update`,
    data: params,
    method: 'post',
  });
};
// 3.删除权限
// 删除权限管理的节点
export const apiDeleteTreeList = (params: { key: number | string }) => {
  return request<{ code: number; msg: string }>({
    url: `/system/menu/${params.key}`,
    method: 'get',
  });
};

// 获取当前表格中列表的详细信息
export const apiGeTorganizationListDeatil = <T>(id: number) => {
  return request<T>({
    url: `/user/enterprise/admin/${id}/`,
    method: 'get',
  });
};

// 修改当前企业的权限配置信息
export const apiEditorganizationListDeatil = <T>(
  id: number,
  data: { menus_ids: number[] },
) => {
  return request<T>({
    url: `/user/enterprise/admin/${id}/`,
    data,
    method: 'put',
  });
};
// 获取路由
export const apiMenuList = <T>() => {
  const hostname = window.location.hostname;
  // 拆分域名部分
  const parts = hostname.split('.');
  // 判断是否有二级域名，并检查是否包含 'business'
  const hasBusiness = parts.length > 2 && parts[0].includes('business');
  return request<T>({
    url: `/system/menu/getRouter${hasBusiness ? '?type=2' : ''}`,
    method: 'GET',
  });
};
export const apiresetPwd = <T>(params: { userId: string | number }) => {
  return request<T>({
    url: `system/user/resetPwd`,
    method: 'GET',
    params,
  });
};
interface QueryPage {
  page: number;
  size: number;
}
export const queryByPage = (data: QueryPage) => {
  return Qrequest<BackendResponse<IndustryQueryByPage[]>>({
    url: `/industry/queryByPage`,
    method: 'POST',
    data,
  });
};
export const classifyqueryByPage = <T>(data: {
  page: number;
  size: number;
  industryId: null | number | string;
}) => {
  return Qrequest<T>({
    url: `/classify/queryByPage`,
    method: 'POST',
    data,
  });
};
export const modulequeryByPage = <T>(data: QueryPage) => {
  return Qrequest<T>({
    url: `/module/queryByPage`,
    method: 'POST',
    data,
  });
};
interface TypeClassifyModuleTable {
  classifyId: number | string;
  industryId: number | string;
  moduleName: number | string;
  page: number;
  size: number;
}
export const classifyModuleTable = <T>(data: TypeClassifyModuleTable) => {
  return Qrequest<T>({
    url: `/classifyModuleTable/queryByPage`,
    method: 'POST',
    data,
  });
};
export const cpList = <T>(params: { id: number | string }) => {
  return Qrequest<T>({
    url: `/classifyModuleTable/cpList`,
    method: 'GET',
    params,
  });
};
interface TypeProcessModel {
  page: number;
  size: number;
  industryId: number | string;
  moduleName: number | string;
}
export const processModel = <T>(data: TypeProcessModel) => {
  return Qrequest<T>({
    url: `/processModel/queryDischargeTable`,
    method: 'POST',
    data,
  });
};
export const processModelqueryByPage = <T>(data: {
  industryId: string | number;
}) => {
  return Qrequest<T>({
    url: `/processModel/queryByPage`,
    method: 'POST',
    data,
  });
};
export const processModeladd = <T>(data: {
  industryId: string;
  modelName: string;
  ordernum: string;
  list: any[];
}) => {
  return Qrequest<T>({
    url: `/processModel/add`,
    method: 'POST',
    data,
  });
};
export const processModelcp = <T>(data: { id: string; parentId: string }) => {
  return Qrequest<T>({
    url: `/processModel/cp`,
    method: 'POST',
    data,
  });
};
export const processModeledit = <T>(data: {
  id: string;
  delflag: number;
  modelId: string;
}) => {
  return Qrequest<T>({
    url: `/processModel/edit`,
    method: 'POST',
    data,
  });
};
export const classifyModelProcesscp = <T>(data: {
  id: string;
  classifyId: string;
}) => {
  return Qrequest<T>({
    url: `/classifyModelProcess/cp`,
    method: 'POST',
    data,
  });
};

// 新增模块-行业分类下拉
export const classifyqueryByPageindustryId = <T>(data: {
  industryId: string;
  page: string | number;
  size: string | number;
}) => {
  return Qrequest<T>({
    url: `/classify/queryByPage`,
    method: 'POST',
    data,
  });
};

// classifyModelProcess/queryByTree
// 新增模块-LCA使用模块下拉
export const classifyModelProcessqueryByTreeLca = (data: {
  industryId: string | number;
  id: string | number | null;
  classifyId: string | number;
}) => {
  return Qrequest<BackendResponse<QueryByTree>>({
    url: `classifyModelProcess/queryByTree`,
    method: 'POST',
    data,
  });
};
// 新增模块-LCA使用模块下拉
export const classifyModelProcessadd = <T>(data: {
  industryId: string | number;
  classifyId: string | number;
  hasModuleIds: any[];
  feignId: string | number | null;
  industringName: string;
  classifyName: string;
  moduleName: string;
}) => {
  return Qrequest<T>({
    url: `/classifyModelProcess/add`,
    method: 'POST',
    data,
  });
};
//  /classifyModuleTable/deleteById
export const classifyModelProcessdeleteById = <T>(data: {
  id: string | number;
  delflag: string | number;
}) => {
  return Qrequest<T>({
    url: `/classifyModuleTable/deleteById`,
    method: 'POST',
    data,
  });
};
// 编辑LCA数据
export const modelMaterialsqueryByPage = <T>(data: {
  industryId: string | number;
  classifyId: string | number;
  page: string | number;
  size: string | number;
  processId: string | number;
  moduleId: string | number;
  productivityType: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/queryByPage`,
    method: 'POST',
    data,
  });
};
// 编辑LCA数据
export const modelMaterialsqueryFactor = <T>(data: {
  name: string | number;
  institutionShort: string | number;
  year: string | number;
  area: string | number | null;
  type: string | number;
  page: string | number | null | undefined;
  size: string | number | null | undefined;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/queryFactor`,
    method: 'POST',
    data,
  });
};

export const modelMaterialsqueryFactorDic = <T>(data: {
  type: number | string;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/queryFactorDic`,
    method: 'POST',
    data,
  });
};
export const measureDicqueryByPage = <T>(data: { measureName: string }) => {
  return Qrequest<T>({
    url: `/measureDic/queryByPage`,
    method: 'POST',
    data,
  });
};

export const modelMaterialsadd = <T>(data: {
  distance: string | number | null;
  maMeasure: string | number | null;
  materialName: string | number | null;
  measurement: string | number | null;
  transportMachine: string | number | null;
  weight: string | number | null;
  cCarbonFactor: any;
  diMeasure: string | number | null;
  divisor: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/add`,
    method: 'POST',
    data,
  });
};

export const measureDicjudgeUnit = <T>(data: {
  measureName: string | number | null;
  unit: string | number | null;
  judge: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/judgeUnit`,
    method: 'POST',
    data,
  });
};
// LCA单条数据查询
export const modelMaterialsqueryById = <T>(params: {
  id: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/queryById`,
    method: 'GET',
    params,
  });
};
export const modelMaterialsdeleteById = <T>(params: {
  id: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/deleteById`,
    method: 'GET',
    params,
  });
};
export const cpModelMaterials = <T>(params: { id: string | number | null }) => {
  return Qrequest<T>({
    url: `/modelMaterials/cpModelMaterials`,
    method: 'GET',
    params,
  });
};
// 编辑
export const modelMaterialsEdit = <T>(data: {
  distance: string | number | null;
  maMeasure: string | number | null;
  materialName: string | number | null;
  measurement: string | number | null;
  transportMachine: string | number | null;
  weight: string | number | null;
  cCarbonFactor: any;
  diMeasure: string | number | null;
  id: string | number | null;
  divisor: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/edit`,
    method: 'POST',
    data,
  });
};
export const queryDischargeModelsById = <T>(params: {
  id: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/processModel/queryDischargeModelsById`,
    method: 'GET',
    params,
  });
};
export const selectMaterialsByParentId = <T>(data: {
  industryId: string | number | null;
  classifyId: string | number | null;
  moduleId: string | number | null;
  cmcId: string | number | null;
  parentId: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/selectMaterialsByParentId`,
    method: 'POST',
    data,
  });
};
export const modelMaterialscountLca = <T>(data: {
  cmcId: string | number | null;
  grandpaId: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/countLca`,
    method: 'POST',
    data,
  });
};
export const countInAndOutSystem = <T>(data: {
  industryId: string | number | null;
  moduleId: string | number | null;
  processId: string | number | null;
  classifyId: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/countInAndOutSystem`,
    method: 'POST',
    data,
  });
};
export const countLcaSystem = <T>(data: {
  industryId: string | number | null;
  moduleId: string | number | null;
  grandpaId: string | number | null;
  classifyId: string | number | null;
}) => {
  return Qrequest<T>({
    url: `/modelMaterials/countLcaSystem`,
    method: 'POST',
    data,
  });
};
// 单位内容
export const listALLByDictType = <T extends Dicts[]>(params: {
  dictType: string | number | null;
}) => {
  return request<BackendResponse<T>>({
    url: `/system/data/listALLByDictType`,
    method: 'GET',
    params,
  });
};
// 单位内容
export const listALLByDictTypeData = (params: {
  dictType?: string | number | null;
  labelValue?: string | number | null;
}) => {
  return request<BackendResponse<Dicts[]>>({
    url: `/system/enum/listALLByDictTypeData`,
    method: 'GET',
    params,
  });
};
// 获取字典项  不分页
export const listALLByDictTypeBatch = <
  T extends Record<string, Dicts[]>,
>(params: {
  dictTypes: string | number | null;
}) => {
  return request<BackendResponse<T>>({
    url: `/system/enum/listALLByDictTypeBatch`,
    method: 'GET',
    params,
  });
};
// 单位内容
export const factorlist = <T>(params: {
  name: string | number | null;
  countries: string | number | null;
  year: string | number | null;
  pageSize: string | number | null | undefined;
  pageNum: string | number | null | undefined;
}) => {
  return request<T>({
    url: `/system/factor/list`,
    method: 'GET',
    params,
  });
};
// 单位内容
export const optionsselectOne = <T>(params: {
  name: string | number | null;
  countries: string | number | null;
  year: string | number | null;
  pageSize: string | number | null | undefined;
  pageNum: string | number | null | undefined;
}) => {
  return request<T>({
    url: `/options/selectOne`,
    method: 'GET',
    params,
  });
};
// 单位内容
export const subjectsubject = <T>(data: {
  subject: string | number | null;
  suClassify: string | number | null;
  topic: string | number | null;
  options: any[];
}) => {
  return request<T>({
    url: `/answerCompany/subject/insertSub`,
    method: 'POST',
    data,
  });
};
export const subjectqueryByPage = <T>(data: {
  subject?: string | number | null;
  suClassify?: string | number | null;
  topic?: string | number | null;
  page: number | null;
  size: number | null;
}) => {
  return request<T>({
    url: `/answerCompany/subject/queryByPage`,
    method: 'POST',
    data,
  });
};

export const subjectdeleteSub = <T>(params: { id: number }) => {
  return request<T>({
    url: `/answerCompany/subject/deleteSub`,
    method: 'GET',
    params,
  });
};
export const subjectselectOnex = <T>(params: { id: number }) => {
  return request<T>({
    url: `/answerCompany/subject/selectOne`,
    method: 'GET',
    params,
  });
};
export const queryQuestionnairesByPage = <T>(data: {
  page: number | null;
  size: number | null;
}) => {
  return request<T>({
    url: `/answerCompany/questionnaire/queryQuestionnairesByPage`,
    method: 'POST',
    data,
  });
};
export const subjecteditSub = <T>(data: {
  subject: string | number | null;
  suClassify: string | number | null;
  topic: string | number | null;
  options: any[];
}) => {
  return request<T>({
    url: `/answerCompany/subject/editSub`,
    method: 'POST',
    data,
  });
};
export const addQueries = <T>(data: {
  questionnaireCode: string | number | null;
  questionnaireName: string | number | null;
  singleSelection: string | number | null;
  multipleChoice: string | number | null;
  subs: any[];
}) => {
  return request<T>({
    url: `/answerCompany/questionnaire/addQueries`,
    method: 'POST',
    data,
  });
};
export const editQueries = <T>(data: {
  id: string | number | null;
  questionnaireCode: string | number | null;
  questionnaireName: string | number | null;
  singleSelection: string | number | null;
  multipleChoice: string | number | null;
  subs: any[];
}) => {
  return request<T>({
    url: `/answerCompany/questionnaire/editQueries`,
    method: 'POST',
    data,
  });
};
export const questionnaireselectOne = <T>(data: {
  id: string | number | null;
  page: string | number | null;
  size: string | number | null;
}) => {
  return request<T>({
    url: `/answerCompany/questionnaire/selectOne`,
    method: 'POST',
    data,
  });
};
// 用户-列表
export const systemlist = <T>(params: {
  pageNum: string | number | null;
  pageSize: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/user/list`,
    method: 'GET',
    params,
  });
};
// 用户-列表
export const systemuser = <T>(params: number | string) => {
  return QBossrequest<T>({
    url: `/authManagement/system/user/${params}`,
    method: 'GET',
  });
};
export const systemuseradd = <T>(data: {
  userName: string | number | null;
  nickName: string | number | null;
  phonenumber: string | number | null;
  organizationId: string | number | null;
  roleIds: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/user`,
    method: 'POST',
    data,
  });
};
export const systemuserPut = <T>(data: {
  userName: string | number | null;
  nickName: string | number | null;
  phonenumber: string | number | null;
  organizationId: string | number | null;
  roleIds: string | number | null;
  userId: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/user`,
    method: 'PUT',
    data,
  });
};
// 组织-列表
export const sysOrganizationqueryByPage = <T>(data: {
  pageNum: string | number | null;
  pageSize: string | number | null;
  organizationName?: string | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/sysOrganization/queryByPage`,
    method: 'POST',
    data,
  });
};
// 组织
export const systesysOrganization = <T>(params: number) => {
  return QBossrequest<T>({
    url: `/authManagement/system/sysOrganization/${params}`,
    method: 'GET',
  });
};
// 组织-列表-新增
export const systemsysOrganization = <T>(data: {
  organizationName: string;
  organizationType: any[];
  principalName: string;
  principalTelephone: string;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/sysOrganization/`,
    method: 'POST',
    data,
  });
};
// 组织-列表-编辑
export const systemsysOrganizationedit = <T>(data: {
  organizationName?: string;
  organizationType?: any[];
  principalName?: string;
  principalTelephone?: string;
  organizationId?: string;
  status?: string | number;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/sysOrganization/`,
    method: 'PUT',
    data,
  });
};
// 角色-列表
export const rolelist = <T>(data: {
  pageNum: string | number | null;
  pageSize: string | number | null;
  menuId?: string | number | null;
  organizationType?: string | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/role/list`,
    method: 'POST',
    data,
  });
};
export const rolelistadd = <T>(data: {
  roleName: string | number | null;
  roleKey: any;
  organizationType: string | number | null;
  remark: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/role/`,
    method: 'POST',
    data,
  });
};
export const rolelistPUT = <T>(data: {
  roleName: string | number | null;
  roleKey: any;
  organizationType: string | number | null;
  remark: string | number | null;
  roleId: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/role/`,
    method: 'PUT',
    data,
  });
};
export const rolelistDELETE = <T>(data: number | string) => {
  return QBossrequest<T>({
    url: `/authManagement/system/role/${data}`,
    method: 'DELETE',
  });
};
export const userchangeStatus = <T>(data: {
  userId: number | string;
  status: number | string;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/user/changeStatus`,
    method: 'PUT',
    data,
  });
};
export const rolelistEdit = <T>(params: number | string) => {
  return QBossrequest<T>({
    url: `/authManagement/system/role/${params}`,
    method: 'GET',
  });
};
// 操作日志-列表
export const operloglist = <T>(params: {
  pageNum: string | number | null;
  pageSize: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/monitor/operlog/list`,
    method: 'GET',
    params,
  });
};
// 权限管理列表
export const systemmenulist = <T>(data: {
  pageNum: string | number | null;
  pageSize: string | number | null;
  organizationType?: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/menu/list`,
    method: 'POST',
    data,
  });
};

// 权限管理列表-新增
export const systemmenu = <T>(data: permissionListFace['subobj']) => {
  return QBossrequest<T>({
    url: `/authManagement/system/menu`,
    method: 'POST',
    data,
  });
};
// 权限管理列表-编辑
export const systemmenuput = <T>(data: permissionListFace['subobj']) => {
  return QBossrequest<T>({
    url: `/authManagement/system/menu`,
    method: 'PUT',
    data,
  });
};
// 权限管理列表-删除
export const systemmenuDelete = <T>(params: number) => {
  return QBossrequest<T>({
    url: `/authManagement/system/menu/${params}`,
    method: 'DELETE',
  });
};
// 权限管理列表-删除
export const roleMenuTreeselect = <T>(data: {
  roleId: string | number | null;
  type: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authManagement/system/menu/roleMenuTreeselect`,
    method: 'POST',
    data,
  });
};
// 权限管理列表-删除
export const projectInspectqueryByPage = <T>(data: {
  pageNum: string | number | null;
  pageSize: string | number | null;
}) => {
  return QBossrequest<T>({
    url: `/authentication/projectInspect/queryByPage`,
    method: 'POST',
    data,
  });
};
// 权限管理列表-删除
export const projectInspectqueryById = <T>(params: { id: number | string }) => {
  return QBossrequest<T>({
    url: `/authentication/projectInspect/queryById`,
    method: 'GET',
    params,
  });
};
// 权限管理列表-删除
export const materialsqueryByPage = <T>(data: {
  projectId: number | string;
}) => {
  return QBossrequest<T>({
    url: `/authentication/materials/queryByPage`,
    method: 'POST',
    data,
  });
};
export const carbon_emission_info_docx = (params: string) =>
  wenborequest({
    url: `/carbon_inventory_int/carbon_emission_info/docx/${params}/`,
    method: 'GET',
  });
export const carbon_emission_info_excel = (params: string) =>
  wenborequest({
    url: `/carbon_inventory_int/carbon_emission_info/excel/${params}/`,
    method: 'GET',
  });
export interface projectInspectType {
  type: string | number;
  pageNum: string | number;
  pageSize: string | number;
  id: string | number;
  projectId: string | number;
}
type projectInspectTypeList = Partial<projectInspectType>;
export const operatingRecordqueryByPage = (data: projectInspectTypeList) =>
  QBossrequest({
    url: `/authentication/operatingRecord/queryByPage`,
    method: 'POST',
    data,
  });

export const operatingRecordaddOperating = (data: {
  status: string;
  operatingFlag: string;
  actualExpenses?: string;
  platform?: '2';
  projectId?: string;
  userName?: string;
  userId?: string;
  phoneNumber?: string;
}) =>
  QBossrequest({
    url: `/authentication/operatingRecord/addOperating`,
    method: 'POST',
    data,
  });

export const operatingRecordsendMsg = (data: {
  phoneNumber: string;
  type: string | number;
  status: string;
  projectId: string;
}) =>
  QBossrequest({
    url: `/authentication/operatingRecord/sendMsg`,
    method: 'POST',
    data,
  });
export const monitormonitor = (data: {
  operName: string;
  title: string | number;
  operTime: string;
  pageNum: string;
  pageSize: string;
}) =>
  QBossrequest({
    url: `/authManagement/monitor/list`,
    method: 'post',
    data,
  });
// 添加关联排放源选择因子
export function apiListRelation(params: any) {
  return request<any>({
    method: 'GET',
    url: `/system/factor/listRelation`,
    params,
  });
}

// 上传多格式文件
export const javaFileUploadMore = (file: File, path?: string) => {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('ossPath', path || 'saas/base'); // ossPath: 'saas/base'
  return request<BackendResponse<{ name: string; url: string }>>({
    method: 'post',
    url: `/job/oss/upload`,
    data: fd,
  });
};
