export type LanguageSearch = {
  fieldName: string;
  fieldLabel: string;
  fieldType: string;
  // 字段类别 枚举值：1导航产品 2菜单 3列表字段 4按钮 5提示语 6其他文案
  productSource: string;
};

export interface UserCompanysRow {
  id: number;
  companyId: number;
  companyName: string;
  status: number;
  delflag: number;
  companyNum: string;
  companyInfo: null | any;
  industry: null | any;
  type: null | any;
  scale: null | any;
  area: null | any;
  linkmanPhone: null | any;
  linkmanName: null | any;
  linkmanEmail: null | any;
  postcode: null | any;
  detailedAddr: null | any;
  companyPic: null | any;
  ucType: null | any;
  principal: null | any;
  landline: null | any;
  createTime: null | any;
  userId: null | any;
  username: null | any;
  page: number;
  size: number;
  sort: null | any;
  ucStatus: number;
  beginTime: null | any;
  endTime: null | any;
  masterName: string;
  counts: null | any;
}

export interface CompanyUsers {
  id: number;
  userName: string;
  userId: number;
  password: null | any;
  email: null | any;
  delflag: number;
  status: number;
  salt: null | any;
  nickName: string;
  companyId: null | any;
  departmentId: null | any;
  sex: null | any;
  udId: null | any;
  updateUser: null | any;
  updateTime: null | any;
  createTime: null | any;
  employName: null | any;
  employPhone: null | any;
  count: null | any;
  permissionSet: null | any;
  permissions: null | any;
  roleIds: string[];
  roles: Role[];
  type: null | any;
  page: number;
  size: number;
  sort: null | any;
  roleId: null | any;
  roleName: null | any;
  departmentName: null | any;
  ucStatus: null | any;
  ucType: string;
  beginTime: null | any;
  endTime: null | any;
  admin: boolean;
}

export interface Role {
  id: null | any;
  roleId: number;
  roleName: string;
  roleInfo: null | any;
  delflag: null | any;
  type: null | any;
  companyId: null | any;
  count: number;
  permissionIds: null | any;
  half: null | any;
  updateTime: null | any;
}

export interface PageResponse<Row> {
  rows: Row[];
  total: number;
}

export interface Suggests {
  id: number;
  companyId: number;
  companyName: string;
  content: string;
  type: string;
  productType: string;
  createBy: null | string;
  createTime: Date;
  updateBy: null | string;
  updateTime: Date;
  remark: null | string;
  suggestionFiles: null | SuggestionFiles[];
  suggestionFile: string;
  email: string;
  mobile: string;
  orgName: string;
  clientName: string;
}

export type SuggestionFiles = {
  name: string;
  id?: number;
  url: string;
};
/**
 * 通知公告分页
 */
export interface NotificationPage {
  pageSize: number;
  pageNum: number;
  type?: string;
}
/**
 * 通知公告信息
 */
export interface NotificationRow {
  searchValue: null;
  createBy: string;
  createTime: Date;
  updateBy: string;
  updateTime: Date;
  remark: null;
  params: any;
  id: number;
  type: string;
  title: string;
  showType: string;
  publishType: string;
  publishStatus: string;
  publish: string;
  recieveType: string;
  recieveUid: string;
  content: string;
  startTime: Date | null;
  endTime: Date | null;
  pubTime: null;
  publishTime: Date;
  delFlag: string;
  imgUrl: string;
  noticeFile: string;
  userId: null;
  readStatus: null;
  publishTimeStr: null;
}

export type SearchFrozensPayload = {
  pageSize: number;
  pageNum: number;
  companyNum?: string | number;
  userName?: string;
  /** 1异常报警 2冻结账号 */
  exceptionType?: number;
  startTime?: string;
  endTime?: string;
  /** 自定义字段 */
  time?: string[];
};

export interface SearchFrozensRow {
  searchValue: null;
  createBy: string | null;
  createTime: string;
  updateBy: string | null;
  updateTime: string;
  remark: null;
  params: any;
  customModelId: number;
  name: string;
  quantization: string;
  gwp: string;
  business: string;
  description: string;
  customization: number;
  companyId: number | null;
  deleted: number;
  categoryType: number;
  companyName: null | string;
  companyNumber: null | string;
}
