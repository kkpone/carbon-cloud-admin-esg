import { FilterOutlined, HistoryOutlined } from '@ant-design/icons';
import { Line } from '@components/Charts';
import {
  Alert,
  Button,
  Card,
  Collapse,
  Empty,
  Grid,
  Form,
  Modal,
  Pagination,
  Popover,
  Select,
  Space,
  Spin,
  Table,
  Tooltip,
  Typography,
} from 'antd';
import { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getMetrics } from './service';
import { Metric, Metrics, MetricTab } from './types';
import { useIesgData } from './useIesgData';
import {
  carbonMetricPage,
  display,
  displayPath,
  isYear,
  marketLabel,
  metricCategory,
  metricDisplay,
  trendGroups,
} from './utils';

interface MetricRow {
  category?: boolean;
  indicatorCode: string;
  name: string;
  values: Metric[];
}

const dimensionLabel: Record<string, string> = {
  E: '环境绩效',
  S: '社会绩效',
  G: '治理绩效',
};

const categoryOrder: Record<string, string[]> = {
  E: ['能源', '水资源', '污染物', '废弃物'],
  S: [
    '人力资源',
    '薪酬与福利',
    '培训与发展',
    '健康与安全',
    '产品责任',
    '供应商',
    '公益与扶贫',
  ],
  G: [
    '股权与股东',
    '董事会',
    '监事会',
    '高管层',
    '信息披露',
    '对外担保',
    '违规经营',
    '反贪污',
    '公司党建',
    '股东回报',
    '投资者关系',
  ],
};

function MetricHistory({
  companyId,
  tab,
  metric,
  close,
}: {
  companyId: string;
  tab: MetricTab;
  metric: Metric;
  close: () => void;
}) {
  const load = useCallback(
    (signal: AbortSignal) =>
      getMetrics(
        {
          companyId,
          tab,
          marketCode: metric.marketCode,
          indicatorCode: metric.indicatorCode,
        },
        signal,
      ),
    [companyId, tab, metric.marketCode, metric.indicatorCode],
  );
  const result = useIesgData(load);
  const records = result.data?.records || [];
  const groups = trendGroups(records);
  return (
    <Modal
      title={`${metric.name} · 历史趋势`}
      open
      onCancel={close}
      footer={null}
      width={900}
      destroyOnClose
    >
      <Typography.Paragraph type='secondary'>
        {displayPath(metric.path) || metric.categoryName} · 数据口径：
        {marketLabel(metric.marketCode)}
      </Typography.Paragraph>
      {result.error ? (
        <Alert
          type='error'
          showIcon
          message={result.error}
          action={<Button onClick={result.retry}>重试</Button>}
        />
      ) : (
        <Spin spinning={result.loading}>
          {groups.map(group => (
            <section key={group.key} className='iesg-trend'>
              <Typography.Text>
                单位：{display(group.unit)} · 币种：{display(group.currency)}
              </Typography.Text>
              {group.data.length < 2 ? (
                <Alert
                  type='info'
                  message='相同单位及币种下的有效年度数值不足，暂无法绘制趋势。'
                />
              ) : (
                <Line
                  data={group.data}
                  xField='year'
                  yField='value'
                  height={230}
                  color='#198b77'
                  point={{ size: 4 }}
                  meta={{ year: { type: 'cat' } }}
                  animation={false}
                />
              )}
            </section>
          ))}
          {!result.loading && groups.length === 0 && (
            <Alert
              type='info'
              message='暂无可绘制趋势的有效年度数值，原始记录见下表。'
            />
          )}
          <Table<Metric>
            size='small'
            rowKey={row =>
              JSON.stringify([
                row.indicatorCode,
                row.marketCode,
                row.statisticalPeriod,
              ])
            }
            dataSource={records}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            scroll={{ x: 620 }}
            columns={[
              { title: '期间', dataIndex: 'statisticalPeriod', width: 110 },
              {
                title: '披露值',
                render: (_: unknown, row) => (
                  <span className='iesg-text'>{metricDisplay(row)}</span>
                ),
              },
              { title: '单位', dataIndex: 'unit', render: display, width: 140 },
              {
                title: '币种',
                dataIndex: 'currency',
                render: display,
                width: 90,
              },
            ]}
          />
          <Collapse
            ghost
            size='small'
            items={[
              {
                key: 'source',
                label: '查看数据说明',
                children: (
                  <Typography.Paragraph type='secondary'>
                    非年度记录仅展示明细；不同单位和币种分别绘图。 指标编码：
                    {metric.indicatorCode}。
                  </Typography.Paragraph>
                ),
              },
            ]}
          />
        </Spin>
      )}
    </Modal>
  );
}

