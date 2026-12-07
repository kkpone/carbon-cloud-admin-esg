import { useRef, useEffect } from 'react';
import * as echarts from '@utils/echarts';
import { isUndefined, noop, omitBy } from 'lodash-es';

export type EchartsProp = {
  option: echarts.EChartsCoreOption;
  key?: string;
  style?: {
    width: string;
    height: string;
  };
  className?: string;
  onClick?: (params: number) => void;
};

const EmoChart: React.FC<EchartsProp> = ({
  option,
  key,
  className,
  style = { width: '100%', height: '100%' },
  onClick = noop,
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const echartsInstance = useRef<echarts.ECharts>();
  const clickCallBack = useRef<typeof noop>();
  clickCallBack.current = onClick;

  useEffect(() => {
    const chart = echarts.init(chartRef.current as HTMLDivElement);
    echartsInstance.current = chart;
    chart.getZr()?.on('click', params => {
      const pointInPixel = [params.offsetX, params.offsetY];
      const pointInGrid = chart.convertFromPixel(
        { seriesIndex: 0 },
        pointInPixel,
      );
      clickCallBack.current?.(pointInGrid[0]);
    });
    return () => {
      echartsInstance.current?.dispose();
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      echartsInstance.current?.resize();
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    echartsInstance.current?.setOption(option);
  }, [option]);

  return (
    <div
      ref={chartRef}
      {...omitBy({ option, key, className, style }, isUndefined)}
    />
  );
};

export default EmoChart;
