import { compact } from 'lodash-es';
import type { ColumnsType } from 'antd/es/table';
import { FlowSelectResp } from './type';

export const columns = (): ColumnsType<FlowSelectResp> => {
  return compact([
    {
      title: '流名称',
      dataIndex: 'flowName',
    },
    {
      title: '流类型',
      dataIndex: 'typeOfFlow',
    },
    {
      title: '更新人',
      dataIndex: 'updateByName',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
    },
  ]);
};
