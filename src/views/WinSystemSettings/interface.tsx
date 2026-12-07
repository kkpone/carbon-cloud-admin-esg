export interface userorgRow {
  searchValue: null | string;
  createBy: null | string;
  createTime: null | string;
  updateBy: null | string;
  updateTime: Date;
  remark: null | string;
  organizationId: number;
  organizationName: string;
  organizationType: OrganizationType;
  principalName: string;
  principalTelephone: string;
  status: number;
  organizationNum: null | string;
  pageNum: null | string;
  pageSize: null | string;
}
export enum OrganizationType {
  Empty = '',
  标准化研究院 = '标准化研究院',
  认证机构 = '认证机构',
}

export interface userroleRow {
  searchValue: null | string;
  createBy: null | string;
  createTime: Date;
  updateBy: string;
  updateTime: Date;
  remark: null | string;
  roleId: number;
  roleName: string;
  roleKey: null | string;
  roleSort: null | string;
  dataScope: string;
  menuCheckStrictly: boolean;
  status: string;
  delFlag: string;
  flag: boolean;
  menuIds: null | string;
  deptIds: null | string;
  organizationType: string;
  accountNum: number;
  sysMenuList: null | string;
  pageNum: null | string;
  pageSize: null | string;
  admin: boolean;
}
export interface roleIndustry {
  dictLabel: string;
  dictValue: string;
  sourceType: string;
  dictSort: number;
  id: number;
  sourceName: string;
  relatedValue: null;
  dictType: string;
}

export interface roledatenum {
  searchValue: null;
  createBy: null;
  createTime: Date;
  updateBy: null;
  updateTime: null;
  remark: string;
  menuId: number;
  menuName: string;
  parentName: null;
  parentId: number;
  orderNum: number;
  path: string;
  component: null;
  query: null;
  isFrame: string;
  isCache: string;
  menuType: MenuType;
  visible: string;
  status: string;
  perms: string;
  icon: string;
  children: any[];
  organizationTypes: null;
  organizationType: OrganizationTypes;
  pageNum: null;
  pageSize: null;
}

export enum MenuType {
  C = 'C',
  F = 'F',
  M = 'M',
}

export enum OrganizationTypes {
  标准化研究院认证机构 = '标准化研究院,认证机构',
  认证机构 = '认证机构',
  认证机构标准化研究院 = '认证机构,标准化研究院',
}
