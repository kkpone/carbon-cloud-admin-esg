import axios, { AxiosAdapter, AxiosError } from 'axios';

import {
  Company,
  CompanyDetail,
  Metrics,
  MetricTab,
  Overview,
  Page,
  Report,
} from './types';

// XHR withCredentials=false only omits cross-origin cookies. Fetch also omits same-origin cookies.
const anonymousAdapter: AxiosAdapter = async config => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  config.signal?.addEventListener?.('abort', abort);
  if (config.signal?.aborted) controller.abort();
  const timer = setTimeout(abort, config.timeout || 30000);
  try {
    const response = await fetch(axios.getUri(config), {
      method: 'GET',
      credentials: 'omit',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });
    const result = {
      data: await response.text(),
      status: response.status,
      statusText: response.statusText,
      headers,
      config,
    };
    if (response.status < 200 || response.status >= 300) {
      throw new AxiosError(
        '企业碳数据查询失败',
        'ERR_BAD_RESPONSE',
        config,
        undefined,
        result,
      );
    }
    return result;
  } catch (error) {
    if (axios.isAxiosError(error)) throw error;
    throw new AxiosError(
      '企业碳数据服务暂不可用，请重试',
      'ERR_NETWORK',
      config,
    );
  } finally {
    clearTimeout(timer);
    config.signal?.removeEventListener?.('abort', abort);
  }
};

// Separate instance: admin interceptors and login side effects must not reach SaaS.
const iesgRequest = axios.create({
  baseURL: import.meta.env.REACT_APP_SAAS_REQ_URL,
  withCredentials: false,
  timeout: 30000,
  adapter: anonymousAdapter,
});

iesgRequest.interceptors.request.use(config => ({
  ...config,
  headers: { Accept: 'application/json' },
  auth: undefined,
  withCredentials: false,
}));

type Params = Record<string, string | number | string[] | undefined>;

export function serializeParams(params: Params): string {
  const result = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      (Array.isArray(value) ? value : [value]).forEach(item =>
        result.append(key, String(item)),
      );
    }
  });
  return result.toString();
}

async function get<T>(
  path: string,
  params: Params,
  signal: AbortSignal,
): Promise<T> {
  if (!import.meta.env.REACT_APP_SAAS_REQ_URL) {
    throw new Error('未配置企业碳数据接口地址 REACT_APP_SAAS_REQ_URL');
  }
  try {
    const response = await iesgRequest.get<{
      code: number;
      msg?: string;
      data: T;
    }>(`/enterprisedata/esg/${path}`, {
      params,
      signal,
      paramsSerializer: serializeParams,
    });
    if (response.data.code !== 200) {
      throw new Error(response.data.msg || '企业碳数据查询失败');
    }
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const body = error.response?.data as { msg?: string } | undefined;
      throw new Error(body?.msg || '企业碳数据服务暂不可用，请重试');
    }
    throw error;
  }
}

export const getCompanies = (params: Params, signal: AbortSignal) =>
  get<Page<Company>>('companies', params, signal);

const industryCache = new Map<
  string,
  { expiresAt: number; values: string[] }
>();

export async function getIndustries(signal: AbortSignal): Promise<string[]> {
  const baseURL = import.meta.env.REACT_APP_SAAS_REQ_URL;
  const cached = industryCache.get(baseURL);
  if (baseURL && cached && cached.expiresAt > Date.now() && !signal.aborted) {
    return [...cached.values];
  }
  const values = await get<string[]>('industries', {}, signal);
  if (!signal.aborted) {
    industryCache.set(baseURL, {
      expiresAt: Date.now() + 5 * 60 * 1000,
      values: [...values],
    });
  }
  return values;
}

export const getCompany = (companyId: string, signal: AbortSignal) =>
  get<CompanyDetail>('company', { companyId }, signal);

export const getMetrics = (
  params: {
    companyId: string;
    tab: MetricTab;
    marketCode?: string;
    periods?: string[];
    indicatorCode?: string;
    dimension?: string;
    category?: string;
    pageNum?: number;
    pageSize?: number;
  },
  signal: AbortSignal,
) => get<Metrics>('metrics', params, signal);

export const getReports = (
  companyId: string,
  pageNum: number,
  pageSize: number,
  signal: AbortSignal,
) => get<Page<Report>>('reports', { companyId, pageNum, pageSize }, signal);

export const getOverview = (days: number, signal: AbortSignal) =>
  get<Overview>('overview', { days }, signal);
