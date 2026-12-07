import { useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Descriptions,
  Drawer,
  Input,
  Space,
  Table,
  Tabs,
  Tag,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useState } from 'react';

import styles from './index.module.less';
import {
  Badge,
  Grid,
  hasPassedReview,
  Merchant,
  Metrics,
  money,
  post,
  Staff,
  Totals,
  useAction,
  useData,
  useDrawer,
  useList,
} from './shared';

type ReviewMode = 'details' | 'approve' | 'reject';

export default function Merchants({ audit = false }: { audit?: boolean }) {
  const [status, setStatus] = useState('PENDING');
  const [keyword, setKeyword] = useState('');
  const { selected, select, isCurrent, currentValue } = useDrawer<Merchant>();
  const [reviewMode, setReviewMode] = useState<ReviewMode>('details');
  const pendingReview = audit && selected?.status === 'PENDING';
  const showApprove = pendingReview && reviewMode !== 'reject';
  const showReject = pendingReview && reviewMode !== 'approve';
  const [reason, setReason] = useState('');
  const stats = useData<Totals>('summary', {}, audit);
  const list = useList<Merchant>('merchants', {
    status: audit ? status : undefined,
    keyword,
  });
  const staff = useData<Staff[]>(
    'staff',
    { merchantNo: selected?.merchantNo },
    !!selected && !audit,
  );
  const { run, busy } = useAction();
  const client = useQueryClient();
  function open(m: Merchant, mode: ReviewMode = 'details') {
    select(m);
    setReviewMode(mode);
    setReason(m.reason || '');
  }
  function change(m: Merchant, next: string) {
    return run(async () => {
      try {
        await post(
          audit ? 'review' : 'freeze',
          { merchantNo: m.merchantNo },
          audit
            ? { status: next, reason, applicationVersion: m.applicationVersion }
            : { status: next, reason },
        );
      } catch (error) {
        if (audit) await client.invalidateQueries(['writeOff', 'merchants']);
        throw error;
      }
      await client.invalidateQueries(['writeOff']);
      const visible = currentValue();
      if (isCurrent()) select(undefined);
      else if (
        visible?.merchantNo === m.merchantNo &&
        (!audit || visible.applicationVersion === m.applicationVersion)
      ) {
        select({
          ...visible,
          status: next,
          reason: next === 'REJECTED' ? reason.trim() : '',
        });
      }
    });
  }
  function toggle(m: Merchant) {
    return (
      ['FROZEN', 'APPROVED'].includes(m.status) && (
        <Button
          type='link'
          disabled={busy}
          onClick={() =>
            change(m, m.status === 'FROZEN' ? 'APPROVED' : 'FROZEN')
          }
        >
          {m.status === 'FROZEN' ? '解冻恢复' : '冻结核销权限'}
        </Button>
      )
    );
  }
  const merchantColumns: ColumnsType<Merchant> = audit
    ? [
        {
          title: '申请商户名称 / 社会信用代码',
          width: '30%',
          className: styles.auditMerchant,
          render: (_, m) => (
            <>
              <Button type='link' onClick={() => open(m)}>
                {m.name}
              </Button>
              <div className={styles.auditSecondary}>
                商户号：
                <Button
                  type='link'
                  className={styles.merchantNumber}
                  onClick={() => open(m)}
                >
                  {m.merchantNo}
                </Button>
              </div>
              <div className={styles.auditSecondary}>
                社会信用代码：{m.creditCode || '-'}
              </div>
            </>
          ),
        },
        {
          title: '所属区域',
          width: '14%',
          dataIndex: 'booth',
          render: (booth?: string | null) => booth?.trim() || '-',
        },
        {
          title: '联系人 / 手机号',
          width: '17%',
          render: (_, m) => (
            <>
              <div>{m.manager || '-'}</div>
              <div className={styles.auditSecondary}>{m.phone || '-'}</div>
            </>
          ),
        },
        {
          title: '提交申请时间',
          width: '19%',
          dataIndex: 'appliedAt',
          render: (time?: string) => time?.slice(0, 16) || '-',
        },
      ]
    : [
        {
          title: '平台商户号',
          render: (_, m) => (
            <Button type='link' onClick={() => open(m)}>
              {m.merchantNo}
            </Button>
          ),
        },
        {
          title: '门店名称 / 类型与铺位号',
          className: styles.auditMerchant,
          render: (_, m) => (
            <>
              <Button type='link' onClick={() => open(m)}>
                {m.name}
              </Button>
              <div className={styles.auditSecondary}>
                类型：{m.category || '-'} · 铺位号：{m.booth || '-'}
              </div>
            </>
          ),
        },
        {
          title: '店长联系方式',
          render: (_, m) =>
            m.manager && m.phone
              ? `${m.manager}（${m.phone}）`
              : m.manager || m.phone || '-',
        },
        {
          title: '累计有效核销 / 补贴额',
          render: (_, m) => `${m.verified} 笔 / ${money(m.amount)}`,
        },
      ];
  const s = stats.data;
  return (
    <>
      {audit && (
        <>
          <div className={styles.auditMetrics}>
            <Metrics
              items={[
                [
                  '待审核入驻工单',
                  s?.pending,
                  <Tag color='orange'>T+0 督办</Tag>,
                ],
                [
                  '已准入合作商户',
                  s?.approved,
                  <Tag color='green'>正常营业</Tag>,
                ],
                ['已驳回待修改', s?.rejected],
              ]}
            />
          </div>
        </>
      )}
      <section className={styles.merchantList}>
        {audit && (
          <Tabs
            activeKey={status}
            onChange={setStatus}
            items={[
              { key: 'PENDING', label: `待审核（${s?.pending ?? '—'}）` },
              {
                key: 'APPROVED',
                label: `已通过（${s?.reviewApproved ?? '—'}）`,
              },
              { key: 'REJECTED', label: `已驳回（${s?.rejected ?? '—'}）` },
            ]}
          />
        )}
        {audit && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <Input
              allowClear
              style={{ width: 360, minWidth: 0 }}
              placeholder='商户名称 / 信用代码 / 手机号'
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
            />
            <Button onClick={() => setKeyword('')}>重置</Button>
          </div>
        )}
        <Grid
          list={list}
          id='merchantNo'
          fixedLayoutMinWidth={audit ? 960 : undefined}
          columns={[
            ...merchantColumns,
            {
              title: audit ? '审核状态' : '状态',
              render: (_, m) => (
                <>
                  {audit && hasPassedReview(m.status) ? (
                    <Tag color='green'>审核通过</Tag>
                  ) : (
                    <Badge value={m.status} />
                  )}
                  {audit && m.status === 'REJECTED' && m.reason && (
                    <div className={styles.auditSecondary}>
                      {m.reason.length > 18
                        ? `${m.reason.slice(0, 18)}…`
                        : m.reason}
                    </div>
                  )}
                </>
              ),
            },
            {
              title: '操作',
              ...(audit && {
                width: status === 'PENDING' ? 112 : 80,
                className: styles.auditActions,
              }),
              render: (_, m) => (
                <>
                  {audit && m.status === 'PENDING' ? (
                    <>
                      <Button type='link' onClick={() => open(m, 'approve')}>
                        一键通过
                      </Button>
                      <Button
                        danger
                        type='link'
                        onClick={() => open(m, 'reject')}
                      >
                        驳回
                      </Button>
                    </>
                  ) : (
                    <Button type='link' onClick={() => open(m)}>
                      {audit ? '查看详情' : '查看资料详情'}
                    </Button>
                  )}
                  {!audit && toggle(m)}
                </>
              ),
            },
          ]}
        />
      </section>
      <Drawer
        width={800}
        open={!!selected}
        onClose={() => select(undefined)}
        title={audit ? '商户入驻资质审阅' : '入驻商家档案详情'}
        footer={
          selected &&
          (audit ? (
            <div className={styles.auditFooter}>
              {(showReject || showApprove) && (
                <Space wrap className={styles.auditFooterActions}>
                  {showReject && (
                    <Button
                      danger
                      loading={busy}
                      disabled={!reason.trim()}
                      onClick={() => change(selected, 'REJECTED')}
                    >
                      审核驳回
                    </Button>
                  )}
                  {showApprove && (
                    <Button
                      type='primary'
                      loading={busy}
                      onClick={() => change(selected, 'APPROVED')}
                    >
                      审核通过（开通核销权限）
                    </Button>
                  )}
                </Space>
              )}
              <Button
                className={styles.auditClose}
                onClick={() => select(undefined)}
              >
                关闭
              </Button>
            </div>
          ) : (
            <div className={styles.auditFooter}>
              <Button
                className={styles.auditClose}
                onClick={() => select(undefined)}
              >
                关闭
              </Button>
            </div>
          ))
        }
      >
        {selected && (
          <Space direction='vertical' size='large' style={{ width: '100%' }}>
            <Descriptions
              bordered
              size='small'
              column={1}
              title={audit ? '商户申报详情' : '商家基础与资质资料'}
              className={styles.auditDetails}
            >
              {!audit && (
                <Descriptions.Item label='平台商户号'>
                  <code>{selected.merchantNo || '-'}</code>
                </Descriptions.Item>
              )}
              {!audit && (
                <Descriptions.Item label='当前状态'>
                  <Badge value={selected.status} />
                </Descriptions.Item>
              )}
              {(
                [
                  [
                    '商户全称',
                    selected.name ? (
                      <strong>{selected.name}</strong>
                    ) : (
                      selected.name
                    ),
                  ],
                  [
                    '类型',
                    selected.category ? (
                      <Tag color='blue'>{selected.category}</Tag>
                    ) : (
                      selected.category
                    ),
                  ],
                  [
                    '统一信用代码',
                    selected.creditCode ? (
                      <code>{selected.creditCode}</code>
                    ) : (
                      selected.creditCode
                    ),
                  ],
                  [
                    audit ? '门店联系人' : '店长联系方式',
                    selected.manager && selected.phone
                      ? `${selected.manager} (${selected.phone})`
                      : [selected.manager, selected.phone]
                          .filter(Boolean)
                          .join(' / '),
                  ],
                  ['铺位号', selected.booth],
                ] as const
              ).map(([k, v]) => (
                <Descriptions.Item key={k} label={k}>
                  {v || (audit ? '—' : '-')}
                </Descriptions.Item>
              ))}
              {!audit && (
                <Descriptions.Item label='入驻申请时间'>
                  {selected.appliedAt?.slice(0, 16) || '-'}
                </Descriptions.Item>
              )}
              {!audit && (
                <Descriptions.Item label='累计有效核销'>
                  {selected.verified} 笔（补贴总额 {money(selected.amount)}）
                </Descriptions.Item>
              )}
            </Descriptions>
            {showReject && (
              <div className={styles.rejectionSection}>
                <h4>
                  <label htmlFor='audit-rejection-reason'>
                    {reviewMode === 'reject' && (
                      <span className={styles.requiredMark} aria-hidden='true'>
                        *
                      </span>
                    )}
                    审核意见 / 驳回原因说明（驳回时必填）：
                  </label>
                </h4>
                <Space wrap size={8} className={styles.rejectionReasons}>
                  {['门店名称有误', '统一信用代码有误', '铺位号有误'].map(
                    (text, index) => (
                      <button
                        key={text}
                        type='button'
                        onClick={() => setReason(text)}
                      >
                        原因{index + 1}：{text}
                      </button>
                    ),
                  )}
                </Space>
                <Input.TextArea
                  id='audit-rejection-reason'
                  aria-required={reviewMode === 'reject'}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  placeholder='请填写驳回原因'
                />
              </div>
            )}
            {audit && selected.status === 'REJECTED' && (
              <div>驳回原因：{selected.reason}</div>
            )}
            {!audit && (
              <>
                <Table<Staff>
                  title={() => '门店授权核销员列表'}
                  rowKey='phone'
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: false,
                    hideOnSinglePage: true,
                  }}
                  loading={staff.isLoading}
                  locale={{ emptyText: '暂无绑定店员' }}
                  dataSource={staff.data}
                  columns={[
                    { title: '序号', render: (_, r, i) => i + 1 },
                    { title: '店员姓名', dataIndex: 'name' },
                    { title: '登录手机号', dataIndex: 'phone' },
                    {
                      title: '身份标识',
                      dataIndex: 'role',
                      render: (role: string) => (
                        <Tag color='blue'>
                          {role === '授权店员' ? '核销店员' : role || '-'}
                        </Tag>
                      ),
                    },
                  ]}
                />
              </>
            )}
          </Space>
        )}
      </Drawer>
    </>
  );
}
