/**
 * @description:数据集分页列表组件
 */
import { ActionType, isNil, ProTable } from '@ant-design/pro-components';
import { FC, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';

import { addTab } from '@/store/module/lifeCycleDatabase';

import { generateConfig } from './cloumn';
import style from './index.module.less';
import { ApiGetPageMap } from '../../../config';

const LifeCyclePageTable: FC<{
  category: number;
  dbId: number;
  showSeleted?: boolean;
  selectedRowKeys?: React.Key[];
  onSelectChange?: (newSelectedRowKeys: React.Key[]) => void;
}> = ({
  category,
  dbId,
  showSeleted = false,
  selectedRowKeys,
  onSelectChange,
}) => {
  const tableRef = useRef<ActionType>();

  const history = useHistory();
  const dispatch = useDispatch();

  const handleTabCreation = (title: string, path: string) => {
    dispatch(addTab({ title, path }));
    history.push(path);
  };

  const { columns } = generateConfig(category, handleTabCreation);

  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
    preserveSelectedRowKeys: true,
  };

  return (
    <div className={style.tableBox}>
      <ProTable
        actionRef={tableRef}
        columns={[
          {
            title: '序号',
            width: 90,
            dataIndex: 'allIndex',
            fixed: 'left',
            hideInSearch: true,
          },
          ...columns,
        ]}
        rowKey='id'
        pagination={{
          defaultPageSize: 10,
          size: 'default',
          showTotal: undefined,
          showSizeChanger: true,
        }}
        rowSelection={showSeleted ? rowSelection : false}
        tableAlertRender={false}
        params={{
          db: dbId,
          categoryValue: category,
        }}
        toolBarRender={false}
        request={async params => {
          const {
            current = 1,
            pageSize = 10,
            db,
            categoryValue,
          } = params || {};
          if (isNil(categoryValue) || !db) {
            return {
              data: [],
              success: true,
              total: 0,
            };
          }
          return ApiGetPageMap[categoryValue]({
            ...params,
            pageNum: current,
            pageSize,
            db,
          }).then(({ data }) => {
            const prePageNumbers = (current - 1) * pageSize;
            const result = (data?.data as unknown as { list: [] })?.list || [];
            return {
              data: result?.map((item: any, index: number) => {
                return {
                  ...item,
                  allIndex: prePageNumbers + index + 1,
                };
              }),
              success: true,
              total: (data?.data as unknown as { total: number })?.total || 0,
            };
          });
        }}
      />
    </div>
  );
};

export default LifeCyclePageTable;
