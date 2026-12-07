import { listALLByDictTypeBatch } from '@/api/api';
import { request } from '@/api/request';
import { Dicts } from '@/views/emission/utils/index-type';

import {
  FRAMEWORK_INDUSTRY_ALL_LABEL,
  FRAMEWORK_INDUSTRY_ALL_VALUE,
  FRAMEWORK_INDUSTRY_DICT_TYPE,
  FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
  FrameworkIndustryOption,
} from '../constant';
import { mockFrameworkStore } from './mockStore';
import {
  Framework,
  FrameworkAttachment,
  FrameworkVersion,
  FrameworkVersionStatus,
} from './type';

let cachedIndustryOptions: FrameworkIndustryOption[] | null = null;
let pendingIndustryRequest: Promise<FrameworkIndustryOption[]> | null = null;

const isLocalPreviewMode = () => {
  if (typeof window === 'undefined') {
    return false;
  }
  return (
    window.location.search.includes('preview=1') ||
    window.localStorage.getItem('BOSS_ESG_FRAMEWORK_PREVIEW') === '1' ||
    window.location.hostname.endsWith('.github.io')
  );
};

const normalizeIndustryOptions = (
  dicts?: Dicts[],
): FrameworkIndustryOption[] => {
  const result: FrameworkIndustryOption[] = [
    { value: FRAMEWORK_INDUSTRY_ALL_VALUE, label: FRAMEWORK_INDUSTRY_ALL_LABEL },
  ];
  const seen = new Set<string>([
    FRAMEWORK_INDUSTRY_ALL_VALUE,
    FRAMEWORK_INDUSTRY_ALL_LABEL,
  ]);
  (dicts || []).forEach(item => {
    const value = String(item.dictValue ?? '').trim();
    const label = String(item.dictLabel ?? '').trim();
    if (!value || !label || seen.has(value) || seen.has(label)) {
      return;
    }
    seen.add(value);
    seen.add(label);
    result.push({ value, label });
  });
  return result;
};

export const getFrameworkIndustryOptions = async (): Promise<
  FrameworkIndustryOption[]
> => {
  if (cachedIndustryOptions) {
    return cachedIndustryOptions;
  }
  if (isLocalPreviewMode()) {
    cachedIndustryOptions = FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS;
    return cachedIndustryOptions;
  }
  if (!pendingIndustryRequest) {
    pendingIndustryRequest = listALLByDictTypeBatch<{
      organizationIndustry?: Dicts[];
    }>({
      dictTypes: FRAMEWORK_INDUSTRY_DICT_TYPE,
    })
      .then(({ data }) => {
        const list = data?.data?.organizationIndustry;
        if (Array.isArray(list) && list.length > 0) {
          cachedIndustryOptions = normalizeIndustryOptions(list);
          return cachedIndustryOptions;
        }
        return FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS;
      })
      .catch(() => FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS)
      .finally(() => {
        pendingIndustryRequest = null;
      });
  }
  return pendingIndustryRequest;
};

export const getFrameworkList = async (params: {
  pageNum: number;
  pageSize: number;
  keyword?: string;
  category?: string;
  industry?: string;
  status?: number;
}) => {
  if (isLocalPreviewMode()) {
    return { data: mockFrameworkStore.listFrameworks(params) };
  }
  try {
    return await request<{ total: number; rows: Framework[] }>({
      url: '/esg/frame/list',
      params,
    });
  } catch {
    return { data: mockFrameworkStore.listFrameworks(params) };
  }
};

export const getFrameworkInfo = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    const data = mockFrameworkStore.getFramework(params.id);
    return { data: { data: data as Framework } };
  }
  try {
    return await request<{ data: Framework }>({
      url: '/esg/frame/info',
      params,
    });
  } catch {
    const data = mockFrameworkStore.getFramework(params.id);
    return { data: { data: data as Framework } };
  }
};

export const addFramework = async (data: Partial<Framework>) => {
  if (isLocalPreviewMode()) {
    const created = mockFrameworkStore.addFramework(data);
    return { data: { data: created } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frame/add',
      data,
    });
  } catch {
    const created = mockFrameworkStore.addFramework(data);
    return { data: { data: created } };
  }
};

