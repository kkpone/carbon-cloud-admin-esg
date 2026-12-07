import { ProColumns } from '@ant-design/pro-components';
import { Space, Tag } from 'antd';
import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';
import DynamicLink from '../../components/DynamicLink/DynamicLink';
import { MENU_ENUM } from '../../../config';

export const flowColumns: ProColumns[] = [
  {
    title: '流特性',
    dataIndex: 'flowProperty',
    ellipsis: true,
    render: (_, record) => (
      <DynamicLink
        path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
        params={{
          id: record?.id,
          dataSetType: MENU_ENUM.FLOW_PROPERTY,
          db: record?.db,
        }}
      >
        <Space>
          {record?.name || '-'}
          {record?.isReference && <Tag color='green'>参考流特征</Tag>}
        </Space>
      </DynamicLink>
    ),
  },
  { title: '参考单位', ellipsis: true, dataIndex: 'referenceUnitName' },
  {
    title: '单位转换值',
    dataIndex: 'meanValue',
    ellipsis: true,
  },
  { title: '公式', ellipsis: true, dataIndex: 'formula' },
];
