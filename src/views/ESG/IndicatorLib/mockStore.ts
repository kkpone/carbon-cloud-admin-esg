import { cloneDeep } from 'lodash-es';

import {
  ESG_DIMENSION,
  FRAMEWORK_INDUSTRY_ALL_VALUE,
  FRAMEWORK_INDICATOR_NATURE,
  INDICATOR_FILL_WAY,
  INDICATOR_NATURE_TYPE,
  INDICATOR_STATUS,
  INDICATOR_SUB_COMPANY_SUMMARY_TYPE,
  INDICATOR_YEAR_SUMMARY_TYPE,
} from '../constant';
import { EsgDimension } from '../FrameworkLib/type';
import { Indicator, Topic, TopicGroup } from './type';

const STORAGE_KEY = 'BOSS_ESG_INDICATOR_LIB_V1_STORE';

export const ESG_INDICATOR_GROUPS: { code: number; name: string }[] = [
  { code: 1, name: '环境（E）' },
  { code: 2, name: '社会（S）' },
  { code: 3, name: '治理（G）' },
  { code: 4, name: '其他' },
];

const moduleTypeToDimension = (moduleType?: number): EsgDimension => {
  if (Number(moduleType) === 1) return ESG_DIMENSION.E;
  if (Number(moduleType) === 2) return ESG_DIMENSION.S;
  if (Number(moduleType) === 3) return ESG_DIMENSION.G;
  return ESG_DIMENSION.GENERAL;
};

export type IndicatorMockRecord = Indicator & {
  moduleType: number;
  topicId: number;
  topicIdStr: string;
  standardStr: string;
  orderNum: number;
  updateBy: string;
  updateTime: string;
};

type IndicatorStoreState = {
  nextTopicId: number;
  nextIndicatorId: number;
  topics: Topic[];
  indicators: IndicatorMockRecord[];
};

const nowText = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const makeIndicator = (
  id: number,
  moduleType: number,
  topicId: number,
  topicIdStr: string,
  code: string,
  name: string,
  indicatorType: number,
  standardStr: string,
  orderNum: number,
  extra?: {
    nature?: 'QUANTITATIVE' | 'QUALITATIVE';
    indicatorCategory?: string;
    disclosureLevel?: string;
    industry?: string;
    yearSummary?: number;
    subCompanySummary?: number;
  },
): IndicatorMockRecord => ({
  id,
  code,
  parentId: topicId,
  parentIds: [moduleType, topicId],
  parentLevel: 2,
  isLeaf: true,
  level: 3,
  name,
  esgDimension: moduleTypeToDimension(moduleType),
  nature:
    extra?.nature ||
    (indicatorType === INDICATOR_NATURE_TYPE.NUMERIC
      ? FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE
      : FRAMEWORK_INDICATOR_NATURE.QUALITATIVE),
  indicatorCategory:
    extra?.indicatorCategory ||
    (indicatorType === INDICATOR_NATURE_TYPE.NUMERIC ? '数据绩效' : '管理方法'),
  disclosureLevel: extra?.disclosureLevel || '强制披露',
  industry: extra?.industry || FRAMEWORK_INDUSTRY_ALL_VALUE,
  extraAttrs: {},
  fillWay: INDICATOR_FILL_WAY.MANUAL,
  yearSummary:
    extra?.yearSummary ?? INDICATOR_YEAR_SUMMARY_TYPE.SUMMARY,
  subCompanySummary:
    extra?.subCompanySummary ?? INDICATOR_SUB_COMPANY_SUMMARY_TYPE.SUMMARY,
  allowOverrideAtTask: true,
  indicatorType,
  unitType: 1,
  unit: [],
  status: INDICATOR_STATUS.ENABLED,
  standard: [],
  description: '',
  indicatorFormula: [],
  indicatorString: '',
  paramGroup: [],
  moduleType,
  topicId,
  topicIdStr,
  standardStr,
  orderNum,
  updateBy: 'ESG产品管理员',
  updateTime: '2026-12-01 16:30:00',
});

