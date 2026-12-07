/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-04-24 16:55:41
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 15:49:24
 */
// import { Search } from 'table-render';
import { Dicts } from '@/views/emission/utils/index-type';

export type UnitsType = {
  factorUnitM: Dicts[];
};

export type OptionsLike = { label: string; value: string } & Record<any, any>;

export type TableRenderSearchProps = typeof Search extends (
  props: infer P,
) => any
  ? P
  : never;
