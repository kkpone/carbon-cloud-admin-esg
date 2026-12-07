import { ProColumns } from '@ant-design/pro-components';
import { Tag } from 'antd';
import saveAs from 'file-saver';
import { compact } from 'lodash-es';

import { TableActions } from '@/components/Table/TableActions';

import { EXPORT_STATUS_COLOR, EXPORT_STATUS_LABEL } from './constant';
import { DownloadRecordResq } from '../type';

export const columns = (): ProColumns<DownloadRecordResq>[] =>
  compact([
    {
      title: '序号',
      dataIndex: 'allIndex',
      ellipsis: true,
      hideInSearch: true,
    },
    {
      title: '文件名称',
      dataIndex: 'fileName',
      ellipsis: true,
      fieldProps: {
        placeholder: '文件名称',
        style: {
          width: 240,
          fontSize: 13,
        },
      },
      formItemProps: {
        label: false,
        name: 'fileName',
      },
    },
    {
      title: '文件状态',
      dataIndex: 'exportStatusName',
      ellipsis: true,
      hideInSearch: true,
      render: (_, record) => {
        const { exportStatus } = record || {};
        const color =
          EXPORT_STATUS_COLOR[
            exportStatus as keyof typeof EXPORT_STATUS_COLOR
          ] || 'default';
        const text =
          EXPORT_STATUS_LABEL[exportStatus as keyof typeof EXPORT_STATUS_LABEL];
        return <Tag color={color}>{text || '-'}</Tag>;
      },
    },
    {
      title: '创建者',
      dataIndex: 'createName',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '操作',
      dataIndex: 'action',
      hideInSearch: true,
      fixed: 'right',
      width: 140,
      render: (_, record) => {
        const { fileUrl, fileName = '' } = record || {};
        return (
          <TableActions
            menus={compact([
              fileUrl
                ? {
                    label: '下载',
                    key: '下载',
                    onClick: async () => {
                      saveAs(fileUrl as string, fileName);
                    },
                  }
                : {
                    label: '-',
                    key: '-',
                  },
            ])}
          />
        );
      },
    },
  ]);
