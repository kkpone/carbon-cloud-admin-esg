import { request } from '@api/request';
import { useQuery } from '@tanstack/react-query';
import { Card, Col, Row, Select, Statistic, Table, Tag } from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import styles from './index.module.less';

export interface Product {
  sku: string;
  name: string;
  merchantNo: string;
  merchantName: string;
  category: string;
  prefix: string;
  expiresAt?: string | null;
  scope: string;
  grams: number | null;
  price: number | null;
  total: number;
  used: number;
  available: number;
  exported: number;
}
export interface Merchant {
  merchantNo: string;
  applicationVersion: number;
  name: string;
  category: string;
  creditCode: string;
  manager: string;
  phone: string;
  booth: string;
  status: string;
  reason: string;
  appliedAt: string;
  auditedAt: string;
  amount: number | null;
  verified: number;
}
export interface Staff {
  name: string;
  phone: string;
  role: string;
}
export interface Voucher {
  code: string;
  source: 'GD' | 'MT' | null;
  sku: string;
  name: string;
  price: number | null;
  grams: number | null;
  batch: string;
  exported: boolean;
  status: 'UNUSED' | 'USED' | 'EXPIRED';
  expiresAt?: string;
  usedAt?: string;
  usedMerchant?: string;
}
export interface Flow {
  verifyNo: string;
  code: string;
  batch: string;
  sku: string;
  name: string;
  merchantName: string;
  operator: string;
  operatorPhone?: string;
  method: string;
  price: number | null;
  verifiedAt: string;
  status: string;
}
export interface Log {
  id: number;
  operator: string;
  event: string;
  entry: string;
  time: string;
  result: string;
  ip: string;
  detail: string;
}
export interface Totals {
  merchants: number;
  approved: number;
  reviewApproved: number;
  pending: number;
  rejected: number;
  products: number;
  total: number;
  used: number;
  available: number;
  exported: number;
  verified: number;
  amount: number | null;
  grams: number | null;
}
export type Params = Record<string, string | number | undefined>;
type Reply<T> = {
  code: number;
  msg: string;
  data: T;
  rows?: T;
  total?: number;
};
async function call<T>(path: string, params?: Params, body?: object) {
  const response = await request<Reply<T>>({
    url: `/writeOff/${path}`,
    method: body ? 'post' : 'get',
    params,
    data: body,
  });
  if (response.data.code !== 200) return Promise.reject(response);
  return response.data;
}
export async function get<T>(path: string, params?: Params) {
  return (await call<T>(path, params)).data;
}
export async function post<T>(path: string, params: Params, body: object) {
  return (await call<T>(path, params, body)).data;
}
export const writeOffQueryOptions = {
  retry: false,
  refetchOnWindowFocus: false,
};

