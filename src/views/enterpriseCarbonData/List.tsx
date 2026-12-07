import {
  Alert,
  Button,
  Card,
  Input,
  Empty,
  Grid,
  Select,
  Space,
  Table,
  Typography,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { getCompanies, getIndustries, serializeParams } from './service';
import { Company } from './types';
import { useIesgData } from './useIesgData';
import { display } from './utils';

import './style.less';

const positiveInt = (raw: string | null, fallback: number, max: number) => {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 && value <= max
    ? value
    : fallback;
};

export default function EnterpriseCarbonDataList() {
  const screens = Grid.useBreakpoint();
  const history = useHistory();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const keyword = query.get('keyword') || '';
  const industry = query.get('industry') || undefined;
  const pageNum = positiveInt(query.get('pageNum'), 1, 2147483647);
  const pageSize = positiveInt(query.get('pageSize'), 20, 100);
  const [input, setInput] = useState(keyword);
  useEffect(() => setInput(keyword), [keyword]);
  const load = useCallback(
    (signal: AbortSignal) =>
      getCompanies({ keyword, industry, pageNum, pageSize }, signal),
    [keyword, industry, pageNum, pageSize],
  );
  const result = useIesgData(load);
  const industries = useIesgData(getIndustries);
  const update = (values: {
    keyword?: string;
    industry?: string;
    pageNum?: number;
    pageSize?: number;
  }) => {
    history.push({
      pathname: location.pathname,
      search: serializeParams({
        keyword,
        industry,
        pageNum,
        pageSize,
        ...values,
      }),
    });
  };

  return (
    <div className='iesg-page'>
      <div className='iesg-list-heading'>
        <Typography.Title level={3}>企业碳数据</Typography.Title>
        <Button onClick={() => history.push('/enterpriseCarbonData/overview')}>
          数据概览
        </Button>
      </div>
      <Typography.Paragraph type='secondary'>
        查询企业披露的碳排放与 ESG 数据，查看历年指标及报告。
      </Typography.Paragraph>
      <Card>
        <Space wrap className='iesg-toolbar'>
          <Input.Search
            aria-label='搜索企业'
            placeholder='企业名称、简称、信用代码或证券代码'
            value={input}
            maxLength={256}
            allowClear
            onChange={event => setInput(event.target.value)}
            onSearch={() => update({ keyword: input.trim(), pageNum: 1 })}
            className='iesg-company-search'
            enterButton='搜索'
          />
          <Select
            aria-label='所属行业'
            placeholder='全部行业'
            allowClear
            showSearch
            value={industry}
            loading={industries.loading}
            options={industries.data?.map(value => ({ label: value, value }))}
            style={{ width: 220 }}
            onChange={value => update({ industry: value, pageNum: 1 })}
          />
          <Button
            onClick={() => {
              setInput('');
              update({ keyword: '', industry: undefined, pageNum: 1 });
            }}
          >
            重置
          </Button>
        </Space>
        {!result.loading && !result.error && (
          <Typography.Paragraph type='secondary'>
            {keyword || industry ? '筛选结果' : '全部企业'}：
            {result.data?.total || 0} 家
          </Typography.Paragraph>
        )}
        {industries.error && (
          <Alert
            type='warning'
            showIcon
            message={industries.error}
            action={<Button onClick={industries.retry}>重试行业选项</Button>}
          />
        )}
        {result.error ? (
          <Alert
            type='error'
            showIcon
            message={result.error}
            action={<Button onClick={result.retry}>重试</Button>}
          />
        ) : (
          <Table<Company>
            rowKey='companyId'
            loading={result.loading}
            dataSource={result.data?.records || []}
            scroll={{ x: 1450 }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description='未找到符合条件的企业，请调整搜索条件。'
                />
              ),
            }}
            pagination={{
              current: pageNum,
              pageSize,
              total: result.data?.total || 0,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50', '100'],
              showTotal: total => `共 ${total} 家企业`,
              onChange: (page, size) =>
                update({
                  pageNum: size === pageSize ? page : 1,
                  pageSize: size,
                }),
            }}
            columns={[
              {
                title: '企业名称',
                dataIndex: 'name',
                width: 300,
                fixed: screens.md ? 'left' : undefined,
                render: (name: string, row) => (
                  <>
                    <Button
                      type='link'
                      className='iesg-company-link'
                      onClick={() =>
                        history.push(
                          `/enterpriseCarbonData/detail?${serializeParams({
                            companyId: row.companyId,
                            returnSearch: location.search,
                          })}`,
                        )
                      }
                    >
                      {name}
                    </Button>
                    <div className='iesg-muted'>
                      {display(row.registeredRegion)}
                    </div>
                  </>
                ),
              },
              {
                title: '统一社会信用代码',
                dataIndex: 'unifiedSocialCreditCode',
                width: 200,
                render: display,
              },
              {
                title: '法定代表人',
                dataIndex: 'legalRepresentative',
                render: display,
              },
              { title: '登记状态', dataIndex: 'companyState', render: display },
              {
                title: '企业类型',
                dataIndex: 'companyType',
                width: 200,
                render: display,
              },
              {
                title: '成立日期',
                dataIndex: 'foundationDate',
                width: 120,
                render: display,
              },
              {
                title: '所属行业',
                dataIndex: 'industryCategory',
                width: 180,
                render: display,
              },
            ]}
          />
        )}
      </Card>
    </div>
  );
}
