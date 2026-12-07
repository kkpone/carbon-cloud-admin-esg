/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-07-11 21:42:08
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-07 11:09:10
 */
/**
  @file 行业版类型
 */

export interface SysDictData {
  count: number;
  next: null;
  previous: null;
  results: SysDictDataResult[];
}

export interface SysDictDataResult {
  id: number;
  area?: string;
  auditStatus?: string;
  auditUser?: string;
  business?: string;
  countries?: string;
  facilities?: string;
  factorId?: string;
  factorIsNew?: string;
  factorType?: string;
  institution?: string;
  name?: string;
  sourceLevel?: string;
  updateTime?: string;
  year?: string;
  title?: string;
  status?: number;
  unitZ?: string;
  unitM?: string;
}

export type SysDictUpdatePayload = {
  id: number | string;
  is_forbid: boolean;
  dict_data_name: string;
  dict_data_value: string;
  apply_product: string;
};