export function useData<T>(path: string, params: Params = {}, enabled = true) {
  return useQuery(['writeOff', path, params], () => get<T>(path, params), {
    ...writeOffQueryOptions,
    enabled,
  });
}
export function useList<T>(
  path: string,
  filters: Params,
  enabled = true,
  pageControl?: { current: number; onChange: (page: number) => void },
) {
  const key = JSON.stringify(filters);
  const [current, setCurrent] = useState({ key, page: 1 });
  const page = pageControl?.current ?? (current.key === key ? current.page : 1);
  if (!pageControl && current.key !== key) setCurrent({ key, page: 1 });
  const query = useQuery(
    ['writeOff', path, filters, page],
    () => call<T[]>(path, { ...filters, pageNum: page, pageSize: 10 }),
    { ...writeOffQueryOptions, enabled },
  );
  return {
    rows: query.data?.rows ?? [],
    busy: query.isFetching,
    error: query.error,
    pagination: {
      current: page,
      pageSize: 10,
      total: query.data?.total ?? 0,
      showSizeChanger: false,
      showTotal: (total: number) => `共 ${total} 条`,
      onChange:
        pageControl?.onChange ?? ((n: number) => setCurrent({ key, page: n })),
    },
  };
}
export function ListSection({
  title,
  actions,
  children,
}: {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      {title && (
        <header className={styles.listHeader}>
          <h2>{title}</h2>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function Grid<T extends object>({
  list,
  columns,
  id,
  fixedLayoutMinWidth,
  rowSelection,
}: {
  list: ReturnType<typeof useList<T>>;
  columns: ColumnsType<T>;
  id: string;
  fixedLayoutMinWidth?: number;
  rowSelection?: TableProps<T>['rowSelection'];
}) {
  return (
    <>
      <Table<T>
        rowSelection={rowSelection}
        rowKey={id}
        size='middle'
        loading={list.busy}
        columns={columns}
        dataSource={list.rows}
        pagination={list.pagination}
        tableLayout={fixedLayoutMinWidth ? 'fixed' : undefined}
        scroll={{ x: fixedLayoutMinWidth ?? 'max-content' }}
      />
    </>
  );
}
// A response may arrive after the operator has closed or reopened the same item.
export function useDrawer<T>() {
  const [entry, setEntry] = useState<{ value: T }>();
  const current = useRef(entry);
  useLayoutEffect(
    () => () => {
      current.current = undefined;
    },
    [],
  );
  function select(value?: T) {
    const next = value === undefined ? undefined : { value };
    current.current = next;
    setEntry(next);
  }
  return {
    selected: entry?.value,
    select,
    currentValue: () => current.current?.value,
    isCurrent: () => entry !== undefined && current.current === entry,
  };
}
export function useAction() {
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } catch {
      // 接口错误由公共请求层统一提示。
    } finally {
      setBusy(false);
    }
  }
  return { run, busy };
}
export function Metrics({
  items,
  cols = 3,
}: {
  items: [string, ReactNode, ReactNode?][];
  cols?: number;
}) {
  return (
    <Row gutter={[16, 16]}>
      {items.map(([label, value, note]) => (
        <Col key={label} span={24 / cols}>
          <Card size='small' style={{ height: '100%' }}>
            <Statistic title={label} valueRender={() => value ?? '—'} />
            {note}
          </Card>
        </Col>
      ))}
    </Row>
  );
}
export const labels: Record<string, string> = {
  APPROVED: '正常营业',
  PENDING: '待审核',
  REJECTED: '已驳回',
  FROZEN: '已冻结',
  USED: '已核销',
  UNUSED: '待核销',
  EXPIRED: '已过期',
  NORMAL: '正常有效',
  REVERSED: '已冲正撤销',
  SUCCESS: '成功',
  FAIL: '失败',
  SCAN: '扫码核销',
  MANUAL: '手输核销',
};
export function Badge({ value }: { value: string }) {
  return (
    <Tag
      color={
        (
          {
            APPROVED: 'green',
            NORMAL: 'green',
            SUCCESS: 'green',
            USED: 'green',
            PENDING: 'orange',
            REVERSED: 'red',
            REJECTED: 'red',
            FAIL: 'red',
          } as Record<string, string>
        )[value]
      }
    >
      {labels[value] || value}
    </Tag>
  );
}
export const money = (n?: number | null) =>
  n == null ? '-' : `¥${Number(n).toFixed(2)}`;
export const percent = (used: number, total: number) =>
  total ? Number(((100 * used) / total).toFixed(1)) : 0;
export const options = (values: string[]) =>
  values.map(value => ({ label: labels[value] || value, value }));
export const hasPassedReview = (status: string) =>
  status === 'APPROVED' || status === 'FROZEN';
export function ShopSelect({
  value,
  onChange,
  approved = false,
  placeholder = '商家名称',
}: {
  value?: string;
  onChange?: (v: string) => void;
  approved?: boolean;
  placeholder?: string;
}) {
  const shops = useData<Merchant[]>('choices');
  return (
    <>
      <Select
        allowClear
        showSearch
        optionFilterProp='label'
        placeholder={placeholder}
        style={{ minWidth: 170 }}
        value={value}
        onChange={onChange}
        options={shops.data
          ?.filter(m => !approved || hasPassedReview(m.status))
          .map(m => ({ value: m.merchantNo, label: m.name }))}
      />
    </>
  );
}
export async function downloadExcel(
  name: string,
  header: string[],
  rows: (string | number | undefined | null)[][],
) {
  const { Workbook } = await import('exceljs');
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('数据');
  sheet.addRow(header);
  rows.forEach(row => sheet.addRow(row.map(value => value ?? '')));
  const displayWidth = (value: unknown) =>
    Array.from(String(value ?? '')).reduce(
      (width, char) => width + (char.charCodeAt(0) > 255 ? 2 : 1),
      0,
    );
  sheet.columns.forEach((column, index) => {
    const width = rows.reduce(
      (max, row) => Math.max(max, displayWidth(row[index])),
      Math.max(14, displayWidth(header[index])),
    );
    column.width = Math.min(60, width + 3);
  });
  sheet.eachRow(row => {
    row.eachCell(cell => {
      if (typeof cell.value === 'string') cell.numFmt = '@';
      cell.alignment = { vertical: 'middle', wrapText: true };
    });
  });
  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  const buffer = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(
    new Blob([buffer as ArrayBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.xlsx`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
