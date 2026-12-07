/*
 * @@description: 白盒效果概览
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 18:10:36
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-15 15:49:52
 */

import { Card, Input, Radio, Table } from 'antd';
import { useForm } from 'antd/es/form/Form';
import classNames from 'classnames';
import { useEffect, useState } from 'react';
import { Column, ColumnConfig, Line, LineConfig } from '@components/Charts';
import {
  formItemInitType,
  formItemInputSchema,
} from '@/components/FormUtil/util';
import SearchFormUtil from '@/components/SearchForm';
import style from './index.module.less';
import { CardTabsBase } from '@/components/Tabs/CardTabsBase';
import { searchRanksColumn } from './utils/columns';

const DemoLine = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    asyncFetch();
  }, []);

  const asyncFetch = () => {
    fetch(
      'https://gw.alipayobjects.com/os/bmw-prod/55424a73-7cb8-4f79-b60d-3ab627ac5698.json',
    )
      .then(response => response.json())
      .then(json => setData(json));
  };
  const config: LineConfig = {
    data,
    xField: 'year',
    yField: 'value',
    // padding: 0,
    seriesField: 'category',
    xAxis: {
      type: 'time',
    },
    yAxis: {
      label: {
        // 数值格式化为千分位
        formatter: (v: string) =>
          `${v}`.replace(/\d{1,3}(?=(\d{3})+$)/g, s => `${s},`),
      },
    },
    point: {
      size: () => {
        // console.log(args);
        return 8;
      },
      // shape: 'diamond',
    },
    tooltip: {
      showTitle: false,
    },
    state: {
      selected: {
        style: {
          fill: 'red',
          fillOpacity: 0.5,
          stroke: 'black',
          lineWidth: 11,
          lineDash: [4, 5],
          strokeOpacity: 0.7,
          shadowColor: 'black',
          shadowBlur: 10,
          r: 10,
          shadowOffsetX: 5,
          shadowOffsetY: 5,
          cursor: 'pointer',
        },
      },
    },
  };

  return <Line {...config} />;
};

const DemoColumn = () => {
  const data = [
    {
      name: 'London',
      月份: 'Jan.',
      月均降雨量: 18.9,
    },
    {
      name: 'London',
      月份: 'Feb.',
      月均降雨量: 28.8,
    },
    {
      name: 'London',
      月份: 'Mar.',
      月均降雨量: 39.3,
    },
    {
      name: 'London',
      月份: 'Apr.',
      月均降雨量: 81.4,
    },
    {
      name: 'London',
      月份: 'May',
      月均降雨量: 47,
    },
    {
      name: 'London',
      月份: 'Jun.',
      月均降雨量: 20.3,
    },
    {
      name: 'London',
      月份: 'Jul.',
      月均降雨量: 24,
    },
    {
      name: 'London',
      月份: 'Aug.',
      月均降雨量: 35.6,
    },
    {
      name: 'Berlin',
      月份: 'Jan.',
      月均降雨量: 12.4,
    },
    {
      name: 'Berlin',
      月份: 'Feb.',
      月均降雨量: 23.2,
    },
    {
      name: 'Berlin',
      月份: 'Mar.',
      月均降雨量: 34.5,
    },
    {
      name: 'Berlin',
      月份: 'Apr.',
      月均降雨量: 99.7,
    },
    {
      name: 'Berlin',
      月份: 'May',
      月均降雨量: 52.6,
    },
    {
      name: 'Berlin',
      月份: 'Jun.',
      月均降雨量: 35.5,
    },
    {
      name: 'Berlin',
      月份: 'Jul.',
      月均降雨量: 37.4,
    },
    {
      name: 'Berlin',
      月份: 'Aug.',
      月均降雨量: 42.4,
    },
  ];
  const config: ColumnConfig = {
    data,
    isGroup: true,
    xField: '月份',
    yField: '月均降雨量',
    seriesField: 'name',

    /** 设置颜色 */
    // color: ['#1ca9e6', '#f88c24'],
    legend: {
      position: 'top',
      marker: {
        symbol: 'circle',
      },
    },
    label: {
      // 可手动配置 label 数据标签位置
      position: 'middle',
      // 可配置附加的布局方法
      layout: [
        // 柱形图数据标签位置自动调整
        {
          type: 'interval-adjust-position',
        }, // 数据标签防遮挡
        {
          type: 'interval-hide-overlap',
        }, // 数据标签文颜色自动调整
        {
          type: 'adjust-color',
        },
      ],
    },
  };
  return <Column {...config} />;
};

