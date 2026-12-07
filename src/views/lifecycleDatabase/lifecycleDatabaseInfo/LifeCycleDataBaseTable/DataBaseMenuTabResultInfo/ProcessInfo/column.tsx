import { Modal, Typography } from 'antd';
import { ProTable } from '@ant-design/pro-components';
import DynamicLink from '../../components/DynamicLink/DynamicLink';
import { LifecycleDatabaseRouteMaps } from '@/router/routes/lifecycleDatabase/lifecycleDatabaseEnum';
import { MENU_ENUM } from '../../../config';

const { Text } = Typography;

/** 输入 */
export const inputPutColumns: any[] = [
  {
    title: '流名称',
    dataIndex: 'baseName',
    ellipsis: true,
    render: (text: string, record: any) => (
      <DynamicLink
        path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
        params={{
          dbId: record?.db,
          id: record?.flowId,
          dataSetType: MENU_ENUM.FLOW,
        }}
      >
        {text || '-'}
      </DynamicLink>
    ),
  },
  { title: '类别', ellipsis: true, dataIndex: 'category_name' },
  { title: '数量', ellipsis: true, dataIndex: 'resultingAmount' },
  { title: '单位', ellipsis: true, dataIndex: 'referenceUnitName' },
  {
    title: '分配',
    dataIndex: 'generalComment',
    render: (
      _: any,
      record: { allocationList: readonly any[] | undefined },
    ) => {
      const handleAllocationClick = () => {
        Modal.info({
          width: '50%',
          title: '分配信息',
          icon: false,
          closable: true,
          okText: '关闭',
          content: (
            <ProTable
              columnEmptyText='-'
              size='small'
              columns={[
                { title: '序号', dataIndex: 'index', valueType: 'index' },
                { title: '流名称', dataIndex: 'baeName' },
                { title: '流类型', dataIndex: 'exchangeDirection_name' },
                { title: '分配系数', dataIndex: 'allocatedFraction' },
              ]}
              dataSource={record?.allocationList}
              pagination={false}
              search={false}
              toolBarRender={false}
            />
          ),
        });
      };
      return record?.allocationList?.length !== undefined &&
        record?.allocationList?.length > 0 ? (
        <Text
          style={{ color: '#0cbf9f', cursor: 'pointer' }}
          onClick={handleAllocationClick}
          type='success'
        >
          查看
        </Text>
      ) : (
        '-'
      );
    },
  },
  {
    title: '不确定性分布类型',
    ellipsis: true,
    dataIndex: 'uncertaintyType_name',
  },
  { title: '平均值', ellipsis: true, dataIndex: 'meanAmount' },
  { title: '最小值', ellipsis: true, dataIndex: 'minimumAmount' },
  { title: '最大值', ellipsis: true, dataIndex: 'maximumAmount' },
  {
    title: '标准差',
    ellipsis: true,
    dataIndex: 'relativeStandardDeviation95In',
  },
  { title: '流描述', ellipsis: true, dataIndex: 'generalComment' },
];

/** 输出 */
export const inputOutputColumns: any[] = inputPutColumns;

/** LCIA方法 */
export const lciaColumns: any[] = [
  {
    title: 'LCIA方法',
    dataIndex: 'methodName',
    ellipsis: true,
    render: (text: string, record: { db: string; id: string }) => (
      <DynamicLink
        path={LifecycleDatabaseRouteMaps.lifecycleDatabaseResult}
        params={{
          dbId: record?.db,
          id: record?.id,
          dataSetType: MENU_ENUM.LCIA,
        }}
      >
        {text || '-'}
      </DynamicLink>
    ),
  },
  { title: '影响类别', ellipsis: true, dataIndex: 'impactCategory_name' },
  { title: '影响指标', ellipsis: true, dataIndex: 'impactIndicator' },
  { title: 'LCIA结果', ellipsis: true, dataIndex: 'meanAmount' },
  { title: '单位', ellipsis: true, dataIndex: 'unitName' },
  {
    title: '不确定性分布类型',
    ellipsis: true,
    dataIndex: 'uncertaintyType_name',
  },
  {
    title: '标准差',
    ellipsis: true,
    dataIndex: 'relativeStandardDeviation95In',
  },
  { title: '备注', ellipsis: true, dataIndex: 'generalComment' },
];
