import {
  ProColumnType,
  ProColumns,
  ProTable,
  ProTableProps,
} from '@ant-design/pro-components';
import { FC, useState } from 'react';
import style from './index.module.less';
// 序号自增组件
const TableWithSerialNumber: FC<
  {
    columns: ProColumnType<any>[];
    requestApi: (params: any) => Promise<any>;
    rowKey: string;
    pagination?: any;
    search?: boolean;
  } & ProTableProps<any, any, any>
> = ({ columns, requestApi, rowKey, search = false, ...props }) => {
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  const fetchTableData = async (params: any) => {
    const { current, pageSize } = params;
    const { data } = await requestApi({
      ...params,
      pageNum: current,
      pageSize,
    });
    return {
      data: data?.data?.list || [],
      total: data?.data?.total || 0,
      success: true,
    };
  };

  // 添加序号列
  const columnsWithSerialNumber: ProColumns<Record<string, any>, 'text'>[] = [
    {
      title: '序号',
      width: 90,
      dataIndex: '__No__',
      fixed: 'left',
      hideInSearch: true,
      render: (text, record, index) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
    },
    ...columns,
  ];

  return (
    <ProTable
      {...props}
      className={style.TableWithSerialNumber}
      toolBarRender={search ? undefined : false}
      columns={columnsWithSerialNumber}
      rowKey={rowKey}
      pagination={{
        showTotal: undefined,
        showSizeChanger: true,
        current: pagination.current,
        pageSize: pagination.pageSize,
        onChange: (page, pageSize) => {
          setPagination({ current: page, pageSize });
        },
      }}
      search={false}
      request={fetchTableData}
      columnEmptyText='-'
    />
  );
};

export default TableWithSerialNumber;
