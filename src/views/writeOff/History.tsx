import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  DatePicker,
  Descriptions,
  Drawer,
  Input,
  Radio,
  Select,
  Space,
  Tag,
} from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import type { ReactNode } from 'react';

import styles from './index.module.less';
import {
  Badge,
  downloadExcel,
  Flow,
  get,
  Grid,
  ListSection,
  labels,
  Log,
  Metrics,
  money,
  options,
  post,
  ShopSelect,
  Totals,
  useAction,
  useData,
  useDrawer,
  useList,
} from './shared';

const fmt = 'YYYY-MM-DD';
function recordDates(
  period: string,
  custom: [string, string],
): [string, string] {
  if (period === '自定义') return custom;
  const today = dayjs();
  if (period === '昨天') {
    const yesterday = today.subtract(1, 'day').format(fmt);
    return [yesterday, yesterday];
  }
  return [
    today.subtract(period === '近7天' ? 6 : 0, 'day').format(fmt),
    today.format(fmt),
  ];
}
function Range({
  value,
  onChange,
  onClear,
}: {
  value: [string, string] | null;
  onChange: (value: [string, string]) => void;
  onClear?: () => void;
}) {
  return (
    <DatePicker.RangePicker
      allowClear={!!onClear}
      value={value && [dayjs(value[0]), dayjs(value[1])]}
      onChange={v => {
        if (!v) onClear?.();
        else if (v[0] && v[1]) onChange([v[0].format(fmt), v[1].format(fmt)]);
      }}
    />
  );
}
export function Records() {
  const [period, setPeriod] = useState('今天');
  const [customRange, setCustomRange] = useState<[string, string]>(() => {
    const today = dayjs().format(fmt);
    return [today, today];
  });
  const [merchantNo, shop] = useState<string>();
  const [method, setMethod] = useState<string>();
  const [keyword, search] = useState('');
  const { selected, select, isCurrent } = useDrawer<Flow>();
  const [reversingNo, setReversingNo] = useState<string>();
  const [reason, setReason] = useState('');
  const reversing = reversingNo !== undefined;
  const closeReverseDrawer = () => select(undefined);
  function currentFilters() {
    const [start, end] = recordDates(period, customRange);
    return { start, end, merchantNo, method, keyword };
  }
  const params = currentFilters();
  const list = useList<Flow>('records', params);
  const stats = useData<Totals>('recordSummary', params);
  const rank = useData<
    {
      merchantNo: string;
      name: string;
      verified: number;
      amount: number | null;
    }[]
  >('rank', params);
  const { run, busy } = useAction();
  const client = useQueryClient();
  function changePeriod(p: string) {
    if (p === '自定义') setCustomRange(recordDates(period, customRange));
    setPeriod(p);
  }
  async function reverseRecord(record: Flow) {
    const trimmedReason = reason.trim();
    if (reversing || !trimmedReason) return;
    setReversingNo(record.verifyNo);
    try {
      await run(async () => {
        await post(
          'reverse',
          { verifyNo: record.verifyNo },
          { reason: trimmedReason },
        );
        await client.invalidateQueries(['writeOff']);
        if (isCurrent()) closeReverseDrawer();
      });
    } finally {
      setReversingNo(undefined);
    }
  }
  function exportRows() {
    return run(async () => {
      const rows = await get<Flow[]>('exportRecords', currentFilters());
      await downloadExcel(
        '核销财务结算报表',
        [
          '核销流水号',
          '平台兑换码',
          '制码批次号',
          '商品SKU',
          '商品名称',
          '补贴单价',
          '核销门店',
          '操作员',
          '核销方式',
          '核销时间',
          '状态',
        ],
        rows.map(r => [
          r.verifyNo,
          r.code,
          r.batch,
          r.sku,
          r.name,
          r.price,
          r.merchantName,
          r.operator,
          labels[r.method] || r.method,
          r.verifiedAt,
          labels[r.status],
        ]),
      );
    });
  }
  return (
    <>
      <ListSection>
        <Space wrap>
          <Radio.Group
            optionType='button'
            value={period}
            options={['今天', '昨天', '近7天', '自定义']}
            onChange={e => changePeriod(e.target.value)}
          />
          {period === '自定义' && (
            <Range value={customRange} onChange={setCustomRange} />
          )}
          <ShopSelect approved value={merchantNo} onChange={shop} />
          <Select
            allowClear
            placeholder='核销方式'
            value={method}
            options={options(['SCAN', 'MANUAL'])}
            onChange={setMethod}
          />
          <Input
            allowClear
            style={{ width: 360 }}
            placeholder='兑换码 / 流水号 / 商品名称'
            value={keyword}
            onChange={e => search(e.target.value)}
          />
          <Button type='primary' loading={busy} onClick={() => exportRows()}>
            导出财务结算报表
          </Button>
        </Space>
      </ListSection>

      <Metrics
        items={[
          ['全平台有效核销笔数', stats.data?.verified],
          ['应结商家补贴总额', stats.data && money(stats.data.amount)],
          [
            '核销商家 TOP 排行',
            rank.data?.length ? (
              <div style={{ fontSize: 14 }}>
                {rank.data.map((r, i) => (
                  <div key={r.merchantNo}>
                    {i + 1}. {r.name} · {r.verified} 笔 · {money(r.amount)}
                  </div>
                ))}
              </div>
            ) : null,
          ],
        ]}
      />
      <ListSection>
        <Grid
          id='verifyNo'
          list={list}
          fixedLayoutMinWidth={1400}
          columns={[
            {
              title: '核销流水号 / 制码批次',
              width: 250,
              className: styles.recordCell,
              render: (_, r) => (
                <>
                  {r.verifyNo}
                  <div className={styles.recordSecondary}>
                    批次：{r.batch || '-'}
                  </div>
                </>
              ),
            },
            {
              title: '平台兑换码',
              dataIndex: 'code',
              width: 174,
              render: (code: string) => <Tag color='blue'>{code}</Tag>,
            },
            {
              title: '核销商品 / 结算单价',
              width: 193,
              className: styles.recordCell,
              render: (_, r) => (
                <>
                  {r.name}
                  <div className={styles.recordSecondary}>
                    结算单价：{money(r.price)}
                  </div>
                </>
              ),
            },
            {
              title: '核销门店 / 操作员',
              width: 183,
              className: styles.recordCell,
              render: (_, r) => (
                <>
                  {r.merchantName}
                  <div className={styles.recordSecondary}>
                    操作员：{r.operator || '-'}
                    {r.operatorPhone && (
                      <span style={{ whiteSpace: 'nowrap' }}>
                        （{r.operatorPhone}）
                      </span>
                    )}
                  </div>
                </>
              ),
            },
            {
              title: '核销方式',
              width: 205,
              render: (_, r) => <>{labels[r.method] || r.method}</>,
            },
            { title: '核销时间', dataIndex: 'verifiedAt', width: 155 },
            {
              title: '状态',
              width: 112,
              render: (_, r) => <Badge value={r.status} />,
            },
            {
              title: '操作',
              fixed: 'right',
              width: 128,
              render: (_, r) =>
                r.status === 'NORMAL' && (
                  <Button
                    danger
                    type='link'
                    disabled={r.verifyNo === reversingNo}
                    style={{ paddingInlineStart: 0, borderInlineStartWidth: 0 }}
                    onClick={() => {
                      select(r);
                      setReason('');
                    }}
                  >
                    核销冲正(撤销)
                  </Button>
                ),
            },
          ]}
        />
      </ListSection>
      <Drawer
        title='异常核销人工冲正'
        open={!!selected}
        width='min(720px, 100vw)'
        closable={false}
        maskClosable={!reversing}
        keyboard={!reversing}
        onClose={closeReverseDrawer}
        extra={
          <Button disabled={reversing} onClick={closeReverseDrawer}>
            关闭
          </Button>
        }
        footer={
          <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button disabled={reversing} onClick={closeReverseDrawer}>
              取消
            </Button>
            <Button
              danger
              type='primary'
              disabled={!reason.trim()}
              loading={reversing}
              onClick={() => selected && reverseRecord(selected)}
            >
              确定执行冲正
            </Button>
          </Space>
        }
      >
        {selected && (
          <Space direction='vertical' size={16} style={{ width: '100%' }}>
            <Alert
              type='error'
              message='冲正回滚操作确认'
              description={
                <>
                  执行冲正后，本笔核销流水将标记为「已冲正撤销」，不计入结算补贴，并记录操作日志。
                  原兑换码 {selected.code}{' '}
                  将解除核销。仍在有效期内时恢复为「待核销」，对应商品待核销库存加
                  1。
                </>
              }
            />
            <Descriptions
              column={1}
              bordered
              items={[
                {
                  key: 'verifyNo',
                  label: '核销流水号',
                  children: selected.verifyNo,
                },
                {
                  key: 'code',
                  label: '平台兑换码',
                  children: <strong>{selected.code}</strong>,
                },
                {
                  key: 'name',
                  label: '商品名称',
                  children: `${selected.name}（结算单价：${money(
                    selected.price,
                  )}）`,
                },
                {
                  key: 'merchant',
                  label: '核销门店',
                  children: selected.operator
                    ? `${selected.merchantName}（${selected.operator}）`
                    : selected.merchantName,
                },
              ]}
              className={styles.reverseDetails}
            />
            <div>
              <label
                className={styles.reverseReasonLabel}
                htmlFor='reverse-reason'
              >
                <span className={styles.requiredMark} aria-hidden='true'>
                  *
                </span>
                冲正原因说明
              </label>
              <Input.TextArea
                id='reverse-reason'
                aria-required='true'
                disabled={reversing}
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder='请填写冲正原因'
              />
            </div>
          </Space>
        )}
      </Drawer>
    </>
  );
}
export function Logs() {
  const [keyword, search] = useState('');
  const [status, setStatus] = useState<string>();
  const [range, setRange] = useState<[string, string] | null>(() => {
    const today = dayjs();
    return [today.subtract(29, 'day').format(fmt), today.format(fmt)];
  });
  const [selected, select] = useState<Log>();
  const closeDetails = () => select(undefined);
  const params = { keyword, status, start: range?.[0], end: range?.[1] };
  const list = useList<Log>('logs', params);
  const { run, busy } = useAction();
  return (
    <ListSection
      title='操作日志'
      actions={
        <Button
          loading={busy}
          onClick={() =>
            run(async () => {
              const rows = await get<Log[]>('exportLogs', params);
              await downloadExcel(
                '核销运营操作日志',
                ['操作人', '业务事件', '业务入口', '时间', '结果'],
                rows.map(r => [
                  r.operator,
                  r.event,
                  r.entry,
                  r.time,
                  labels[r.result] || r.result,
                ]),
              );
            })
          }
        >
          导出日志
        </Button>
      }
    >
      <Space wrap style={{ marginBottom: 16 }}>
        <Input
          allowClear
          placeholder='操作人 / 事件'
          value={keyword}
          onChange={e => search(e.target.value)}
        />
        <Range
          value={range}
          onChange={setRange}
          onClear={() => setRange(null)}
        />
        <Select
          allowClear
          placeholder='全部结果'
          options={options(['SUCCESS', 'FAIL'])}
          value={status}
          onChange={setStatus}
        />
      </Space>
      <Grid
        list={list}
        id='id'
        columns={[
          { title: '操作人', dataIndex: 'operator' },
          { title: '业务事件', dataIndex: 'event' },
          { title: '业务入口', dataIndex: 'entry' },
          { title: '时间', dataIndex: 'time' },
          {
            title: '结果',
            className: styles.logResult,
            render: (_, r) => <Badge value={r.result} />,
          },
          {
            title: '操作',
            className: styles.logActions,
            render: (_, r) => (
              <Button type='link' onClick={() => select(r)}>
                详情
              </Button>
            ),
          },
        ]}
      />
      <Drawer
        title='操作日志详情'
        width='min(720px, 100vw)'
        open={!!selected}
        onClose={closeDetails}
        styles={{ footer: { textAlign: 'center' } }}
        footer={<Button onClick={closeDetails}>关闭</Button>}
      >
        {selected && (
          <Descriptions
            bordered
            column={1}
            className={styles.logDetails}
            items={(
              [
                ['日志编号', selected.id],
                ['操作人', selected.operator],
                ['业务事件', selected.event],
                ['业务入口', selected.entry],
                ['操作时间', selected.time],
                ['操作结果', <Badge value={selected.result} />],
                ['来源 IP', selected.ip || '-'],
                ['事件详细报文描述', selected.detail || '-'],
              ] satisfies [string, ReactNode][]
            ).map(([label, children]) => ({ key: label, label, children }))}
          />
        )}
      </Drawer>
    </ListSection>
  );
}
