import { List, Progress, Tag } from 'antd';

import styles from './index.module.less';
import { Metrics, percent, Product, Totals, useData, useList } from './shared';

function withUnit(value: number | undefined, unit: string) {
  return value === undefined ? undefined : (
    <>
      {value}
      <small className={styles.dashboardUnit}>{unit}</small>
    </>
  );
}

export default function Dashboard() {
  const stats = useData<Totals>('summary');
  const s = stats.data;
  const products = useList<Product>('products', {});
  return (
    <>
      <div className={styles.dashboardMetrics}>
        <Metrics
          items={[
            [
              '入驻商家数量',
              withUnit(s?.merchants, '家'),
              s && (
                <div className={styles.dashboardMetricNote}>
                  已准入营业 {s.approved} 家
                </div>
              ),
            ],
            ['商品数量', withUnit(s?.products, '款')],
            ['兑换码总量', withUnit(s?.total, '张')],
            [
              '已核销',
              withUnit(s?.used, '张'),
              s && (
                <div className={styles.dashboardMetricNote}>
                  线下核销转化率 {percent(s.used, s.total)}%
                </div>
              ),
            ],
            ['待核销', withUnit(s?.available, '张')],
            [
              '减碳总量',
              s &&
                (s.grams == null
                  ? '-'
                  : withUnit(Number(s.grams) / 1000000, '吨')),
            ],
          ]}
        />
      </div>
      <section className={styles.dashboardStock}>
        <h2>各商品券码库存消化进度</h2>

        <List
          rowKey='sku'
          loading={products.busy}
          dataSource={products.rows}
          pagination={
            products.pagination.total > products.pagination.pageSize &&
            products.pagination
          }
          renderItem={product => {
            const progress = percent(product.used, product.total);
            return (
              <List.Item className={styles.dashboardStockRow}>
                <div className={styles.dashboardStockProduct}>
                  <strong>{product.name}</strong>
                  <Tag>{product.sku}</Tag>
                </div>
                <div className={styles.dashboardStockProgress}>
                  <Progress
                    percent={progress}
                    showInfo={false}
                    size='small'
                    strokeColor='#0052d9'
                    trailColor='#eee'
                  />
                  <span>
                    已核销 <strong>{product.used}</strong> / 总库存{' '}
                    <strong>{product.total}</strong> 张（{progress}%）
                  </span>
                </div>
              </List.Item>
            );
          }}
        />
      </section>
    </>
  );
}
