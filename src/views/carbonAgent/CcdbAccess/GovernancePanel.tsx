import {
  Alert,
  Button,
  Input,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tag,
} from 'antd';
import { useCallback, useEffect, useState } from 'react';

import { request } from '@/api/request';
import { Toast } from '@/utils/verifty';

import { renderCcdbTime } from './dateTime';

type Kind = 'grants' | 'keys' | 'shares' | 'audit' | 'usage';
type Row = Record<string, string | number | undefined>;
type Page = { rows: Row[]; total: number };
const fields: Record<Kind, [string, string][]> = {
  grants: [
    ['title', '应用'],
    ['clientId', 'Client ID'],
    ['subject', '用户 ID'],
    ['authMethod', '授权方式'],
    ['scopes', '权限'],
    ['status', '状态'],
    ['createTime', '授权时间'],
    ['lastUsedAt', '最近使用'],
    ['revokedAt', '撤销时间'],
  ],
  keys: [
    ['title', '名称'],
    ['keyId', 'Key ID'],
    ['subject', '用户 ID'],
    ['purpose', '用途'],
    ['status', '状态'],
    ['createTime', '创建时间'],
    ['lastUsedAt', '最近使用'],
    ['expireAt', '到期时间'],
  ],
  shares: [
    ['title', '因子 ID'],
    ['shareId', '分享 ID'],
    ['subject', '邀请人 ID'],
    ['status', '状态'],
    ['openedCount', '打开次数'],
    ['registeredCount', '注册人数'],
    ['createTime', '创建时间'],
  ],
  audit: [
    ['requestId', '请求 ID'],
    ['title', '事件'],
    ['subject', '用户 / 凭证主体'],
    ['resourceCode', '资源'],
    ['clientId', 'Client ID'],
    ['keyId', 'Key ID'],
    ['resultCode', '状态码'],
    ['costMs', '耗时 ms'],
    ['resultCount', '结果数'],
    ['createTime', '时间'],
  ],
  usage: [
    ['createTime', '日期'],
    ['title', '资源'],
    ['authType', '认证方式'],
    ['subject', '主体'],
    ['requestCount', '请求数'],
    ['successCount', '成功数'],
    ['rejectCount', '拒绝数'],
    ['resultCount', '结果数'],
  ],
};
const tips: Record<Kind, string> = {
  grants:
    '撤销会使该授权的访问令牌和刷新令牌失效。重新使用必须由原应用重新发起授权。',
  keys: '这里只展示 CCDB Key 元数据。完整 Key 仅在 Carbon Agent 创建或重置成功时展示，请用户及时保存；列表不提供再次查看。旧 Key 不受本页影响。',
  shares:
    '注册人数来自已落库的邀请关系；双方各 200 积分与发奖状态可在“好友邀请数据”中查看。',
  audit:
    '仅记录必要的访问元数据，不记录 Token、完整 Key、设备码或查询正文。数据异步入库，可能延迟数秒。',
  usage:
    '统计用于观察调用情况；实时限额以 Redis 计数为准，同一用户跨多个 Key 和 OAuth 授权共享用户级额度。',
};

