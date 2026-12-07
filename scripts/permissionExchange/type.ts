import { TreeItemType } from '../../src/views/base/service';

export type AuthList = {
  code: number;
  msg: string;
  page: number;
  pageSize: number;
  data: TreeItemType[];
};

export type BasicReq = {
  token: string;
  productName: string;
  uri: string;
};
