import { FC, useEffect, useState } from 'react';
import styles from './index.module.less';
import {
  getEnergyConsumptionFactorCount,
  getEnergyConsumptionFactorData,
} from './service';
import CommonTable from '@/components/TableUtil/page/CommonTable';

const EnergyConsumption: FC = () => {
  const [count, setCount] = useState<{
    allCounts: number;
    fossilCounts: number;
    otherCounts: number;
    eleCounts: number;
    hotCounts: number;
  }>();

  useEffect(() => {
    getEnergyConsumptionFactorCount().then(({ data }) => {
      setCount(data.data);
    });
  }, []);

  return (
    <div>
      <div className={styles.factorCount}>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>总条数</div>
          <div className={styles.count}>{count?.allCounts}</div>
        </div>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>电能</div>
          <div className={styles.count}>{count?.eleCounts}</div>
        </div>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>热能</div>
          <div className={styles.count}>{count?.hotCounts}</div>
        </div>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>化石燃料</div>
          <div className={styles.count}>{count?.fossilCounts}</div>
        </div>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>其他燃料</div>
          <div className={styles.count}>{count?.otherCounts}</div>
        </div>
      </div>
      <CommonTable
        rowKey='allIndex'
        columns={[
          { dataIndex: 'energyFuelType', title: '燃料类型' },
          { dataIndex: 'dictLabel', title: '能耗类型' },
          { dataIndex: 'counts', title: '因子数' },
        ]}
        fetchApi={({ page, size }) => {
          return getEnergyConsumptionFactorData({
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

export default EnergyConsumption;
