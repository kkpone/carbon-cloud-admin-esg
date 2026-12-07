import { request } from '@/api/request';

import { mockIndicatorStore, normalizeTopicGroups } from './mockStore';
import { Indicator, Topic, TopicGroup } from './type';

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

export const getTopicList = async () => {
  if (isLocalPreviewMode()) {
    return { data: { data: mockIndicatorStore.listTopicGroups() } };
  }
  try {
    const res = await request<{ data: TopicGroup[] }>({
      url: '/esg/modelTopic/list',
    });
    return {
      ...res,
      data: {
        ...res.data,
        data: normalizeTopicGroups(res.data?.data || []),
      },
    };
  } catch {
    return { data: { data: mockIndicatorStore.listTopicGroups() } };
  }
};

export const addTopic = async (data: Topic) => {
  if (isLocalPreviewMode()) {
    mockIndicatorStore.addTopic(data);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      url: '/esg/modelTopic/add',
      method: 'post',
      data,
    });
  } catch {
    mockIndicatorStore.addTopic(data);
    return { data: { code: 200 } };
  }
};

export const editTopic = async (data: Topic) => {
  if (isLocalPreviewMode()) {
    mockIndicatorStore.editTopic(data);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      url: '/esg/modelTopic/edit',
      method: 'post',
      data,
    });
  } catch {
    mockIndicatorStore.editTopic(data);
    return { data: { code: 200 } };
  }
};

export const getTopic = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    return { data: { data: mockIndicatorStore.getTopic(params.id) as Topic } };
  }
  try {
    return await request<{ data: Topic }>({
      url: '/esg/modelTopic/info',
      params,
    });
  } catch {
    return { data: { data: mockIndicatorStore.getTopic(params.id) as Topic } };
  }
};

export const deleteTopic = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    mockIndicatorStore.deleteTopic(params.id);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      url: '/esg/modelTopic/deleted',
      params,
    });
  } catch {
    mockIndicatorStore.deleteTopic(params.id);
    return { data: { code: 200 } };
  }
};

export const getIndicatorList = async (params: {
  id?: number;
  topicId?: number | string;
  moduleType?: number | string;
  standard?: string;
  industry?: string;
  name?: string;
  indicatorType?: string;
  status?: number;
}) => {
  if (isLocalPreviewMode()) {
    const list = mockIndicatorStore.listIndicators(params);
    return { data: { total: list.length, data: list } };
  }
  try {
    return await request<{ total: number; data: Indicator[] }>({
      url: '/esg/modelIndicator/list',
      params,
    });
  } catch {
    const list = mockIndicatorStore.listIndicators(params);
    return { data: { total: list.length, data: list } };
  }
};

export const deleteIndicator = async (params: { id: number }) => {
  if (isLocalPreviewMode()) {
    mockIndicatorStore.deleteIndicator(params.id);
    return { data: { code: 200, data: [] as string[] } };
  }
  try {
    return await request<{ code: number; data: string[] }>({
      url: '/esg/modelIndicator/deleted',
      params,
    });
  } catch {
    mockIndicatorStore.deleteIndicator(params.id);
    return { data: { code: 200, data: [] as string[] } };
  }
};

export const batchDeleteIndicators = async (ids: number[]) => {
  const blockedNames: string[] = [];
  let deletedCount = 0;
  for (let i = 0; i < ids.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const { data } = await deleteIndicator({ id: ids[i] });
    if (data.code === 200) {
      deletedCount += 1;
    } else if (data.code === 202 && Array.isArray(data.data)) {
      blockedNames.push(...data.data);
    }
  }
  return { deletedCount, blockedNames: Array.from(new Set(blockedNames)) };
};

export const toggleIndicatorStatus = async (data: {
  id: number;
  status: number;
}) => {
  if (isLocalPreviewMode()) {
    mockIndicatorStore.toggleIndicatorStatus(data.id, data.status);
    return { data: { code: 200 } };
  }
  try {
    return await request({
      method: 'post',
      url: '/esg/modelIndicator/status',
      data,
    });
  } catch {
    mockIndicatorStore.toggleIndicatorStatus(data.id, data.status);
    return { data: { code: 200 } };
  }
};

export const syncCompanyIndicator = (data: number[]) => {
  return request({
    method: 'post',
    url: '/esg/modelIndicator/syncIndicator',
    data,
  });
};