const createInitialState = (): IndicatorStoreState => {
  const topics: Topic[] = [
    {
      id: 101,
      parentId: 0,
      name: '应对气候变化',
      moduleType: 1,
      orderNum: 1,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 102,
      parentId: 0,
      name: '能源与资源利用',
      moduleType: 1,
      orderNum: 2,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 103,
      parentId: 0,
      name: '污染物与废弃物管理',
      moduleType: 1,
      orderNum: 3,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 201,
      parentId: 0,
      name: '员工雇佣与权益',
      moduleType: 2,
      orderNum: 1,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 202,
      parentId: 0,
      name: '职业健康与安全',
      moduleType: 2,
      orderNum: 2,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 203,
      parentId: 0,
      name: '可持续供应链',
      moduleType: 2,
      orderNum: 3,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 301,
      parentId: 0,
      name: 'ESG治理架构',
      moduleType: 3,
      orderNum: 1,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 302,
      parentId: 0,
      name: '商业道德与反腐败',
      moduleType: 3,
      orderNum: 2,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
    {
      id: 401,
      parentId: 0,
      name: '企业基础与通用信息',
      moduleType: 4,
      orderNum: 1,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    },
  ];

  const indicators: IndicatorMockRecord[] = [
    makeIndicator(
      5001,
      1,
      101,
      '应对气候变化',
      'E1.2.1-01',
      '范围1直接温室气体排放总量（tCO2e）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'HKEX_C2 / ISSB_S1_S2 / GRI_STD',
      1,
    ),
    makeIndicator(
      5002,
      1,
      101,
      '应对气候变化',
      'E1.2.2-01',
      '范围2能源间接温室气体排放总量（tCO2e）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'HKEX_C2 / ISSB_S1_S2 / GRI_STD',
      2,
    ),
    makeIndicator(
      5003,
      1,
      102,
      '能源与资源利用',
      'E2.1.1-01',
      '综合能源消耗总量（MWh）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'HKEX_C2 / GRI_STD',
      3,
    ),
    makeIndicator(
      5004,
      1,
      103,
      '污染物与废弃物管理',
      'E2.3.1-01',
      '危险废弃物合规处置率（%）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'HKEX_C2 / GRI_STD',
      4,
    ),
    makeIndicator(
      5005,
      2,
      201,
      '员工雇佣与权益',
      'S1.1.1-01',
      '报告期末在职员工总数（人）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'HKEX_C2 / GRI_STD / SP_CSA',
      1,
    ),
    makeIndicator(
      5006,
      2,
      202,
      '职业健康与安全',
      'S1.2.1-01',
      '员工因工受伤可记录事件数（起）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'HKEX_C2 / GRI_STD',
      2,
    ),
    makeIndicator(
      5007,
      2,
      203,
      '可持续供应链',
      'S2.1.1-01',
      '通过ESG审核的一级供应商占比（%）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'SASB_CG_AA / MSCI_ESG',
      3,
      { industry: '4' },
    ),
    makeIndicator(
      5008,
      3,
      301,
      'ESG治理架构',
      'G1.1.1-01',
      '董事会ESG监管架构与履职机制说明',
      INDICATOR_NATURE_TYPE.TEXT,
      'HKEX_C2 / ISSB_S1_S2 / GRI_STD',
      1,
    ),
    makeIndicator(
      5009,
      3,
      302,
      '商业道德与反腐败',
      'G1.2.1-01',
      '反腐败培训覆盖率（%）',
      INDICATOR_NATURE_TYPE.NUMERIC,
      'HKEX_C2 / GRI_STD / SP_CSA',
      2,
    ),
    makeIndicator(
      5010,
      4,
      401,
      '企业基础与通用信息',
      'O1.1.1-01',
      '报告期组织边界与合并范围说明',
      INDICATOR_NATURE_TYPE.TEXT,
      'GRI_STD / SP_CSA',
      1,
    ),
  ];

  return {
    nextTopicId: 500,
    nextIndicatorId: 5100,
    topics,
    indicators,
  };
};

const loadState = (): IndicatorStoreState => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as IndicatorStoreState;
      if (Array.isArray(parsed.topics) && Array.isArray(parsed.indicators)) {
        let migrated = false;
        parsed.indicators = parsed.indicators.map(ind => {
          if (
            !ind.nature ||
            !ind.indicatorCategory ||
            !ind.esgDimension ||
            !ind.industry
          ) {
            migrated = true;
            const isNum = ind.indicatorType === INDICATOR_NATURE_TYPE.NUMERIC;
            return {
              ...ind,
              esgDimension:
                ind.esgDimension || moduleTypeToDimension(ind.moduleType),
              nature:
                ind.nature ||
                (isNum
                  ? FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE
                  : FRAMEWORK_INDICATOR_NATURE.QUALITATIVE),
              indicatorCategory:
                ind.indicatorCategory || (isNum ? '数据绩效' : '管理方法'),
              disclosureLevel: ind.disclosureLevel || '强制披露',
              industry: ind.industry || FRAMEWORK_INDUSTRY_ALL_VALUE,
              extraAttrs: ind.extraAttrs || {},
              allowOverrideAtTask: ind.allowOverrideAtTask ?? true,
            };
          }
          return ind;
        });
        if (migrated) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    }
  } catch {
    // ignore parse error
  }
  const initial = createInitialState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // ignore quota error
  }
  return initial;
};

