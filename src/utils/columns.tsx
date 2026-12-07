/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-05-20 10:38:30
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-23 09:48:05
 */
/**
 * @file table 表头字段专用
 */

import { ColumnsType, ColumnType } from 'antd/lib/table';
import { useMemo } from 'react';

/**
 * @description table 表头 序号
 * @param start number 起始值
 */
export const useIndexColumn = <T,>(start: number): ColumnsType<T> =>
  useMemo(
    () => [
      {
        title: '序号',
        dataIndex: 'pk',
        fixed: 'left',
        ellipsis: true,
        width: 200,
        render: (t: any, _: unknown, index: number) => {
          return <div style={{ width: '60px' }}>{start + index + 1}</div>;
        },
      },
    ],
    [start],
  );

/**
 * @description column ellipsis
 */
export const addEllipsisToColumn = <T,>(
  columns: ColumnType<T>[],
  dealFn?: (c: ColumnType<T>) => boolean,
): ColumnType<T>[] => {
  return columns.map(c => ({ ...c, ellipsis: dealFn?.(c) ?? true }));
};
