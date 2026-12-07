import {
  Alert,
  Button,
  Descriptions,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
} from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';

import { request } from '@/api/request';

import { renderCcdbTime } from './dateTime';

const eventNames: Record<string, string> = {
  CLIENT_REGISTERED: '客户端注册',
  AUTHORIZATION_STARTED: '发起授权',
  CONSENT_APPROVED: '同意授权',
  CONSENT_DENIED: '拒绝授权',
  INITIAL_TOKEN_ISSUED: '初次签发令牌',
  TOKEN_EXCHANGE_FAILED: '换取令牌失败',
  GRANT_REVOKED: '撤销授权',
  CLIENT_DISABLED: '停用客户端',
  CLIENT_ENABLED: '启用客户端',
};
const authMethodNames: Record<string, string> = {
  AUTHORIZATION_CODE: '授权码 + PKCE',
  DEVICE_CODE: '设备码',
};
type EventRow = {
  eventId: string;
  eventType: string;
  clientId: string;
  clientName?: string;
  registrationSource?: string;
  userId?: string | number;
  agentBaseCompanyId?: string | number;
  flowId?: string;
  grantId?: string;
  authMethod?: string;
  scopes?: string;
  resourceUri?: string;
  reasonCode?: string;
  actorType?: string;
  actorId?: string | number;
  occurredAt: string;
};
type EventPage = { rows: EventRow[]; total: number; recordingEnabled: boolean };
type Summary = Record<string, string | number | boolean>;
const summaryFields = [
  ['approvedCount', '授权次数'],
  ['authorizedUsers', '授权用户'],
  ['deniedCount', '拒绝次数'],
  ['tokenIssuedCount', '初次签发'],
  ['revokedCount', '撤销次数'],
];

