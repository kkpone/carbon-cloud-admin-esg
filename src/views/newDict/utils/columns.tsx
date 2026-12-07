/**
 * @file 数据字典 column
 */

import { RouterProps } from 'react-router-dom';
import { Button } from 'antd';
import { ColumnType } from 'antd/es/table';
import { TableColumnWidth } from '@/components/Table/TableColumnWidth';
import Permission from '@/utils/permission';
import { RouteMaps } from '@/router';

type DictColumnProps<T> = {
  onEdit?: (record: T) => void;
  updateStatus?: (record: T) => void;
  history: RouterProps['history'];
};
export const useDictColumn = <T extends Record<any, any>>({
  onEdit,
  history,
}: DictColumnProps<T>): ColumnType<T>[] => {
  return [
    {
      dataIndex: 'dictName',
      title: '字典名称',
    },
    {
      dataIndex: 'dictType',
      title: '字典标识',
    },
    {
      dataIndex: 'is_forbid',
      title: '字典详情',
      render: (text: any, record: T) => {
        // @ts-ignore
        return (
          <TableColumnWidth width={100}>
            <Permission flag='system:data:listByDictType'>
              <Button
                type='link'
                onClick={() => {
                  if (record.id)
                    history.push(
                      `${RouteMaps.dictsTypes}?id=${record.dictType}`,
                    );
                }}
              >
                分类
              </Button>
            </Permission>

            <Permission flag='system:enum:list'>
              <Button
                type='link'
                onClick={() => {
                  if (record.id)
                    history.push(
                      `${RouteMaps.dictsEnums}?id=${record.dictType}`,
                    );
                }}
              >
                枚举值
              </Button>
            </Permission>
          </TableColumnWidth>
        );
      },
    },
    {
      dataIndex: 'actions',
      title: '操作',
      render: (text: any, record: T) => {
        // @ts-ignore
        return (
          <TableColumnWidth width={100}>
            <Permission flag='system:type:edit'>
              <Button type='link' onClick={() => onEdit?.(record)}>
                修改
              </Button>
            </Permission>
          </TableColumnWidth>
        );
      },
    },
  ];
};
export const useDictMenuListColumn = <T extends Record<any, any>>({
  onEdit,
}: DictColumnProps<T>): ColumnType<T>[] => {
  return [
    {
      dataIndex: 'dictLabel',
      title: '枚举值',
    },
    {
      dataIndex: 'dictValue',
      title: '枚举值标识',
    },
    {
      dataIndex: 'relatedValue',
      title: '关联值',
      render: (value: string) => {
        return value || '-';
      },
    },
    {
      dataIndex: 'dictSort',
      title: '排序',
    },
    {
      dataIndex: 'sourceName',
      title: '所属分类',
    },
    {
      dataIndex: 'actions',
      title: '操作',
      render: (text: any, record: T) => {
        // @ts-ignore
        return (
          <TableColumnWidth width={100}>
            <Button type='link' onClick={() => onEdit?.(record)}>
              修改
            </Button>
          </TableColumnWidth>
        );
      },
    },
  ];
};
export const useDictListColumn = <T extends Record<any, any>>({
  onEdit,
}: DictColumnProps<T>): ColumnType<T>[] => {
  return [
    {
      dataIndex: 'dictLabel',
      title: '分类名称',
    },
    {
      dataIndex: 'dictValue',
      title: '分类标识',
    },
    {
      dataIndex: 'dictSort',
      title: '排序',
    },
    {
      dataIndex: 'actions',
      title: '操作',
      render: (text: any, record: T) => {
        // @ts-ignore
        return (
          <TableColumnWidth width={80}>
            <Button type='link' onClick={() => onEdit?.(record)}>
              修改
            </Button>
          </TableColumnWidth>
        );
      },
    },
  ];
};
export const useDictDetailColumns = <T,>(): ColumnType<T>[] => {
  return [
    {
      dataIndex: 'index',
      title: '序号',
      render: (t: string, record: T, index) => index + 1,
    },
    {
      dataIndex: 'dict_item_name',
      title: '枚举值名称',
    },
    {
      dataIndex: 'dict_item_value',
      title: '枚举值标识',
    },
    {
      dataIndex: 'relevance_value',
      title: '枚举值关联值',
    },
    {
      dataIndex: 'weights',
      title: '排序',
    },
    {
      dataIndex: 'actions',
      title: '操作',
      render: (text: string, record: T) => {
        console.log(text, record);
        return (
          <TableColumnWidth width={170}>
            <Button type='link'>编辑</Button>
            <Button type='link'>禁用</Button>
          </TableColumnWidth>
        );
      },
    },
  ];
};
