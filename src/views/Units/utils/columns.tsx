/**
 * @file 单位换算 column
 */

import { Button, Popconfirm } from 'antd';
import { ColumnType } from 'antd/es/table';
import { TableColumnWidth } from '@/components/Table/TableColumnWidth';
import Permission from '@/utils/permission';
import { Units } from '@/api/units/type';

type DictColumnProps<T> = {
  onEdit: (record: T) => void;
  onDelete: (record: T) => void;
};
export const useDictColumn = <T extends Units>({
  onEdit,
  onDelete,
}: DictColumnProps<T>): ColumnType<T>[] => {
  return [
    {
      dataIndex: 'unitType',
      title: '单位类型',
    },
    {
      dataIndex: 'unitOne',
      title: '单位1',
    },
    {
      dataIndex: 'unitTwo',
      title: '单位2',
    },
    {
      dataIndex: 'unitValue',
      title: '单位1/单位2',
    },
    {
      dataIndex: 'actions',
      title: '操作',
      render: (text: any, record: T) => {
        // @ts-ignore
        return (
          <TableColumnWidth width={100}>
            <Permission flag='system:unit:edit'>
              <Button
                type='link'
                onClick={() => {
                  if (record.id) onEdit(record);
                }}
              >
                编辑
              </Button>
            </Permission>

            <Permission flag='system:unit:remove'>
              <Popconfirm
                title='确定删除这条数据？'
                onConfirm={() => onDelete(record)}
              >
                <Button type='link'>删除</Button>
              </Popconfirm>
            </Permission>
          </TableColumnWidth>
        );
      },
    },
  ];
};
