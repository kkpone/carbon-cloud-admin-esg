import { request } from '@/api/request';

import { mockFrameworkStore } from '../FrameworkLib/mockStore';
import {
  FrameworkImportMode,
  FrameworkIndicator,
  FrameworkIndicatorFlatRow,
} from '../FrameworkLib/type';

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

export const getFrameworkIndicatorTree = async (params: {
  id?: number;
  frameId?: number;
  versionId?: number;
}) => {
  if (isLocalPreviewMode()) {
    const resolvedVersionId =
      params.versionId ||
      mockFrameworkStore.getFramework(params.frameId || params.id || 0)
        ?.defaultVersionId ||
      mockFrameworkStore.listVersions(params.frameId || params.id || 0)[0]?.id;
    return {
      data: {
        data: resolvedVersionId
          ? mockFrameworkStore.getIndicatorTree(resolvedVersionId)
          : [],
      },
    };
  }
  try {
    return await request<{ data: FrameworkIndicator[] }>({
      url: params.versionId
        ? '/esg/frameIndicator/tree'
        : '/esg/modelFrameIndex/list',
      params,
    });
  } catch {
    const resolvedVersionId =
      params.versionId ||
      mockFrameworkStore.getFramework(params.frameId || params.id || 0)
        ?.defaultVersionId ||
      mockFrameworkStore.listVersions(params.frameId || params.id || 0)[0]?.id;
    return {
      data: {
        data: resolvedVersionId
          ? mockFrameworkStore.getIndicatorTree(resolvedVersionId)
          : [],
      },
    };
  }
};

export const addFrameworkIndicator = async (
  data: Partial<FrameworkIndicator> & { frameId: number; versionId: number },
) => {
  if (isLocalPreviewMode()) {
    const created = mockFrameworkStore.addIndicator(data.versionId, data);
    return { data: { data: created } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frameIndicator/add',
      data,
    });
  } catch {
    const created = mockFrameworkStore.addIndicator(data.versionId, data);
    return { data: { data: created } };
  }
};

export const editFrameworkIndicator = async (
  data: Partial<FrameworkIndicator> & { id: number; versionId: number },
) => {
  if (isLocalPreviewMode()) {
    const updated = mockFrameworkStore.editIndicator(data.versionId, data);
    return { data: { data: updated } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frameIndicator/edit',
      data,
    });
  } catch {
    const updated = mockFrameworkStore.editIndicator(data.versionId, data);
    return { data: { data: updated } };
  }
};

export const getFrameworkIndicatorInfo = async (params: {
  id: number;
  versionId?: number;
}) => {
  if (isLocalPreviewMode()) {
    const found = params.versionId
      ? mockFrameworkStore.getIndicatorInfo(params.versionId, params.id)
      : undefined;
    return { data: { data: found as FrameworkIndicator } };
  }
  try {
    return await request<{ data: FrameworkIndicator }>({
      url: '/esg/frameIndicator/info',
      params,
    });
  } catch {
    const found = params.versionId
      ? mockFrameworkStore.getIndicatorInfo(params.versionId, params.id)
      : undefined;
    return { data: { data: found as FrameworkIndicator } };
  }
};

export const deleteFrameworkIndicator = async (params: {
  id?: number;
  ids?: number[];
  versionId: number;
}) => {
  if (isLocalPreviewMode()) {
    const ids = params.ids || (params.id ? [params.id] : []);
    mockFrameworkStore.deleteIndicators(params.versionId, ids);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frameIndicator/delete',
      data: params,
    });
  } catch {
    const ids = params.ids || (params.id ? [params.id] : []);
    mockFrameworkStore.deleteIndicators(params.versionId, ids);
    return { data: { code: 200 } };
  }
};

export const confirmImportFrameworkIndicators = async (data: {
  versionId: number;
  mode: FrameworkImportMode;
  rows: FrameworkIndicatorFlatRow[];
}) => {
  if (isLocalPreviewMode()) {
    mockFrameworkStore.importIndicators(data.versionId, data.mode, data.rows);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/frameIndicator/import/confirm',
      data,
    });
  } catch {
    mockFrameworkStore.importIndicators(data.versionId, data.mode, data.rows);
    return { data: { code: 200 } };
  }
};
