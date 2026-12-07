/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-07-11 21:42:08
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-03 10:22:09
 */
/**
  @file 全局共用ts类型
 */
export interface BackendResponse<T> {
  total(total: any): unknown;
  rows(rows: any): unknown;
  code: number;
  data: T;
  msg: string;
  status?: string;
}
export interface DistributeType {
  unitNames: string;
  createBy: string | null;
  createTime: string | null;
  num: number;
  numPer: number;
  params: any;
  remark: string | null;
  searchValue: string | null;
  t1: number;
  t2: number;
  updateBy: string | null;
  updateTime: string | null;
  dict: string | (string | number)[];
  distributeValues: DistributeType[];
}
export interface JavaPageResponse<Row> {
  total: number;
  rows: Row[];
  code: number;
  msg: string;
  page?: number;
  pageSize?: number;
  queryKey?: string;
  distribute: DistributeType[];
}
/**
 * 根据接口增加row的类型
 */
export type JavaPageResponseRowInData<Row> = BackendResponse<{
  rows: Row[];
  total: number;
}>;

export type UploadedFile = {
  name: string;
  url: string;
};
