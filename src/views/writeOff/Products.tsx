import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Drawer,
  Form,
  Input,
  Progress,
  Select,
  Space,
  Tag,
  message,
} from 'antd';
import copy from 'copy-to-clipboard';
import dayjs, { Dayjs } from 'dayjs';
import { useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import styles from './index.module.less';
import {
  downloadExcel,
  Grid,
  ListSection,
  labels,
  money,
  options,
  percent,
  post,
  Product,
  ShopSelect,
  Totals,
  useAction,
  useData,
  useDrawer,
  useList,
  Voucher,
} from './shared';

const path = '/writeOff/products';
type ProductNavigation = {
  list?: { keyword: string; merchant?: string; page: number };
};
const categories = ['实物商品', '现制饮品', '文创周边', '骑行出行服务'];
const scopes = ['全平台合作门店通兑', '指定连锁门店核销'];
const required = [{ required: true, message: '请填写此项' }];
function isPastExpiryDate(date: Dayjs) {
  return date.isBefore(dayjs(), 'day');
}

function numericRules(
  pattern: RegExp,
  min: number,
  max: number,
  errorMessage: string,
  mandatory = true,
) {
  return [
    ...(mandatory ? required : []),
    {
      async validator(_: unknown, value?: string) {
        if (
          value &&
          (!pattern.test(value) || Number(value) < min || Number(value) > max)
        ) {
          throw new Error(errorMessage);
        }
      },
    },
  ];
}
const quantityRules = numericRules(
  /^\d+$/,
  1,
  2147483647,
  '请输入 1 至 2147483647 的整数',
);
const gramsRules = numericRules(
  /^(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/,
  0.001,
  999999999999.999,
  '请输入大于 0 的减碳量，最多 12 位整数、3 位小数',
  false,
);
const priceRules = numericRules(
  /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/,
  0,
  9999999999.99,
  '请输入非负结算单价，最多 10 位整数、2 位小数',
  false,
);
function validity(expiresAt?: string | null) {
  if (!expiresAt) return '长期有效';
  return dayjs(expiresAt).format('YYYY-MM-DD HH:mm:ss');
}

function ProductMetrics({ stats }: { stats?: Totals }) {
  const cards = [
    {
      title: '在架兑换商品（SKU）',
      value: stats?.products,
      unit: '款',
    },
    {
      title: '累计按库存生成兑换码',
      value: stats?.total,
      unit: '张',
      tag: <Tag color='green'>已导出 {stats?.exported ?? '—'} 张</Tag>,
    },
    {
      title: '线下门店已核销券码',
      value: stats?.used,
      unit: '张',
    },
    {
      title: '剩余待核销券码库存',
      value: stats?.available,
      unit: '张',
    },
  ];
  return (
    <div className={styles.productMetrics}>
      {cards.map(({ title, value, unit, tag }) => (
        <Card key={title} size='small'>
          <div className={styles.productMetricHeader}>
            <span>{title}</span>
            {tag}
          </div>
          <div className={styles.productMetricValue}>
            {value ?? '—'} <small>{unit}</small>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function Products() {
  const history = useHistory();
  const location = useLocation<ProductNavigation | undefined>();
  const client = useQueryClient();
  const voucherPage = location.pathname.endsWith('/vouchers');
  const sku = new URLSearchParams(location.search).get('sku') || '';
  const { keyword = '', merchant, page = 1 } = location.state?.list ?? {};
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>();
  const [exportState, setExport] = useState<string>();
  const {
    selected: drawer,
    select: setDrawer,
    isCurrent,
  } = useDrawer<'create' | 'stock' | 'reissue'>();
  const [stockRequestId, setStockRequestId] = useState<string>();
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  useEffect(() => {
    setSelectedCodes([]);
  }, [sku, search, status, exportState]);
  const [active, setActive] = useState<Product>();
  const [form] = Form.useForm();
  const stats = useData<Totals>('summary');
  const s = stats.data;
  const items = useData<Product[]>('productChoices', {}, voucherPage);
  const selected = items.data?.find(p => p.sku === sku);
  function updateList(
    nextKeyword: string,
    nextMerchant?: string,
    nextPage = 1,
  ) {
    history.replace(path, {
      list: { keyword: nextKeyword, merchant: nextMerchant, page: nextPage },
    });
  }
  const products = useList<Product>(
    'products',
    { keyword, merchantNo: merchant },
    !voucherPage,
    {
      current: page,
      onChange: nextPage => updateList(keyword, merchant, nextPage),
    },
  );
  const vouchers = useList<Voucher>(
    'vouchers',
    { keyword: search, status, exportState, sku: sku || undefined },
    voucherPage,
  );
  const { run, busy } = useAction();
  const stockProduct =
    (voucherPage ? items.data : products.rows)?.find(
      p => p.sku === active?.sku,
    ) ?? active;
  function selectSku(value: string) {
    const query = value ? `?sku=${encodeURIComponent(value)}` : '';
    const destination = `${path}/vouchers${query}`;
    if (voucherPage) {
      if (sku !== value) history.replace(destination, location.state);
    } else {
      history.push(destination);
    }
  }
  const returnToList = () => history.replace(path);
  function showCodes(value: string) {
    vouchers.pagination.onChange(1);
    setStatus(undefined);
    setExport(undefined);
    setSearch('');
    selectSku(value);
  }
  function open(kind: 'create' | 'stock' | 'reissue', p?: Product) {
    setStockRequestId(kind !== 'create' ? crypto.randomUUID() : undefined);
    setActive(p);
    form.resetFields();
    setDrawer(kind);
  }
  function submit(
    values: Omit<Product, 'price' | 'grams' | 'expiresAt'> & {
      expiresAt?: Dayjs | null;
      quantity: string;
      price: string;
      grams: string;
    },
  ) {
    return run(async () => {
      const quantity = Number(values.quantity);
      if (drawer === 'reissue') {
        await post(
          'reissue',
          {},
          {
            sku: active?.sku,
            codes: selectedCodes,
            requestId: stockRequestId,
            expiresAt: values.expiresAt?.format('YYYY-MM-DD HH:mm:ss'),
          },
        );
        setSelectedCodes([]);
      } else if (drawer === 'create')
        await post(
          'create',
          {},
          {
            ...values,
            // 按用户选择的日期与时分秒保存截止时刻。
            expiresAt: values.expiresAt?.format('YYYY-MM-DD HH:mm:ss') ?? null,
            price:
              values.price === undefined || values.price === ''
                ? undefined
                : Number(values.price),
            grams:
              values.grams === undefined || values.grams === ''
                ? undefined
                : Number(values.grams),
            quantity,
          },
        );
      else
        await post(
          'stock',
          { sku: active?.sku, requestId: stockRequestId },
          {
            quantity,
            expiresAt: values.expiresAt?.format('YYYY-MM-DD HH:mm:ss'),
          },
        );
      const value = drawer === 'create' ? values.sku : active!.sku;
      await client.invalidateQueries(['writeOff']);
      if (!isCurrent() || history.location.key !== location.key) return;
      setDrawer(undefined);
      showCodes(value);
    });
  }
  function exportCodes(value: string) {
    return run(async () => {
      const rows = await post<Voucher[]>('exportVouchers', { sku: value }, {});
      await downloadExcel(
        `兑换码包_${value}`,
        [
          '平台兑换码',
          '商品SKU编码',
          '商品名称',
          '减碳量(g)',
          '结算单价(元)',
          '制码批次号',
          '截止有效期',
          '当前核销状态',
        ],
        rows.map(v => [
          v.code,
          v.sku,
          v.name,
          v.grams,
          v.price,
          v.batch,
          v.expiresAt || '长期有效',
          labels[v.status],
        ]),
      );
      await client.invalidateQueries(['writeOff']);
    });
  }
  return (
    <>
      {voucherPage ? (
        <>
          <div className={styles.navigation}>
            <Button onClick={returnToList}>← 返回商品列表</Button>
          </div>
          {selected && (
            <Alert
              className={styles.voucherBanner}
              type='info'
              message={`${selected.name}（SKU：${selected.sku}）`}
              description={
                <Space wrap>
                  <span>
                    减碳量：
                    {selected.grams == null ? '-' : `${selected.grams} g`}
                  </span>
                  <span>结算价：{money(selected.price)}</span>
                  <span>有效期：{validity(selected.expiresAt)}</span>
                </Space>
              }
              action={
                <Space wrap>
                  <Button
                    disabled={!selectedCodes.length || busy}
                    onClick={() => open('reissue', selected)}
                  >
                    补码
                  </Button>
                  <Button onClick={() => open('stock', selected)}>
                    + 追加库存制码
                  </Button>
                  <Button
                    type='primary'
                    loading={busy}
                    onClick={() => exportCodes(selected.sku)}
                  >
                    导出本商品兑换码
                  </Button>
                </Space>
              }
            />
          )}
          <div className={styles.productMetrics}>
            {[
              { title: '平台兑换码池总量', value: s?.total },
              { title: '已导出交付平台', value: s?.exported },
              { title: '待核销可用券码', value: s?.available },
              { title: '线下已核销券码', value: s?.used },
            ].map(({ title, value }) => (
              <Card key={title} size='small'>
                <div className={styles.productMetricHeader}>{title}</div>
                <div className={styles.productMetricValue}>
                  {value ?? '—'} <small>张</small>
                </div>
              </Card>
            ))}
          </div>
          <ListSection>
            {selectedCodes.length > 0 && (
              <Space style={{ marginBottom: 12 }}>
                <span>已选 {selectedCodes.length} 张</span>
                <Button
                  type='link'
                  disabled={busy}
                  onClick={() => setSelectedCodes([])}
                >
                  清空选择
                </Button>
              </Space>
            )}
            <Space wrap style={{ marginBottom: 16 }}>
              <Select
                showSearch
                optionFilterProp='label'
                style={{ minWidth: 180 }}
                value={sku || undefined}
                placeholder='全部商品 SKU'
                options={items.data?.map(p => ({
                  label: `${p.name}（${p.sku}）`,
                  value: p.sku,
                }))}
                onChange={value => selectSku(value)}
              />
              <Select
                allowClear
                value={exportState}
                placeholder='导出状态'
                onChange={setExport}
                options={[
                  { value: 'EXPORTED', label: '已导出' },
                  { value: 'UNEXPORTED', label: '待导出' },
                ]}
              />
              <Select
                allowClear
                placeholder='核销状态'
                value={status}
                onChange={setStatus}
                options={options(['UNUSED', 'USED', 'EXPIRED'])}
              />
              <Input
                placeholder='兑换码 / 批次号'
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <Button onClick={() => showCodes('')}>重置</Button>
            </Space>
            <Grid
              list={vouchers}
              rowSelection={{
                selectedRowKeys: selectedCodes,
                preserveSelectedRowKeys: true,
                onChange: keys => setSelectedCodes(keys.map(String)),
                getCheckboxProps: row => ({
                  disabled: busy || row.status !== 'EXPIRED',
                  title:
                    row.status !== 'EXPIRED'
                      ? '仅过期未核销券可补码'
                      : undefined,
                }),
              }}
              id='code'
              fixedLayoutMinWidth={1150}
              columns={[
                {
                  title: '平台唯一兑换码',
                  width: 160,
                  render: (_, r) => (
                    <code className={styles.productSku}>{r.code}</code>
                  ),
                },
                {
                  title: '来源',
                  width: 70,
                  render: (_, r) =>
                    r.source === 'GD'
                      ? '高德'
                      : r.source === 'MT'
                      ? '美团'
                      : '-',
                },
                {
                  title: '关联商品名称 / SKU / 结算价',
                  width: 230,
                  render: (_, r) => (
                    <>
                      {r.name}
                      <div className={styles.productSubtext}>
                        {r.sku} · 结算价 {money(r.price)}
                      </div>
                    </>
                  ),
                },
                {
                  title: '制码批次号',
                  width: 170,
                  render: (_, r) => (
                    <span className={styles.voucherBatch}>{r.batch}</span>
                  ),
                },
                {
                  title: '导出状态',
                  width: 100,
                  render: (_, r) => (
                    <Tag color={r.exported ? 'green' : 'orange'}>
                      {r.exported ? '已导出' : '待导出'}
                    </Tag>
                  ),
                },
                {
                  title: '核销状态',
                  width: 100,
                  render: (_, r) => (
                    <>
                      <Tag
                        color={
                          { UNUSED: 'blue', USED: 'green', EXPIRED: 'red' }[
                            r.status
                          ]
                        }
                      >
                        {labels[r.status]}
                      </Tag>
                    </>
                  ),
                },
                {
                  title: '核销详情 / 有效期限',
                  width: 180,
                  render: (_, r) =>
                    r.status === 'USED' ? (
                      <>
                        {r.usedMerchant}
                        <div className={styles.productSubtext}>{r.usedAt}</div>
                      </>
                    ) : (
                      validity(r.expiresAt)
                    ),
                },
                {
                  title: '操作',
                  width: 140,
                  render: (_, r) => (
                    <Space
                      direction='vertical'
                      align='start'
                      size={0}
                      className={styles.productActions}
                    >
                      <Button
                        type='link'
                        onClick={() =>
                          copy(r.code)
                            ? message.success('已复制券码')
                            : message.error('复制失败')
                        }
                      >
                        复制券码
                      </Button>
                      <Button
                        type='link'
                        disabled={busy}
                        onClick={() => exportCodes(r.sku)}
                      >
                        导出所属 SKU
                      </Button>
                    </Space>
                  ),
                },
              ]}
            />
          </ListSection>
        </>
      ) : (
        <>
          <Alert
            type='info'
            message='平台建品与按库存批量生成兑换码说明'
            description='1. 在本平台新增减碳兑换商品并设定【库存数量】 → 2. 系统按初始库存或追加库存 1:1 自动生成唯一兑换码 → 3. 点击操作列【管理兑换码】，导出券码包交付合作平台 → 4. 用户在合作平台兑换获码后，前往线下合作门店扫码或输码核销。'
          />
          <ProductMetrics stats={s} />
          <ListSection title='商品列表'>
            <div className={styles.filterBar}>
              <Space wrap>
                <Input
                  placeholder='商品名称 / SKU'
                  value={keyword}
                  onChange={e => updateList(e.target.value, merchant)}
                />
                <ShopSelect
                  value={merchant}
                  onChange={value => updateList(keyword, value)}
                />
                <Button onClick={() => updateList('')}>重置</Button>
              </Space>
              <Button type='primary' onClick={() => open('create')}>
                新增商品
              </Button>
            </div>
            <Grid
              list={products}
              id='sku'
              fixedLayoutMinWidth={1020}
              columns={[
                {
                  title: '商品 SKU / 分类',
                  width: '13%',
                  render: (_, p) => (
                    <>
                      <code className={styles.productSku}>{p.sku}</code>
                      <div className={styles.productSubtext}>{p.category}</div>
                    </>
                  ),
                },
                {
                  title: '商品名称 / 减碳量 / 有效期',
                  width: '24%',
                  render: (_, p) => (
                    <>
                      {p.name}
                      <div className={styles.productSubtext}>
                        减碳量：
                        {p.grams == null
                          ? '-'
                          : `${p.grams.toLocaleString('zh-CN')}g`}{' '}
                        · 有效期：
                        {validity(p.expiresAt)}
                      </div>
                    </>
                  ),
                },
                {
                  title: '商家名称',
                  width: '18%',
                  render: (_, p) => p.merchantName,
                },
                {
                  title: '商家结算单价',
                  width: '10%',
                  render: (_, p) => money(p.price),
                },
                {
                  title: '商品库存与券码核销进度',
                  width: '24%',
                  render: (_, p) => (
                    <>
                      总库存：{p.total} 张（已核销 {p.used} / 待核销{' '}
                      {p.available}）
                      <div className={styles.productProgress}>
                        <Progress
                          percent={percent(p.used, p.total)}
                          showInfo={false}
                        />
                        <span>核销率 {percent(p.used, p.total)}%</span>
                      </div>
                    </>
                  ),
                },
                {
                  title: '操作',
                  render: (_, p) => (
                    <Space
                      direction='vertical'
                      align='start'
                      size={0}
                      className={styles.productActions}
                    >
                      <Button type='link' onClick={() => showCodes(p.sku)}>
                        管理兑换码({p.total})
                      </Button>
                      <Button type='link' onClick={() => open('stock', p)}>
                        追加库存
                      </Button>
                    </Space>
                  ),
                },
              ]}
            />
          </ListSection>
        </>
      )}
      <Drawer
        open={!!drawer}
        width={drawer === 'create' ? 'min(700px, 100vw)' : 520}
        destroyOnClose
        closable={drawer !== 'create'}
        extra={
          drawer === 'create' && (
            <Button onClick={() => setDrawer(undefined)}>关闭</Button>
          )
        }
        title={
          drawer === 'create'
            ? '新增商品'
            : drawer === 'reissue'
            ? '补码'
            : `追加库存 · ${active?.name || ''}`
        }
        onClose={() => setDrawer(undefined)}
        footer={
          <Space
            className={
              drawer === 'create' ? styles.createProductFooter : undefined
            }
          >
            <Button onClick={() => setDrawer(undefined)}>取消</Button>
            <Button type='primary' loading={busy} onClick={() => form.submit()}>
              {drawer === 'create'
                ? '确定创建并生成兑换码'
                : drawer === 'reissue'
                ? '确认补码'
                : '确认并生成兑换码'}
            </Button>
          </Space>
        }
      >
        {drawer === 'reissue' && <p>本次补码 {selectedCodes.length} 张</p>}
        {drawer === 'stock' && stockProduct && (
          <p>
            商品 SKU：{stockProduct.sku} · 当前总制码数：{stockProduct.total} 张
          </p>
        )}
        <Form form={form} layout='vertical' onFinish={values => submit(values)}>
          {drawer === 'create' ? (
            <div className={styles.createProductFields}>
              <Form.Item label='商品 SKU 编码' name='sku' rules={required}>
                <Input maxLength={64} placeholder='请输入' />
              </Form.Item>
              <Form.Item label='商品分类' name='category' rules={required}>
                <Select options={options(categories)} placeholder='请选择' />
              </Form.Item>
              <Form.Item label='商品标准名称' name='name' rules={required}>
                <Input maxLength={160} placeholder='请输入' />
              </Form.Item>
              <Form.Item label='商家名称' name='merchantNo' rules={required}>
                <ShopSelect placeholder='请选择' />
              </Form.Item>
              <Form.Item
                label='展示所需减碳能量'
                name='grams'
                rules={gramsRules}
              >
                <Input inputMode='decimal' suffix='g' placeholder='请输入' />
              </Form.Item>
              <Form.Item
                label='线下门店核销结算单价'
                name='price'
                rules={priceRules}
              >
                <Input inputMode='decimal' suffix='元' placeholder='请输入' />
              </Form.Item>
              <Form.Item
                label='初始商品库存数量（即 1:1 生成兑换码张数）'
                name='quantity'
                rules={quantityRules}
              >
                <Input inputMode='numeric' placeholder='请输入' />
              </Form.Item>
              <Form.Item
                label='兑换码前缀标识'
                name='prefix'
                rules={[{ required: true, message: '请选择兑换码前缀标识' }]}
              >
                <Select
                  placeholder='请选择'
                  options={[
                    { value: 'GD', label: 'GD（高德）' },
                    { value: 'MT', label: 'MT（美团）' },
                  ]}
                />
              </Form.Item>
              <Form.Item
                label='兑换码截止有效期'
                name='expiresAt'
                rules={[
                  {
                    async validator(_, value?: Dayjs | null) {
                      if (value && !value.isAfter(dayjs())) {
                        throw new Error('兑换码截止有效期必须晚于当前时间');
                      }
                    },
                  },
                ]}
              >
                <DatePicker
                  allowClear
                  disabledDate={isPastExpiryDate}
                  showTime={{
                    defaultValue: dayjs().hour(23).minute(59).second(59),
                  }}
                  format='YYYY-MM-DD HH:mm:ss'
                  placeholder='请选择，留空长期有效'
                  style={{ width: '100%' }}
                />
              </Form.Item>
              <Form.Item label='适用门店核销范围' name='scope'>
                <Select
                  allowClear
                  options={options(scopes)}
                  placeholder='请选择'
                />
              </Form.Item>
            </div>
          ) : (
            <>
              {drawer === 'stock' && (
                <Form.Item
                  label='本次追加库存数量'
                  name='quantity'
                  rules={quantityRules}
                >
                  <Input inputMode='numeric' />
                </Form.Item>
              )}
              <Form.Item
                label={drawer === 'reissue' ? '新截止时间' : '本批截止时间'}
                name='expiresAt'
                rules={[
                  {
                    required: drawer === 'reissue',
                    message: '请选择新截止时间',
                  },
                  {
                    async validator(_, value?: Dayjs | null) {
                      if (value && !value.isAfter(dayjs()))
                        throw new Error('截止时间必须晚于当前时间');
                      if (
                        !value &&
                        drawer === 'stock' &&
                        stockProduct?.expiresAt &&
                        !dayjs(stockProduct.expiresAt).isAfter(dayjs())
                      ) {
                        throw new Error('原截止时间已过期，请选择新的截止时间');
                      }
                    },
                  },
                ]}
              >
                <DatePicker
                  allowClear
                  disabledDate={isPastExpiryDate}
                  showTime={{
                    defaultValue: dayjs().hour(23).minute(59).second(59),
                  }}
                  format='YYYY-MM-DD HH:mm:ss'
                  placeholder={
                    drawer === 'reissue'
                      ? '请选择'
                      : '请选择，不选沿用商品原截止时间'
                  }
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </>
          )}
        </Form>
      </Drawer>
    </>
  );
}
