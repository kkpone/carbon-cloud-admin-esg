import { request } from '@/api/request';

import { mockFrameworkStore } from '../../FrameworkLib/mockStore';
import { mockIndicatorStore } from '../../IndicatorLib/mockStore';
import { Indicator } from '../../IndicatorLib/type';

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

const getFallbackFrameworkTree = () => {
  const { rows } = mockFrameworkStore.listFrameworks({
    pageNum: 1,
    pageSize: 100,
  });
  return rows.map(fw => ({
    frameId: fw.id,
    frameName: fw.name,
    tree: (fw.defaultVersionId
      ? mockFrameworkStore.getIndicatorTree(fw.defaultVersionId)
      : []) as [],
  }));
};

export const getAllFrameworkIndicatorTree = async () => {
  if (isLocalPreviewMode()) {
    return { data: { data: getFallbackFrameworkTree() } };
  }
  try {
    return await request<{
      data: { frameId: number; frameName: string; tree: [] }[];
    }>({
      url: '/esg/modelFrameIndex/dataTree',
    });
  } catch {
    return { data: { data: getFallbackFrameworkTree() } };
  }
};

export const getSimpleIndicatorList = async (params?: { indicatorType?: number }) => {
  if (isLocalPreviewMode()) {
    return { data: { data: mockIndicatorStore.getIndicatorTreeOptions() } };
  }
  try {
    return await request<{ data: Indicator[] }>({
      url: '/esg/modelIndicator/tree',
      params,
    });
  } catch {
    return { data: { data: mockIndicatorStore.getIndicatorTreeOptions() } };
  }
};

export const getFactorList = () => {
  return request<{
    data: {
      id: number;
      code: string;
      name: string;
      typeName: string;
      factorValue: number;
      unitName: string;
    }[];
  }>({
    url: '/esg/modelIndicator/factorList',
  });
};

export const addIndicator = async (
  data: Omit<Indicator, 'standard'> & {
    standard: string;
    standardIds?: number[];
  },
) => {
  if (isLocalPreviewMode()) {
    mockIndicatorStore.saveIndicator(data);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/modelIndicator/add',
      data,
    });
  } catch {
    mockIndicatorStore.saveIndicator(data);
    return { data: { code: 200 } };
  }
};

export const editIndicator = async (
  data: Omit<Indicator, 'standard'> & {
    standard: string;
    standardIds?: number[];
  },
) => {
  if (isLocalPreviewMode()) {
    mockIndicatorStore.saveIndicator(data);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/modelIndicator/edit',
      data,
    });
  } catch {
    mockIndicatorStore.saveIndicator(data);
    return { data: { code: 200 } };
  }
};

export const getIndicator = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    return { data: { data: mockIndicatorStore.getIndicator(params.id) as Indicator } };
  }
  try {
    return await request<{ data: Indicator }>({
      url: '/esg/modelIndicator/info',
      params,
    });
  } catch {
    return { data: { data: mockIndicatorStore.getIndicator(params.id) as Indicator } };
  }
};
