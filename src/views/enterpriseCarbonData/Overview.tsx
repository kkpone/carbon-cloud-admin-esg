import { Column } from '@components/Charts';
import {
  ArrowRightOutlined,
  ApartmentOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Avatar,
  Tooltip,
  Button,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Select,
  Skeleton,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useCallback, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { getOverview, serializeParams } from './service';
import { OverviewRecentCompany } from './types';
import { useIesgData } from './useIesgData';
import { display, localDate, localTime } from './utils';

import './overview.less';

export default function EnterpriseCarbonDataOverview() {
  const history = useHistory();
  const location = useLocation();
  const requestedDays = Number(
    new URLSearchParams(location.search).get('days'),
  );
  const days = [7, 30, 90].includes(requestedDays) ? requestedDays : 7;
  const [industryLimit, setIndustryLimit] = useState(6);
  const load = useCallback(
    (signal: AbortSignal) => getOverview(days, signal),
    [days],
  );
  const result = useIesgData(load);
  const { data } = result;
  const companies = (industry?: string) =>
    history.push({
      pathname: '/enterpriseCarbonData/list',
      search: serializeParams({ industry, pageNum: 1, pageSize: 20 }),
    });
  const chart = (data?.trend || []).flatMap(row => [
    { date: row.date, value: row.companies, type: '新增企业' },
    { date: row.date, value: row.reports, type: '新增源文件' },
  ]);
  const hasGrowth = chart.some(row => row.value > 0);
  const industries = industryLimit
    ? data?.industries.slice(0, industryLimit)
    : data?.industries;
  return (
    <div className='iesg-overview-page'>
      <header className='iesg-overview-header'>
        <div>
          <Typography.Title level={3}>数据概览</Typography.Title>
          <Typography.Paragraph type='secondary'>
            集中监控企业碳数据规模、采集进度与更新状态。
          </Typography.Paragraph>
        </div>
        <Space wrap>
          <Button
            icon={<ReloadOutlined />}
            onClick={result.retry}
            loading={result.loading}
          >
            刷新数据
          </Button>
          <Button type='primary' onClick={() => companies()}>
            查看企业列表 <ArrowRightOutlined />
          </Button>
        </Space>
      </header>
      {result.error ? (
        <Alert
          type='error'
          showIcon
          message='数据概览加载失败'
          description={result.error}
          action={<Button onClick={result.retry}>重试</Button>}
        />
      ) : null}
      {result.loading ? (
        <Card>
          <Skeleton active paragraph={{ rows: 8 }} />
        </Card>
      ) : null}
      {data && (
        <>
          <Row gutter={[20, 20]} className='iesg-overview-stats'>
            <Col xs={24} md={8}>
              <Card className='iesg-stat-card iesg-stat-company'>
                <div className='iesg-stat-content'>
                  <span className='iesg-stat-icon'>
                    <ApartmentOutlined />
                  </span>
                  <div>
                    <Statistic
                      title='企业总数'
                      value={data.counts.companyTotal}
                    />
                    <Typography.Text type='secondary'>
                      +{data.counts.newCompanies.toLocaleString()} 近{' '}
                      {data.days} 天
                    </Typography.Text>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card className='iesg-stat-card iesg-stat-report'>
                <div className='iesg-stat-content'>
                  <span className='iesg-stat-icon'>
                    <FileTextOutlined />
                  </span>
                  <div>
                    <Statistic
                      title='披露源文件'
                      value={data.counts.reportTotal}
                    />
                    <Typography.Text type='secondary'>
                      +{data.counts.newReports.toLocaleString()} 近 {data.days}{' '}
                      天
                    </Typography.Text>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card className='iesg-stat-card iesg-stat-complete'>
                <div className='iesg-stat-content'>
                  <span className='iesg-stat-icon'>
                    <CheckCircleOutlined />
                  </span>
                  <div>
                    <Statistic
                      title='详情采集完成'
                      value={data.counts.detailCompleteTotal}
                    />
                    <Typography.Text type='secondary'>
                      已完成详情采集的企业
                    </Typography.Text>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
          <Card
            className='iesg-overview-section'
            title={
              <div className='iesg-overview-card-title'>
                <strong>企业库增长趋势</strong>
                <span>近 {days} 天新增企业与源文件入库情况</span>
              </div>
            }
            extra={
              <Select
                aria-label='统计范围'
                value={days}
                options={[7, 30, 90].map(value => ({
                  value,
                  label: `近 ${value} 天`,
                }))}
                onChange={value =>
                  history.replace({
                    pathname: location.pathname,
                    search: serializeParams({ days: value }),
                  })
                }
              />
            }
          >
            {hasGrowth ? (
              <Column
                data={chart}
                xField='date'
                yField='value'
                seriesField='type'
                isGroup
                height={280}
                color={['#52a987', '#8a9fe6']}
                legend={{ position: 'top-right' }}
                columnStyle={{ radius: [4, 4, 0, 0] }}
                maxColumnWidth={24}
                xAxis={{
                  label: {
                    formatter: value =>
                      value === data.trend[data.trend.length - 1]?.date
                        ? '今天'
                        : value.slice(5),
                    autoRotate: false,
                    autoHide: true,
                  },
                }}
                yAxis={{
                  min: 0,
                  minTickInterval: 1,
                  label: null,
                  grid: { line: { style: { stroke: '#f0f3f1' } } },
                }}
                tooltip={{ showTitle: true }}
                animation={false}
              />
            ) : (
              <Empty description={`近 ${days} 天暂无新增企业与源文件`} />
            )}
          </Card>
          <Card
            className='iesg-overview-section'
            title={
              <div className='iesg-overview-card-title'>
                <strong>行业分布</strong>
                <span>当前已归档企业的行业结构</span>
              </div>
            }
            extra={
              <Select
                aria-label='行业展示范围'
                value={industryLimit}
                onChange={setIndustryLimit}
                options={[
                  { value: 6, label: '前 6 个行业' },
                  { value: 0, label: '全部行业' },
                ]}
              />
            }
          >
            {industries?.length ? (
              <div className='iesg-industry-distribution'>
                {industries.map(row => (
                  <div
                    key={JSON.stringify(row.industry)}
                    className='iesg-industry-row'
                  >
                    {row.industry ? (
                      <Button
                        type='link'
                        className='iesg-industry-link'
                        onClick={() => companies(row.industry!)}
                      >
                        {row.industry}
                      </Button>
                    ) : (
                      <span className='iesg-industry-unknown'>未分类</span>
                    )}
                    <Progress
                      percent={
                        data.counts.companyTotal
                          ? (row.count / data.counts.companyTotal) * 100
                          : 0
                      }
                      showInfo={false}
                      strokeColor='#58ac89'
                      trailColor='#eef2ef'
                    />
                    <span className='iesg-industry-count'>
                      {row.count.toLocaleString()} <small>家</small>
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <Empty description='暂无行业数据' />
            )}
            {Boolean(industryLimit) &&
              data.industries.length > industryLimit && (
                <Typography.Paragraph
                  type='secondary'
                  className='iesg-overview-note'
                >
                  共 {data.industries.length} 个行业，当前展示前 {industryLimit}{' '}
                  个
                </Typography.Paragraph>
              )}
          </Card>
          <Card
            className='iesg-overview-section iesg-overview-recent'
            title={
              <div className='iesg-overview-card-title'>
                <strong>最近更新企业</strong>
                <span>优先展示档案发生变化的企业</span>
              </div>
            }
            extra={
              <Button type='link' onClick={() => companies()}>
                全部企业 <ArrowRightOutlined />
              </Button>
            }
          >
            <Table<OverviewRecentCompany>
              rowKey='companyId'
              dataSource={data.recentCompanies}
              pagination={false}
              scroll={{ x: 900 }}
              locale={{ emptyText: '暂无更新企业' }}
              columns={[
                {
                  title: '企业',
                  dataIndex: 'name',
                  width: 300,
                  render: (name: string, row) => (
                    <Button
                      type='link'
                      className='iesg-recent-company'
                      onClick={() =>
                        history.push({
                          pathname: '/enterpriseCarbonData/detail',
                          search: serializeParams({
                            companyId: row.companyId,
                            returnTo: 'overview',
                            returnSearch: location.search,
                          }),
                        })
                      }
                    >
                      <Avatar shape='square' size={34}>
                        {name.slice(0, 1)}
                      </Avatar>
                      <span>
                        {name}
                        {Boolean(row.securities?.length) && (
                          <small>
                            {row.securities?.map(item => item.code).join(' / ')}
                          </small>
                        )}
                      </span>
                    </Button>
                  ),
                },
                {
                  title: '行业',
                  dataIndex: 'industry',
                  width: 180,
                  render: display,
                },
                {
                  title: '详情采集',
                  dataIndex: 'detailComplete',
                  width: 140,
                  render: (complete: boolean) => (
                    <Tag color={complete ? 'success' : 'default'}>
                      {complete ? '已完成' : '暂无完成标记'}
                    </Tag>
                  ),
                },
                {
                  title: '源文件',
                  dataIndex: 'reportCount',
                  width: 110,
                  render: (count: number) => `${count.toLocaleString()} 份`,
                },
                {
                  title: '最近更新',
                  dataIndex: 'sourceUpdatedAt',
                  width: 190,
                  render: (value: string | null) => (
                    <Tooltip title={localTime(value)}>
                      {localDate(value)}
                    </Tooltip>
                  ),
                },
              ]}
            />
          </Card>
          <Typography.Paragraph type='secondary' className='iesg-overview-note'>
            源文件仅统计 ESG 候选报告；新增数量按首次发现时间（{data.timeZone}
            ）统计，不代表披露时间。采集完成不代表完整披露或质量评级。数据更新于：
            {localTime(data.generatedAt)}。
          </Typography.Paragraph>
        </>
      )}
    </div>
  );
}