export function GovernancePanel({ kind }: { kind: Kind }) {
  const [data, setData] = useState<Page>({ rows: [], total: 0 });
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await request<{ data: Page }>({
        method: 'get',
        url: `/agentCcdbAccess/records/${kind}`,
        params: { pageNum: page, pageSize: 20, keyword },
      });
      setData(response.data.data);
    } catch {
      setError('数据加载失败，请重试');
    } finally {
      setLoading(false);
    }
  }, [kind, keyword, page]);
  useEffect(() => {
    load();
  }, [load]);

  const revoke = async (grantId: string) => {
    try {
      await request({
        method: 'post',
        url: `/agentCcdbAccess/grants/${encodeURIComponent(grantId)}/revoke`,
      });
      Toast('success', '授权已撤销');
      await load();
    } catch {
      Toast('error', '撤销失败，请重试');
    }
  };
  const columns = fields[kind].map(([key, label]) => ({
    title: label,
    dataIndex: key,
    width: key.toLowerCase().includes('time') || key.endsWith('At') ? 185 : 160,
    render: (value: Row[string]) => {
      if (key === 'createTime' || key.endsWith('At'))
        return renderCcdbTime(value, kind === 'usage');
      if (key === 'status')
        return (
          <Tag>
            {value === 1 || value === 'ACTIVE' ? '已开启' : '已停用 / 撤销'}
          </Tag>
        );
      return value === undefined || value === null || value === ''
        ? '—'
        : String(value);
    },
  }));
  return (
    <div>
      <Alert
        type='info'
        showIcon
        message={tips[kind]}
        style={{ marginBottom: 16 }}
      />
      {error ? (
        <Alert
          type='error'
          showIcon
          message={error}
          style={{ marginBottom: 16 }}
        />
      ) : null}
      <Space
        style={{
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <Input.Search
          aria-label='搜索名称或用户 ID'
          placeholder='搜索名称 / 用户 ID'
          allowClear
          maxLength={128}
          onSearch={value => {
            setKeyword(value);
            setPage(1);
          }}
          style={{ width: 280 }}
        />
        <Button onClick={load} loading={loading}>
          刷新
        </Button>
      </Space>
      <Table<Row>
        rowKey='id'
        loading={loading}
        dataSource={data.rows}
        scroll={{ x: 'max-content' }}
        pagination={{
          current: page,
          pageSize: 20,
          total: data.total,
          showSizeChanger: false,
          onChange: setPage,
        }}
        columns={
          kind === 'grants'
            ? [
                ...columns,
                {
                  title: '操作',
                  key: 'action',
                  width: 110,
                  fixed: 'right',
                  render: (_, row) =>
                    row.status === 'ACTIVE' ? (
                      <Popconfirm
                        title='确认撤销该授权？'
                        description='原应用需重新发起授权，不能恢复旧令牌。'
                        onConfirm={() => revoke(String(row.grantId))}
                      >
                        <Button type='link' danger>
                          撤销授权
                        </Button>
                      </Popconfirm>
                    ) : (
                      '—'
                    ),
                },
              ]
            : columns
        }
      />
    </div>
  );
}

const featureNames: Record<string, string> = {
  'oauth.enabled': 'OAuth 授权总开关',
  'oauth.device.enabled': '设备码授权',
  'ccdb.externalV1.enabled': 'CCDB v1 接口',
  'ccdb.apiKey.enabled': 'CCDB API Key 创建',
  'ccdb.factorLanding.enabled': '匿名因子落地页',
  'ccdb.factorShare.enabled': '因子分享',
};
export function FeaturePanel() {
  const [features, setFeatures] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try {
      const res = await request<{ data: Record<string, boolean> }>({
        method: 'get',
        url: '/agentCcdbAccess/features',
      });
      setFeatures(res.data.data);
    } catch {
      setError('开关加载失败，请检查权限或数据库迁移');
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const update = async (key: string) => {
    setBusy(key);
    try {
      const res = await request<{ data: Record<string, boolean> }>({
        method: 'post',
        url: '/agentCcdbAccess/features',
        params: { key, enabled: !features[key] },
      });
      setFeatures(res.data.data);
      Toast('success', '开关已更新');
    } catch {
      Toast('error', '更新失败');
    } finally {
      setBusy('');
    }
  };
  return (
    <div>
      <Alert
        showIcon
        message='开关只控制本期新增入口，旧接口继续可用。关闭 OAuth 为临时停服；永久撤销请使用授权管理。上线前先完成客户端登记和访问策略配置。'
        style={{ marginBottom: 16 }}
      />
      {error ? (
        <Alert
          type='error'
          message={error}
          action={<Button onClick={load}>重试</Button>}
        />
      ) : null}
      <Table
        rowKey='key'
        pagination={false}
        dataSource={Object.entries(features).map(([key, enabled]) => ({
          key,
          enabled,
        }))}
        columns={[
          {
            title: '功能',
            dataIndex: 'key',
            render: key => featureNames[key] || key,
          },
          {
            title: '状态',
            dataIndex: 'enabled',
            render: value => (value ? '已开放' : '未开放'),
          },
          {
            title: '操作',
            render: (_, row) => (
              <Popconfirm
                title={`确认${row.enabled ? '关闭' : '开放'}${
                  featureNames[row.key]
                }？`}
                onConfirm={() => update(row.key)}
              >
                <Switch
                  aria-label={featureNames[row.key]}
                  checked={row.enabled}
                  loading={busy === row.key}
                />
              </Popconfirm>
            ),
          },
        ]}
      />
    </div>
  );
}
