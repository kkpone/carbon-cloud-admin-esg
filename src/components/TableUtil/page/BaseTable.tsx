/*
 * @Author: 张明尧
 * @Date: 2022-07-29 11:37:25
 */
import { ReactNode } from 'react';
import { Table } from 'antd';
import { TableProps } from 'antd/es/table';
import { FetchPage } from '../types/util';
import style from '../style/index.module.less';
// 基本的表格组件，后续根据需求可继续完善
interface BaseTableProps<T> extends TableProps<T> {
  tableData?: T[];
  // rowKey?: string; // rowKey 使用table继承过来的类型
  children?: ReactNode;
  pageParams?: FetchPage & { total: number; userShowPageBar: boolean };
  onTableChange: TableProps<T>['onChange'];
}

const BaseTable = <T = Record<any, any>,>(props: BaseTableProps<T>) => {
  const {
    tableData = [],
    rowKey = 'id',
    pageParams,
    onTableChange,
    pagination,
    ...resetProps
  } = props;

  return (
    <div className={style.base_table}>
      {/* @ts-ignore */}
      <Table<T>
        rowKey={rowKey}
        dataSource={tableData}
        onChange={onTableChange}
        pagination={
          pageParams && pagination !== false
            ? {
                current: pageParams.page,
                total: pageParams.total,
                defaultPageSize: pageParams.size,
                showSizeChanger: true,
                // pageSize: pageParams.size,
                ...pagination,
              }
            : false
        }
        {...resetProps}
      >
        {props?.children}
      </Table>
    </div>
  );
};

export default BaseTable;
