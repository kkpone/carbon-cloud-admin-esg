import React, { useCallback, useEffect, useState } from 'react';
import { Table } from 'antd';
import { PaginationProps } from 'antd/lib/pagination';
import { TableProps } from 'antd/lib/table';
import { PageResponseData } from '../../typings';

// 基本的表格组件，后续根据需求可继续完善

interface BaseTableProps<T> extends TableProps<T> {
  data: {
    list: T[];
    page: PageResponseData | null;
  };
  rowKey?: string;
  children?: React.ReactNode;
  onChange: (page: PaginationProps) => void;
}

function BaseTable<T extends { [key: string]: any }>(props: BaseTableProps<T>) {
  const {
    data: { list, page },
    scroll,
    rowKey,
    ...resetProps
  } = props;

  const [pagination, setPagination] = useState<PaginationProps | null>(
    page === null
      ? null
      : {
          current: page.page,
          pageSize: page.size,
          showSizeChanger: true,
        },
  );

  const onTableChange = useCallback((pageParams: PaginationProps) => {
    setPagination({ ...pageParams });
    props.onChange(pageParams);
  }, []);

  useEffect(() => {
    if (page !== null) {
      setPagination({
        current: page.page,
        pageSize: page.size,
        showSizeChanger: true,
      });
    }
  }, [page]);

  return (
    <Table<T>
      bordered
      scroll={scroll}
      {...resetProps}
      onChange={onTableChange}
      //   style={{ marginTop: '40px' }}
      dataSource={list}
      rowKey={(record: T) =>
        // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
        `${record[rowKey as keyof T] || record?.key || record?.id || ''}`
      }
      pagination={
        page === null
          ? false
          : {
              ...pagination,
              total: page === null ? 0 : page.dataTotal,
            }
      }
    >
      {props?.children}
    </Table>
  );
}

export default BaseTable;
