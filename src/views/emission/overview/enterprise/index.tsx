import { FC, useEffect, useState } from 'react';
import styles from './index.module.less';
import CommonTable from '@/components/TableUtil/page/CommonTable';
import { getEnterpriseFactorCount, getEnterpriseFactorData } from './service';

const EnterpriseFactorOverview: FC = () => {
  const [count, setCount] = useState<{
    scope1: number;
    scope2: number;
    scope3: number;
    scopeAll: number;
  }>();

  useEffect(() => {
    getEnterpriseFactorCount().then(({ data }) => {
      setCount(data.data);
    });
  }, []);
  return (
    <div>
      <div className={styles.factorCount}>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>企业碳核算</div>
          <div className={styles.count}>{count?.scopeAll}</div>
        </div>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>范围一</div>
          <div className={styles.count}>{count?.scope1}</div>
        </div>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>范围二</div>
          <div className={styles.count}>{count?.scope2}</div>
        </div>
        <div className={styles.factorCountItem}>
          <div className={styles.countName}>范围三</div>
          <div className={styles.count}>{count?.scope3}</div>
        </div>
      </div>
      <CommonTable
        columns={[
          { dataIndex: 'sourceLabel', title: 'GHG分类' },
          { dataIndex: 'dictLabel', title: '子分类' },
          { dataIndex: 'counts', title: '因子数' },
        ]}
        fetchApi={({ page, size }) => {
          return getEnterpriseFactorData({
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

export default EnterpriseFactorOverview;