const saveState = (state: IndicatorStoreState) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
};

export const normalizeTopicGroups = (rawGroups: TopicGroup[]): TopicGroup[] => {
  const byCode = new Map<number, TopicGroup>();
  rawGroups.forEach(group => {
    byCode.set(Number(group.code), {
      ...group,
      code: Number(group.code),
      topicList: group.topicList || [],
    });
  });

  const result: TopicGroup[] = ESG_INDICATOR_GROUPS.map(base => {
    const existing = byCode.get(base.code);
    if (existing) {
      byCode.delete(base.code);
      return {
        code: base.code,
        name: base.name,
        topicList: existing.topicList || [],
      };
    }
    return {
      code: base.code,
      name: base.name,
      topicList: [],
    };
  });

  // 兼容后端可能返回的其他非常规 code，合并到「其他」分组中
  byCode.forEach(extraGroup => {
    if (extraGroup.topicList?.length) {
      const otherGroup = result.find(item => item.code === 4);
      if (otherGroup) {
        otherGroup.topicList.push(...extraGroup.topicList);
      }
    }
  });

  return result;
};

const buildTopicTree = (flatTopics: Topic[], moduleType: number): Topic[] => {
  const items = flatTopics
    .filter(t => Number(t.moduleType) === moduleType)
    .map(t => ({
      ...cloneDeep(t),
      parentId: t.parentId || 0,
      children: [] as Topic[],
    }));
  const byId = new Map<number, Topic>();
  items.forEach(item => byId.set(item.id, item));

  const roots: Topic[] = [];
  items.forEach(item => {
    if (item.parentId && byId.has(item.parentId)) {
      const parent = byId.get(item.parentId);
      parent?.children?.push(item);
    } else {
      roots.push(item);
    }
  });

  const sortRecursive = (nodes: Topic[]) => {
    nodes.sort((a, b) => (a.orderNum ?? 9999) - (b.orderNum ?? 9999));
    nodes.forEach(n => {
      if (n.children && n.children.length > 0) {
        sortRecursive(n.children);
      } else {
        delete n.children;
      }
    });
  };
  sortRecursive(roots);
  return roots;
};

const collectDescendantTopicIds = (
  flatTopics: Topic[],
  rootId: number,
): Set<number> => {
  const result = new Set<number>([rootId]);
  const queue = [rootId];
  while (queue.length > 0) {
    const current = queue.shift();
    for (let i = 0; i < flatTopics.length; i += 1) {
      const item = flatTopics[i];
      if (item.parentId === current && !result.has(item.id)) {
        result.add(item.id);
        queue.push(item.id);
      }
    }
  }
  return result;
};

