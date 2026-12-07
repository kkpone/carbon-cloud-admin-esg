import { ColumnsType, ColumnType } from 'antd/lib/table';
import { AxiosResponse } from 'axios';
import { ReturnDataType } from '../types/common';
import { JavaResponse, PageResult } from '../types/util';

/**
 * 表格 --- 如果返回值为空则设置文本表格显示对应传递过来的newText
 * @param val 当前返回的替换内容
 * @param newText 显示替换的文本内容
 */
export const noValueBackText = (
  val: string | number,
  newText: string,
): string => {
  if (val || val === 0) {
    return `${val}`;
  }
  return newText || '-';
};

/**
 * 根据分页的问题动态返回序号
 * @param page 当前的页码
 *  @param pageSize 当前一页显示的条数
 * @returns 返回定制的render函数
 */
export const serialNumberInit = (page: number, pageSize: number) => {
  const num = page - 1;
  return (text: any, record: any, index: number) => {
    const numIndex = index + 1;
    if (page === 1) {
      return numIndex;
    }
    return num * pageSize + numIndex;
  };
};
/**
 * 找到表格中的key或者dataIndex的值为index的数据，然后更改render方法
 * @param colnums 当前表格的colnums的配置
 * @param page 当前的页码
 * @param pageSize 当前每页显示的条数
 */
export const getIndexTableColums = <T>(
  colnums: ColumnsType<T>,
  page: number,
  pageSize: number,
) => {
  const index = colnums.findIndex(
    (res: ColumnType<T>) => res.dataIndex === 'index' || res.key === 'index',
  );
  if (index !== -1) {
    colnums[index].render = serialNumberInit(page, pageSize || 10);
  }
  return colnums;
};
/**
 * 处理表格中没有render，并且没有数据的时候的展示
 * @param colnums 当前的表头
 * @param text 传入为空的文案,默认是'-'
 * @returns 返回最新的表头
 */
export const changeTableColumsNoText = <T>(
  colnums: ColumnsType<T>,
  text: string,
) =>
  colnums.map(colnum => {
    if (!colnum.render) {
      colnum.render = (value: string | number) =>
        noValueBackText(value, text || '-');
    }
    return colnum;
  });

/**
 * 动态替换路径上面的参数
 * @param baseUrl 原始路径
 * @param find 需要查找到的字段
 * @param value 替换的值
 * @returns 返回全新替换过的页面路径
 */
export const changeUrlParams = (
  baseUrl: string,
  find: string,
  value: string,
): string => {
  let backNewUrl = baseUrl;
  const offset = baseUrl.indexOf(find);
  let index;
  let rr = '';
  if (offset < 0) {
    if (baseUrl.indexOf('?') < 0) {
      backNewUrl += '?';
    } else {
      backNewUrl += '&';
    }
    backNewUrl += `${find}=${value}`;
  } else {
    const left = backNewUrl.substr(0, offset);
    const right = backNewUrl.substr(offset);
    index = right.indexOf('&');
    if (index >= 0) {
      rr = right.substr(index);
    }
    backNewUrl = `${left + find}=${value}${rr}`;
  }
  return backNewUrl;
};

/** 比较搜索值, 如果有不同返回 TRUE  */
export const diffSearchKey = <T = Record<string | number, any>>(
  obj1?: T,
  obj2?: T,
) => {
  if (obj1 === obj2) return false;
  if (obj1 === undefined || obj2 === undefined) return true;

  // @ts-ignore
  const keyNum = Object.keys(obj2).length;
  // @ts-ignore
  if (Object.keys(obj1).length !== keyNum) return true;

  // @ts-ignore
  return Object.keys(obj2).some(k => obj1[k] !== obj2[k]);
};

/** java 接口处理 data 数据 */
export const returnTableRows = <RecordType = any>(
  res: AxiosResponse<JavaResponse<RecordType>>,
  callback?: (data?: PageResult<RecordType>) => any,
): ReturnDataType<RecordType> => {
  const result = res?.data?.data;
  callback?.(result);
  return {
    data: result?.rows || [],
    count: result?.total || 0,
  };
};
/** 表格初始默认假数据 */
export function ApiCommonInitGet(): Promise<AxiosResponse<any>> {
  return Promise.resolve({
    data: [{ id: 1 }, { id: 2 }],
    statusText: '',
    headers: {},
    config: {},
    status: 200,
    code: 200,
    msg: '',
  });
}

/** 表格默认显示的返回数据 */
export function commonReturnFetchApi(back: { data: [] }) {
  return {
    data: back.data,
    count: back.data.length,
  };
}
