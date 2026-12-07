import { FC } from 'react';

import CommonTable from '@/components/TableUtil/page/CommonTable';

import { getTypeFactorData } from './service';

const TypeConsumptionFactorOverview: FC = () => {
  return (
    <div>
      <CommonTable
        rowKey='allIndex'
        columns={[
          { dataIndex: 'lifeCycle', title: '排放源类型' },
          { dataIndex: 'counts', title: '因子数' },
        ]}
        fetchApi={({ page, size }) => {
          return getTypeFactorData({
            pageNum: page,
            pageSize: size,
          });
        }}
        returnFetchApi={data => {
          return {
            data: data.data.data,
            count: (data.data as unknown as { total: number }).total,
          };
        }}
      />
    </div>
  );
};

export default TypeConsumptionFactorOverview;
