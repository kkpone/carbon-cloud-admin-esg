import { FC, useEffect, useRef } from 'react';
import * as echarts from '@utils/echarts';
import styles from './index.module.less';
import { getWaterConsumptionFactorOverviewData } from './service';

const TravelFactorOverview: FC = () => {
  const chartDomRef = useRef<HTMLDivElement>(null);

  const chartRef = useRef<echarts.ECharts>();

  useEffect(() => {
    const chartDom = chartDomRef.current;
    if (chartDom) {
      const chart = echarts.init(chartDom);
      chartRef.current = chart;
    }
  }, []);

  useEffect(() => {
    getWaterConsumptionFactorOverviewData().then(({ data }) => {
      const { mapx, mapy } = data.data.transportFuelList;
      chartRef.current?.setOption({
        tooltip: {
          position: 'top',
        },
        xAxis: {
          type: 'category',
          data: mapx,
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            color: '#999999',
          },
        },
        series: [
          {
            data: mapy.map(val => Number(val)),
            type: 'bar',
            barMaxWidth: 40,
          },
        ],
      });
    });
  }, []);
  return <div className={styles.chartDom} ref={chartDomRef} />;
};

export default TravelFactorOverview;
