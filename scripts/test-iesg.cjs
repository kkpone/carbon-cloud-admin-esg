/* Focused checks: node scripts/test-iesg.cjs. Uses the project's TypeScript and Axios. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { test } = require('node:test');
const ts = require('typescript');
const axios = require('axios');

function loadSource(name) {
  const filename = path.resolve(
    __dirname,
    '../src/views/enterpriseCarbonData',
    name,
  );
  // Vite replaces this expression at build time. Node's test harness supplies the same environment slot.
  const source = fs
    .readFileSync(filename, 'utf8')
    .replaceAll(
      'import.meta.env.REACT_APP_SAAS_REQ_URL',
      'process.env.REACT_APP_SAAS_REQ_URL',
    );
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const compiled = new Module(filename, module);
  compiled.paths = Module._nodeModulePaths(path.dirname(filename));
  compiled._compile(output, filename);
  return compiled.exports;
}

test('display preserves disclosure text, zero and high-precision decimal strings', () => {
  const utils = loadSource('utils.ts');
  assert.equal(
    utils.metricDisplay({ valueText: '1,234.00%', valueNumeric: '1234.00' }),
    '1,234.00%',
  );
  assert.equal(utils.metricDisplay({ valueText: '', valueNumeric: '0' }), '0');
  assert.equal(
    utils.metricDisplay({
      valueText: null,
      valueNumeric: '9007199254740993.001',
    }),
    '9007199254740993.001',
  );
  assert.equal(
    utils.metricDisplay({ valueText: null, valueNumeric: null }),
    '—',
  );
  assert.equal(utils.isYear('2024-2025'), false);
  assert.equal(utils.isYear('2025'), true);
});

test('former names unwrap imported objects without evaluating or corrupting plain names', () => {
  const { formerNamesDisplay } = loadSource('utils.ts');
  const expected = '浙江万向亿能动力电池有限公司、万向A一二三系统有限公司';
  assert.equal(formerNamesDisplay("{'formerName': '浙江万向亿能动力电池有限公司'}、{'formerName': '万向A一二三系统有限公司'}"), expected);
  const values = [{ formerName: '浙江万向亿能动力电池有限公司' }, { formerName: '万向A一二三系统有限公司' }];
  assert.equal(formerNamesDisplay(values), expected);
  assert.equal(formerNamesDisplay(JSON.stringify(values)), expected);
  assert.equal(formerNamesDisplay({ formerName: '旧名称' }), '旧名称');
  assert.equal(formerNamesDisplay("[{'formerName': '旧名称'}, {'formerName': '另一名称'}]"), '旧名称、另一名称');
  assert.equal(formerNamesDisplay("O'Reilly 公司"), "O'Reilly 公司");
  assert.equal(formerNamesDisplay(JSON.stringify([{ formerName: '含"引号"名称' }])), '含"引号"名称');
  assert.equal(formerNamesDisplay("{'formerName': 'O\\'Reilly 公司'}"), "O'Reilly 公司");
  assert.equal(formerNamesDisplay("{'formerName': '旧名称'}、未知格式"), "{'formerName': '旧名称'}、未知格式");
  for (const empty of [null, undefined, '', '  ', [], '[]', { formerName: null }]) {
    assert.equal(formerNamesDisplay(empty), '—');
  }
});

test('trends omit text/nonannual values and split units/currencies', () => {
  const utils = loadSource('utils.ts');
  const rows = [
    {
      statisticalPeriod: '2025',
      valueNumeric: '0',
      unit: '吨',
      currency: null,
    },
    {
      statisticalPeriod: '2023',
      valueNumeric: '1',
      unit: '吨',
      currency: null,
    },
    {
      statisticalPeriod: '2024-2025',
      valueNumeric: '3',
      unit: '吨',
      currency: null,
    },
    {
      statisticalPeriod: '2024',
      valueNumeric: null,
      unit: '吨',
      currency: null,
    },
    {
      statisticalPeriod: '2025',
      valueNumeric: '4',
      unit: '千克',
      currency: null,
    },
    {
      statisticalPeriod: '2025',
      valueNumeric: '5',
      unit: '吨',
      currency: 'CNY',
    },
  ];
  const groups = utils.trendGroups(rows);
  assert.equal(groups.length, 3);
  assert.deepEqual(groups[0].data, [
    { year: '2023', value: 1 },
    { year: '2025', value: 0 },
  ]);
  assert.equal(utils.safeHttpUrl('javascript:alert(1)'), undefined);
  assert.equal(utils.safeHttpUrl('https://user:pass@example.com/a'), undefined);
  assert.equal(
    utils.safeHttpUrl('https://example.com/report.zip'),
    'https://example.com/report.zip',
  );
});

test('IESG client strips admin credentials, encodes opaque IDs and reports failures locally', async () => {
  process.env.REACT_APP_SAAS_REQ_URL = 'https://saas.example.test';
  let adminIntercepted = false;
  let captured;
  let payload = { code: 200, data: { name: '测试企业' } };
  const originalFetch = global.fetch;
  const originalAuth = axios.defaults.headers.common.Authorization;
  const interceptor = axios.interceptors.request.use(config => {
    adminIntercepted = true;
    return config;
  });
  axios.defaults.headers.common.Authorization = 'admin-session-must-not-leak';
  global.fetch = async (url, init) => {
    captured = { url: new URL(url), ...init };
    return new Response(JSON.stringify(payload), { status: 200 });
  };
  try {
    const service = loadSource('service.ts');
    const id = 'A/a+b==%企业';
    const query = new URLSearchParams(
      service.serializeParams({ companyId: id, periods: ['2025', '2023'] }),
    );
    assert.equal(query.get('companyId'), id);
    assert.deepEqual(query.getAll('periods'), ['2025', '2023']);
    const result = await service.getCompany(id, new AbortController().signal);
    assert.equal(result.name, '测试企业');
    assert.equal(captured.url.origin, 'https://saas.example.test');
    assert.equal(captured.url.pathname, '/enterprisedata/esg/company');
    assert.equal(captured.url.searchParams.get('companyId'), id);
    assert.equal(captured.credentials, 'omit');
    assert.equal(captured.headers.Authorization, undefined);
    assert.equal(adminIntercepted, false);
    payload = { code: 404, msg: '企业不存在' };
    await assert.rejects(
      service.getCompany(id, new AbortController().signal),
      /企业不存在/,
    );
    delete process.env.REACT_APP_SAAS_REQ_URL;
    await assert.rejects(
      service.getCompany(id, new AbortController().signal),
      /未配置企业碳数据接口地址/,
    );
  } finally {
    axios.interceptors.request.eject(interceptor);
    global.fetch = originalFetch;
    if (originalAuth === undefined)
      delete axios.defaults.headers.common.Authorization;
    else axios.defaults.headers.common.Authorization = originalAuth;
  }
});

test('industry cache expires, isolates mutations and does not cache failures or aborted loads', async () => {
  process.env.REACT_APP_SAAS_REQ_URL = 'https://saas.example.test';
  const originalFetch = global.fetch;
  const originalNow = Date.now;
  let now = 1000000;
  let calls = 0;
  let fail = true;
  global.fetch = async () => {
    calls++;
    return new Response(
      JSON.stringify(
        fail
          ? { code: 500, msg: '行业不可用' }
          : { code: 200, data: ['制造业'] },
      ),
      { status: 200 },
    );
  };
  Date.now = () => now;
  try {
    const service = loadSource('service.ts');
    const signal = new AbortController().signal;
    await assert.rejects(service.getIndustries(signal), /行业不可用/);
    fail = false;
    const first = await service.getIndustries(signal);
    first.push('不可污染缓存');
    assert.deepEqual(await service.getIndustries(signal), ['制造业']);
    assert.equal(calls, 2);
    now += 5 * 60 * 1000;
    await service.getIndustries(signal);
    assert.equal(calls, 3);
    now += 5 * 60 * 1000;
    const aborted = new AbortController();
    aborted.abort();
    // Even an adapter that completes after cancellation must not populate the cache.
    await service.getIndustries(aborted.signal).catch(() => {});
    const before = calls;
    await service.getIndustries(signal);
    assert.equal(calls, before + 1);
  } finally {
    global.fetch = originalFetch;
    Date.now = originalNow;
    delete process.env.REACT_APP_SAAS_REQ_URL;
  }
});

test('metric pages send bounds, history stays unpaged, and reports are never cached', async () => {
  process.env.REACT_APP_SAAS_REQ_URL = 'https://saas.example.test';
  const originalFetch = global.fetch;
  const requests = [];
  global.fetch = async url => {
    requests.push(new URL(url));
    return new Response(
      JSON.stringify({ code: 200, data: { records: [], total: 0 } }),
      { status: 200 },
    );
  };
  try {
    const service = loadSource('service.ts');
    const signal = new AbortController().signal;
    await service.getMetrics(
      {
        companyId: 'A/a+b==',
        tab: 'esg',
        dimension: 'G',
        category: '董事会',
        pageNum: 2,
        pageSize: 20,
        periods: ['2025', '2024'],
      },
      signal,
    );
    assert.equal(requests[0].searchParams.get('dimension'), 'G');
    assert.equal(requests[0].searchParams.get('category'), '董事会');
    assert.equal(requests[0].searchParams.get('pageNum'), '2');
    assert.equal(requests[0].searchParams.get('pageSize'), '20');
    assert.deepEqual(requests[0].searchParams.getAll('periods'), [
      '2025',
      '2024',
    ]);
    await service.getMetrics(
      {
        companyId: 'A/a+b==',
        tab: 'esg',
        marketCode: 'f9',
        indicatorCode: 'F9:A',
      },
      signal,
    );
    assert.equal(requests[1].searchParams.has('pageNum'), false);
    assert.equal(requests[1].searchParams.has('periods'), false);
    await service.getMetrics(
      { companyId: 'A/a+b==', tab: 'carbon', marketCode: 'f9', periods: ['2025', '2024'],
        pageNum: undefined, pageSize: undefined },
      signal,
    );
    assert.equal(requests[2].searchParams.has('pageNum'), false);
    assert.equal(requests[2].searchParams.has('pageSize'), false);
    assert.deepEqual(requests[2].searchParams.getAll('periods'), ['2025', '2024']);
    await service.getReports('A/a+b==', 1, 10, signal);
    await service.getReports('A/a+b==', 1, 10, signal);
    assert.equal(requests.length, 5);
  } finally {
    global.fetch = originalFetch;
    delete process.env.REACT_APP_SAAS_REQ_URL;
  }
});


test('display cleanup preserves money precision, units and raw paths', () => {
  const { capitalDisplay, displayPath } = loadSource('utils.ts');
  assert.equal(capitalDisplay('9007199254740993.00100', '万元'), '9,007,199,254,740,993.00100 万元');
  assert.equal(capitalDisplay('260974.35万元', null), '260,974.35 万元');
  assert.equal(capitalDisplay('260974.35万元', '万元'), '260,974.35 万元');
  assert.equal(capitalDisplay('0', null), '0');
  assert.equal(capitalDisplay(null, '万元'), '—');
  assert.equal(capitalDisplay('1,234.50', '万元'), '1,234.50 万元');
  const path = ['废弃物', '废弃物', '有害废弃物'];
  assert.equal(displayPath(path), '废弃物 / 有害废弃物');
  assert.equal(path.length, 3);
});

test('carbon display hides management before paging and orders complete indicator histories', () => {
  const { carbonMetricPage } = loadSource('utils.ts');
  const rows = [];
  const add = (code, category, path = []) => {
    for (const statisticalPeriod of ['2025', '2024', '2024-2025']) {
      rows.push({ indicatorCode: code, name: '同名指标', dimension: 'E', categoryName: category, path,
        statisticalPeriod, valueNumeric: '0', valueText: '0', marketCode: 'f9', unit: '吨', currency: null });
    }
  };
  add('hidden:policy', '温室气体 / 温室气体管理');
  add('hidden:path', null, ['温室气体', '温室气体管理', '管理措施']);
  add('hidden:spaces', ' 温室气体/ 温室气体管理 ');
  add('intensity', '温室气体 / 碳排放强度');
  // More than a server page, including opaque codes that differ only in case.
  for (let i = 0; i < 22; i++) add(`F9:${i}`, '温室气体 / 碳排放量');
  add('public:A', '温室气体 / 碳排放量');
  add('public:a', '温室气体 / 碳排放量');
  add('other', '其他指标');
  const original = JSON.stringify(rows);
  const first = carbonMetricPage(rows, 1, 20);
  const last = carbonMetricPage(rows, 2, 20);
  const codes = page => [...new Set(page.records.map(row => row.indicatorCode))];
  assert.equal(first.total, 26);
  assert.equal(last.total, 26);
  assert.equal(first.records.length, 60);
  assert.equal(last.records.length, 18);
  assert.deepEqual(codes(first), Array.from({ length: 20 }, (_, i) => `F9:${i}`));
  assert.deepEqual(codes(last), ['F9:20', 'F9:21', 'public:A', 'public:a', 'intensity', 'other']);
  assert.equal(new Set([...codes(first), ...codes(last)]).size, 26);
  assert.ok([...first.records, ...last.records].every(row => !row.indicatorCode.startsWith('hidden:')));
  assert.equal(carbonMetricPage(rows, 1, 50).records.length, 78);
  assert.deepEqual(carbonMetricPage(rows, 3, 20), { total: 26, records: [] });
  assert.deepEqual(carbonMetricPage([], 1, 20), { total: 0, records: [] });
  assert.equal(JSON.stringify(rows), original);
});
