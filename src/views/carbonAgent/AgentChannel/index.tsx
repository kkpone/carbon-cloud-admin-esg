import {
  BarChartOutlined,
  CopyOutlined,
  EditOutlined,
  LinkOutlined,
  PlusOutlined,
  PoweroffOutlined,
  ReloadOutlined,
  SearchOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Empty,
  Form,
  GetProp,
  Input,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Table,
  TableColumnsType,
  TableProps,
  Tag,
  Typography,
} from 'antd';
import classNames from 'classnames';
import copy from 'copy-to-clipboard';
import type { Dayjs } from 'dayjs';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  createAgentChannel,
  getAgentChannelOrdersPage,
  getAgentChannelPage,
  getAgentChannelUsersPage,
  updateAgentChannel,
  updateAgentChannelStatus,
} from './service';
import {
  AgentChannelCreatePayload,
  AgentChannelItem,
  AgentChannelOrderItem,
  AgentChannelOrdersPageData,
  AgentChannelPageData,
  AgentChannelUserItem,
  AgentChannelUsersPageData,
  AgentChannelUpdatePayload,
} from './type';

type TablePaginationConfig = Exclude<
  GetProp<TableProps, 'pagination'>,
  boolean
>;

interface ChannelFormValues {
  channelName: string;
  channelCode: string;
  contactName: string;
  contactPhone: string;
}

interface ChannelListRequestOptions {
  keyword?: string;
  pageNum?: number;
  pageSize?: number;
}

type OrderTimeRange = [Dayjs, Dayjs] | null;

const DEFAULT_PAGE_SIZE = 20;
const MAX_DUPLICATE_CHECK_SIZE = 100;
const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';

const { RangePicker } = DatePicker;

const getTimeValue = (time?: string) => {
  if (!time) return 0;
  return new Date(time.replace(/-/g, '/')).getTime() || 0;
};

const getChannelList = (pageData?: AgentChannelPageData) =>
  (pageData?.rows || pageData?.list || [])
    .slice()
    .sort((a, b) => getTimeValue(b.createTime) - getTimeValue(a.createTime));

const getUserList = (pageData?: AgentChannelUsersPageData) =>
  pageData?.rows || pageData?.list || [];

const getOrderList = (pageData?: AgentChannelOrdersPageData) =>
  pageData?.rows || pageData?.list || [];

const formatValue = (value?: string | number | null) => {
  if (value === 0) return '0';
  return value || '-';
};

const formatCount = (value?: number | null) => value ?? 0;

const formatAmount = (value?: number | null) =>
  new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
  }).format(value ?? 0);

const isValidContactPhone = (value?: string) => {
  if (!value) return false;
  const text = value.trim();
  return /^1[3-9]\d{9}$/.test(text) || /^0\d{2,3}-?\d{7,8}$/.test(text);
};

const normalizeFormValues = (values: ChannelFormValues): ChannelFormValues => ({
  channelName: values.channelName.trim(),
  channelCode: values.channelCode.trim(),
  contactName: values.contactName.trim(),
  contactPhone: values.contactPhone.trim(),
});

const isFormValidateError = (error: unknown) =>
  typeof error === 'object' && error !== null && 'errorFields' in error;

const renderTableText = (text?: string | null) => (
  <Typography.Text className={styles.tableText} ellipsis={{ tooltip: text }}>
    {text || '-'}
  </Typography.Text>
);

const renderStatusTag = (status?: number) => (
  <Tag
    className={classNames(styles.statusTag, {
      [styles.statusEnabled]: status === 1,
      [styles.statusDisabled]: status !== 1,
    })}
  >
    {status === 1 ? '启用' : '停用'}
  </Tag>
);

