import { Table } from 'antd';
import type { GetProp, TableProps } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';
import { FC, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { searchRecordTrackGet, SearchRecordTrackItem } from './service';

type TablePaginationConfig = Exclude<
  GetProp<TableProps, 'pagination'>,
  boolean
>;

export interface IRecordDetailProps {}

type DataType = SearchRecordTrackItem;

interface TableParams {
  pagination?: TablePaginationConfig;
  sortField?: SorterResult<any>['field'];
  sortOrder?: SorterResult<any>['order'];
  filters?: Parameters<GetProp<TableProps, 'onChange'>>[1];
}

type ColumnsType<T extends object = object> = TableProps<T>['columns'];

const columns: ColumnsType<DataType> = [
  {
    title: '排序',
    dataIndex: 'sort',
  },
  {
    title: '因子名称',
    dataIndex: 'factorName',
  },
  {
    title: '因子ID',
    dataIndex: 'factorId',
  },
  {
    title: '匹配度得分',
    dataIndex: 'matchScore',
  },
  {
    title: '加权得分',
    dataIndex: 'weightScore',
  },
  {
    title: 'AI 评分',
    dataIndex: 'aiScore',
  },
  {
    title: '是否点击',
    dataIndex: 'clickStatus',
    render: (text: string) => {
      return text === '1' ? '是' : '否';
    },
  },
  {
    title: '点击时间',
    dataIndex: 'clickTime',
  },
  {
    title: '是否选择使用',
    dataIndex: 'useStatus',
    render: (text: string) => {
      return text === '1' ? '是' : '否';
    },
  },
  {
    title: '选择使用时间',
    dataIndex: 'useTime',
  },
];

// 获取URL查询参数的工具函数
const getQueryParam = (search: string, param: string): string | null => {
  const urlParams = new URLSearchParams(search);
  return urlParams.get(param);
};

export const RecordDetail: FC<IRecordDetailProps> = props => {
  const location = useLocation();

  const [data, setData] = useState<DataType[]>([]);
  const [loading, setLoading] = useState(false);
  const [tableParams, setTableParams] = useState<TableParams>({
    pagination: {
      current: 1,
      pageSize: 10,
    },
  });
  console.log(data);
  const id = getQueryParam(location.search, 'id');

  const fetchData = () => {
    if (!id) {
      console.warn('未获取到有效的搜索记录ID');
      return;
    }

    setLoading(true);
    searchRecordTrackGet({
      trackId: id,
      pageNum: tableParams.pagination?.current || 1,
      pageSize: tableParams.pagination?.pageSize || 10,
    })
      .then(res => {
        console.log(res);
        if (res?.data?.code === 200 && res?.data?.rows) {
          setData(res.data.rows);
          setTableParams({
            ...tableParams,
            pagination: {
              ...tableParams.pagination,
              total: res.data.total || 0,
            },
          });
        } else {
          setData([]);
        }
      })
      .catch(error => {
        console.error('获取搜索记录详情失败:', error);
        setData([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(fetchData, [
    tableParams.pagination?.current,
    tableParams.pagination?.pageSize,
    tableParams?.sortOrder,
    tableParams?.sortField,
    JSON.stringify(tableParams.filters),
    id,
  ]);

  const handleTableChange: TableProps<DataType>['onChange'] = (
    pagination,
    filters,
    sorter,
  ) => {
    setTableParams({
      pagination,
      filters,
      sortOrder: Array.isArray(sorter) ? undefined : sorter.order,
      sortField: Array.isArray(sorter) ? undefined : sorter.field,
    });

    // `dataSource` is useless since `pageSize` changed
    if (pagination.pageSize !== tableParams.pagination?.pageSize) {
      setData([]);
    }
  };
  return (
    <div>
      <Table<{
        id: string;
        searchKeywords: string;
        matchScore: number;
        weightScore: number;
        aiScore: number;
        clickStatus: number;
        clickTime: string;
        useStatus: number;
        useTime: string;
      }>
        columns={columns}
        rowKey={record => record.id}
        dataSource={data}
        pagination={tableParams.pagination}
        loading={loading}
        onChange={handleTableChange}
      />
    </div>
  );
};

export default RecordDetail;
