/*
 * @@description:table types
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-04 15:17:09
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-11-23 14:12:14
 */
import { FromItemTypeBack } from '@src/components/FormUtil/type';
import { TableProps } from 'antd';
import { ColumnsType, ColumnType } from 'antd/es/table';
import { AxiosResponse } from 'axios';
import { Ref } from 'react';
import { FilterValue } from 'antd/es/table/interface';
import { FetchPage } from './util';

/**
 * table ref 暴露方法
 */
export type TableRef = {
  /** @deprecated use reload instead */
  reset: (page?: Partial<FetchPage>) => Promise<void>;
  /** 重新加载表格数据 */
  reload: (page?: Partial<FetchPage>) => Promise<void>;
};
/**
 * 传递的调用接口数据的APi类型,默认是只需要page和search两个参数即可
 */
export type FeatApiInterface<T> = (params?: FetchPage) => T;

export type ReturnDataType<T> = {
  data: T[];
  count: number;
};

type FilterOrSorterChangeProps<T = any> = Parameters<
  NonNullable<TableProps<T>['onChange']>
> extends [any, ...infer Rest]
  ? Rest
  : never;

/**
 * 通用组件的参数 --- RecordType: 是当前接口返回的每条数据的类型 ApiResponse: 是当前接口取值的方式
 */
export interface CommonProps<
  RecordType,
  ApiResponse,
  SearchParams = Record<string | number, any>,
> extends TableProps<RecordType> {
  /** 表头 */
  columns: ColumnsType<RecordType>;
  /** 子组件ref */
  cRef?: Ref<TableRef | undefined>;
  /** 当前接口调用的方法 */
  fetchApi: (
    params: FetchPage & SearchParams,
  ) => Promise<AxiosResponse<ApiResponse>>;
  // resetTable: () => void; // 更新当前表格 主动触发初始化
  /** 过滤接口数据，返回组件需要的数据格式 */
  returnFetchApi?: (
    data: AxiosResponse<ApiResponse, any>,
  ) => ReturnDataType<RecordType>;
  /** 查询条件 */
  searchParams?: SearchParams;
  /** 每页展示的数据条数 */
  pageSize?: number;
  /** 控制是否在底部 */
  pagePosition?: boolean;
  /** 是否显示分页条 */
  showPageBar?: boolean;
  /** 表格排序 & 过滤触发的事件 */
  onFilterOrSorterChange?: (
    ...args: FilterOrSorterChangeProps<RecordType>
  ) => void;
  /** 表格改变 插入写法 */
  onChangeInsert?: (
    pagination: any,
    filters: Record<string, FilterValue | null>,
  ) => void;
}

/**
 * 当前表格内嵌组件返回
 */
export interface FormTableItemProps<T, P extends keyof FromItemTypeBack>
  extends ColumnType<T> {
  // 当前选择的组件类型
  type: string;
  // 表单每一项需要的参数
  props?: Pick<FromItemTypeBack, P>[P];
  // 自定义提示
  placeholder?: string;
  // 自定义的返回渲染的内容
  render?: any;
}

/** 表格初始化没有数据的类型 */
export interface CommonTableInitType {
  id: number;
}