const AgentChannel: FC = () => {
  const history = useHistory();
  const [form] = Form.useForm<ChannelFormValues>();
  const [keyword, setKeyword] = useState('');
  const [submittedKeyword, setSubmittedKeyword] = useState('');
  const [channelList, setChannelList] = useState<AgentChannelItem[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [pager, setPager] = useState({
    pageNum: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<AgentChannelItem>();
  const [saving, setSaving] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<number>();
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<AgentChannelItem>();
  const [userKeyword, setUserKeyword] = useState('');
  const [submittedUserKeyword, setSubmittedUserKeyword] = useState('');
  const [userList, setUserList] = useState<AgentChannelUserItem[]>([]);
  const [userLoading, setUserLoading] = useState(false);
  const [userPager, setUserPager] = useState({
    pageNum: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderKeyword, setOrderKeyword] = useState('');
  const [submittedOrderKeyword, setSubmittedOrderKeyword] = useState('');
  const [orderTimeRange, setOrderTimeRange] = useState<OrderTimeRange>(null);
  const [submittedOrderTimeRange, setSubmittedOrderTimeRange] =
    useState<OrderTimeRange>(null);
  const [orderList, setOrderList] = useState<AgentChannelOrderItem[]>([]);
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderPager, setOrderPager] = useState({
    pageNum: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });

  const isEditing = Boolean(editingChannel?.channelId);

  const fetchChannelList = useCallback(
    async (options?: ChannelListRequestOptions) => {
      const requestKeyword = options?.keyword ?? submittedKeyword;
      const requestPageNum = options?.pageNum ?? pager.pageNum;
      const requestPageSize = options?.pageSize ?? pager.pageSize;

      setTableLoading(true);
      try {
        const { data } = await getAgentChannelPage({
          keyword: requestKeyword,
          pageNum: requestPageNum,
          pageSize: requestPageSize,
        });
        const pageData = data.data;

        setChannelList(getChannelList(pageData));
        setPager(prev => ({
          ...prev,
          pageNum: requestPageNum,
          pageSize: requestPageSize,
          total: pageData?.total || 0,
        }));
      } catch {
        setChannelList([]);
        setPager(prev => ({ ...prev, total: 0 }));
      } finally {
        setTableLoading(false);
      }
    },
    [pager.pageNum, pager.pageSize, submittedKeyword],
  );

  const fetchUserList = useCallback(async () => {
    if (!selectedChannel?.channelId) return;

    setUserLoading(true);
    try {
      const { data } = await getAgentChannelUsersPage(
        selectedChannel.channelId,
        {
          keyword: submittedUserKeyword,
          pageNum: userPager.pageNum,
          pageSize: userPager.pageSize,
        },
      );
      const pageData = data.data;

      setUserList(getUserList(pageData));
      setUserPager(prev => ({
        ...prev,
        total: pageData?.total || 0,
      }));
    } catch {
      setUserList([]);
      setUserPager(prev => ({ ...prev, total: 0 }));
    } finally {
      setUserLoading(false);
    }
  }, [
    selectedChannel?.channelId,
    submittedUserKeyword,
    userPager.pageNum,
    userPager.pageSize,
  ]);

  const fetchOrderList = useCallback(async () => {
    if (!selectedChannel?.channelId) return;

    const [startTime, endTime] = submittedOrderTimeRange || [];

    setOrderLoading(true);
    try {
      const { data } = await getAgentChannelOrdersPage(
        selectedChannel.channelId,
        {
          keyword: submittedOrderKeyword,
          startTime: startTime ? startTime.format(DATE_TIME_FORMAT) : '',
          endTime: endTime ? endTime.format(DATE_TIME_FORMAT) : '',
          pageNum: orderPager.pageNum,
          pageSize: orderPager.pageSize,
        },
      );
      const pageData = data.data;

      setOrderList(getOrderList(pageData));
      setOrderPager(prev => ({
        ...prev,
        total: pageData?.total || 0,
      }));
    } catch {
      setOrderList([]);
      setOrderPager(prev => ({ ...prev, total: 0 }));
    } finally {
      setOrderLoading(false);
    }
  }, [
    orderPager.pageNum,
    orderPager.pageSize,
    selectedChannel?.channelId,
    submittedOrderKeyword,
    submittedOrderTimeRange,
  ]);

  useEffect(() => {
    fetchChannelList();
  }, [fetchChannelList]);

  useEffect(() => {
    if (userModalOpen) {
      fetchUserList();
    }
  }, [fetchUserList, userModalOpen]);

  useEffect(() => {
    if (orderModalOpen) {
      fetchOrderList();
    }
  }, [fetchOrderList, orderModalOpen]);

  const handleSearch = (value: string) => {
    setSubmittedKeyword(value.trim());
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleReset = () => {
    setKeyword('');
    setSubmittedKeyword('');
    setPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const openCreateModal = () => {
    setEditingChannel(undefined);
    form.resetFields();
    setFormOpen(true);
  };

  const openEditModal = (record: AgentChannelItem) => {
    setEditingChannel(record);
    form.setFieldsValue({
      channelName: record.channelName || '',
      channelCode: record.channelCode || '',
      contactName: record.contactName || '',
      contactPhone: record.contactPhone || '',
    });
    setFormOpen(true);
  };

  const checkDuplicate = async (values: ChannelFormValues) => {
    const [nameResult, codeResult] = await Promise.all([
      getAgentChannelPage({
        keyword: values.channelName,
        pageNum: 1,
        pageSize: MAX_DUPLICATE_CHECK_SIZE,
      }),
      getAgentChannelPage({
        keyword: values.channelCode,
        pageNum: 1,
        pageSize: MAX_DUPLICATE_CHECK_SIZE,
      }),
    ]);
    const currentId = editingChannel?.channelId;
    const nameRows = getChannelList(nameResult.data.data);
    const codeRows = getChannelList(codeResult.data.data);
    const hasSameName = nameRows.some(
      item =>
        item.channelName === values.channelName && item.channelId !== currentId,
    );
    const hasSameCode = codeRows.some(
      item =>
        item.channelCode === values.channelCode && item.channelId !== currentId,
    );

    if (hasSameName) {
      form.setFields([{ name: 'channelName', errors: ['渠道名称已存在'] }]);
      return false;
    }
    if (hasSameCode) {
      form.setFields([{ name: 'channelCode', errors: ['渠道标识已存在'] }]);
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    try {
      const values = normalizeFormValues(await form.validateFields());
      setSaving(true);

      const canSubmit = await checkDuplicate(values);
      if (!canSubmit) return;

      if (isEditing && editingChannel?.channelId) {
        const payload: AgentChannelUpdatePayload = {
          channelName: values.channelName,
          contactName: values.contactName,
          contactPhone: values.contactPhone,
        };
        await updateAgentChannel(editingChannel.channelId, payload);
        Toast('success', '渠道已更新');
        await fetchChannelList();
      } else {
        const payload: AgentChannelCreatePayload = {
          ...values,
          status: 1,
        };
        await createAgentChannel(payload);
        Toast('success', '渠道已新增');
        setKeyword('');
        setSubmittedKeyword('');
        await fetchChannelList({
          keyword: '',
          pageNum: 1,
          pageSize: pager.pageSize,
        });
      }

      setFormOpen(false);
    } catch (error) {
      if (!isFormValidateError(error)) {
        Toast('error', isEditing ? '保存渠道失败' : '新增渠道失败');
      }
    } finally {
      setSaving(false);
    }
  };

  const copyRegisterUrl = (record: AgentChannelItem) => {
    const registerUrl =
      record.registerUrl ||
      (record.channelToken
        ? `${window.location.origin}/?agentChannel=${record.channelToken}`
        : '');

    if (!registerUrl) {
      Toast('warn', '暂无可复制的注册链接');
      return;
    }

    copy(registerUrl);
    Toast('success', '渠道注册链接已复制');
  };

  const handleStatusChange = async (record: AgentChannelItem) => {
    if (!record.channelId) return;

    const nextStatus = record.status === 1 ? 0 : 1;
    setStatusUpdatingId(record.channelId);
    try {
      await updateAgentChannelStatus(record.channelId, { status: nextStatus });
      Toast('success', nextStatus === 1 ? '渠道已启用' : '渠道已停用');
      fetchChannelList();
    } catch {
      Toast('error', nextStatus === 1 ? '启用渠道失败' : '停用渠道失败');
    } finally {
      setStatusUpdatingId(undefined);
    }
  };

  const openUserModal = (record: AgentChannelItem) => {
    setSelectedChannel(record);
    setUserKeyword('');
    setSubmittedUserKeyword('');
    setUserPager(prev => ({ ...prev, pageNum: 1 }));
    setUserModalOpen(true);
  };

  const handleUserSearch = (value: string) => {
    setSubmittedUserKeyword(value.trim());
    setUserPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const openOrderModal = (record: AgentChannelItem) => {
    setSelectedChannel(record);
    setOrderKeyword('');
    setSubmittedOrderKeyword('');
    setOrderTimeRange(null);
    setSubmittedOrderTimeRange(null);
    setOrderPager(prev => ({ ...prev, pageNum: 1 }));
    setOrderModalOpen(true);
  };

  const handleOrderSearch = () => {
    setSubmittedOrderKeyword(orderKeyword.trim());
    setSubmittedOrderTimeRange(orderTimeRange);
    setOrderPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleOrderReset = () => {
    setOrderKeyword('');
    setSubmittedOrderKeyword('');
    setOrderTimeRange(null);
    setSubmittedOrderTimeRange(null);
    setOrderPager(prev => ({ ...prev, pageNum: 1 }));
  };

  const handleTableChange: TableProps<AgentChannelItem>['onChange'] = (
    pagination: TablePaginationConfig,
  ) => {
    setPager(prev => ({
      ...prev,
      pageNum: pagination.current || 1,
      pageSize: pagination.pageSize || prev.pageSize,
    }));
  };

  const handleUserTableChange: TableProps<AgentChannelUserItem>['onChange'] = (
    pagination: TablePaginationConfig,
  ) => {
    setUserPager(prev => ({
      ...prev,
      pageNum: pagination.current || 1,
      pageSize: pagination.pageSize || prev.pageSize,
    }));
  };

  const handleOrderTableChange: TableProps<AgentChannelOrderItem>['onChange'] =
    (pagination: TablePaginationConfig) => {
      setOrderPager(prev => ({
        ...prev,
        pageNum: pagination.current || 1,
        pageSize: pagination.pageSize || prev.pageSize,
      }));
    };

  const columns: TableColumnsType<AgentChannelItem> = [
    {
      title: '第三方渠道名称',
      width: 220,
      dataIndex: 'channelName',
      fixed: 'left',
      render: renderTableText,
    },
    {
      title: '渠道标识',
      width: 160,
      dataIndex: 'channelCode',
      render: text => <span className={styles.channelCode}>{text || '-'}</span>,
    },
    {
      title: '联络人',
      width: 130,
      dataIndex: 'contactName',
      render: renderTableText,
    },
    {
      title: '联络方式',
      width: 150,
      dataIndex: 'contactPhone',
      render: renderTableText,
    },
    {
      title: '状态',
      width: 100,
      dataIndex: 'status',
      render: renderStatusTag,
    },
    {
      title: '操作人',
      width: 140,
      dataIndex: 'operatorName',
      render: renderTableText,
    },
    {
      title: '关联用户数',
      width: 130,
      dataIndex: 'userCount',
      render: (_, record) => (
        <Button
          type='link'
          icon={<TeamOutlined />}
          className={styles.userLink}
          onClick={() => openUserModal(record)}
        >
          {formatCount(record.userCount)} 人
        </Button>
      ),
    },
    {
      title: '关联充值金额',
      width: 150,
      dataIndex: 'paidAmount',
      render: (_, record) => (
        <Button
          type='link'
          className={styles.amountLink}
          onClick={() => openOrderModal(record)}
        >
          {formatAmount(record.paidAmount)}
        </Button>
      ),
    },
    {
      title: '创建时间',
      width: 180,
      dataIndex: 'createTime',
      defaultSortOrder: 'descend',
    },
    {
      title: '操作',
      width: 350,
      fixed: 'right',
      render: (_, record) => (
        <div className={styles.actionGroup}>
          <Button
            type='link'
            icon={<BarChartOutlined />}
            className={styles.tableAction}
            onClick={() =>
              history.push(
                RouteMaps.carbonAgentChannelDashboard.replace(
                  ':channelId',
                  String(record.channelId),
                ),
              )
            }
          >
            看板
          </Button>
          <Button
            type='link'
            icon={<CopyOutlined />}
            className={styles.tableAction}
            onClick={() => copyRegisterUrl(record)}
          >
            复制推广链接
          </Button>
          <Button
            type='link'
            icon={<EditOutlined />}
            className={styles.tableAction}
            onClick={() => openEditModal(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title={
              record.status === 1 ? '确认停用该渠道？' : '确认启用该渠道？'
            }
            description={
              record.status === 1
                ? '停用后，新用户通过该渠道链接注册时将不再计入该渠道。'
                : '启用后，该渠道链接将恢复正常关联。'
            }
            okText='确认'
            cancelText='取消'
            onConfirm={() => handleStatusChange(record)}
          >
            <Button
              type='link'
              icon={<PoweroffOutlined />}
              loading={statusUpdatingId === record.channelId}
              className={classNames(styles.tableAction, {
                [styles.dangerAction]: record.status === 1,
                [styles.successAction]: record.status !== 1,
              })}
            >
              {record.status === 1 ? '停用' : '启用'}
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  const userColumns: TableColumnsType<AgentChannelUserItem> = useMemo(
    () => [
      {
        title: '用户名称',
        width: 150,
        dataIndex: 'userName',
        render: renderTableText,
      },
      {
        title: '用户账号',
        width: 180,
        dataIndex: 'userAccount',
        render: renderTableText,
      },
      {
        title: '组织名称',
        width: 220,
        dataIndex: 'companyName',
        render: renderTableText,
      },
      {
        title: '注册时间',
        width: 180,
        dataIndex: 'registerTime',
        render: formatValue,
      },
      {
        title: '用户充值金额',
        width: 150,
        dataIndex: 'paidAmount',
        align: 'right',
        render: value => (
          <span className={styles.amount}>{formatAmount(value)}</span>
        ),
      },
    ],
    [],
  );

  const orderColumns: TableColumnsType<AgentChannelOrderItem> = useMemo(
    () => [
      {
        title: '订单号',
        width: 180,
        dataIndex: 'orderNo',
        fixed: 'left',
        render: renderTableText,
      },
      {
        title: '用户名称',
        width: 140,
        dataIndex: 'userName',
        render: renderTableText,
      },
      {
        title: '用户账号',
        width: 180,
        dataIndex: 'userAccount',
        render: renderTableText,
      },
      {
        title: '组织名称',
        width: 220,
        dataIndex: 'companyName',
        render: renderTableText,
      },
      {
        title: '套餐名称',
        width: 180,
        dataIndex: 'planName',
        render: renderTableText,
      },
      {
        title: '商品类型',
        width: 130,
        dataIndex: 'planKind',
        render: value => {
          if (value === 'membership') return '订阅套餐';
          if (value === 'addon') return '积分包';
          return formatValue(value);
        },
      },
      {
        title: '订单金额',
        width: 130,
        dataIndex: 'amount',
        align: 'right',
        render: value => (
          <span className={styles.amount}>{formatAmount(value)}</span>
        ),
      },
      {
        title: '支付渠道',
        width: 130,
        dataIndex: 'payChannel',
        render: formatValue,
      },
      {
        title: '支付时间',
        width: 180,
        dataIndex: 'payTime',
        render: formatValue,
      },
    ],
    [],
  );

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          {/* <div className={styles.eyebrow}>碳云 AI agent</div> */}
          <h1 className={styles.title}>三方渠道</h1>
          <p className={styles.description}>
            管理中间商渠道、专属注册链接与渠道用户充值数据。
          </p>
        </div>
        <Space size={12}>
          <Button
            icon={<UsergroupAddOutlined />}
            className={styles.dashboardButton}
            onClick={() => history.push(RouteMaps.carbonAgentInvite)}
          >
            好友邀请数据
          </Button>
          <Button
            icon={<BarChartOutlined />}
            className={styles.dashboardButton}
            onClick={() =>
              history.push(RouteMaps.carbonAgentChannelAllDashboard)
            }
          >
            全渠道看板
          </Button>
          <Button
            type='primary'
            icon={<PlusOutlined />}
            className={styles.primaryButton}
            onClick={openCreateModal}
          >
            新增渠道
          </Button>
        </Space>
      </div>

      <div className={styles.filterPanel}>
        <div className={styles.filterBar}>
          <Input.Search
            allowClear
            className={styles.search}
            value={keyword}
            prefix={<SearchOutlined />}
            placeholder='搜索渠道名称或渠道标识'
            onChange={event => setKeyword(event.target.value)}
            onSearch={handleSearch}
          />
          <Space>
            <Button
              type='primary'
              icon={<SearchOutlined />}
              onClick={() => handleSearch(keyword)}
            >
              查询
            </Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>
      </div>

      <div className={styles.tablePanel}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>渠道列表</h2>
          <span className={styles.total}>共 {pager.total} 个渠道</span>
        </div>

        <Table<AgentChannelItem>
          rowKey={record => record.channelId}
          columns={columns}
          dataSource={channelList}
          loading={tableLoading}
          locale={{
            emptyText: (
              <div className={styles.emptyWrap}>
                <Empty />
              </div>
            ),
          }}
          pagination={{
            current: pager.pageNum,
            pageSize: pager.pageSize,
            total: pager.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: total => `共 ${total} 条`,
          }}
          scroll={{ x: 1720 }}
          onChange={handleTableChange}
        />
      </div>

      <Modal
        title={isEditing ? '编辑三方渠道' : '新增三方渠道'}
        width={560}
        open={formOpen}
        confirmLoading={saving}
        okText={isEditing ? '保存' : '添加渠道'}
        cancelText='取消'
        destroyOnClose
        onCancel={() => setFormOpen(false)}
        onOk={handleSubmit}
      >
        <Form<ChannelFormValues> form={form} layout='vertical'>
          <Form.Item
            name='channelName'
            label='渠道名称'
            rules={[{ required: true, message: '请输入渠道名称' }]}
          >
            <Input
              allowClear
              maxLength={50}
              placeholder='例如：青碳咨询合作渠道'
            />
          </Form.Item>
          <Form.Item
            name='channelCode'
            label='渠道标识'
            rules={[{ required: true, message: '请输入渠道标识' }]}
          >
            <Input
              allowClear={!isEditing}
              disabled={isEditing}
              maxLength={50}
              placeholder='例如：QINGTAN-001'
            />
          </Form.Item>
          <Form.Item
            name='contactName'
            label='联络人'
            rules={[{ required: true, message: '请输入联络人' }]}
          >
            <Input allowClear maxLength={30} placeholder='请输入姓名' />
          </Form.Item>
          <Form.Item
            name='contactPhone'
            label='联络方式'
            rules={[
              { required: true, message: '请输入联络方式' },
              {
                validator: async (_rule, value?: string) => {
                  if (isValidContactPhone(value)) return;
                  throw new Error('请输入合法手机号或座机号');
                },
              },
            ]}
          >
            <Input allowClear maxLength={20} placeholder='请输入手机号' />
          </Form.Item>
          <div className={styles.tipBox}>
            <LinkOutlined />
            <span>保存后系统会根据渠道标识生成专属注册链接。</span>
          </div>
        </Form>
      </Modal>

      <Modal
        title={`关联用户 · ${selectedChannel?.channelName || '-'}`}
        width={980}
        open={userModalOpen}
        footer={null}
        destroyOnClose
        onCancel={() => setUserModalOpen(false)}
      >
        <Spin spinning={userLoading}>
          <div className={styles.userSummary}>
            <span>
              渠道标识
              <strong>{selectedChannel?.channelCode || '-'}</strong>
            </span>
            <span>
              关联用户
              <strong>{formatCount(selectedChannel?.userCount)} 人</strong>
            </span>
            <span>
              累计充值
              <strong>{formatAmount(selectedChannel?.paidAmount)}</strong>
            </span>
          </div>
          <div className={styles.modalToolbar}>
            <Input.Search
              allowClear
              value={userKeyword}
              className={styles.search}
              placeholder='搜索用户名称、账号或组织名称'
              onChange={event => setUserKeyword(event.target.value)}
              onSearch={handleUserSearch}
            />
          </div>
          <Table<AgentChannelUserItem>
            rowKey={record => record.userId}
            columns={userColumns}
            dataSource={userList}
            locale={{
              emptyText: (
                <div className={styles.emptyWrap}>
                  <Empty />
                </div>
              ),
            }}
            pagination={{
              current: userPager.pageNum,
              pageSize: userPager.pageSize,
              total: userPager.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: total => `共 ${total} 条`,
            }}
            scroll={{ x: 880 }}
            onChange={handleUserTableChange}
          />
        </Spin>
      </Modal>

      <Modal
        title={`已支付订单 · ${selectedChannel?.channelName || '-'}`}
        width={1120}
        open={orderModalOpen}
        footer={null}
        destroyOnClose
        onCancel={() => setOrderModalOpen(false)}
      >
        <Spin spinning={orderLoading}>
          <div className={styles.userSummary}>
            <span>
              渠道标识
              <strong>{selectedChannel?.channelCode || '-'}</strong>
            </span>
            <span>
              已支付订单
              <strong>{formatCount(selectedChannel?.paidOrderCount)} 笔</strong>
            </span>
            <span>
              累计充值
              <strong>{formatAmount(selectedChannel?.paidAmount)}</strong>
            </span>
          </div>
          <div className={styles.orderToolbar}>
            <Input.Search
              allowClear
              value={orderKeyword}
              className={styles.orderSearch}
              placeholder='搜索订单号、用户账号、组织名称或套餐名称'
              onChange={event => setOrderKeyword(event.target.value)}
              onSearch={handleOrderSearch}
            />
            <RangePicker
              showTime
              value={orderTimeRange}
              format={DATE_TIME_FORMAT}
              className={styles.orderRange}
              placeholder={['支付开始时间', '支付结束时间']}
              onChange={value => setOrderTimeRange(value as OrderTimeRange)}
            />
            <Space>
              <Button
                type='primary'
                icon={<SearchOutlined />}
                onClick={handleOrderSearch}
              >
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleOrderReset}>
                重置
              </Button>
            </Space>
          </div>
          <Table<AgentChannelOrderItem>
            rowKey={record => `${record.orderNo}-${record.userId}`}
            columns={orderColumns}
            dataSource={orderList}
            locale={{
              emptyText: (
                <div className={styles.emptyWrap}>
                  <Empty />
                </div>
              ),
            }}
            pagination={{
              current: orderPager.pageNum,
              pageSize: orderPager.pageSize,
              total: orderPager.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: total => `共 ${total} 条`,
            }}
            scroll={{ x: 1330 }}
            onChange={handleOrderTableChange}
          />
        </Spin>
      </Modal>
    </div>
  );
};

export default AgentChannel;
