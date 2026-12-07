import useUrlState from '@ahooksjs/use-url-state';
import EmoChart from '@views/emission/library/component/EmoChart';
import { useMount } from 'ahooks';
import classNames from 'classnames';
import { concat } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';

import styles from './index.module.less';
import { getFactorLabelTypeData } from '../../service';
import type { GetFactorLabelTypeDataResponse } from '../../service';

enum TransportMode {
  /** 总计 */
  all = '0',
}

enum ComputeTypeEnum {
  /** 所有 */
  all = '0',
}

const Detail = () => {
  // useState
  const [transport, setTransport] = useUrlState({
    transportType: TransportMode.all,
  });
  const [calculation, setCalculation] = useUrlState({
    computeType: ComputeTypeEnum.all,
  });
  const [labelType] = useUrlState({
    labelType: '1',
  });

  const [allData, setAllData] =
    useState<GetFactorLabelTypeDataResponse['data']>();

  useMount(async () => {});

  useEffect(() => {
    const getAllData = async () => {
      const data = await getFactorLabelTypeData({
        labelType: labelType.labelType,
        transportType:
          transport.transportType === TransportMode.all
            ? undefined
            : transport.transportType,
        computeType:
          calculation.computeType === ComputeTypeEnum.all
            ? undefined
            : calculation.computeType,
      });
      setAllData(data.data.data);
    };
    getAllData();
  }, [labelType.labelType, transport.transportType, calculation.computeType]);

  const sum = useMemo(
    () => [
      {
        dictLabel: '总条数',
        dictValue: TransportMode.all as string,
        counts: allData?.allFactorCounts,
      },
    ],
    [allData?.allFactorCounts],
  );
  return (
    <>
      <div className={styles.radioBox}>
        {concat(sum, allData?.transportTypeList || []).map(item => {
          return (
            <div
              key={item.dictValue}
              className={classNames(styles.radioItem, {
                [styles.radioItemActive]:
                  Number(transport.transportType) === Number(item.dictValue),
              })}
              onClick={() => {
                setTransport({ transportType: item.dictValue });
                // useUrlState 有状态锁么。同步会导致设置失效。
                setTimeout(() => {
                  setCalculation({ computeType: ComputeTypeEnum.all });
                });
              }}
            >
              <div>{item.dictLabel}</div>
              <div className={styles.counts}>{item.counts}</div>
            </div>
          );
        })}
      </div>
      <div className={styles.chartsBox}>
        <div className={styles.calculationRadioBox}>
          <div>计算方式：</div>
          {allData?.computeTypeList.map(item => {
            return (
              <div
                key={item.dictValue}
                onClick={() => setCalculation({ computeType: item.dictValue })}
                className={classNames(styles.calculationRadioItem, {
                  [styles.radioItemActive]:
                    calculation.computeType === item.dictValue,
                })}
              >
                <span>{item.dictLabel}</span>
                <span>{item.counts}</span>
              </div>
            );
          })}
        </div>
        <div className={styles.chartItem}>
          <div>运输燃料：</div>
          <EmoChart
            option={{
              tooltip: {
                position: 'top',
              },
              grid: {
                containLabel: true,
                padding: 80,
              },
              xAxis: {
                type: 'category',
                data: allData?.transportFuelList.mapx,
                axisLabel: {
                  interval: 0,
                  rotate: -40,
                },
              },
              xField: 'dictLabel',
              yField: 'counts',
              yAxis: {
                // data: [0, 1000, 2000, 3000, 4000],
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
                  data: allData?.transportFuelList.mapy,
                  type: 'bar',
                },
              ],
            }}
          />
        </div>
        <div className={styles.chartItem}>
          <div>运输工具：</div>
          <EmoChart
            option={{
              tooltip: {
                position: 'top',
                paddingRight: '10px',
              },
              grid: {
                containLabel: true,
              },
              xAxis: {
                type: 'category',
                data: allData?.transportToolList.mapx,
                axisLabel: {
                  interval: 0,
                  rotate: -40,
                },
              },
              xField: 'dictLabel',
              yField: 'counts',
              yAxis: {
                data: [0, 2, 4, 6, 8],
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
                  data: allData?.transportToolList.mapy,
                  type: 'bar',
                },
              ],
            }}
          />
        </div>
      </div>
    </>
  );
};

export default Detail;