export default function OAuthEventsPanel() {
  const [page, setPage] = useState(1);
  const [days, setDays] = useState(7);
  const [clientId, setClientId] = useState('');
  const [userId, setUserId] = useState('');
  const [eventType, setEventType] = useState('');
  const [data, setData] = useState<EventPage>({
    rows: [],
    total: 0,
    recordingEnabled: false,
  });
  const [summary, setSummary] = useState<Summary>({});
  const [detail, setDetail] = useState<EventRow>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const sequence = useRef(0);

  const load = useCallback(async () => {
    sequence.current += 1;
    const { current } = sequence;
    setLoading(true);
    setError('');
    const to = new Date();
    const params = {
      from: new Date(to.getTime() - days * 86400000).toISOString(),
      to: to.toISOString(),
      clientId: clientId || undefined,
      userId: userId || undefined,
    };
    try {
      const [rows, stats] = await Promise.all([
        request<{ data: EventPage }>({
          method: 'get',
          url: '/agentCcdbAccess/oauth/events',
          params: {
            ...params,
            eventType: eventType || undefined,
            pageNum: page,
            pageSize: 20,
          },
        }),
        request<{ data: Summary }>({
          method: 'get',
          url: '/agentCcdbAccess/oauth/events/summary',
          params,
        }),
      ]);
      if (current !== sequence.current) return;
      setData(rows.data.data);
      setSummary(stats.data.data);
    } catch {
      if (current === sequence.current)
        setError('授权记录加载失败，请检查读权限、服务发布和数据库迁移后重试');
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [clientId, days, eventType, page, userId]);

  useEffect(() => {
    load();
    return () => {
      sequence.current += 1;
    };
  }, [load]);

  return (
    <div>
      <Alert
        showIcon
        type='info'
        message='仅统计授权事件记录上线后的数据。重复请求不重复计数，刷新令牌不计授权次数；初次签发不代表客户端已实际调用成功。'
        style={{ marginBottom: 16 }}
      />
      {error && (
        <Alert
          type='error'
          showIcon
          message={error}
          style={{ marginBottom: 16 }}
        />
      )}
      {!error && !loading && !data.recordingEnabled && (
        <Alert
          type='warning'
          showIcon
          message='当前授权事件记录开关未开启，历史数据仍可查看。'
          style={{ marginBottom: 16 }}
        />
      )}
      <Space size={32} wrap style={{ marginBottom: 20 }}>
        {summaryFields.map(([key, label]) => (
          <div key={key}>
            <div>{label}</div>
            <strong style={{ fontSize: 24 }}>
              {error ? '—' : String(summary[key] ?? 0)}
            </strong>
          </div>
        ))}
      </Space>
      <Space wrap style={{ display: 'flex', marginBottom: 16 }}>
        <Select
          aria-label='时间范围'
          value={days}
          options={[7, 30, 90].map(value => ({
            value,
            label: `最近 ${value} 天`,
          }))}
          onChange={value => {
            setDays(value);
            setPage(1);
          }}
          style={{ width: 140 }}
        />
        <Input.Search
          placeholder='精确 Client ID'
          aria-label='Client ID'
          maxLength={64}
          allowClear
          onSearch={value => {
            setClientId(value.trim());
            setPage(1);
          }}
          style={{ width: 240 }}
        />
        <Input.Search
          placeholder='精确用户 ID'
          aria-label='用户 ID'
          maxLength={20}
          allowClear
          onSearch={value => {
            if (value && !/^\d+$/.test(value.trim())) {
              setError('用户 ID 只能包含数字');
              return;
            }
            setUserId(value.trim());
            setPage(1);
          }}
          style={{ width: 200 }}
        />
        <Select
          aria-label='事件类型'
          value={eventType}
          options={[
            { value: '', label: '全部事件' },
            ...Object.entries(eventNames).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
          onChange={value => {
            setEventType(value);
            setPage(1);
          }}
          style={{ width: 170 }}
        />
        <Button onClick={load} loading={loading}>
          刷新
        </Button>
      </Space>
      <Table<EventRow>
        rowKey='eventId'
        loading={loading}
        dataSource={error ? [] : data.rows}
        scroll={{ x: 1200 }}
        pagination={{
          current: page,
          pageSize: 20,
          total: data.total,
          showSizeChanger: false,
          onChange: setPage,
        }}
        columns={[
          {
            title: '时间',
            dataIndex: 'occurredAt',
            width: 185,
            render: value => renderCcdbTime(value),
          },
          {
            title: '应用',
            dataIndex: 'clientName',
            width: 240,
            ellipsis: true,
            render: (value, row) => (
              <div>
                {value || '—'}
                <div style={{ color: '#777', fontSize: 12 }}>
                  {row.clientId}
                </div>
              </div>
            ),
          },
          {
            title: '用户 ID',
            dataIndex: 'userId',
            width: 175,
            render: value => value ?? '—',
          },
          {
            title: '组织 ID',
            dataIndex: 'agentBaseCompanyId',
            width: 175,
            render: value => value ?? '—',
          },
          {
            title: '授权方式',
            dataIndex: 'authMethod',
            width: 145,
            render: (value: string) => authMethodNames[value] || '—',
          },
          {
            title: '事件',
            dataIndex: 'eventType',
            width: 160,
            render: (value: string) => <Tag>{eventNames[value] || value}</Tag>,
          },
          {
            title: '操作',
            width: 90,
            fixed: 'right',
            render: (_, row) => (
              <Button type='link' onClick={() => setDetail(row)}>
                详情
              </Button>
            ),
          },
        ]}
      />
      <Modal
        title='授权事件详情'
        open={!!detail}
        onCancel={() => setDetail(undefined)}
        footer={null}
        width={760}
      >
        {detail && (
          <Descriptions column={1} bordered size='small'>
            {[
              ['事件 ID', detail.eventId],
              ['事件', eventNames[detail.eventType]],
              ['Client ID', detail.clientId],
              ['注册来源', detail.registrationSource],
              ['流程 ID', detail.flowId],
              ['Grant ID', detail.grantId],
              ['权限', detail.scopes],
              ['资源', detail.resourceUri],
              ['操作方', detail.actorType],
              ['操作人', detail.actorId],
              ['原因', detail.reasonCode],
              ['时间', detail.occurredAt],
            ].map(([label, value]) => (
              <Descriptions.Item key={label} label={label}>
                {label === '时间' ? (
                  renderCcdbTime(value)
                ) : (
                  <span style={{ overflowWrap: 'anywhere' }}>
                    {value ?? '—'}
                  </span>
                )}
              </Descriptions.Item>
            ))}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