export const mockIndicatorStore = {
  listTopicGroups(): TopicGroup[] {
    const state = loadState();
    const grouped = ESG_INDICATOR_GROUPS.map(g => ({
      code: g.code,
      name: g.name,
      topicList: buildTopicTree(state.topics, g.code),
    }));
    return cloneDeep(grouped);
  },

  getTopic(id: number): Topic | undefined {
    const state = loadState();
    const found = state.topics.find(t => t.id === id);
    return found ? cloneDeep(found) : undefined;
  },

  addTopic(payload: Partial<Topic>): Topic {
    const state = loadState();
    const id = state.nextTopicId;
    state.nextTopicId += 1;
    const parentTopic = payload.parentId
      ? state.topics.find(t => t.id === Number(payload.parentId))
      : undefined;
    const moduleType = Number(
      parentTopic?.moduleType ?? payload.moduleType ?? 4,
    );
    const topic: Topic = {
      id,
      parentId: parentTopic ? parentTopic.id : 0,
      name: (payload.name || '').trim(),
      showName: payload.showName?.trim() || '',
      moduleType,
      orderNum:
        payload.orderNum !== undefined && payload.orderNum !== null
          ? Number(payload.orderNum)
          : undefined,
      updateTime: nowText(),
      updateBy: '当前操作人',
    };
    state.topics.push(topic);
    saveState(state);
    return cloneDeep(topic);
  },

  editTopic(payload: Partial<Topic> & { id: number }): Topic {
    const state = loadState();
    const target = state.topics.find(t => t.id === payload.id);
    if (!target) {
      throw new Error('未找到对应议题');
    }
    const nextModuleType = Number(payload.moduleType ?? target.moduleType);
    Object.assign(target, {
      ...payload,
      moduleType: nextModuleType,
      parentId:
        payload.parentId !== undefined
          ? Number(payload.parentId)
          : target.parentId || 0,
      updateTime: nowText(),
      updateBy: '当前操作人',
    });
    const subtreeIds = collectDescendantTopicIds(state.topics, target.id);
    state.topics.forEach(t => {
      if (t.id !== target.id && subtreeIds.has(t.id)) {
        t.moduleType = nextModuleType;
      }
    });
    state.indicators.forEach(ind => {
      if (ind.topicId === target.id) {
        ind.topicIdStr = target.name;
      }
      if (subtreeIds.has(ind.topicId)) {
        ind.moduleType = target.moduleType;
      }
    });
    saveState(state);
    return cloneDeep(target);
  },

  deleteTopic(id: number) {
    const state = loadState();
    const subtreeIds = collectDescendantTopicIds(state.topics, id);
    state.topics = state.topics.filter(t => !subtreeIds.has(t.id));
    state.indicators = state.indicators.filter(i => !subtreeIds.has(i.topicId));
    saveState(state);
  },

  listIndicators(params: {
    id?: number;
    topicId?: number | string;
    moduleType?: number | string;
    standard?: string;
    industry?: string;
    name?: string;
    indicatorType?: string | number;
    status?: number;
  }): IndicatorMockRecord[] {
    if (params.id) {
      return [];
    }
    const state = loadState();
    let list = [...state.indicators];
    if (params.moduleType !== undefined && params.moduleType !== '') {
      list = list.filter(i => Number(i.moduleType) === Number(params.moduleType));
    }
    if (params.topicId !== undefined && params.topicId !== '') {
      const subtreeIds = collectDescendantTopicIds(
        state.topics,
        Number(params.topicId),
      );
      list = list.filter(i => subtreeIds.has(Number(i.topicId)));
    }
    if (params.name?.trim()) {
      const kw = params.name.trim().toLowerCase();
      list = list.filter(
        i =>
          i.name.toLowerCase().includes(kw) ||
          i.code.toLowerCase().includes(kw),
      );
    }
    if (params.industry) {
      list = list.filter(i => {
        const val = i.industry || FRAMEWORK_INDUSTRY_ALL_VALUE;
        if (Array.isArray(val)) {
          return val.includes(params.industry as string);
        }
        return String(val) === String(params.industry);
      });
    }
    if (params.indicatorType !== undefined && params.indicatorType !== '') {
      list = list.filter(
        i => Number(i.indicatorType) === Number(params.indicatorType),
      );
    }
    if (params.status !== undefined && params.status !== null) {
      list = list.filter(i => Number(i.status) === Number(params.status));
    }
    list.sort((a, b) => a.moduleType - b.moduleType || a.orderNum - b.orderNum);
    return cloneDeep(list);
  },

  toggleIndicatorStatus(id: number, status: number) {
    const state = loadState();
    const target = state.indicators.find(i => i.id === id);
    if (target) {
      target.status = status;
      target.updateTime = nowText();
      saveState(state);
    }
  },

  deleteIndicator(id: number) {
    const state = loadState();
    state.indicators = state.indicators.filter(i => i.id !== id);
    saveState(state);
  },

  getIndicator(id: number): IndicatorMockRecord | undefined {
    const state = loadState();
    const found = state.indicators.find(i => i.id === id);
    return found ? cloneDeep(found) : undefined;
  },

  getIndicatorTreeOptions(): Indicator[] {
    const state = loadState();
    const buildTopicOption = (
      topic: Topic,
      parentIds: number[],
      level: number,
    ): Indicator => {
      const nextParentIds = [...parentIds, topic.id];
      const childTopicNodes = (topic.children || []).map(child =>
        buildTopicOption(child, nextParentIds, level + 1),
      );
      const leafIndicators = state.indicators
        .filter(i => i.topicId === topic.id)
        .map(i => cloneDeep(i));
      return {
        id: topic.id,
        code: String(topic.id),
        parentId: parentIds[parentIds.length - 1] || 0,
        parentIds,
        parentLevel: level - 1,
        isLeaf: false,
        level,
        name: topic.name,
        indicatorType: INDICATOR_NATURE_TYPE.ABSTRACT,
        unitType: 1,
        unit: [],
        status: INDICATOR_STATUS.ENABLED,
        standard: [],
        description: '',
        indicatorFormula: [],
        indicatorString: '',
        paramGroup: [],
        children: [...childTopicNodes, ...leafIndicators],
      };
    };

    return ESG_INDICATOR_GROUPS.map(group => {
      const groupTopicTree = buildTopicTree(state.topics, group.code);
      return {
        id: group.code,
        code: String(group.code),
        parentId: 0,
        parentIds: [],
        parentLevel: 0,
        isLeaf: false,
        level: 1,
        name: group.name,
        indicatorType: INDICATOR_NATURE_TYPE.ABSTRACT,
        unitType: 1,
        unit: [],
        status: INDICATOR_STATUS.ENABLED,
        standard: [],
        description: '',
        indicatorFormula: [],
        indicatorString: '',
        paramGroup: [],
        children: groupTopicTree.map(topic =>
          buildTopicOption(topic, [group.code], 2),
        ),
      };
    });
  },

  saveIndicator(
    payload: Partial<Omit<IndicatorMockRecord, 'standard'>> & {
      standard?: number[] | string;
      standardIds?: number[];
    },
  ) {
    const state = loadState();
    const parentIds = Array.isArray(payload.parentIds) ? payload.parentIds : [];
    const moduleType = Number(parentIds[0] || payload.moduleType || 1);
    const lastParentId =
      parentIds.length > 1 ? Number(parentIds[parentIds.length - 1]) : 0;
    const topicId =
      lastParentId && state.topics.some(t => t.id === lastParentId)
        ? lastParentId
        : Number(parentIds[1] || payload.topicId || 0);
    const topic = state.topics.find(t => t.id === topicId);

    if (payload.id) {
      const target = state.indicators.find(i => i.id === payload.id);
      if (target) {
        Object.assign(target, {
          ...payload,
          industry: payload.industry || FRAMEWORK_INDUSTRY_ALL_VALUE,
          moduleType,
          topicId,
          topicIdStr: topic?.name || target.topicIdStr,
          standard: payload.standardIds || target.standard,
          updateTime: nowText(),
          updateBy: '当前操作人',
        });
        saveState(state);
        return cloneDeep(target);
      }
    }

    const id = state.nextIndicatorId;
    state.nextIndicatorId += 1;
    const created: IndicatorMockRecord = {
      id,
      code: (payload.code || `IND_${id}`).trim(),
      parentId: payload.parentId || topicId,
      parentIds,
      parentLevel: payload.parentLevel || parentIds.length,
      isLeaf: true,
      level: (payload.parentLevel || parentIds.length) + 1,
      name: (payload.name || '').trim(),
      showName: payload.showName || '',
      esgDimension: payload.esgDimension || moduleTypeToDimension(moduleType),
      nature: payload.nature || FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE,
      indicatorCategory: payload.indicatorCategory || '数据绩效',
      disclosureLevel: payload.disclosureLevel || '',
      industry: payload.industry || FRAMEWORK_INDUSTRY_ALL_VALUE,
      extraAttrs: payload.extraAttrs || {},
      fillWay: payload.fillWay ?? INDICATOR_FILL_WAY.MANUAL,
      yearSummary: payload.yearSummary ?? INDICATOR_YEAR_SUMMARY_TYPE.SUMMARY,
      subCompanySummary:
        payload.subCompanySummary ?? INDICATOR_SUB_COMPANY_SUMMARY_TYPE.SUMMARY,
      allowOverrideAtTask: payload.allowOverrideAtTask ?? true,
      indicatorType: payload.indicatorType ?? INDICATOR_NATURE_TYPE.NUMERIC,
      unitType: payload.unitType ?? 1,
      unit: payload.unit || [],
      status: INDICATOR_STATUS.ENABLED,
      standard: payload.standardIds || [],
      orderNum: Number(payload.orderNum ?? state.indicators.length + 1),
      description: payload.description || '',
      descriptionEn: payload.descriptionEn || '',
      example: payload.example || [],
      indicatorFormula: payload.indicatorFormula || [],
      indicatorString: payload.indicatorString || '',
      paramGroup: payload.paramGroup || [],
      moduleType,
      topicId,
      topicIdStr: topic?.name || '-',
      standardStr: (payload.standardIds || []).length ? '已关联标准' : '-',
      updateBy: '当前操作人',
      updateTime: nowText(),
    };
    state.indicators.push(created);
    saveState(state);
    return cloneDeep(created);
  },
};
