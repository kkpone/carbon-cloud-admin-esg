import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  message,
  Row,
  Space,
  Statistic,
  Table,
  Tabs,
  Tag,
} from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  AgentStatisticsQuery,
  getAgentPaidOrders,
  getAgentPointTop10,
  getAgentStatisticsOverview,
  notifyAgentStatistics,
} from './service';
import style from './index.module.less';

const { RangePicker } = DatePicker;

type RangeValue = [Dayjs, Dayjs];

const today = dayjs();
const defaultRange: RangeValue = [dayjs().subtract(6, 'days'), today];

const accessMetrics = [
  ['starts', '发起授权次数'],
  ['approved', '同意授权人数'],
  ['newUsers', '其中：新注册用户'],
  ['existingUsers', '其中：已有账号用户'],
  ['visits', '访问量'],
] as const;

const AgentStatistics = () => {
  const [range, setRange] = useState<RangeValue>(defaultRange);
  const [keyword, setKeyword] = useState('');
  const [overview, setOverview] = useState<any>({});
  const [top10, setTop10] = useState<any>({});
  const [orders, setOrders] = useState<any>({ rows: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderPage, setOrderPage] = useState({ current: 1, pageSize: 10 });

  const query = useMemo<AgentStatisticsQuery>(
    () => ({
      startDate: range[0].format('YYYY-MM-DD'),
      endDate: range[1].format('YYYY-MM-DD'),
    }),
    [range],
  );

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewResp, top10Resp] = await Promise.all([
        getAgentStatisticsOverview(query),
        getAgentPointTop10(query),
      ]);
      setOverview(overviewResp?.data?.data || {});
      setTop10(top10Resp?.data?.data || {});
    } catch {
      setOverview({});
      setTop10({});
      message.error('统计查询失败，请稍后刷新');
    } finally {
      setLoading(false);
    }
  }, [query]);

  const loadOrders = useCallback(
    async (page = orderPage.current, pageSize = orderPage.pageSize) => {
      setOrderLoading(true);
      try {
        const resp = await getAgentPaidOrders({
          ...query,
          keyword,
          pageNum: page,
          pageSize,
        });
        setOrders(resp?.data?.data || { rows: [], total: 0 });
        setOrderPage({ current: page, pageSize });
      } finally {
        setOrderLoading(false);
      }
    },
    [keyword, orderPage.current, orderPage.pageSize, query],
  );

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    loadOrders(1, orderPage.pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const handleNotify = async () => {
    await notifyAgentStatistics(query);
    message.success('统计通知任务已提交');
  };

  const openRouterProductRows = useMemo(() => {
    const yesterday = overview?.openRouter?.yesterday || {};
    const thisMonth = overview?.openRouter?.thisMonth || {};
    const lastMonth = overview?.openRouter?.lastMonth || {};
    const formatRows = (rows: any[] = [], monthLabel: string, month: string) =>
      rows.map((item, index) => ({
        ...item,
        rowKey: `${monthLabel}-${month}-${
          item.productCode || 'product'
        }-${index}`,
        monthLabel,
        month,
      }));
    return [
      ...formatRows(
        yesterday.available ? yesterday.productRows || [] : [],
        '昨日',
        yesterday.date,
      ),
      ...formatRows(
        thisMonth.available ? thisMonth.productRows || [] : [],
        '\u672c\u6708',
        thisMonth.month,
      ),
      ...formatRows(
        lastMonth.available ? lastMonth.productRows || [] : [],
        '\u4e0a\u6708',
        lastMonth.month,
      ),
    ];
  }, [overview]);

  const metricCards = [
    {
      title: '碳云用户',
      value: overview?.carbonCloud?.userTotal || 0,
      suffix: `新增 ${overview?.carbonCloud?.userNew || 0}`,
    },
    {
      title: '碳云组织',
      value: overview?.carbonCloud?.companyTotal || 0,
      suffix: `新增 ${overview?.carbonCloud?.companyNew || 0}`,
    },
    {
      title: 'Agent用户',
      value: overview?.agent?.userTotal || 0,
      suffix: `新增 ${overview?.agent?.userNew || 0}`,
    },
    {
      title: 'Agent组织',
      value: overview?.agent?.companyTotal || 0,
      suffix: `新增 ${overview?.agent?.companyNew || 0}`,
    },
    {
      title: 'Agent活跃数',
      value: overview?.agent?.activeUser || 0,
      suffix: '登录或对话去重',
    },
    {
      title: '碳云付费订单',
      value: overview?.payment?.cloudPaidOrderTotal || 0,
      suffix: `新增 ${overview?.payment?.cloudPaidOrderNew || 0}`,
    },
    {
      title: '碳云付费金额',
      value: overview?.payment?.cloudPaidAmountTotal || 0,
      precision: 2,
      prefix: '￥',
      suffix: `新增 ￥${overview?.payment?.cloudPaidAmountNew || 0}`,
    },
    {
      title: 'Agent付费订单',
      value: overview?.payment?.agentPaidOrderTotal || 0,
      suffix: `新增 ${overview?.payment?.agentPaidOrderNew || 0}`,
    },
    {
      title: 'Agent付费金额',
      value: overview?.payment?.agentPaidAmountTotal || 0,
      precision: 2,
      prefix: '￥',
      suffix: `新增 ￥${overview?.payment?.agentPaidAmountNew || 0}`,
    },
    {
      title: '积分消耗',
      value: overview?.points?.consumeTotal || 0,
      suffix: `新增 ${overview?.points?.consumeNew || 0}`,
    },
    {
      title: '建模数据',
      value: overview?.data?.modeling?.total || 0,
      suffix: overview?.data?.modeling?.configured ? '已接入' : '待接入',
    },
    {
      title: 'CCDB因子总量',
      value: overview?.data?.ccdb?.configured
        ? overview?.data?.ccdb?.total || 0
        : '-',
      suffix: overview?.data?.ccdb?.configured
        ? `区间新增 ${overview.data.ccdb.newCount?.toLocaleString() ?? '-'}`
        : '暂不可用',
    },
    {
      title: '碳云核算转ILCD（BOSS记录）',
      value: overview?.data?.ilcd?.configured
        ? overview?.data?.ilcd?.total || 0
        : '-',
      suffix: overview?.data?.ilcd?.configured
        ? `区间新增 ${overview.data.ilcd.newCount?.toLocaleString() ?? '-'}`
        : '暂不可用',
    },
    {
      title: '本月OpenRouter费用',
      value: overview?.openRouter?.thisMonth?.available
        ? overview.openRouter.thisMonth.totalUsage
        : '-',
      precision: 4,
      prefix: '$',
      suffix: overview?.openRouter?.thisMonth?.available
        ? overview.openRouter.thisMonth.month
        : '暂不可用',
    },
    {
      title: '上月OpenRouter费用',
      value: overview?.openRouter?.lastMonth?.available
        ? overview.openRouter.lastMonth.totalUsage
        : '-',
      precision: 4,
      prefix: '$',
      suffix: overview?.openRouter?.lastMonth?.available
        ? overview.openRouter.lastMonth.month
        : '暂不可用',
    },
  ];

  const userTopColumns = [
    { title: '用户ID', dataIndex: 'userId', width: 160 },
    { title: '手机号', dataIndex: 'mobile', width: 150 },
    { title: '昵称', dataIndex: 'nickName', width: 150 },
    { title: '账号', dataIndex: 'userName', width: 180 },
    { title: '组织ID', dataIndex: 'companyId', width: 160 },
    { title: '组织名称', dataIndex: 'companyName' },
    { title: '消耗积分', dataIndex: 'points', width: 130 },
  ];

  const companyTopColumns = [
    { title: '组织ID', dataIndex: 'companyId', width: 180 },
    { title: '组织编号', dataIndex: 'companyNum', width: 180 },
    { title: '组织名称', dataIndex: 'companyName' },
    { title: '消耗积分', dataIndex: 'points', width: 130 },
  ];

  const trendColumns = [
    { title: '日期', dataIndex: 'date', width: 140 },
    { title: '碳云新增用户', dataIndex: 'carbonUserNew' },
    { title: '碳云新增组织', dataIndex: 'carbonCompanyNew' },
    { title: 'Agent新增组织', dataIndex: 'agentCompanyNew' },
    { title: 'Agent活跃数', dataIndex: 'agentActiveUser' },
    { title: '积分消耗', dataIndex: 'pointConsume' },
    { title: '碳云付费订单', dataIndex: 'cloudPaidOrderCount' },
    { title: 'Agent付费订单', dataIndex: 'agentPaidOrderCount' },
  ];

  const openRouterProductColumns = [
    {
      title: '统计周期',
      dataIndex: 'monthLabel',
      width: 120,
      render: (text: string, record: any) =>
        `${text || '-'} ${record.month || ''}`,
    },
    { title: '\u4ea7\u54c1', dataIndex: 'productName', width: 180 },
    {
      title: '\u8d39\u7528($)',
      dataIndex: 'totalUsage',
      width: 130,
      render: (value: any) => Number(value || 0).toFixed(4),
    },
    { title: '\u8bf7\u6c42\u6570', dataIndex: 'requestCount', width: 120 },
    { title: '\u603bToken', dataIndex: 'tokensTotal', width: 140 },
    { title: '\u8f93\u5165Token', dataIndex: 'tokensPrompt', width: 140 },
    { title: '\u7f13\u5b58Token', dataIndex: 'cachedTokens', width: 140 },
    { title: '\u8f93\u51faToken', dataIndex: 'tokensCompletion', width: 140 },
    { title: '\u63a8\u7406Token', dataIndex: 'reasoningTokens', width: 140 },
  ];

  const orderColumns = [
    { title: '订单ID', dataIndex: 'orderId', width: 210 },
    { title: '组织名称', dataIndex: 'companyName', width: 220 },
    { title: '订单内容', dataIndex: 'orderName' },
    { title: '应收金额', dataIndex: 'receiveMoney', width: 120 },
    { title: '实收金额', dataIndex: 'realMoney', width: 120 },
    {
      title: '支付时间',
      dataIndex: 'payTime',
      width: 180,
      render: (value: string) =>
        value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: () => <Tag color='green'>支付成功</Tag>,
    },
  ];

  const factorRows = [
    { key: 'ccdb', name: 'CCDB因子库' },
    { key: 'accountCcdb', name: '其中：碳云核算转CCDB' },
    { key: 'ilcd', name: '碳云核算转ILCD（BOSS记录）' },
  ].map(item => ({ ...item, ...overview?.data?.[item.key] }));
  const factorColumns = [
    { title: '指标', dataIndex: 'name' },
    {
      title: '总量（条）',
      dataIndex: 'total',
      render: (value: number | null, record: any) =>
        record.configured && value != null
          ? value.toLocaleString()
          : '暂不可用',
    },
    {
      title: '区间新增（条）',
      dataIndex: 'newCount',
      render: (value: number | null, record: any) =>
        record.configured && value != null
          ? value.toLocaleString()
          : '暂不可用',
    },
  ];
  const factorSourceColumns = [
    {
      title: '排名',
      width: 80,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: '来源名称',
      dataIndex: 'sourceName',
      render: (value: string) => (
        <span style={{ wordBreak: 'break-word' }}>{value}</span>
      ),
    },
    {
      title: '因子数量（条）',
      dataIndex: 'total',
      width: 160,
      render: (value: number) => value.toLocaleString(),
    },
  ];
  const routerYesterday = overview?.openRouter?.yesterday;
  const routerUnavailable = [
    { label: '昨日', data: routerYesterday },
    { label: '本月', data: overview?.openRouter?.thisMonth },
    { label: '上月', data: overview?.openRouter?.lastMonth },
  ]
    .filter(item => !item.data?.available)
    .map(item => item.label)
    .join('、');

  return (
    <div className={style.wrapper}>
      <div className={style.header}>
        <h1 className={style.title}>Agent数据统计</h1>
        <div className={style.filters}>
          <RangePicker
            value={range}
            onChange={value => {
              if (value && value[0] && value[1]) {
                setRange([value[0], value[1]]);
              }
            }}
          />
          <Button loading={loading} onClick={loadOverview}>
            刷新
          </Button>
          <Button type='primary' onClick={handleNotify}>
            发送通知
          </Button>
        </div>
      </div>

      <Row gutter={[16, 16]} className={style.cards}>
        {metricCards.map(item => (
          <Col xs={24} sm={12} xl={6} key={item.title}>
            <Card className={style.card} loading={loading}>
              <Statistic
                title={item.title}
                value={item.value}
                precision={item.precision}
                prefix={item.prefix}
              />
              <div className={style.muted}>{item.suffix}</div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card title='每日趋势' className={style.section}>
        <Table
          rowKey='date'
          size='middle'
          pagination={false}
          dataSource={overview?.dailyTrend || []}
          columns={trendColumns}
        />
      </Card>

      <Card title='积分消耗 Top10' className={style.section}>
        <Tabs
          items={[
            {
              key: 'user',
              label: '用户维度',
              children: (
                <Table
                  rowKey={(record: any) =>
                    `${record.userId}-${record.companyId}`
                  }
                  pagination={false}
                  dataSource={top10?.userTop10 || []}
                  columns={userTopColumns}
                />
              ),
            },
            {
              key: 'company',
              label: '组织维度',
              children: (
                <Table
                  rowKey='companyId'
                  pagination={false}
                  dataSource={top10?.companyTop10 || []}
                  columns={companyTopColumns}
                />
              ),
            },
          ]}
        />
      </Card>

      <Card
        title='支付成功订单（非手动创建）'
        className={style.section}
        extra={
          <Space>
            <Input.Search
              allowClear
              placeholder='搜索订单ID、组织'
              style={{ width: 260 }}
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              onSearch={() => loadOrders(1, orderPage.pageSize)}
            />
            <Button onClick={() => loadOrders(1, orderPage.pageSize)}>
              查询
            </Button>
          </Space>
        }
      >
        <Table
          rowKey='id'
          loading={orderLoading}
          dataSource={orders?.rows || []}
          columns={orderColumns}
          pagination={{
            current: orderPage.current,
            pageSize: orderPage.pageSize,
            total: orders?.total || 0,
            showSizeChanger: true,
            onChange: loadOrders,
          }}
        />
      </Card>

      <Card title='CCDB 授权与访问' className={style.section} loading={loading}>
        {overview.ccdbAccess ? (
          <>
            <Table
              rowKey='key'
              size='small'
              pagination={false}
              columns={[
                { title: '指标', dataIndex: 'label' },
                { title: '累计', dataIndex: 'total' },
                { title: '本期', dataIndex: 'period' },
              ]}
              dataSource={accessMetrics.map(([key, label]) => ({
                key,
                label,
                total: overview.ccdbAccess.cumulative[key],
                period: overview.ccdbAccess.period[key],
              }))}
            />
            <h3>本期平台明细</h3>
            <Table
              rowKey='key'
              size='small'
              pagination={false}
              scroll={{ x: 720 }}
              columns={[
                { title: '平台／入口', dataIndex: 'platform' },
                ...accessMetrics.map(([key, label]) => ({
                  title: label.replace('其中：', ''),
                  dataIndex: key,
                })),
              ]}
              dataSource={[
                ...overview.ccdbAccess.platforms.map((row: { platform: string }) => ({
                  ...row,
                  key: 'platform-' + row.platform,
                })),
                { ...overview.ccdbAccess.period, key: 'total', platform: '合计' },
              ]}
            />
            <p className={style.muted}>
              人数按区间去重。累计新注册用户按首次同意授权当天注册统计，本期按所选区间注册统计。
              访问量为新 CCDB 接口的因子检索和详情请求次数。
            </p>
          </>
        ) : (
          <Alert type='warning' message='CCDB 授权与访问统计暂不可用' />
        )}
      </Card>

      <Card title='因子数据统计' className={style.section}>
        <p className={style.muted}>
          新增统计区间：{overview?.range?.startDate || '-'} 至{' '}
          {overview?.range?.endDate || '-'}（北京时间）。
          总量为查询时未删除存量，查询时间：{overview?.data?.queriedAt || '-'}。
        </p>
        <Table
          rowKey='key'
          loading={loading}
          dataSource={factorRows}
          columns={factorColumns}
          pagination={false}
          scroll={{ x: 620 }}
        />
        <p className={style.muted}>
          核算转CCDB已包含在CCDB总量中；ILCD按BOSS同步台账去重，含待审核及未通过记录，不代表远端有效量。
        </p>
        <h3>CCDB来源组成 Top10</h3>
        <p className={style.muted}>
          按当前来源总量排序，不随日期区间变化；仅展示前十个来源，不含其他及未关联来源。
        </p>
        {!loading && !overview?.data?.ccdb?.configured ? (
          <Alert
            type='warning'
            showIcon
            message='CCDB来源统计暂不可用，请稍后刷新或检查服务配置'
          />
        ) : (
          <Table
            rowKey='sourceId'
            loading={loading}
            dataSource={overview?.data?.ccdb?.sourceTop10 || []}
            columns={factorSourceColumns}
            pagination={false}
            scroll={{ x: 620 }}
          />
        )}
      </Card>

      <Card title='OpenRouter 昨日消耗总览' className={style.section}>
        <p className={style.muted}>
          固定统计昨日 {routerYesterday?.date || '-'}
          （北京时间），不随页面日期筛选变化。费用单位：美元。
        </p>
        {!loading && !routerYesterday?.available ? (
          <Alert
            type='warning'
            showIcon
            message='昨日OpenRouter统计暂不可用，未将查询失败视为零消耗'
          />
        ) : (
          <Table
            rowKey='date'
            loading={loading}
            dataSource={routerYesterday?.available ? [routerYesterday] : []}
            columns={[
              { title: '日期', dataIndex: 'date', width: 130 },
              ...openRouterProductColumns.slice(2),
            ]}
            pagination={false}
            scroll={{ x: 1150 }}
          />
        )}
      </Card>

      <Card
        title='OpenRouter 产品消耗汇总（昨日 / 本月 / 上月）'
        className={style.section}
      >
        <p className={style.muted}>
          统计周期固定，不随页面日期筛选变化。费用单位：美元。
        </p>
        {!loading && routerUnavailable && (
          <Alert
            type='warning'
            showIcon
            message={`${routerUnavailable}数据暂不可用或不完整，未展示该周期明细`}
          />
        )}
        <Table
          rowKey='rowKey'
          size='middle'
          loading={loading}
          pagination={false}
          dataSource={openRouterProductRows}
          columns={openRouterProductColumns}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default AgentStatistics;
