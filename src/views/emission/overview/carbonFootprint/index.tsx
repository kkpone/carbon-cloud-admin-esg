import { FC } from 'react';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { getCarbonFootprintFactorData } from './service';

const CarbonFootprintFactorOverview: FC = () => {
  return (
    <div>
      <CommonTable
        rowKey='allIndex'
        columns={[
          { dataIndex: 'lifeCycle', title: '生命周期阶段' },
          { dataIndex: 'counts', title: '因子数' },
        ]}
        fetchApi={({ page, size }) => {
          return getCarbonFootprintFactorData({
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

export default CarbonFootprintFactorOverview;
