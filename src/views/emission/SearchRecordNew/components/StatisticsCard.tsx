/*
 * @@description: 搜索记录统计卡片组件
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2025-11-04 16:00:00
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2025-11-04 16:00:00
 */
import { Card, Col, Row, Statistic, Spin, DatePicker, Select } from 'antd';
import dayjs from 'dayjs';
import { FC } from 'react';

import style from './StatisticsCard.module.less';

const { RangePicker } = DatePicker;
const { Option } = Select;

export interface StatisticsData {
  totalSearches: string;
  conversionRate: string;
  homepageConversionRate: string;
  clickRate: string;
  firstHitRate: string;
  zeroResultRate: string;
  avgSearchTime: string;
  avgSelectionTime: string;
}

interface StatisticsCardProps {
  loading: boolean;
  statisticsData: StatisticsData | null;
  dateRange: [dayjs.Dayjs, dayjs.Dayjs];
  statisticsType?: number;
  onDateRangeChange: (dates: [dayjs.Dayjs, dayjs.Dayjs] | null) => void;
  onStatisticsTypeChange: (value?: number) => void;
}

const StatisticsCard: FC<StatisticsCardProps> = ({
  loading,
  statisticsData,
  dateRange,
  statisticsType,
  onDateRangeChange,
  onStatisticsTypeChange,
}) => {
  const handleDateRangeChange = (dates: any) => {
    if (dates && dates.length === 2 && dates[0] && dates[1]) {
      onDateRangeChange([dates[0], dates[1]]);
    } else {
      onDateRangeChange(null);
    }
  };

  const handleProductTypeChange = (value?: number) => {
    onStatisticsTypeChange(value);
  };

  return (
    <div className={style.statisticsContainer}>
      <Card
        title='指标统计'
        className={style.statisticsCard}
        extra={
          <div className={style.filters}>
            <Select
              value={statisticsType}
              onChange={handleProductTypeChange}
              allowClear
              style={{ width: 120, marginRight: 16 }}
              placeholder='统计范围'
            >
              {/* searchType 1 核算 2 非核算 */}
              <Option value={1}>核算</Option>
              <Option value={2}>非核算</Option>
            </Select>
            <RangePicker
              value={dateRange}
              onChange={handleDateRangeChange}
              format='YYYY-MM-DD'
              placeholder={['起止时间', '结束时间']}
            />
          </div>
        }
      >
        <Spin spinning={loading}>
          <Row gutter={[24, 24]}>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='转化率'
                  value={statisticsData?.conversionRate ?? '-'}
                  suffix='%'
                  precision={2}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='首页转化率'
                  value={statisticsData?.homepageConversionRate ?? '-'}
                  suffix='%'
                  precision={2}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='点击率'
                  value={statisticsData?.clickRate ?? '-'}
                  suffix='%'
                  precision={2}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='首条命中率'
                  value={statisticsData?.firstHitRate ?? '-'}
                  suffix='%'
                  precision={2}
                />
              </Card>
            </Col>
          </Row>
          <Row gutter={[24, 24]} style={{ marginTop: 16 }}>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='零结果率'
                  value={statisticsData?.zeroResultRate ?? '-'}
                  suffix='%'
                  precision={2}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='搜索平均耗时'
                  value={statisticsData?.avgSearchTime ?? '-'}
                  suffix='ms'
                  precision={0}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='选择平均耗时'
                  value={statisticsData?.avgSelectionTime ?? '-'}
                  suffix='s'
                  precision={0}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card className={style.metricCard}>
                <Statistic
                  title='总搜索次数'
                  value={statisticsData?.totalSearches ?? '-'}
                  precision={0}
                />
              </Card>
            </Col>
          </Row>
        </Spin>
      </Card>
    </div>
  );
};

export default StatisticsCard;
