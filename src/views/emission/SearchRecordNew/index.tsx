/*
 * @@description: 排放因子搜索记录
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 16:26:33
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-29 16:15:11
 */
// import { ColumnsType } from 'antd/lib/table';
import { Table } from 'antd';
import dayjs from 'dayjs';
import { FC, useEffect, useState, useCallback } from 'react';
import { useHistory } from 'react-router-dom';

import { SysDictDataResult } from '@/api/industry/index-type';
import { useIndexColumn } from '@/utils/columns';

import StatisticsCard, { StatisticsData } from './components/StatisticsCard';
import style from './index.module.less';
import { factorSearchHistoryColumns } from './utils';
import { apiSearchRecordListNew, getSearchRecordStatistics } from '../service';

// type SearchProps = typeof Search extends (props: infer P) => any ? P : never;

const FactorSearchRecord: FC = () => {
  const history = useHistory();

  // 统计数据相关状态
  const [statisticsLoading, setStatisticsLoading] = useState(false);
  const [statisticsData, setStatisticsData] = useState<StatisticsData | null>(
    null,
  );
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs('2025-09-26'),
    dayjs(),
  ]);
  const [statisticsType, setStatisticsType] = useState<number>();

  // 表格相关状态
  const [tableLoading, setTableLoading] = useState(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const indexColumn = useIndexColumn<SysDictDataResult>(
    (pagination.current - 1) * pagination.pageSize,
  );

  // 获取统计数据
  const fetchStatistics = useCallback(async () => {
    if (!dateRange || dateRange.length !== 2) return;

    setStatisticsLoading(true);
    try {
      const response = await getSearchRecordStatistics({
        statisticsType,
        startTime: dateRange[0].format('YYYY-MM-DD'),
        endTime: dateRange[1].format('YYYY-MM-DD'),
      });
      setStatisticsData(response.data.data);
    } catch (error) {
      console.error('获取统计数据失败:', error);
    } finally {
      setStatisticsLoading(false);
    }
  }, [dateRange, statisticsType]);

  // 处理日期范围变化
  const handleDateRangeChange = useCallback(
    (dates: [dayjs.Dayjs, dayjs.Dayjs] | null) => {
      if (dates) {
        setDateRange(dates);
      }
    },
    [],
  );

  // 处理统计类型变化
  const handleStatisticsTypeChange = useCallback((value?: number) => {
    setStatisticsType(value);
  }, []);

  // 获取表格数据
  const fetchTableData = useCallback(
    async (
      params: {
        current?: number;
        pageSize?: number;
      } = {},
    ) => {
      if (!dateRange || dateRange.length !== 2) return;

      const { current = pagination.current, pageSize = pagination.pageSize } =
        params;

      setTableLoading(true);
      try {
        const response = await apiSearchRecordListNew({
          pageNum: `${current}`,
          pageSize: `${pageSize}`,
          startTime: dateRange[0].format('YYYY-MM-DD'),
          endTime: dateRange[1].format('YYYY-MM-DD'),
          statisticsType,
        });

        setTableData(response.data.rows || []);
        setPagination({
          current,
          pageSize,
          total: response.data.total || 0,
        });
      } catch (error) {
        console.error('获取表格数据失败:', error);
      } finally {
        setTableLoading(false);
      }
    },
    [dateRange, statisticsType],
  );

  // 获取统计数据
  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  // 获取表格数据
  useEffect(() => {
    fetchTableData();
  }, [fetchTableData]);

  // 处理分页变化
  const handleTableChange = useCallback(
    (paginationInfo: any) => {
      fetchTableData({
        current: paginationInfo?.current || 1,
        pageSize: paginationInfo?.pageSize || 10,
      });
    },
    [fetchTableData],
  );
  return (
    <div className={style.wrapper}>
      <StatisticsCard
        loading={statisticsLoading}
        statisticsData={statisticsData}
        dateRange={dateRange}
        statisticsType={statisticsType}
        onDateRangeChange={handleDateRangeChange}
        onStatisticsTypeChange={handleStatisticsTypeChange}
      />

      {/* 表格 */}
      <Table
        loading={tableLoading}
        dataSource={tableData}
        columns={
          [...indexColumn, ...factorSearchHistoryColumns(history)] as any
        }
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `第 ${range[0]}-${range[1]} 条/总共 ${total} 条`,
        }}
        scroll={{ x: 2600 }}
        rowKey='id'
        onChange={handleTableChange}
      />
    </div>
  );
};

export default FactorSearchRecord;