export const editFramework = async (data: Partial<Framework> & { id: number }) => {
  if (isLocalPreviewMode()) {
    const updated = mockFrameworkStore.editFramework(data);
    return { data: { data: updated } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frame/edit',
      data,
    });
  } catch {
    const updated = mockFrameworkStore.editFramework(data);
    return { data: { data: updated } };
  }
};

export const toggleFrameworkStatus = async (data: {
  id: number;
  status: number;
}) => {
  if (isLocalPreviewMode()) {
    mockFrameworkStore.toggleFrameworkStatus(data.id, data.status);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frame/status',
      data,
    });
  } catch {
    mockFrameworkStore.toggleFrameworkStatus(data.id, data.status);
    return { data: { code: 200 } };
  }
};

export const deleteFramework = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    mockFrameworkStore.deleteFramework(params.id);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'delete',
      url: '/esg/frame/delete',
      params,
    });
  } catch {
    mockFrameworkStore.deleteFramework(params.id);
    return { data: { code: 200 } };
  }
};

export const getFrameworkVersionList = async (params: { frameId: number }) => {
  if (isLocalPreviewMode()) {
    return { data: { data: mockFrameworkStore.listVersions(params.frameId) } };
  }
  try {
    return await request<{ data: FrameworkVersion[] }>({
      url: '/esg/frameVersion/list',
      params,
    });
  } catch {
    return { data: { data: mockFrameworkStore.listVersions(params.frameId) } };
  }
};

export const getFrameworkVersionInfo = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    return {
      data: {
        data: mockFrameworkStore.getVersion(params.id) as FrameworkVersion,
      },
    };
  }
  try {
    return await request<{ data: FrameworkVersion }>({
      url: '/esg/frameVersion/info',
      params,
    });
  } catch {
    return {
      data: { data: mockFrameworkStore.getVersion(params.id) as FrameworkVersion },
    };
  }
};

export const addFrameworkVersion = async (data: {
  frameId: number;
  versionCode: string;
  versionName?: string;
  effectiveDate?: string;
  releaseNote?: string;
  officialAttachment?: FrameworkAttachment | null;
  sourceVersionId?: number;
}) => {
  if (isLocalPreviewMode()) {
    const created = mockFrameworkStore.createVersion(data);
    return { data: { data: created } };
  }
  try {
    return await request<{ data: FrameworkVersion }>({
      method: 'post',
      url: data.sourceVersionId
        ? '/esg/frameVersion/clone'
        : '/esg/frameVersion/add',
      data,
    });
  } catch {
    const created = mockFrameworkStore.createVersion(data);
    return { data: { data: created } };
  }
};

export const editFrameworkVersion = async (data: {
  id: number;
  versionCode?: string;
  versionName?: string;
  effectiveDate?: string;
  releaseNote?: string;
  officialAttachment?: FrameworkAttachment | null;
}) => {
  if (isLocalPreviewMode()) {
    const updated = mockFrameworkStore.editVersion(data);
    return { data: { data: updated } };
  }
  try {
    return await request<{ data: FrameworkVersion }>({
      method: 'post',
      url: '/esg/frameVersion/edit',
      data,
    });
  } catch {
    const updated = mockFrameworkStore.editVersion(data);
    return { data: { data: updated } };
  }
};

export const updateFrameworkVersionStatus = async (data: {
  id: number;
  status: FrameworkVersionStatus;
}) => {
  if (isLocalPreviewMode()) {
    mockFrameworkStore.updateVersionStatus(data.id, data.status);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frameVersion/status',
      data,
    });
  } catch {
    mockFrameworkStore.updateVersionStatus(data.id, data.status);
    return { data: { code: 200 } };
  }
};

export const setDefaultFrameworkVersion = async (data: { id: number }) => {
  if (isLocalPreviewMode()) {
    mockFrameworkStore.setDefaultVersion(data.id);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frameVersion/setDefault',
      data,
    });
  } catch {
    mockFrameworkStore.setDefaultVersion(data.id);
    return { data: { code: 200 } };
  }
};

export const deleteFrameworkVersion = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    mockFrameworkStore.deleteVersion(params.id);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'delete',
      url: '/esg/frameVersion/delete',
      params,
    });
  } catch {
    mockFrameworkStore.deleteVersion(params.id);
    return { data: { code: 200 } };
  }
};
