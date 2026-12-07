import { ProColumns } from '@ant-design/pro-components';
import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';
import DynamicLink from '../../components/DynamicLink/DynamicLink';
import { MENU_ENUM } from '../../../config';

export const LciaColumns: ProColumns[] = [
  {
    title: '流名称',
    dataIndex: 'flowProperty',
    key: 'flowProperty',
    ellipsis: true,
    render: (_, record) => (
      <DynamicLink
        path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
        params={{
          db: record?.db,
          dataSetType: MENU_ENUM.FLOW,
          id: record?.flowId,
        }}
      >
        {record?.flowName || '-'}
      </DynamicLink>
    ),
  },
  { title: '流类型', ellipsis: true, dataIndex: 'flowTypeOfDataSet_name' },
  { title: '特征因子', ellipsis: true, dataIndex: 'meanValue' },
  { title: '单位', ellipsis: true, dataIndex: 'unitName' },
  {
    title: '不确定性分布类型',
    ellipsis: true,
    dataIndex: 'uncertaintyType_name',
  },
  { title: '最小值', ellipsis: true, dataIndex: 'minimumValue' },
  { title: '最大值', ellipsis: true, dataIndex: 'maximumValue' },
  {
    title: '标准差',
    ellipsis: true,
    dataIndex: 'relativeStandardDeviation95In',
  },
  {
    title: '数据推导类型',
    ellipsis: true,
    dataIndex: 'dataDerivationTypeStatus_name',
  },
  {
    title: '偏离建议',
    ellipsis: true,
    dataIndex: 'deviatingRecommendation_name',
  },
  { title: '备注', ellipsis: true, dataIndex: 'generalComment' },
];
