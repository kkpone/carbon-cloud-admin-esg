import { ProColumns } from '@ant-design/pro-components';
import { compact } from 'lodash-es';
import saveAs from 'file-saver';

import { Tags } from '@/components/UI/Tags';
import { TableActions } from '@/components/Table/TableActions';
import { LifeCycleImportProps } from './type';

const status = {
  /** 导入成功 */
  success: 1,
  /** 导入失败 */
  error: 2,
  /** 导入中 */
  processing: 0,
};

const { success, error, processing } = status;

export const statusMap = {
  [success]: { name: '导入成功', color: 'green' },
  [error]: { name: '导入失败', color: 'red' },
  [processing]: { name: '导入中', color: 'orange' },
};

/*
 * @@description: 生命周期数据库导入历史表头配置
 */
export const lifeCycleDbColumn: ProColumns<LifeCycleImportProps>[] = [
  {
    title: '文件名称',
    fixed: 'left',
    dataIndex: 'fileName',
    width: 240,
  },
  {
    title: '状态',
    dataIndex: 'status',
    render: (_, record) => {
      return (
        <Tags
          kind='raduis'
          color={
            statusMap[record.status as unknown as keyof typeof statusMap].color
          }
          tagText={
            statusMap[record.status as unknown as keyof typeof statusMap].name
          }
        />
      );
    },
  },
  {
    title: '操作人',
    width: 90,
    dataIndex: 'createBy_name',
  },
  {
    title: '导入时间',
    width: 190,
    dataIndex: 'createTime',
  },
  {
    title: '操作',
    width: 180,
    fixed: 'right',
    dataIndex: 'supplyQuantity',
    render: (_, record) => {
      return Number(record.status) === status.processing ? (
        '-'
      ) : (
        <TableActions
          menus={compact([
            record.fileUrl && {
              label: '源文件',
              key: '源文件',
              onClick: async () => {
                saveAs(record.fileUrl as string, record.fileName);
              },
            },
            record?.errorUrl && {
              label: '异常数据',
              key: '异常数据',
              onClick: async () => {
                saveAs(record.errorUrl as string, record.fileName);
              },
            },
          ])}
        />
      );
    },
  },
];