function MetricSection({
  companyId,
  tab,
  dimension,
}: {
  companyId: string;
  tab: MetricTab;
  dimension?: string;
}) {
  const screens = Grid.useBreakpoint();
  const [page, setPage] = useState({ pageNum: 1, pageSize: 20 });
  const [market, setMarket] = useState<string>();
  const [category, setCategory] = useState<string>();
  const [periods, setPeriods] = useState<string[]>();
  const [history, setHistory] = useState<Metric>();
  const [text, setText] = useState<Metric>();
  const requestPageNum = tab === 'carbon' ? undefined : page.pageNum;
  const serverPageSize = dimension && !category ? 1 : page.pageSize;
  const requestPageSize = tab === 'carbon' ? undefined : serverPageSize;
  const load = useCallback(
    (signal: AbortSignal) =>
      getMetrics(
        {
          companyId,
          tab,
          marketCode: market,
          periods,
          dimension,
          category,
          pageNum: requestPageNum,
          pageSize: requestPageSize,
        },
        signal,
      ),
    [
      companyId,
      tab,
      market,
      periods,
      dimension,
      category,
      requestPageNum,
      requestPageSize,
    ],
  );
  const result = useIesgData(load);
  const visibleMetrics = useMemo(
    () =>
      tab === 'carbon'
        ? carbonMetricPage(
            result.data?.records || [],
            page.pageNum,
            page.pageSize,
          )
        : { records: result.data?.records || [], total: result.data?.total },
    [result.data, tab, page.pageNum, page.pageSize],
  );

  const previousRowCount = useRef(0);
  const previousOptions =
    useRef<
      Pick<
        Metrics,
        'categories' | 'markets' | 'marketCode' | 'availablePeriods' | 'periods'
      >
    >();
  useEffect(() => {
    if (result.data) {
      const {
        categories,
        markets,
        marketCode,
        availablePeriods,
        periods: selectedPeriods,
      } = result.data;
      previousOptions.current = {
        categories,
        markets,
        marketCode,
        availablePeriods,
        periods: selectedPeriods,
      };
    }
  }, [result.data]);
  useEffect(() => {
    if (result.data)
      previousRowCount.current = new Set(
        visibleMetrics.records.map(record => record.indicatorCode),
      ).size;
  }, [result.data, visibleMetrics.records]);
  const options = result.data || previousOptions.current;
  const preferredCategories = categoryOrder[dimension || ''] || [];
  const categories = options?.categories;
  const orderedCategories = [
    ...preferredCategories.filter(value => categories?.includes(value)),
    ...(categories || []).filter(value => !preferredCategories.includes(value)),
  ];
  const defaultCategory = orderedCategories[0];
  useEffect(() => {
    if (tab === 'esg' && !category && defaultCategory) {
      setCategory(defaultCategory);
    }
  }, [tab, category, defaultCategory]);
  const choosingCategory =
    tab === 'esg' && !category && Boolean(categories?.length);

  const groups = new Map<
    string,
    { title: string; dimension: string; rows: Map<string, MetricRow> }
  >();
  visibleMetrics.records.forEach(record => {
    const groupCategory = metricCategory(record);
    const key = JSON.stringify([record.dimension, groupCategory]);
    const group = groups.get(key) || {
      title: groupCategory,
      dimension: record.dimension,
      rows: new Map<string, MetricRow>(),
    };
    const row = group.rows.get(record.indicatorCode) || {
      indicatorCode: record.indicatorCode,
      name: record.name,
      values: [],
    };
    row.values.push(record);
    group.rows.set(record.indicatorCode, row);
    groups.set(key, group);
  });
  const orderedGroups = Array.from(groups.entries());
  const columns: ColumnsType<MetricRow> = [
    {
      title: '指标',
      dataIndex: 'name',
      fixed: screens.md ? 'left' : undefined,
      width: 240,
      onCell: row => ({
        colSpan: row.category ? 2 + (options?.periods.length || 0) : 1,
      }),
      render: (name: string, row) =>
        row.category ? (
          name
        ) : (
          <div className='iesg-indicator-name'>
            <span>{name}</span>
            <Tooltip
              title={
                row.values.some(value => value.valueNumeric !== null)
                  ? '查看历史趋势'
                  : '查看历史记录'
              }
            >
              <Button
                size='small'
                type='text'
                aria-label={`查看${name}历史${
                  row.values.some(value => value.valueNumeric !== null)
                    ? '趋势'
                    : '记录'
                }`}
                icon={
                  row.values.some(value => value.valueNumeric !== null) ? (
                    <span
                      aria-hidden
                      className='iesg-prototype-icon iesg-icon-chart-bar'
                    />
                  ) : (
                    <HistoryOutlined />
                  )
                }
                onClick={() => setHistory(row.values[0])}
              />
            </Tooltip>
          </div>
        ),
    },
    {
      title: '单位',
      fixed: screens.md ? 'left' : undefined,
      align: 'right',
      width: 120,
      onCell: row => ({ colSpan: row.category ? 0 : 1 }),
      render: (_: unknown, row) =>
        Array.from(
          new Set(
            row.values.map(
              value =>
                [value.unit, value.currency].filter(Boolean).join(' / ') || '—',
            ),
          ),
        ).join('；'),
    },
    ...(options?.periods || []).map(period => ({
      title: isYear(period) ? `${period}年` : period,
      key: period,
      width: 150,
      align: 'right' as const,
      onCell: (row: MetricRow) => ({ colSpan: row.category ? 0 : 1 }),
      render: (_: unknown, row: MetricRow) => {
        const value = row.values.find(
          item => item.statisticalPeriod === period,
        );
        if (!value) return '—';
        const content = metricDisplay(value);
        return (
          <div>
            {content.length > 45 ? (
              <Button
                type='link'
                aria-label={`查看${row.name}${period}披露内容`}
                onClick={() => setText(value)}
              >
                查看
              </Button>
            ) : (
              <span className='iesg-text iesg-metric-value'>{content}</span>
            )}
            {new Set(
              row.values.map(item =>
                JSON.stringify([item.unit, item.currency]),
              ),
            ).size > 1 && (
              <div className='iesg-muted'>
                {[value.unit, value.currency].filter(Boolean).join(' / ')}
              </div>
            )}
          </div>
        );
      },
    })),
  ];

  const resetFilters = () => {
    setPage(current => ({ ...current, pageNum: 1 }));
    setMarket(undefined);
    setPeriods(undefined);
    setCategory(tab === 'esg' ? defaultCategory : undefined);
  };
  const sectionTitle =
    tab === 'carbon'
      ? '碳排放指标'
      : dimensionLabel[dimension || ''] || dimension || 'ESG 指标';
  const filterId = `iesg-${tab}-${dimension || 'all'}`;
  const filters = (
    <div className='iesg-metric-filters'>
      <Form.Item label='数据口径' htmlFor={`${filterId}-market`}>
        <Select
          id={`${filterId}-market`}
          aria-label={`${sectionTitle}数据口径`}
          loading={result.loading}
          disabled={result.loading}
          value={options?.marketCode || market}
          options={options?.markets.map(value => ({
            value,
            label: marketLabel(value),
          }))}
          onChange={value => {
            setPage(current => ({ ...current, pageNum: 1 }));
            setMarket(value);
            setPeriods(undefined);
          }}
        />
      </Form.Item>
      <Form.Item label='统计期间' htmlFor={`${filterId}-periods`}>
        <Select
          id={`${filterId}-periods`}
          aria-label={`${sectionTitle}统计期间`}
          mode='multiple'
          allowClear
          maxTagCount={3}
          disabled={result.loading}
          value={options?.periods || periods || []}
          options={options?.availablePeriods.map(value => ({
            value,
            label: isYear(value) ? `${value}年` : value,
          }))}
          onChange={values => {
            setPage(current => ({ ...current, pageNum: 1 }));
            setPeriods(values.length ? values : undefined);
          }}
        />
      </Form.Item>
      {tab === 'carbon' && (options?.categories?.length || 0) > 1 && (
        <Form.Item label='指标分类' htmlFor={`${filterId}-category`}>
          <Select
            id={`${filterId}-category`}
            aria-label='碳排放指标分类'
            allowClear
            placeholder='全部分类'
            disabled={result.loading}
            value={category}
            options={options?.categories?.map(value => ({
              value,
              label: value,
            }))}
            onChange={value => {
              setCategory(value);
              setPage(current => ({ ...current, pageNum: 1 }));
            }}
          />
        </Form.Item>
      )}
      <Button
        disabled={
          result.loading ||
          (!market &&
            !periods &&
            (!category || (tab === 'esg' && category === defaultCategory)))
        }
        onClick={resetFilters}
      >
        恢复默认筛选
      </Button>
    </div>
  );

  return (
    <Card
      className={`iesg-section iesg-indicator-section iesg-indicator-${tab}`}
      title={
        <div className='iesg-section-heading'>
          {tab === 'esg' && dimension && (
            <span className='iesg-eyebrow'>ESG / {dimension}</span>
          )}
          <h3>{sectionTitle}</h3>
          {tab === 'carbon' && <p>绝对排放量与单位营收排放强度</p>}
        </div>
      }
      extra={
        <Space wrap>
          {result.data?.total !== undefined &&
            !choosingCategory &&
            tab === 'esg' && (
              <span className='iesg-section-count'>
                {result.data.total} 个指标
              </span>
            )}
          <Popover
            title={`${sectionTitle}筛选`}
            content={filters}
            trigger='click'
            placement='bottomRight'
          >
            <Button
              icon={<FilterOutlined />}
              aria-label={`${sectionTitle}筛选`}
            >
              {market || periods || (tab === 'carbon' && category)
                ? '已筛选'
                : '筛选'}
            </Button>
          </Popover>
        </Space>
      }
    >
      {result.error ? (
        <Alert
          type='error'
          showIcon
          message={result.error}
          action={
            <Space>
              <Button onClick={resetFilters}>重置筛选</Button>
              <Button onClick={result.retry}>重试</Button>
            </Space>
          }
        />
      ) : (
        <>
          {tab === 'esg' && Boolean(options?.categories?.length) && (
            <div
              className='iesg-category-navigation'
              aria-label={`${sectionTitle}分类`}
            >
              <Space wrap>
                {orderedCategories.map(value => (
                  <Button
                    key={value || 'all'}
                    type={category === value ? 'primary' : 'text'}
                    aria-pressed={category === value}
                    disabled={result.loading}
                    onClick={() => {
                      setCategory(value);
                      setPage(current => ({ ...current, pageNum: 1 }));
                    }}
                  >
                    {value}
                  </Button>
                ))}
              </Space>
            </div>
          )}
          <Table<MetricRow>
            rowKey={row =>
              JSON.stringify([Boolean(row.category), row.indicatorCode])
            }
            rowClassName={row => (row.category ? 'iesg-category-row' : '')}
            columns={columns}
            loading={result.loading || choosingCategory}
            style={{
              minHeight:
                result.loading && previousRowCount.current
                  ? 55 + previousRowCount.current * 54
                  : undefined,
            }}
            dataSource={
              choosingCategory
                ? []
                : orderedGroups.flatMap(([key, group]) => [
                    ...(tab === 'carbon' || !dimension
                      ? [
                          {
                            category: true,
                            indicatorCode: key,
                            name: group.title,
                            values: [],
                          },
                        ]
                      : []),
                    ...Array.from(group.rows.values()),
                  ])
            }
            locale={{
              emptyText:
                result.loading || choosingCategory ? null : (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description='当前条件下暂无指标数据，可调整分类、口径或期间。'
                  />
                ),
            }}
            pagination={false}
            size='middle'
            scroll={{ x: 360 + (options?.periods.length || 0) * 150 }}
          />
          {result.data && !choosingCategory && (
            <div className='iesg-metric-footer'>
              <span className='iesg-metric-hint'>
                数据口径：{marketLabel(result.data.marketCode || '')} ·
                点击指标旁的图标查看历史趋势
              </span>
              {visibleMetrics.total !== undefined && (
                <Pagination
                  className='iesg-metric-pagination'
                  current={page.pageNum}
                  pageSize={page.pageSize}
                  total={visibleMetrics.total}
                  showSizeChanger
                  pageSizeOptions={[20, 50, 100]}
                  showTotal={total => `共 ${total} 个指标`}
                  disabled={result.loading}
                  onChange={(pageNum, pageSize) => {
                    setPage({
                      pageNum: pageSize === page.pageSize ? pageNum : 1,
                      pageSize,
                    });
                  }}
                />
              )}
            </div>
          )}
        </>
      )}
      {history && (
        <MetricHistory
          companyId={companyId}
          tab={tab}
          metric={history}
          close={() => setHistory(undefined)}
        />
      )}
      <Modal
        title={text?.name || '披露内容'}
        open={Boolean(text)}
        onCancel={() => setText(undefined)}
        footer={null}
      >
        {text && (
          <>
            <Typography.Paragraph type='secondary'>
              {text.statisticalPeriod} · {marketLabel(text.marketCode)}
            </Typography.Paragraph>
            <div className='iesg-text'>{metricDisplay(text)}</div>
          </>
        )}
      </Modal>
    </Card>
  );
}

