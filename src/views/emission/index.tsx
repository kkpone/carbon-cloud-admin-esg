/*
 * @@description:因子概览
 */

import EmoChart from '@views/emission/library/component/EmoChart';
import { Radio } from 'antd';
import classNames from 'classnames';
import { FC, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';

import style from './index.module.less';
import {
  apiGetFactorStatisticalData,
  SourceType,
  getEmissionSourceTypeStatistics,
  EmissionSourceTypeStatisticsItem,
} from './service';

const RankList = (
  item: { createBy: string; counts: number },
  index: number,
) => (
  <div className={style.content_item}>
    <div style={{ display: 'flex' }}>
      <span
        className={
          index + 1 > 3 ? style.content_item_num_ts : style.content_item_num
        }
      >
        {index + 1}
      </span>
      <span className={style.content_item_name}>{item.createBy}</span>
    </div>
    <span className={style.content_item_counts}>{item.counts}</span>
  </div>
);

const Dict: FC = () => {
  const history = useHistory();
  const [sourceData, setSourceData] = useState<SourceType>({});
  const [currentLabel, changeCurrentLabel] = useState<
    'quarterRankingList' | 'monthRankingList' | 'allRankingList'
  >('quarterRankingList');
  const [emissionSourceTypeData, setEmissionSourceTypeData] = useState<
    EmissionSourceTypeStatisticsItem[]
  >([]);

  const apiGetFactorStatisticalDataFn = async () => {
    await apiGetFactorStatisticalData().then(({ data }) => {
      if (data.code === 200) {
        setSourceData(data?.data?.data);
      }
    });
  };

  const getEmissionSourceTypeDataFn = async () => {
    try {
      const { data } = await getEmissionSourceTypeStatistics();
      if (data && Array.isArray(data)) {
        // 按照 FactorCounts 倒序排列
        const sortedData = [...data].sort(
          (a, b) => (b?.FactorCounts || 0) - (a?.FactorCounts || 0),
        );
        setEmissionSourceTypeData(sortedData);
      }
    } catch (error) {
      // 获取排放源类型统计数据失败
    }
  };

  useEffect(() => {
    apiGetFactorStatisticalDataFn();
    getEmissionSourceTypeDataFn();
  }, []);

  const renderContent = () => {
    if (
      sourceData.quarterRankingList &&
      currentLabel === 'quarterRankingList'
    ) {
      return sourceData.quarterRankingList.map(RankList);
    }
    if (sourceData.allRankingList && currentLabel === 'allRankingList') {
      return sourceData.allRankingList.map(RankList);
    }
    if (sourceData.monthRankingList && currentLabel === 'monthRankingList') {
      return sourceData.monthRankingList.map(RankList);
    }
    return '';
  };

  const handlerEcharts = (index: number) => {
    const labelType = sourceData.labelTypeList?.mapx[index].labelType;

    console.log(labelType);

    const factorOverviewRouteMap = {
      '1': `${RouteMaps.factorShowDetail}?labelType=${labelType}`,
      '2': RouteMaps.carbonFootprintFactorOverview,
      '3': RouteMaps.enterpriseFactorOverview,
      '4': RouteMaps.travelFactorOverview,
      '5': RouteMaps.energyConsumptionFactorOverview,
      '6': RouteMaps.waterConsumptionFactorOverview,
      '7': RouteMaps.typeConsumptionFactorOverview,
    };
    history.push(
      factorOverviewRouteMap[labelType as keyof typeof factorOverviewRouteMap],
    );
  };

  return (
    <div className={style.dictWrapper}>
      <div className={classNames(style.gridContent, style.infoContent)}>
        <div className={style.gridContent_item}>
          <h2>总条数</h2>
          <div>{sourceData.allFactorCounts}</div>
        </div>
        <div className={style.gridContent_item}>
          <h2>本季度新增</h2>
          <div>{sourceData.quarterNewFactorCounts}</div>
        </div>
        <div className={style.gridContent_item}>
          <h2>本月新增</h2>
          <div>{sourceData.monthNewFactorCounts}</div>
        </div>
        <div className={style.gridContent_item}>
          <h2>待审核</h2>
          <div>{sourceData.firstCounts}</div>
        </div>
        <div className={style.gridContent_item}>
          <h2>待复核</h2>
          <div>{sourceData.secondCounts}</div>
        </div>
        <div className={style.gridContent_item}>
          <h2>待初评</h2>
          <div>{sourceData.tfCounts}</div>
        </div>
        <div className={style.gridContent_item}>
          <h2>待终评</h2>
          <div>{sourceData.fourCounts}</div>
        </div>
      </div>
      <div className={style.gridContent_botton}>
        <div className={style.gridContent_botton_left}>
          {/* <h3>排放源类型统计</h3>
          <div className={style.gridContent_botton_left_chart}>
            <EmoChart
              option={{
                tooltip: {
                  trigger: 'axis',
                  axisPointer: {
                    type: 'shadow',
                  },
                },
                grid: {
                  containLabel: true,
                  left: '10%',
                  right: '10%',
                },
                yAxis: {
                  type: 'category',
                  data: emissionSourceTypeData.map(
                    (item: EmissionSourceTypeStatisticsItem) => item.dictLabel,
                  ),
                  axisLabel: {
                    color: '#999999',
                  },
                  axisLine: {
                    show: false,
                  },
                  axisTick: {
                    show: false,
                  },
                },
                xAxis: {
                  type: 'value',
                  axisLabel: {
                    color: '#999999',
                  },
                  axisLine: {
                    show: false,
                  },
                  splitLine: {
                    show: false,
                  },
                  axisTick: {
                    show: false,
                  },
                },
                series: [
                  {
                    data: emissionSourceTypeData.map(
                      (item: EmissionSourceTypeStatisticsItem) =>
                        item.FactorCounts,
                    ),
                    type: 'bar',
                    barWidth: 20,
                  },
                ],
              }}
            />
          </div> */}
          <h3 style={{ marginTop: '10px' }}>匹配标签分类</h3>
          <div className={style.gridContent_botton_left_chart}>
            <EmoChart
              option={{
                tooltip: {
                  position: 'top',
                  trigger: 'axis',
                },
                grid: {
                  containLabel: true,
                },
                xAxis: {
                  type: 'category',
                  data: sourceData.labelTypeList?.mapx.map(
                    item => item.dictLabel,
                  ),
                  axisLabel: {
                    interval: 0,
                    rotate: -25,
                  },
                },
                xField: 'dictLabel',
                yField: 'counts',
                yAxis: {
                  data: [0, 1000, 2000, 3000, 4000],
                  type: 'value',
                  axisLine: {
                    show: false,
                  },
                  splitLine: {
                    show: false,
                  },
                  axisTick: {
                    show: false,
                  },
                  axisLabel: {
                    color: '#999999', // 轴字体
                  },
                },
                series: [
                  {
                    data: sourceData.labelTypeList?.mapy,
                    type: 'bar',
                    barWidth: 20,
                  },
                ],
              }}
              onClick={params => handlerEcharts(params)}
            />
          </div>
        </div>
        <div className={style.gridContent_botton_right}>
          <h3>贡献榜</h3>
          <div>
            <Radio.Group
              value={currentLabel}
              buttonStyle='solid'
              onChange={e => {
                changeCurrentLabel(e.target.value);
              }}
            >
              <Radio.Button value='quarterRankingList'>本季度</Radio.Button>
              <Radio.Button value='monthRankingList'>本月</Radio.Button>
              <Radio.Button value='allRankingList'>总榜</Radio.Button>
            </Radio.Group>
          </div>
          <div className={style.gridContent_botton_right_content}>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dict;
