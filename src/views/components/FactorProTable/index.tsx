/**
 * 因子列表 - proTable版本
 */
import {
  ActionType,
  FormInstance,
  ProColumns,
  ProTable,
} from '@ant-design/pro-components';
import { Button, Space } from 'antd';
import { FC, useMemo, useRef } from 'react';
import { isNil, keyBy, mapValues, omitBy } from 'lodash-es';
import { useWindowHeight } from '@react-hook/window-size';
import { FactorProTable } from './columns';
import { factorTableList } from './service';
import './index.less';
import { FactorListData } from './type';

type Props = {
  itemId?: number;
  itemTemporaryId: number;
  columns?: ProColumns<any, 'Paragraph'> &
    {
      show?: boolean;
      fixed?: 'left' | 'right' | undefined;
    }[];
  toolBarRender?: React.ReactNode[];
  // 点击详情跳转的页面回调
  editFactorCallback?: (id: number) => void;
};

export const AddFactorProTable: FC<Props> = ({
  columns,
  itemId,
  itemTemporaryId,
  toolBarRender,
  editFactorCallback,
}) => {
  const tableRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();

  const windowHeight = useWindowHeight();

  /**
   * 操作栏重置的默认值。格式为 { [key: string]: { show: boolean, fixed: boolean }}
   * key 为 column 的 dataIndex
   */
  const columnsStateDefault = useMemo(() => {
    return keyBy(columns, 'dataIndex');
  }, []);

  const factorFactor: ProColumns<any, 'Paragraph'>[] = columns || [
    ...FactorProTable(),
    {
      dataIndex: 'actions',
      title: '操作',
      width: 100,
      fixed: 'right',
      hideInSearch: true,
      align: 'center',
      render: (_, record: FactorListData) => {
        return (
          <Space>
            <Button
              type='link'
              onClick={() => {
                if (editFactorCallback) {
                  editFactorCallback(Number(record.id));
                }
              }}
            >
              详情
            </Button>
          </Space>
        );
      },
    },
  ];

  return (
    <div className='factorProTableMain'>
      <ProTable
        tableClassName='factorProTable'
        toolBarRender={() => {
          if (toolBarRender) return toolBarRender;
          return [];
        }}
        columns={factorFactor}
        actionRef={tableRef}
        formRef={formRef}
        pagination={{
          defaultPageSize: 10,
        }}
        form={{
          labelWidth: 'auto',
          syncToInitialValues: false,
          syncToUrl: (formValue: object) => {
            return {
              ...formValue,
              unit: undefined,
              unitDistribution: undefined,
              t1: undefined,
              t2: undefined,
              labelType: undefined,
              transportType: undefined,
              transportFuel: undefined,
              transportTool: undefined,
            };
          },
        }}
        search={false}
        columnsState={{
          persistenceKey: 'FactorProTable',
          persistenceType: 'localStorage',
          defaultValue: columnsStateDefault,
        }}
        tableLayout='fixed'
        scroll={{ x: 'max-content', y: windowHeight - 430 }}
        request={async (params, _, filter) => {
          // 移除空值
          const filterHasValue = omitBy(filter, isNil);
          // 将值中的数组转换为字符串
          const transformFilter = mapValues(filterHasValue, value => {
            if (Array.isArray(value)) {
              return value?.join(',');
            }
            return value;
          });
          const { current = 1, pageSize = 10 } = params;
          return factorTableList({
            ...params,
            ...transformFilter,
            itemTemporaryId,
            itemId,
            pageNum: current,
            pageSize,
          }).then(({ data }) => {
            return data;
          });
        }}
      />
    </div>
  );
};
