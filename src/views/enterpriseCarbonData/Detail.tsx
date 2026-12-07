import { ArrowLeftOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Collapse,
  Descriptions,
  Grid,
  Popover,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import { useCallback, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import MetricsPanel from './MetricsPanel';
import { getCompany, getReports } from './service';
import { Report } from './types';
import { useIesgData } from './useIesgData';
import {
  capitalDisplay,
  display,
  formerNamesDisplay,
  localTime,
  safeHttpUrl,
} from './utils';

import './style.less';

function Reports({ companyId }: { companyId: string }) {
  const [page, setPage] = useState({ pageNum: 1, pageSize: 10 });
  const load = useCallback(
    (signal: AbortSignal) =>
      getReports(companyId, page.pageNum, page.pageSize, signal),
    [companyId, page.pageNum, page.pageSize],
  );
  const result = useIesgData(load);
  return (
    <Card
      title={
        <div className='iesg-section-heading'>
          <Space>
            <span>ESG 报告</span>
            <Badge
              count={result.data ? result.data.total : '—'}
              showZero
              overflowCount={99999}
            />
          </Space>
          <p>企业历年可持续发展与环境、社会及治理披露</p>
        </div>
      }
      className='iesg-section iesg-reports'
      extra={
        <Button
          icon={<ReloadOutlined />}
          onClick={result.retry}
          loading={result.loading}
        >
          刷新报告
        </Button>
      }
    >
      {result.error ? (
        <Alert
          type='error'
          showIcon
          message={result.error}
          action={<Button onClick={result.retry}>重试</Button>}
        />
      ) : (
        <>
          <Table<Report>
            rowKey='reportId'
            size='middle'
            loading={result.loading}
            dataSource={result.data?.records || []}
            scroll={{ x: 760 }}
            locale={{ emptyText: '暂无可展示的 ESG 报告' }}
            pagination={{
              current: page.pageNum,
              pageSize: page.pageSize,
              total: result.data?.total || 0,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50'],
              showTotal: total => `共 ${total} 份报告`,
              onChange: (pageNum, pageSize) =>
                setPage({
                  pageNum: pageSize === page.pageSize ? pageNum : 1,
                  pageSize,
                }),
            }}
            columns={[
              {
                title: '序号',
                width: 64,
                align: 'center',
                render: (_: unknown, __: Report, index: number) =>
                  (page.pageNum - 1) * page.pageSize + index + 1,
              },
              {
                title: '发布日期',
                dataIndex: 'disclosureDate',
                width: 120,
                align: 'center',
                render: (date: string, row) => (
                  <Tooltip
                    title={
                      row.reportYear ? `报告年度：${row.reportYear}` : undefined
                    }
                  >
                    {display(date)}
                  </Tooltip>
                ),
              },
              {
                title: '标题',
                dataIndex: 'title',
                render: (title: string, row) => {
                  const url = safeHttpUrl(row.linkUrl);
                  return url ? (
                    <a href={url} target='_blank' rel='noopener noreferrer'>
                      {display(title)}
                      {row.linkKind === 'source' ? '（查看来源）' : ''}
                    </a>
                  ) : (
                    <span>
                      {title}
                      <span className='iesg-muted'>（暂无有效链接）</span>
                    </span>
                  );
                },
              },
              {
                title: '类型',
                dataIndex: 'reportType',
                align: 'center',
                width: 130,
                render: display,
              },
              {
                title: '来源',
                dataIndex: 'source',
                align: 'center',
                width: 140,
                render: display,
              },
            ]}
          />
          <Typography.Paragraph type='secondary' className='iesg-report-note'>
            文件链接可能有有效期，过期后请刷新报告列表。
          </Typography.Paragraph>
        </>
      )}
    </Card>
  );
}

function CompanyContent({
  companyId,
  onBack,
  backLabel,
}: {
  companyId: string;
  onBack: () => void;
  backLabel: string;
}) {
  const screens = Grid.useBreakpoint();
  const location = useLocation();
  const history = useHistory();
  const selectedTab = new URLSearchParams(location.search).get('tab');
  const tab = selectedTab === 'esg' ? 'esg' : 'carbon';
  let basicColumns = 1;
  if (screens.sm) basicColumns = 2;
  if (screens.lg) basicColumns = 3;
  const setTab = (value: string) => {
    const params = new URLSearchParams(location.search);
    params.set('tab', value);
    history.replace({ pathname: location.pathname, search: params.toString() });
  };
  const load = useCallback(
    (signal: AbortSignal) => getCompany(companyId, signal),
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
  const company = result.data;
  const capital = capitalDisplay(
    company.registeredCapital,
    company.registeredCapitalUnit,
  );
  const labels = Array.from(
    new Set(
      [
        company.companyState,
        ...company.labels.filter(
          label =>
            !company.companyState ||
            !company.companyState.startsWith(`${label}（`),
        ),
      ].filter(Boolean),
    ),
  );
  const visibleLabels = screens.sm ? 6 : 3;
  const sections = [
    {
      key: 'carbon',
      label: '碳排放',
      subtitle: '排放指标与历史趋势',
      code: 'CARBON',
      icon: (
        <span aria-hidden className='iesg-prototype-icon iesg-icon-cloud' />
      ),
      description: '查看企业已披露的温室气体排放指标及历年变化。',
    },
    {
      key: 'esg',
      label: 'ESG',
      subtitle: '环境、社会与治理',
      code: 'ESG',
      icon: (
        <span aria-hidden className='iesg-prototype-icon iesg-icon-scale' />
      ),
      description: '查看企业 ESG 报告及环境、社会和治理指标。',
    },
  ];
  const active = sections.find(section => section.key === tab)!;
  return (
    <>
      <header className='iesg-company-hero'>
        <Avatar shape='square' size={64}>
          {(company.shortName || company.name).slice(0, 2)}
        </Avatar>
        <div className='iesg-hero-content'>
          <Typography.Title level={2}>{company.name}</Typography.Title>
          <Space wrap size={[6, 8]}>
            {labels.slice(0, visibleLabels).map(label => (
              <Tag key={label}>{label}</Tag>
            ))}
            {labels.length > visibleLabels && (
              <Popover
                trigger='click'
                title='企业标签'
                content={
                  <Space wrap className='iesg-labels-popover'>
                    {labels.map(label => (
                      <Tag key={label}>{label}</Tag>
                    ))}
                  </Space>
                }
              >
                <Button ghost size='small' className='iesg-more-labels'>
                  更多标签 +{labels.length - visibleLabels}
                </Button>
              </Popover>
            )}
          </Space>
        </div>
        <Button
          ghost
          icon={<ArrowLeftOutlined />}
          className='iesg-detail-return'
          onClick={onBack}
        >
          {backLabel}
        </Button>
      </header>
      <Card className='iesg-section iesg-company-profile'>
        <Descriptions
          size='small'
          column={basicColumns}
          colon={false}
          className='iesg-basic'
        >
          <Descriptions.Item label='企业名称'>{company.name}</Descriptions.Item>
          <Descriptions.Item label='统一社会信用代码'>
            {display(company.unifiedSocialCreditCode)}
          </Descriptions.Item>
          <Descriptions.Item label='联系方式'>
            <Space wrap>
              <span>{display(company.phoneNumbers[0])}</span>
              {(company.phoneNumbers.length > 1 ||
                company.emailAddresses.length > 0) && (
                <Popover
                  trigger='click'
                  title='联系方式'
                  content={
                    <div className='iesg-contacts'>
                      <p>电话：{display(company.phoneNumbers.join('、'))}</p>
                      <p>邮箱：{display(company.emailAddresses.join('、'))}</p>
                    </div>
                  }
                >
                  <Button type='link' size='small'>
                    更多{' '}
                    {Math.max(0, company.phoneNumbers.length - 1) +
                      company.emailAddresses.length}
                  </Button>
                </Popover>
              )}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label='法定代表人'>
            {display(company.legalRepresentative)}
          </Descriptions.Item>
          <Descriptions.Item label='登记状态'>
            {display(company.companyState)}
          </Descriptions.Item>
          <Descriptions.Item label='成立日期'>
            {display(company.foundationDate)}
          </Descriptions.Item>
          <Descriptions.Item label='企业类型'>
            {display(company.companyType)}
          </Descriptions.Item>
          <Descriptions.Item label='注册资本'>{capital}</Descriptions.Item>
          <Descriptions.Item label='营业期限'>
            {display(company.businessTermStartDate)} 至{' '}
            {display(company.businessTermEndDate)}
          </Descriptions.Item>
          <Descriptions.Item label='曾用名'>
            {formerNamesDisplay(company.companyFormerName)}
          </Descriptions.Item>
          <Descriptions.Item label='所属行业'>
            {display(company.industryCategory)}
          </Descriptions.Item>
          <Descriptions.Item label='所属地区'>
            {display(company.registeredRegion)}
          </Descriptions.Item>
          <Descriptions.Item label='注册地址' span={basicColumns}>
            {display(company.registeredAddress)}
          </Descriptions.Item>
          <Descriptions.Item label='经营范围' span={basicColumns}>
            <Typography.Paragraph
              className='iesg-text'
              ellipsis={{ rows: 2, expandable: true, symbol: '展开' }}
            >
              {display(company.businessScope)}
            </Typography.Paragraph>
          </Descriptions.Item>
        </Descriptions>
        <Collapse
          ghost
          size='small'
          className='iesg-data-notes'
          items={[
            {
              key: 'source',
              label: (
                <span>
                  数据来源与完整性{' '}
                  <span className='iesg-muted'>
                    · 更新时间 {localTime(company.sourceUpdatedAt)}
                  </span>
                </span>
              ),
              children: (
                <>
                  <Typography.Paragraph type='secondary'>
                    证券信息：
                    {company.securities?.length
                      ? company.securities
                          .map(item => `${item.code} ${item.name || ''}`)
                          .join('、')
                      : '—'}
                    。 基础信息来源：已同步企业信息；
                    {company.detailComplete
                      ? '已有详情采集完成标记'
                      : '暂未取得详情采集完成标记'}
                    。
                  </Typography.Paragraph>
                  <Typography.Text type='secondary'>
                    采集完成标记不代表所有年份、指标和模块均有披露，缺失值不代表零。
                  </Typography.Text>
                </>
              ),
            },
          ]}
        />
      </Card>
      <Tabs
        className='iesg-dimension-tabs'
        tabPosition={screens.lg ? 'left' : 'top'}
        tabBarExtraContent={
          screens.lg
            ? { left: <span className='iesg-nav-title'>数据维度</span> }
            : undefined
        }
        activeKey={tab}
        onChange={setTab}
        items={sections.map(section => ({
          key: section.key,
          label: (
            <span className='iesg-dimension-label'>
              {section.icon}
              <span>
                <strong>{section.label}</strong>
                <small>{section.subtitle}</small>
              </span>
              <span
                aria-hidden
                className='iesg-prototype-icon iesg-icon-chevron-right iesg-nav-chevron'
              />
            </span>
          ),
          children:
            tab === section.key ? (
              <section className='iesg-data-panel'>
                <header className='iesg-panel-heading'>
                  <span className='iesg-eyebrow'>数据维度 / {active.code}</span>
                  <Typography.Title level={3}>
                    {active.label === 'ESG' ? 'ESG 表现' : active.label}
                  </Typography.Title>
                  <Typography.Paragraph type='secondary'>
                    {active.description}
                  </Typography.Paragraph>
                </header>
                <div className='iesg-panel-content'>
                  {tab === 'carbon' &&
                    !company.snapshotTypes.includes('environment') && (
                      <Alert
                        type='info'
                        showIcon
                        message='部分环境数据暂未提供，以下展示已有披露指标。'
                      />
                    )}
                  {tab === 'esg' &&
                    ['environment', 'social', 'governance'].some(
                      type => !company.snapshotTypes.includes(type),
                    ) && (
                      <Alert
                        type='info'
                        showIcon
                        message='部分 ESG 数据暂未提供，以下展示已有披露指标和报告。'
                      />
                    )}
                  {tab === 'carbon' && (
                    <MetricsPanel
                      key='carbon'
                      companyId={companyId}
                      tab='carbon'
                    />
                  )}
                  {tab === 'esg' && (
                    <>
                      <Reports companyId={companyId} />
                      <MetricsPanel key='esg' companyId={companyId} tab='esg' />
                    </>
                  )}
                </div>
              </section>
            ) : null,
        }))}
      />
    </>
  );
}

export default function EnterpriseCarbonDataDetail() {
  const location = useLocation();
  const history = useHistory();
  const query = new URLSearchParams(location.search);
  const companyId = query.get('companyId');
  const returnSearch = query.get('returnSearch') || '';
  const fromOverview = query.get('returnTo') === 'overview';
  const backLabel = fromOverview ? '返回概览' : '返回列表';
  const returnToList = () =>
    history.push({
      pathname: fromOverview
        ? '/enterpriseCarbonData/overview'
        : '/enterpriseCarbonData/list',
      search: returnSearch.startsWith('?') ? returnSearch : '',
    });
  return (
    <div className='iesg-page iesg-detail-page'>
      {companyId ? (
        <CompanyContent
          key={companyId}
          companyId={companyId}
          onBack={returnToList}
          backLabel={backLabel}
        />
      ) : (
        <Alert
          type='error'
          message='缺少企业 ID，请返回列表重新选择企业。'
          action={<Button onClick={returnToList}>{backLabel}</Button>}
        />
      )}
    </div>
  );
}