// Discover available dimensions with one paged indicator, never the full value set.
function EsgMetrics({ companyId }: { companyId: string }) {
  const load = useCallback(
    (signal: AbortSignal) =>
      getMetrics({ companyId, tab: 'esg', pageNum: 1, pageSize: 1 }, signal),
    [companyId],
  );
  const result = useIesgData(load);
  if (result.error)
    return (
      <Alert
        type='error'
        showIcon
        message={result.error}
        action={<Button onClick={result.retry}>重试</Button>}
      />
    );
  if (!result.data)
    return (
      <div className='iesg-loading'>
        <Spin />
      </div>
    );
  // Older deployments cannot filter dimensions; retain their paged table until upgraded.
  if (!result.data.dimensions)
    return <MetricSection companyId={companyId} tab='esg' />;
  const dimensions = [
    'E',
    'S',
    'G',
    ...result.data.dimensions.filter(value => !['E', 'S', 'G'].includes(value)),
  ];
  return (
    <>
      {dimensions.map(dimension =>
        result.data?.dimensions?.includes(dimension) ? (
          <MetricSection
            key={dimension}
            companyId={companyId}
            tab='esg'
            dimension={dimension}
          />
        ) : (
          <Card
            key={dimension}
            className='iesg-section iesg-indicator-section'
            title={
              <div className='iesg-section-heading'>
                <span className='iesg-eyebrow'>ESG / {dimension}</span>
                <h3>{dimensionLabel[dimension]}</h3>
              </div>
            }
          >
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={`暂无${dimensionLabel[dimension]}指标数据`}
            />
          </Card>
        ),
      )}
    </>
  );
}

export default function MetricsPanel({
  companyId,
  tab,
}: {
  companyId: string;
  tab: MetricTab;
}) {
  return tab === 'carbon' ? (
    <MetricSection key={companyId} companyId={companyId} tab={tab} />
  ) : (
    <EsgMetrics key={companyId} companyId={companyId} />
  );
}