const FactorActionCollectionShow = () => {
  const [form] = useForm();
  const [activeTab, setActiveTab] = useState<'1' | '2'>('1');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [tabContent, setTabContent] = useState([
    {
      title: '搜索成功覆盖率',
      value: '19.00%',
    },
    {
      title: '总体搜索成功率',
      value: '19.00%',
    },
    {
      title: '搜索词修改率',
      value: '19.00%',
    },
    {
      title: '修改搜索词对结果成功率的影响',
      value: '19.00%',
    },
    {
      title: '搜索成功的词语数量',
      value: '19.00%',
    },
    {
      title: '搜索词数量',
      value: '19.00%',
    },
    {
      title: '搜索成功次数',
      value: '19.00%',
    },
    {
      title: '搜索次数',
      value: '19.00%',
    },
  ]);
  const [quotaRadio, setQuotaRadio] = useState(1);
  return (
    <div className={style.wrapper}>
      <Card className={style.card}>
        <SearchFormUtil
          antdFormProps={{ form, className: style.form }}
          formItems={[
            formItemInitType('select', '产品：', 'product', false, {
              placeholder: '请选择',
            }),

            formItemInputSchema({
              label: '组织名称：',
              name: 'orgName',
              placeholder: '请输入',
            }),
            formItemInputSchema({
              label: '组织编码：',
              name: 'orgName',
              placeholder: '请输入',
            }),
            formItemInitType('dateRange', '时间范围：', 'product', false, {
              placeholder: '请选择',
            }),
          ].map(item => ({
            ...item,
            className: style.formItem,
          }))}
          searchSub={() => {}}
        />
      </Card>
      <Card className={classNames(style.card, style.tabsCard)}>
        <CardTabsBase
          type='line'
          className={style.tabs}
          defaultActiveKey={activeTab}
          onChange={k => setActiveTab(k as typeof activeTab)}
          tabPane={[
            {
              tab: '搜索效果',
              key: '1',
            },
            {
              tab: '推荐效果',
              key: '2',
            },
          ]}
        />

        <section className={style.searchContent}>
          {tabContent.map(item => (
            <div className={style.numbersItem} key={item.title + item.value}>
              <div className={style.title}>{item.title}</div>
              <div className={style.number}>{item.value}</div>
            </div>
          ))}
        </section>
      </Card>
      <div className={classNames(style.cardWrapper, style.card)}>
        <Card className={classNames(style.card, style.tend)}>
          <h3>趋势图</h3>
          <DemoLine />
        </Card>
        {activeTab === '1' ? (
          <Card className={classNames(style.card, style.ranksCard)}>
            <div className={style.top}>
              <h3>搜索词排行</h3>
              <div className={style.input}>
                Top: &nbsp;
                <Input />
              </div>
            </div>
            <div className={style.ranks}>
              <Table columns={searchRanksColumn()} />
            </div>
          </Card>
        ) : (
          <Card className={style.quota}>
            <div className={style.topWrapper}>
              <h3>指标分布</h3>
              <Radio.Group
                options={[
                  {
                    label: '行业',
                    value: 1,
                  },
                  {
                    label: '场景',
                    value: 2,
                  },
                  {
                    label: '行数',
                    value: 3,
                  },
                ]}
                onChange={ev => {
                  setQuotaRadio(ev.target.value);
                }}
                value={quotaRadio}
                optionType='button'
                buttonStyle='solid'
              />
            </div>
            <DemoColumn />
          </Card>
        )}
      </div>
    </div>
  );
};
export default FactorActionCollectionShow;
