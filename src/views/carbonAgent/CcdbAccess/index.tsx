import {
  ApiOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import {
  Button,
  Checkbox,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Space,
  Table,
  TableColumnsType,
  Tabs,
  Tag,
  Tooltip,
} from 'antd';
import { FC, useCallback, useEffect, useState } from 'react';

import { Toast } from '@/utils/verifty';

import { FeaturePanel, GovernancePanel } from './GovernancePanel';
import OAuthEventsPanel from './OAuthEventsPanel';
import { renderCcdbTime } from './dateTime';
import styles from './index.module.less';
import {
  deleteAccessPolicy,
  getAccessPolicies,
  getOAuthClientsPage,
  saveAccessPolicy,
  saveOAuthClient,
  updateAccessPolicyStatus,
  updateOAuthClientStatus,
} from './service';
import {
  AgentOAuthClientItem,
  AgentOAuthClientPayload,
  CcdbAccessPolicyItem,
  CcdbAccessPolicyPayload,
  OAuthClientStatus,
} from './type';

interface ClientFormValues
  extends Omit<AgentOAuthClientPayload, 'redirectUris'> {
  redirectUrisText?: string;
}

const CLIENT_STATUS_TEXT: Record<OAuthClientStatus, string> = {
  DRAFT: '待审核',
  ENABLED: '已启用',
  DISABLED: '已停用',
};

const SCOPE_TEXT: Record<string, string> = {
  'ccdb.factor.search': '查询排放因子',
  'ccdb.factor.read': '读取因子详情',
  offline_access: '长期访问',
};

const RESOURCE_OPTIONS = [
  { label: '因子检索', value: 'FACTOR_SEARCH' },
  { label: '因子详情', value: 'FACTOR_DETAIL' },
  { label: '因子分享', value: 'FACTOR_SHARE' },
  { label: '创建 API Key', value: 'API_KEY_CREATE' },
];

const AUTH_OPTIONS = [
  { label: '全部认证', value: 'ALL' },
  { label: 'OAuth', value: 'OAUTH' },
  { label: 'API Key', value: 'API_KEY' },
  { label: 'Agent 登录态', value: 'AGENT_SESSION' },
  { label: '匿名访问', value: 'ANONYMOUS' },
];

const SUBJECT_OPTIONS = [
  { label: '全局默认', value: 'GLOBAL' },
  { label: '渠道', value: 'CHANNEL' },
  { label: 'OAuth 客户端', value: 'OAUTH_CLIENT' },
  { label: 'API Key', value: 'API_KEY' },
  { label: '用户', value: 'USER' },
];

const clientInitialValues: ClientFormValues = {
  clientName: '',
  clientType: 'PUBLIC',
  channelType: 'CONNECTOR',
  grantTypes: ['authorization_code', 'refresh_token'],
  allowedScopes: ['ccdb.factor.search', 'ccdb.factor.read', 'offline_access'],
  deviceCodeEnabled: false,
  status: 'DRAFT',
  redirectUrisText: '',
};

const policyInitialValues: CcdbAccessPolicyPayload = {
  policyCode: '',
  policyName: '',
  resourceCode: 'FACTOR_SEARCH',
  authType: 'ALL',
  subjectType: 'GLOBAL',
  subjectId: '',
  priority: 0,
  qpsLimit: 5,
  burstCapacity: 10,
  dailyLimit: 100,
  maxResults: 10,
  minQueryLength: 2,
  maxQueryLength: 200,
  counterDimensions: 'CREDENTIAL,USER',
  hardCap: 0,
  status: 1,
};

const isFormValidateError = (error: unknown) =>
  typeof error === 'object' && error !== null && 'errorFields' in error;

const getClientStatusClass = (status: OAuthClientStatus) => {
  if (status === 'ENABLED') return styles.statusEnabled;
  if (status === 'DISABLED') return styles.statusDisabled;
  return styles.statusDraft;
};

const CcdbAccess: FC = () => {
  const [clientForm] = Form.useForm<ClientFormValues>();
  const [policyForm] = Form.useForm<CcdbAccessPolicyPayload>();
  const [clients, setClients] = useState<AgentOAuthClientItem[]>([]);
  const [clientPage, setClientPage] = useState(1);
  const [clientTotal, setClientTotal] = useState(0);
  const [clientSource, setClientSource] = useState('');
  const [policies, setPolicies] = useState<CcdbAccessPolicyItem[]>([]);
  const [clientLoading, setClientLoading] = useState(false);
  const [policyLoading, setPolicyLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clientOpen, setClientOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<AgentOAuthClientItem>();
  const [editingPolicy, setEditingPolicy] = useState<CcdbAccessPolicyItem>();

  const loadClients = useCallback(async () => {
    setClientLoading(true);
    try {
      const { data } = await getOAuthClientsPage({
        pageNum: clientPage,
        pageSize: 20,
        source: clientSource,
      });
      setClients(data.data.rows || []);
      setClientTotal(data.data.total || 0);
    } catch {
      Toast('error', 'OAuth 客户端加载失败');
    } finally {
      setClientLoading(false);
    }
  }, [clientPage, clientSource]);

  const loadPolicies = useCallback(async () => {
    setPolicyLoading(true);
    try {
      const { data } = await getAccessPolicies();
      setPolicies(data.data || []);
    } catch {
      Toast('error', '访问策略加载失败');
    } finally {
      setPolicyLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClients();
    loadPolicies();
  }, [loadClients, loadPolicies]);

  const openCreateClient = () => {
    setEditingClient(undefined);
    clientForm.resetFields();
    clientForm.setFieldsValue(clientInitialValues);
    setClientOpen(true);
  };

  const openEditClient = (record: AgentOAuthClientItem) => {
    setEditingClient(record);
    clientForm.resetFields();
    clientForm.setFieldsValue({
      ...record,
      redirectUrisText: (record.redirectUris || []).join('\n'),
    });
    setClientOpen(true);
  };

  const submitClient = async () => {
    try {
      const values = await clientForm.validateFields();
      const redirectUris = (values.redirectUrisText || '')
        .split(/\r?\n/)
        .map(item => item.trim())
        .filter(Boolean);
      setSaving(true);
      await saveOAuthClient({
        ...values,
        id: editingClient?.id,
        clientId: editingClient?.clientId || values.clientId,
        redirectUris,
      });
      Toast('success', editingClient ? '客户端已更新' : '客户端已创建');
      setClientOpen(false);
      await loadClients();
    } catch (error) {
      if (!isFormValidateError(error)) Toast('error', '客户端保存失败');
    } finally {
      setSaving(false);
    }
  };

  const changeClientStatus = async (
    record: AgentOAuthClientItem,
    status: OAuthClientStatus,
  ) => {
    try {
      await updateOAuthClientStatus(record.id, status);
      Toast(
        'success',
        status === 'ENABLED' ? '客户端已启用' : '客户端已停用并撤销授权',
      );
      await loadClients();
    } catch {
      Toast('error', '客户端状态更新失败');
    }
  };

  const openCreatePolicy = () => {
    setEditingPolicy(undefined);
    policyForm.resetFields();
    policyForm.setFieldsValue(policyInitialValues);
    setPolicyOpen(true);
  };

  const openEditPolicy = (record: CcdbAccessPolicyItem) => {
    setEditingPolicy(record);
    policyForm.resetFields();
    policyForm.setFieldsValue(record);
    setPolicyOpen(true);
  };

  const submitPolicy = async () => {
    try {
      const values = await policyForm.validateFields();
      setSaving(true);
      await saveAccessPolicy({ ...values, id: editingPolicy?.id });
      Toast('success', editingPolicy ? '访问策略已更新' : '访问策略已创建');
      setPolicyOpen(false);
      await loadPolicies();
    } catch (error) {
      if (!isFormValidateError(error)) Toast('error', '访问策略保存失败');
    } finally {
      setSaving(false);
    }
  };

  const changePolicyStatus = async (record: CcdbAccessPolicyItem) => {
    const nextStatus = record.status === 1 ? 0 : 1;
    try {
      await updateAccessPolicyStatus(record.id, nextStatus);
      Toast('success', nextStatus === 1 ? '策略已启用' : '策略已停用');
      await loadPolicies();
    } catch {
      Toast('error', '策略状态更新失败');
    }
  };

  const removePolicy = async (record: CcdbAccessPolicyItem) => {
    try {
      await deleteAccessPolicy(record.id);
      Toast('success', '访问策略已删除');
      await loadPolicies();
    } catch {
      Toast('error', '访问策略删除失败');
    }
  };

  const clientColumns: TableColumnsType<AgentOAuthClientItem> = [
    {
      title: '注册来源',
      dataIndex: 'registrationSource',
      width: 160,
      render: value => (
        <Tag>{value === 'DCR' ? '动态注册 · 自声明' : '手工登记'}</Tag>
      ),
    },
    {
      title: '应用',
      dataIndex: 'clientName',
      width: 300,
      fixed: 'left',
      render: (_, record) => (
        <div className={styles.clientCell}>
          <div className={styles.clientLogo}>
            {record.logoUrl ? (
              <img src={record.logoUrl} alt='' />
            ) : (
              record.clientName.slice(0, 1).toUpperCase()
            )}
          </div>
          <div>
            <div className={styles.clientName}>{record.clientName}</div>
            <Tooltip title={record.clientId}>
              <div className={styles.clientId}>{record.clientId}</div>
            </Tooltip>
          </div>
        </div>
      ),
    },
    {
      title: '渠道类型',
      dataIndex: 'channelType',
      width: 130,
      render: value => <Tag>{value || '-'}</Tag>,
    },
    {
      title: '授权方式',
      dataIndex: 'grantTypes',
      width: 210,
      render: (values: string[]) => (
        <div className={styles.scopeGroup}>
          {(values || []).map(value => (
            <Tag key={value}>{value}</Tag>
          ))}
        </div>
      ),
    },
    {
      title: '权限范围',
      dataIndex: 'allowedScopes',
      width: 260,
      render: (values: string[]) => (
        <div className={styles.scopeGroup}>
          {(values || []).map(value => (
            <Tag className={styles.scopeTag} key={value}>
              {SCOPE_TEXT[value] || value}
            </Tag>
          ))}
        </div>
      ),
    },
    {
      title: '负责人',
      dataIndex: 'ownerName',
      width: 150,
      render: (value, record) => value || record.contact || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 110,
      render: (value: OAuthClientStatus) => (
        <Tag className={getClientStatusClass(value)}>
          {CLIENT_STATUS_TEXT[value] || value}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
      render: value => renderCcdbTime(value),
    },
    {
      title: '操作',
      key: 'action',
      width: 210,
      fixed: 'right',
      render: (_, record) => (
        <Space size={4}>
          <Button
            type='link'
            icon={<EditOutlined />}
            className={styles.action}
            onClick={() => {
              if (record.registrationSource !== 'DCR') {
                openEditClient(record);
                return;
              }
              Modal.info({
                title: '动态注册客户端详情',
                width: 720,
                content: (
                  <Descriptions column={1} size='small'>
                    <Descriptions.Item label='Client ID'>
                      {record.clientId}
                    </Descriptions.Item>
                    <Descriptions.Item label='应用名称（自行声明）'>
                      {record.clientName}
                    </Descriptions.Item>
                    <Descriptions.Item label='回调地址'>
                      <div style={{ overflowWrap: 'anywhere' }}>
                        {record.redirectUris?.join('\n')}
                      </div>
                    </Descriptions.Item>
                    <Descriptions.Item label='授权方式'>
                      {record.grantTypes?.join(', ')}
                    </Descriptions.Item>
                    <Descriptions.Item label='权限范围'>
                      {record.allowedScopes?.join(', ')}
                    </Descriptions.Item>
                    <Descriptions.Item label='说明'>
                      动态注册不代表平台身份认证。协议配置只读；可在列表启停客户端。
                    </Descriptions.Item>
                  </Descriptions>
                ),
              });
            }}
          >
            {record.registrationSource === 'DCR' ? '详情' : '编辑'}
          </Button>
          {record.status !== 'ENABLED' ? (
            <Popconfirm
              title='确认启用该客户端？'
              description='启用后，应用才可以发起 OAuth 或设备码授权。'
              onConfirm={() => changeClientStatus(record, 'ENABLED')}
            >
              <Button type='link' className={styles.action}>
                启用
              </Button>
            </Popconfirm>
          ) : (
            <Popconfirm
              title='确认停用该客户端？'
              description='停用会立即撤销该客户端的全部有效授权与令牌。'
              onConfirm={() => changeClientStatus(record, 'DISABLED')}
            >
              <Button
                type='link'
                className={`${styles.action} ${styles.dangerAction}`}
              >
                停用
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const policyColumns: TableColumnsType<CcdbAccessPolicyItem> = [
    {
      title: '策略',
      dataIndex: 'policyName',
      width: 250,
      fixed: 'left',
      render: (_, record) => (
        <div>
          <div className={styles.policyName}>{record.policyName}</div>
          <div className={styles.policyCode}>{record.policyCode}</div>
        </div>
      ),
    },
    {
      title: '资源',
      dataIndex: 'resourceCode',
      width: 190,
    },
    {
      title: '认证 / 主体',
      width: 210,
      render: (_, record) => (
        <div>
          <Tag>{record.authType}</Tag>
          <Tag>{record.subjectType}</Tag>
          {record.subjectId ? (
            <div className={styles.policyCode}>{record.subjectId}</div>
          ) : null}
        </div>
      ),
    },
    {
      title: 'QPS / 突发',
      width: 130,
      render: (_, record) =>
        `${record.qpsLimit || '-'} / ${record.burstCapacity || '-'}`,
    },
    {
      title: '每日额度',
      dataIndex: 'dailyLimit',
      width: 110,
      render: value => value || '-',
    },
    {
      title: '最大结果数',
      dataIndex: 'maxResults',
      width: 120,
      render: value => value || '-',
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      width: 90,
    },
    {
      title: '类型',
      dataIndex: 'hardCap',
      width: 100,
      render: value =>
        value === 1 ? (
          <Tag color='red'>硬上限</Tag>
        ) : (
          <Tag color='green'>匹配策略</Tag>
        ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      render: value => (
        <Tag
          className={value === 1 ? styles.statusEnabled : styles.statusDisabled}
        >
          {value === 1 ? '已启用' : '已停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 235,
      fixed: 'right',
      render: (_, record) => (
        <Space size={2}>
          <Button
            type='link'
            icon={<EditOutlined />}
            className={styles.action}
            onClick={() => openEditPolicy(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title={record.status === 1 ? '确认停用策略？' : '确认启用策略？'}
            onConfirm={() => changePolicyStatus(record)}
          >
            <Button type='link' className={styles.action}>
              {record.status === 1 ? '停用' : '启用'}
            </Button>
          </Popconfirm>
          <Popconfirm
            title='确认删除该策略？'
            description='删除后将立即刷新网关策略版本。'
            onConfirm={() => removePolicy(record)}
          >
            <Button
              type='link'
              icon={<DeleteOutlined />}
              className={`${styles.action} ${styles.dangerAction}`}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const clientTab = (
    <div className={styles.tabBody}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarText}>
          <strong>管理手工登记及动态注册的客户端</strong>
          动态注册不代表官方认证，也不代表用户已授权；其协议信息只读，可在此启用或停用。
        </div>
        <Button
          type='primary'
          icon={<PlusOutlined />}
          className={styles.primaryButton}
          onClick={openCreateClient}
        >
          登记客户端
        </Button>
      </div>
      <Select
        aria-label='注册来源'
        value={clientSource}
        onChange={value => {
          setClientSource(value);
          setClientPage(1);
        }}
        options={[
          { value: '', label: '全部来源' },
          { value: 'MANUAL', label: '手工登记' },
          { value: 'DCR', label: '动态注册' },
        ]}
        style={{ width: 160, marginBottom: 16 }}
      />
      <Table<AgentOAuthClientItem>
        rowKey='id'
        columns={clientColumns}
        dataSource={clients}
        loading={clientLoading}
        pagination={{
          current: clientPage,
          total: clientTotal,
          pageSize: 20,
          showSizeChanger: false,
          onChange: setClientPage,
        }}
        scroll={{ x: 1570 }}
      />
    </div>
  );

  const policyTab = (
    <div className={styles.tabBody}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarText}>
          <strong>统一配置检索、详情、分享和 Key 创建额度</strong>
          支持全局默认、渠道、OAuth 客户端、API Key
          和用户级覆盖；硬上限只会收紧额度。
        </div>
        <Button
          type='primary'
          icon={<PlusOutlined />}
          className={styles.primaryButton}
          onClick={openCreatePolicy}
        >
          新建策略
        </Button>
      </div>
      <Table<CcdbAccessPolicyItem>
        rowKey='id'
        columns={policyColumns}
        dataSource={policies}
        loading={policyLoading}
        pagination={{ pageSize: 20, showSizeChanger: true }}
        scroll={{ x: 1435 }}
      />
    </div>
  );

  const selectedGrantTypes =
    Form.useWatch('grantTypes', clientForm) || clientInitialValues.grantTypes;
  const selectedSubjectType =
    Form.useWatch('subjectType', policyForm) || policyInitialValues.subjectType;

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <div className={styles.eyebrow}>Carbon Agent · CCDB Access</div>
          <h1 className={styles.title}>CCDB 接入治理</h1>
          <p className={styles.description}>
            管理受信任的 OAuth / 设备码客户端和各入口访问额度。用户授权、API Key
            与策略记录相互隔离，撤销后即时失效。
          </p>
        </div>
        <div className={styles.summary}>
          <div className={styles.summaryCard}>
            <span className={styles.summaryValue}>
              {clients.filter(item => item.status === 'ENABLED').length}
            </span>
            <div className={styles.summaryLabel}>已启用客户端</div>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryValue}>
              {policies.filter(item => item.status === 1).length}
            </span>
            <div className={styles.summaryLabel}>生效中策略</div>
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <Tabs
          className={styles.tabs}
          size='large'
          items={[
            {
              key: 'clients',
              label: (
                <span>
                  <ApiOutlined /> OAuth 客户端
                </span>
              ),
              children: clientTab,
            },
            {
              key: 'policies',
              label: (
                <span>
                  <SafetyCertificateOutlined /> 访问策略
                </span>
              ),
              children: policyTab,
            },
            {
              key: 'oauthEvents',
              label: '授权记录',
              children: <OAuthEventsPanel />,
            },
            {
              key: 'grants',
              label: '用户授权',
              children: <GovernancePanel kind='grants' />,
            },
            {
              key: 'keys',
              label: 'Key 元数据',
              children: <GovernancePanel kind='keys' />,
            },
            {
              key: 'shares',
              label: '因子分享',
              children: <GovernancePanel kind='shares' />,
            },
            {
              key: 'usage',
              label: '访问统计',
              children: <GovernancePanel kind='usage' />,
            },
            {
              key: 'audit',
              label: '访问审计',
              children: <GovernancePanel kind='audit' />,
            },
            { key: 'features', label: '灰度开关', children: <FeaturePanel /> },
          ]}
        />
      </div>

      <Modal
        width={760}
        title={editingClient ? '编辑 OAuth 客户端' : '登记 OAuth 客户端'}
        open={clientOpen}
        confirmLoading={saving}
        okText='保存'
        cancelText='取消'
        destroyOnClose
        onCancel={() => setClientOpen(false)}
        onOk={submitClient}
      >
        <div className={styles.formHint}>
          此处用于手工登记客户端。浏览器或桌面连接器使用 Authorization Code +
          PKCE；不能接收浏览器回调的 CLI 使用设备码。
        </div>
        <Form<ClientFormValues>
          form={clientForm}
          layout='vertical'
          initialValues={clientInitialValues}
        >
          <Form.Item
            name='clientName'
            label='应用名称'
            rules={[{ required: true, message: '请输入应用名称' }]}
          >
            <Input maxLength={128} placeholder='例如：Codex' />
          </Form.Item>
          <Form.Item name='clientId' label='Client ID'>
            <Input
              disabled={Boolean(editingClient)}
              maxLength={64}
              placeholder='留空则由系统生成'
            />
          </Form.Item>
          <Form.Item name='clientDescription' label='应用说明'>
            <Input.TextArea maxLength={500} rows={2} />
          </Form.Item>
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item name='clientType' label='客户端类型' style={{ flex: 1 }}>
              <Select options={[{ label: '公共客户端', value: 'PUBLIC' }]} />
            </Form.Item>
            <Form.Item
              name='channelType'
              label='渠道类型'
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select
                options={[
                  { label: '公共连接器', value: 'CONNECTOR' },
                  { label: 'CLI', value: 'CLI' },
                  { label: 'Skill', value: 'SKILL' },
                  { label: 'MCP', value: 'MCP' },
                  { label: '其他', value: 'OTHER' },
                ]}
              />
            </Form.Item>
            <Form.Item name='channelId' label='关联渠道 ID' style={{ flex: 1 }}>
              <Input maxLength={64} placeholder='可选' />
            </Form.Item>
          </Space>
          <Form.Item name='logoUrl' label='Logo 地址'>
            <Input maxLength={500} placeholder='https://...' />
          </Form.Item>
          <Form.Item
            name='grantTypes'
            label='授权方式'
            rules={[{ required: true, message: '请选择授权方式' }]}
          >
            <Checkbox.Group
              options={[
                {
                  label: 'Authorization Code + PKCE',
                  value: 'authorization_code',
                },
                { label: '设备码', value: 'device_code' },
                { label: 'Refresh Token', value: 'refresh_token' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name='allowedScopes'
            label='允许权限'
            rules={[{ required: true, message: '请选择权限范围' }]}
          >
            <Checkbox.Group
              options={[
                { label: '查询排放因子', value: 'ccdb.factor.search' },
                { label: '读取因子详情', value: 'ccdb.factor.read' },
                { label: '长期访问', value: 'offline_access' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name='redirectUrisText'
            label='精确回调地址（每行一个）'
            rules={[
              {
                validator: async (_, value?: string) => {
                  if (
                    selectedGrantTypes.includes('authorization_code') &&
                    !value?.trim()
                  ) {
                    throw new Error(
                      'Authorization Code 客户端必须配置回调地址',
                    );
                  }
                },
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              placeholder={
                'https://example.com/oauth/callback\nhttp://127.0.0.1:3210/callback'
              }
            />
          </Form.Item>
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item
              name='deviceCodeEnabled'
              label='允许设备码'
              valuePropName='checked'
              style={{ flex: 1 }}
            >
              <Checkbox disabled={!selectedGrantTypes.includes('device_code')}>
                开放设备码授权页
              </Checkbox>
            </Form.Item>
            <Form.Item name='status' label='初始状态' style={{ flex: 1 }}>
              <Select
                options={[
                  { label: '待审核', value: 'DRAFT' },
                  { label: '已启用', value: 'ENABLED' },
                  { label: '已停用', value: 'DISABLED' },
                ]}
              />
            </Form.Item>
          </Space>
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item name='ownerName' label='负责人' style={{ flex: 1 }}>
              <Input maxLength={128} />
            </Form.Item>
            <Form.Item name='contact' label='联系方式' style={{ flex: 1 }}>
              <Input maxLength={200} />
            </Form.Item>
          </Space>
          <Form.Item name='reviewNote' label='审核备注'>
            <Input.TextArea maxLength={1000} rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        width={820}
        title={editingPolicy ? '编辑访问策略' : '新建访问策略'}
        open={policyOpen}
        confirmLoading={saving}
        okText='保存并刷新'
        cancelText='取消'
        destroyOnClose
        onCancel={() => setPolicyOpen(false)}
        onOk={submitPolicy}
      >
        <div className={styles.formHint}>
          数值留空表示该维度不限。普通匹配策略按主体精确度和优先级选取；硬上限会在匹配结果上继续收紧。
        </div>
        <Form<CcdbAccessPolicyPayload>
          form={policyForm}
          layout='vertical'
          initialValues={policyInitialValues}
        >
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item
              name='policyName'
              label='策略名称'
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Input maxLength={128} />
            </Form.Item>
            <Form.Item
              name='policyCode'
              label='策略编码'
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Input maxLength={64} placeholder='例如：SEARCH_APIKEY_DEFAULT' />
            </Form.Item>
          </Space>
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item
              name='resourceCode'
              label='资源'
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select options={RESOURCE_OPTIONS} />
            </Form.Item>
            <Form.Item
              name='authType'
              label='认证方式'
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select options={AUTH_OPTIONS} />
            </Form.Item>
            <Form.Item
              name='subjectType'
              label='主体类型'
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select options={SUBJECT_OPTIONS} />
            </Form.Item>
          </Space>
          {selectedSubjectType !== 'GLOBAL' ? (
            <Form.Item
              name='subjectId'
              label='主体 ID'
              rules={[{ required: true, message: '请输入主体 ID' }]}
            >
              <Input maxLength={128} />
            </Form.Item>
          ) : null}
          <div className={styles.limitGrid}>
            <Form.Item name='qpsLimit' label='每秒请求数 QPS'>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name='burstCapacity' label='突发容量'>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name='dailyLimit' label='每日请求额度'>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name='maxResults' label='单次最大结果数'>
              <InputNumber min={1} max={100} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name='minQueryLength' label='查询最短字符'>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name='maxQueryLength' label='查询最长字符'>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Space size={16} style={{ display: 'flex' }}>
            <Form.Item name='priority' label='优先级' style={{ flex: 1 }}>
              <InputNumber min={0} max={999} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name='counterDimensions'
              label='计数维度'
              style={{ flex: 2 }}
            >
              <Input maxLength={200} placeholder='例如：CREDENTIAL,USER,IP' />
            </Form.Item>
          </Space>
          <Space size={40}>
            <Form.Item name='hardCap' label='策略类型'>
              <Radio.Group>
                <Radio value={0}>匹配策略</Radio>
                <Radio value={1}>硬上限</Radio>
              </Radio.Group>
            </Form.Item>
            <Form.Item name='status' label='状态'>
              <Radio.Group>
                <Radio value={1}>启用</Radio>
                <Radio value={0}>停用</Radio>
              </Radio.Group>
            </Form.Item>
          </Space>
          <Form.Item name='remark' label='备注'>
            <Input.TextArea maxLength={500} rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CcdbAccess;
