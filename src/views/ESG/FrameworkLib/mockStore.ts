import { cloneDeep } from 'lodash-es';

import {
  ESG_DIMENSION,
  FRAMEWORK_INDICATOR_NATURE,
  FRAMEWORK_INDUSTRY_ALL_VALUE,
  FRAMEWORK_NODE_TYPE,
  FRAMEWORK_STATUS,
  FRAMEWORK_VERSION_STATUS,
} from '../constant';
import { computeIndicatorStats } from './excelUtils';
import { buildDefaultLogoList } from './logoHelper';
import { FRAMEWORK_SEED_LIST } from './seedData';
import {
  Framework,
  FrameworkAttachment,
  FrameworkImportMode,
  FrameworkIndicator,
  FrameworkIndicatorFlatRow,
  FrameworkVersion,
  FrameworkVersionStatus,
} from './type';

const STORAGE_KEY = 'BOSS_ESG_FRAMEWORK_LIB_V2_STORE';

const LEGACY_INDUSTRY_MIGRATION_MAP: Record<string, string> = {
  全行业通用: FRAMEWORK_INDUSTRY_ALL_VALUE,
  '纺织服装（CG-AA）': '4',
  制造与工业: '3',
  消费品与零售: '7',
  金融服务: '11',
  能源与公用事业: '5',
  科技与通信: '10',
};

type StoreState = {
  nextFrameworkId: number;
  nextVersionId: number;
  nextIndicatorId: number;
  frameworks: Framework[];
  versions: FrameworkVersion[];
  indicatorsByVersion: Record<number, FrameworkIndicator[]>;
};

const nowText = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const buildTreeFromFlatRows = (
  frameId: number,
  versionId: number,
  rows: FrameworkIndicatorFlatRow[],
  allocId: () => number,
): FrameworkIndicator[] => {
  const rootNodes: FrameworkIndicator[] = [];
  const catMap = new Map<string, FrameworkIndicator>();

  const getOrCreateCategory = (
    key: string,
    name: string,
    parentId: number,
    parentList: FrameworkIndicator[],
    codePrefix: string,
  ) => {
    const existing = catMap.get(key);
    if (existing) {
      return existing;
    }
    const node: FrameworkIndicator = {
      id: allocId(),
      frameId,
      versionId,
      parentId,
      nodeType: FRAMEWORK_NODE_TYPE.CATEGORY,
      number: `${codePrefix}-${parentList.length + 1}`,
      name,
      orderNum: parentList.length + 1,
      children: [],
      updateTime: nowText(),
      updateBy: '系统初始化',
    };
    parentList.push(node);
    catMap.set(key, node);
    return node;
  };

  rows.forEach((row, index) => {
    const l1 = getOrCreateCategory(
      `L1::${row.level1}`,
      row.level1 || '未分类',
      0,
      rootNodes,
      'C',
    );
    let parentNode = l1;
    if (row.level2) {
      parentNode = getOrCreateCategory(
        `L2::${row.level1}::${row.level2}`,
        row.level2,
        l1.id,
        l1.children || [],
        l1.number,
      );
    }
    if (row.level2 && row.level3) {
      parentNode = getOrCreateCategory(
        `L3::${row.level1}::${row.level2}::${row.level3}`,
        row.level3,
        parentNode.id,
        parentNode.children || [],
        parentNode.number,
      );
    }
    const leaf: FrameworkIndicator = {
      id: allocId(),
      frameId,
      versionId,
      parentId: parentNode.id,
      nodeType: FRAMEWORK_NODE_TYPE.INDICATOR,
      number: row.number,
      name: row.name,
      nameEn: row.nameEn,
      disclosureDesc: row.disclosureDesc,
      disclosureDescEn: row.disclosureDescEn,
      esgDimension: row.esgDimension || ESG_DIMENSION.GENERAL,
      nature: row.nature || FRAMEWORK_INDICATOR_NATURE.QUALITATIVE,
      indicatorCategory: row.indicatorCategory,
      disclosureLevel: row.disclosureLevel,
      extraAttrs: row.extraAttrs || {},
      orderNum: row.orderNum || index + 1,
      updateTime: nowText(),
      updateBy: '系统初始化',
    };
    parentNode.children = parentNode.children || [];
    parentNode.children.push(leaf);
  });

  return rootNodes;
};

const createInitialState = (): StoreState => {
  let nextFrameworkId = 1001;
  let nextVersionId = 2001;
  let nextIndicatorId = 10001;
  const allocIndicatorId = () => {
    const id = nextIndicatorId;
    nextIndicatorId += 1;
    return id;
  };

  const frameworks: Framework[] = [];
  const versions: FrameworkVersion[] = [];
  const indicatorsByVersion: Record<number, FrameworkIndicator[]> = {};

  FRAMEWORK_SEED_LIST.forEach(seed => {
    const frameId = nextFrameworkId;
    nextFrameworkId += 1;
    let defaultVersionId: number | undefined;
    let defaultVersionCode = '';
    let totalIndicatorCount = 0;

    seed.versions.forEach(verSeed => {
      const versionId = nextVersionId;
      nextVersionId += 1;
      const tree = buildTreeFromFlatRows(
        frameId,
        versionId,
        verSeed.rows,
        allocIndicatorId,
      );
      const stats = computeIndicatorStats(tree);
      indicatorsByVersion[versionId] = tree;

      const versionRecord: FrameworkVersion = {
        id: versionId,
        frameId,
        versionCode: verSeed.versionCode,
        versionName: verSeed.versionName,
        effectiveDate: verSeed.effectiveDate,
        releaseNote: verSeed.releaseNote,
        status: verSeed.status,
        isDefault: verSeed.isDefault,
        indicatorCount: stats.total,
        quantitativeCount: stats.quantitativeCount,
        qualitativeCount: stats.qualitativeCount,
        createTime: '2026-01-15 10:00:00',
        updateTime: '2026-12-01 16:30:00',
        updateBy: 'ESG产品管理员',
      };
      versions.push(versionRecord);

      if (verSeed.isDefault) {
        defaultVersionId = versionId;
        defaultVersionCode = verSeed.versionCode;
        totalIndicatorCount = stats.total;
      }
    });

    frameworks.push({
      id: frameId,
      code: seed.code,
      name: seed.name,
      nameEn: seed.nameEn,
      category: seed.category,
      industry: seed.industry,
      publisher: seed.publisher,
      region: seed.region,
      description: seed.description,
      lgList: buildDefaultLogoList(seed.code, seed.name),
      frameVersion: defaultVersionCode || '-',
      frameOrder: seed.frameOrder,
      versionCount: seed.versions.length,
      defaultVersionId,
      defaultVersionCode,
      totalIndicatorCount,
      status: FRAMEWORK_STATUS.ENABLED,
      updateTime: '2026-12-01 16:30:00',
      updateBy: 'ESG产品管理员',
    });
  });

  return {
    nextFrameworkId,
    nextVersionId,
    nextIndicatorId,
    frameworks,
    versions,
    indicatorsByVersion,
  };
};

const loadState = (): StoreState => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState;
      if (Array.isArray(parsed.frameworks) && Array.isArray(parsed.versions)) {
        let migrated = false;
        parsed.frameworks.forEach(item => {
          if (!item.lgList?.length && !item.lgUrl) {
            item.lgList = buildDefaultLogoList(item.code, item.name);
            migrated = true;
          }
          if (item.industry && LEGACY_INDUSTRY_MIGRATION_MAP[item.industry]) {
            item.industry = LEGACY_INDUSTRY_MIGRATION_MAP[item.industry];
            migrated = true;
          }
        });
        parsed.versions.forEach(ver => {
          if (ver.status !== FRAMEWORK_VERSION_STATUS.ENABLED && ver.status !== FRAMEWORK_VERSION_STATUS.DISABLED) {
            ver.status = FRAMEWORK_VERSION_STATUS.DISABLED;
            ver.isDefault = false;
            migrated = true;
          }
        });
        if (migrated) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    }
  } catch {
    // ignore storage parse failure
  }
  const initial = createInitialState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // ignore quota error
  }
  return initial;
};

const saveState = (state: StoreState) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
};

const syncFrameworkSummary = (state: StoreState, frameId: number) => {
  const fw = state.frameworks.find(item => item.id === frameId);
  if (!fw) {
    return;
  }
  const fwVersions = state.versions.filter(item => item.frameId === frameId);
  fw.versionCount = fwVersions.length;
  const defaultVer =
    fwVersions.find(v => v.isDefault) ||
    fwVersions.find(v => v.status === FRAMEWORK_VERSION_STATUS.ENABLED) ||
    fwVersions[0];
  fw.defaultVersionId = defaultVer?.id;
  fw.defaultVersionCode = defaultVer?.versionCode || '-';
  fw.frameVersion = fw.defaultVersionCode;
  fw.totalIndicatorCount = defaultVer?.indicatorCount || 0;
  fw.updateTime = nowText();
};

const syncVersionCounts = (state: StoreState, versionId: number) => {
  const ver = state.versions.find(item => item.id === versionId);
  if (!ver) {
    return;
  }
  const tree = state.indicatorsByVersion[versionId] || [];
  const stats = computeIndicatorStats(tree);
  ver.indicatorCount = stats.total;
  ver.quantitativeCount = stats.quantitativeCount;
  ver.qualitativeCount = stats.qualitativeCount;
  ver.updateTime = nowText();
  syncFrameworkSummary(state, ver.frameId);
};

const cloneIndicatorTree = (
  nodes: FrameworkIndicator[],
  frameId: number,
  versionId: number,
  parentId: number,
  allocId: () => number,
): FrameworkIndicator[] => {
  return nodes.map(node => {
    const newId = allocId();
    return {
      ...cloneDeep(node),
      id: newId,
      frameId,
      versionId,
      parentId,
      children: node.children
        ? cloneIndicatorTree(node.children, frameId, versionId, newId, allocId)
        : undefined,
    };
  });
};

const findNodeById = (
  nodes: FrameworkIndicator[],
  id: number,
): FrameworkIndicator | undefined => {
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (node.id === id) {
      return node;
    }
    if (node.children?.length) {
      const found = findNodeById(node.children, id);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
};

const removeNodeById = (
  nodes: FrameworkIndicator[],
  id: number,
): FrameworkIndicator[] => {
  return nodes
    .filter(node => node.id !== id)
    .map(node => ({
      ...node,
      children: node.children ? removeNodeById(node.children, id) : undefined,
    }));
};

const findNodeByNumber = (
  nodes: FrameworkIndicator[],
  num: string,
): FrameworkIndicator | undefined => {
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (
      node.nodeType !== FRAMEWORK_NODE_TYPE.CATEGORY &&
      node.number === num
    ) {
      return node;
    }
    if (node.children?.length) {
      const found = findNodeByNumber(node.children, num);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
};

export const mockFrameworkStore = {
  resetDemoData() {
    const initial = createInitialState();
    saveState(initial);
    return initial;
  },

  listFrameworks(params: {
    pageNum?: number;
    pageSize?: number;
    keyword?: string;
    category?: string;
    industry?: string;
    status?: number;
  }) {
    const state = loadState();
    let list = cloneDeep(state.frameworks);
    if (params.keyword?.trim()) {
      const kw = params.keyword.trim().toLowerCase();
      list = list.filter(
        item =>
          item.name.toLowerCase().includes(kw) ||
          (item.code || '').toLowerCase().includes(kw) ||
          (item.publisher || '').toLowerCase().includes(kw),
      );
    }
    if (params.category) {
      list = list.filter(item => item.category === params.category);
    }
    if (params.industry) {
      list = list.filter(
        item =>
          (item.industry || FRAMEWORK_INDUSTRY_ALL_VALUE) === params.industry,
      );
    }
    if (params.status !== undefined && params.status !== null) {
      list = list.filter(item => item.status === params.status);
    }
    list.sort((a, b) => (a.frameOrder || 0) - (b.frameOrder || 0));
    const pageNum = params.pageNum || 1;
    const pageSize = params.pageSize || 10;
    const start = (pageNum - 1) * pageSize;
    return {
      total: list.length,
      rows: list.slice(start, start + pageSize),
    };
  },

  getFramework(id: number): Framework | undefined {
    const state = loadState();
    const found = state.frameworks.find(item => item.id === id);
    return found ? cloneDeep(found) : undefined;
  },

  addFramework(payload: Partial<Framework>): Framework {
    const state = loadState();
    const code = (payload.code || '').trim().toUpperCase();
    if (code && state.frameworks.some(f => (f.code || '').toUpperCase() === code)) {
      throw new Error(`框架编码「${code}」已存在`);
    }
    const frameId = state.nextFrameworkId;
    state.nextFrameworkId += 1;
    const newFramework: Framework = {
      id: frameId,
      code: code || `FW_${frameId}`,
      name: payload.name || '',
      nameEn: payload.nameEn || '',
      category: payload.category || 'DISCLOSURE',
      industry: payload.industry || FRAMEWORK_INDUSTRY_ALL_VALUE,
      publisher: payload.publisher || '',
      region: payload.region || '全球通用',
      description: payload.description || '',
      lgList: payload.lgList || [],
      frameVersion: payload.initVersion ? payload.initVersionCode || 'v1.0' : '-',
      frameOrder: payload.frameOrder ?? state.frameworks.length + 1,
      versionCount: 0,
      totalIndicatorCount: 0,
      status: FRAMEWORK_STATUS.ENABLED,
      updateTime: nowText(),
      updateBy: '当前操作人',
    };
    state.frameworks.unshift(newFramework);

    if (payload.initVersion) {
      const versionId = state.nextVersionId;
      state.nextVersionId += 1;
      state.versions.push({
        id: versionId,
        frameId,
        versionCode: payload.initVersionCode || 'v1.0',
        versionName: '初始版本',
        effectiveDate: payload.initEffectiveDate || '',
        releaseNote: '随框架主档创建的初始版本',
        status: FRAMEWORK_VERSION_STATUS.DISABLED,
        isDefault: false,
        indicatorCount: 0,
        quantitativeCount: 0,
        qualitativeCount: 0,
        createTime: nowText(),
        updateTime: nowText(),
        updateBy: '当前操作人',
      });
      state.indicatorsByVersion[versionId] = [];
      syncFrameworkSummary(state, frameId);
    }

    saveState(state);
    return cloneDeep(newFramework);
  },

  editFramework(payload: Partial<Framework> & { id: number }): Framework {
    const state = loadState();
    const target = state.frameworks.find(item => item.id === payload.id);
    if (!target) {
      throw new Error('未找到对应框架标准');
    }
    const code = (payload.code || target.code || '').trim().toUpperCase();
    if (
      code &&
      state.frameworks.some(
        f => f.id !== payload.id && (f.code || '').toUpperCase() === code,
      )
    ) {
      throw new Error(`框架编码「${code}」已被其他框架占用`);
    }
    Object.assign(target, {
      ...payload,
      code,
      updateTime: nowText(),
      updateBy: '当前操作人',
    });
    saveState(state);
    return cloneDeep(target);
  },

  toggleFrameworkStatus(id: number, status: number) {
    const state = loadState();
    const target = state.frameworks.find(item => item.id === id);
    if (target) {
      target.status = status;
      target.updateTime = nowText();
      saveState(state);
    }
  },

  deleteFramework(id: number) {
    const state = loadState();
    const target = state.frameworks.find(item => item.id === id);
    if (!target) {
      throw new Error('未找到对应框架标准');
    }
    if (target.status === FRAMEWORK_STATUS.ENABLED) {
      throw new Error('启用中的框架标准库不允许删除，请先停用');
    }
    const versionIds = state.versions
      .filter(v => v.frameId === id)
      .map(v => v.id);
    versionIds.forEach(vid => {
      delete state.indicatorsByVersion[vid];
    });
    state.versions = state.versions.filter(v => v.frameId !== id);
    state.frameworks = state.frameworks.filter(f => f.id !== id);
    saveState(state);
  },

  listVersions(frameId: number): FrameworkVersion[] {
    const state = loadState();
    return cloneDeep(
      state.versions
        .filter(item => item.frameId === frameId)
        .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.id - a.id),
    );
  },

  getVersion(versionId: number): FrameworkVersion | undefined {
    const state = loadState();
    const found = state.versions.find(item => item.id === versionId);
    return found ? cloneDeep(found) : undefined;
  },

  createVersion(payload: {
    frameId: number;
    versionCode: string;
    versionName?: string;
    effectiveDate?: string;
    releaseNote?: string;
    officialAttachment?: FrameworkAttachment | null;
    sourceVersionId?: number;
  }): FrameworkVersion {
    const state = loadState();
    const trimmedCode = payload.versionCode.trim();
    const duplicated = state.versions.some(
      v => v.frameId === payload.frameId && v.versionCode === trimmedCode,
    );
    if (duplicated) {
      throw new Error(`该框架下已存在版本号「${trimmedCode}」`);
    }

    const versionId = state.nextVersionId;
    state.nextVersionId += 1;
    let sourceVersionCode: string | undefined;
    let tree: FrameworkIndicator[] = [];

    if (payload.sourceVersionId) {
      const sourceVer = state.versions.find(v => v.id === payload.sourceVersionId);
      sourceVersionCode = sourceVer?.versionCode;
      const sourceTree = state.indicatorsByVersion[payload.sourceVersionId] || [];
      const allocId = () => {
        const id = state.nextIndicatorId;
        state.nextIndicatorId += 1;
        return id;
      };
      tree = cloneIndicatorTree(sourceTree, payload.frameId, versionId, 0, allocId);
    }

    state.indicatorsByVersion[versionId] = tree;
    const stats = computeIndicatorStats(tree);
    const newVer: FrameworkVersion = {
      id: versionId,
      frameId: payload.frameId,
      versionCode: trimmedCode,
      versionName: payload.versionName || '',
      effectiveDate: payload.effectiveDate || '',
      releaseNote: payload.releaseNote || '',
      officialAttachment: payload.officialAttachment || null,
      status: FRAMEWORK_VERSION_STATUS.DISABLED,
      isDefault: false,
      sourceVersionId: payload.sourceVersionId,
      sourceVersionCode,
      indicatorCount: stats.total,
      quantitativeCount: stats.quantitativeCount,
      qualitativeCount: stats.qualitativeCount,
      createTime: nowText(),
      updateTime: nowText(),
      updateBy: '当前操作人',
    };
    state.versions.unshift(newVer);
    syncFrameworkSummary(state, payload.frameId);
    saveState(state);
    return cloneDeep(newVer);
  },

  editVersion(payload: {
    id: number;
    versionCode?: string;
    versionName?: string;
    effectiveDate?: string;
    releaseNote?: string;
    officialAttachment?: FrameworkAttachment | null;
  }): FrameworkVersion {
    const state = loadState();
    const target = state.versions.find(v => v.id === payload.id);
    if (!target) {
      throw new Error('未找到对应版本');
    }
    if (payload.versionCode) {
      const trimmed = payload.versionCode.trim();
      const duplicated = state.versions.some(
        v =>
          v.frameId === target.frameId &&
          v.id !== target.id &&
          v.versionCode === trimmed,
      );
      if (duplicated) {
        throw new Error(`版本号「${trimmed}」重复`);
      }
      target.versionCode = trimmed;
    }
    if (payload.versionName !== undefined) target.versionName = payload.versionName;
    if (payload.effectiveDate !== undefined)
      target.effectiveDate = payload.effectiveDate;
    if (payload.releaseNote !== undefined) target.releaseNote = payload.releaseNote;
    if (payload.officialAttachment !== undefined) {
      target.officialAttachment = payload.officialAttachment;
    }
    target.updateTime = nowText();
    target.updateBy = '当前操作人';
    syncFrameworkSummary(state, target.frameId);
    saveState(state);
    return cloneDeep(target);
  },

  updateVersionStatus(id: number, status: FrameworkVersionStatus) {
    const state = loadState();
    const target = state.versions.find(v => v.id === id);
    if (!target) {
      throw new Error('未找到对应版本');
    }
    target.status = status;
    target.updateTime = nowText();
    target.updateBy = '当前操作人';

    if (status === FRAMEWORK_VERSION_STATUS.ENABLED) {
      const hasDefault = state.versions.some(
        v => v.frameId === target.frameId && v.isDefault,
      );
      if (!hasDefault) {
        target.isDefault = true;
      }
    } else if (status === FRAMEWORK_VERSION_STATUS.DISABLED) {
      target.isDefault = false;
    }
    syncFrameworkSummary(state, target.frameId);
    saveState(state);
  },

  setDefaultVersion(id: number) {
    const state = loadState();
    const target = state.versions.find(v => v.id === id);
    if (!target) {
      throw new Error('未找到对应版本');
    }
    if (target.status !== FRAMEWORK_VERSION_STATUS.ENABLED) {
      throw new Error('仅已开启状态的版本可设为默认版本');
    }
    state.versions.forEach(v => {
      if (v.frameId === target.frameId) {
        v.isDefault = v.id === target.id;
      }
    });
    syncFrameworkSummary(state, target.frameId);
    saveState(state);
  },

  deleteVersion(id: number) {
    const state = loadState();
    const target = state.versions.find(v => v.id === id);
    if (!target) {
      return;
    }
    if (target.status !== FRAMEWORK_VERSION_STATUS.DISABLED) {
      throw new Error('仅未开启状态的版本允许删除，请先关闭该版本');
    }
    state.versions = state.versions.filter(v => v.id !== id);
    delete state.indicatorsByVersion[id];
    syncFrameworkSummary(state, target.frameId);
    saveState(state);
  },

  getIndicatorTree(versionId: number): FrameworkIndicator[] {
    const state = loadState();
    return cloneDeep(state.indicatorsByVersion[versionId] || []);
  },

  getIndicatorInfo(versionId: number, id: number): FrameworkIndicator | undefined {
    const state = loadState();
    const tree = state.indicatorsByVersion[versionId] || [];
    const found = findNodeById(tree, id);
    return found ? cloneDeep(found) : undefined;
  },

  addIndicator(versionId: number, payload: Partial<FrameworkIndicator>) {
    const state = loadState();
    const version = state.versions.find(v => v.id === versionId);
    if (!version) {
      throw new Error('未找到目标版本');
    }
    const tree = state.indicatorsByVersion[versionId] || [];
    const nodeType = payload.nodeType || FRAMEWORK_NODE_TYPE.INDICATOR;
    if (
      nodeType === FRAMEWORK_NODE_TYPE.INDICATOR &&
      payload.number &&
      findNodeByNumber(tree, payload.number.trim())
    ) {
      throw new Error(`当前版本已存在指标编码「${payload.number.trim()}」`);
    }

    const newNode: FrameworkIndicator = {
      id: state.nextIndicatorId,
      frameId: version.frameId,
      versionId,
      parentId: payload.parentId || 0,
      nodeType,
      number: (payload.number || '').trim(),
      name: (payload.name || '').trim(),
      nameEn: payload.nameEn || '',
      disclosureDesc: payload.disclosureDesc || '',
      disclosureDescEn: payload.disclosureDescEn || '',
      esgDimension: payload.esgDimension || ESG_DIMENSION.GENERAL,
      nature: payload.nature || FRAMEWORK_INDICATOR_NATURE.QUALITATIVE,
      indicatorCategory: payload.indicatorCategory || '',
      disclosureLevel: payload.disclosureLevel || '',
      extraAttrs: payload.extraAttrs || {},
      orderNum: payload.orderNum ?? 1,
      children: nodeType === FRAMEWORK_NODE_TYPE.CATEGORY ? [] : undefined,
      createTime: nowText(),
      updateTime: nowText(),
      updateBy: '当前操作人',
    };
    state.nextIndicatorId += 1;

    if (!newNode.parentId) {
      tree.push(newNode);
    } else {
      const parent = findNodeById(tree, newNode.parentId);
      if (!parent) {
        tree.push({ ...newNode, parentId: 0 });
      } else {
        parent.children = parent.children || [];
        parent.children.push(newNode);
      }
    }

    state.indicatorsByVersion[versionId] = tree;
    syncVersionCounts(state, versionId);
    saveState(state);
    return cloneDeep(newNode);
  },

  editIndicator(
    versionId: number,
    payload: Partial<FrameworkIndicator> & { id: number },
  ) {
    const state = loadState();
    const tree = state.indicatorsByVersion[versionId] || [];
    const target = findNodeById(tree, payload.id);
    if (!target) {
      throw new Error('未找到目标指标节点');
    }
    if (
      target.nodeType !== FRAMEWORK_NODE_TYPE.CATEGORY &&
      payload.number &&
      payload.number.trim() !== target.number &&
      findNodeByNumber(tree, payload.number.trim())
    ) {
      throw new Error(`当前版本已存在指标编码「${payload.number.trim()}」`);
    }

    Object.assign(target, {
      ...payload,
      number: payload.number !== undefined ? payload.number.trim() : target.number,
      name: payload.name !== undefined ? payload.name.trim() : target.name,
      updateTime: nowText(),
      updateBy: '当前操作人',
    });

    syncVersionCounts(state, versionId);
    saveState(state);
    return cloneDeep(target);
  },

  deleteIndicators(versionId: number, ids: number[]) {
    const state = loadState();
    let tree = state.indicatorsByVersion[versionId] || [];
    ids.forEach(id => {
      tree = removeNodeById(tree, id);
    });
    state.indicatorsByVersion[versionId] = tree;
    syncVersionCounts(state, versionId);
    saveState(state);
  },

  importIndicators(
    versionId: number,
    mode: FrameworkImportMode,
    validRows: FrameworkIndicatorFlatRow[],
  ) {
    const state = loadState();
    const version = state.versions.find(v => v.id === versionId);
    if (!version) {
      throw new Error('未找到目标版本');
    }
    if (
      mode === 'overwrite' &&
      version.status !== FRAMEWORK_VERSION_STATUS.DISABLED
    ) {
      throw new Error('仅未开启版本支持覆盖初始化，已开启版本请使用增量更新模式');
    }

    const allocId = () => {
      const id = state.nextIndicatorId;
      state.nextIndicatorId += 1;
      return id;
    };

    if (mode === 'overwrite') {
      state.indicatorsByVersion[versionId] = buildTreeFromFlatRows(
        version.frameId,
        versionId,
        validRows,
        allocId,
      );
    } else {
      const tree = state.indicatorsByVersion[versionId] || [];
      const toCreate: FrameworkIndicatorFlatRow[] = [];

      validRows.forEach(row => {
        const existing = findNodeByNumber(tree, row.number);
        if (existing) {
          existing.name = row.name;
          existing.nameEn = row.nameEn;
          existing.disclosureDesc = row.disclosureDesc;
          existing.disclosureDescEn = row.disclosureDescEn;
          existing.esgDimension = row.esgDimension;
          existing.nature = row.nature;
          existing.indicatorCategory = row.indicatorCategory;
          existing.disclosureLevel = row.disclosureLevel;
          existing.extraAttrs = row.extraAttrs || {};
          existing.orderNum = row.orderNum;
          existing.updateTime = nowText();
          existing.updateBy = 'Excel增量更新';
        } else {
          toCreate.push(row);
        }
      });

      if (toCreate.length > 0) {
        const findOrCreateCat = (
          list: FrameworkIndicator[],
          name: string,
          parentId: number,
          codePrefix: string,
        ) => {
          const hit = list.find(
            item =>
              item.nodeType === FRAMEWORK_NODE_TYPE.CATEGORY &&
              item.name === name,
          );
          if (hit) {
            hit.children = hit.children || [];
            return hit;
          }
          const created: FrameworkIndicator = {
            id: allocId(),
            frameId: version.frameId,
            versionId,
            parentId,
            nodeType: FRAMEWORK_NODE_TYPE.CATEGORY,
            number: `${codePrefix}-${list.length + 1}`,
            name,
            orderNum: list.length + 1,
            children: [],
            updateTime: nowText(),
            updateBy: 'Excel增量导入',
          };
          list.push(created);
          return created;
        };

        toCreate.forEach(row => {
          const l1 = findOrCreateCat(tree, row.level1 || '未分类', 0, 'C');
          let parent = l1;
          if (row.level2) {
            parent = findOrCreateCat(
              l1.children || [],
              row.level2,
              l1.id,
              l1.number,
            );
          }
          if (row.level2 && row.level3) {
            parent = findOrCreateCat(
              parent.children || [],
              row.level3,
              parent.id,
              parent.number,
            );
          }
          parent.children = parent.children || [];
          parent.children.push({
            id: allocId(),
            frameId: version.frameId,
            versionId,
            parentId: parent.id,
            nodeType: FRAMEWORK_NODE_TYPE.INDICATOR,
            number: row.number,
            name: row.name,
            nameEn: row.nameEn,
            disclosureDesc: row.disclosureDesc,
            esgDimension: row.esgDimension,
            nature: row.nature,
            indicatorCategory: row.indicatorCategory,
            disclosureLevel: row.disclosureLevel,
            extraAttrs: row.extraAttrs || {},
            orderNum: row.orderNum,
            createTime: nowText(),
            updateTime: nowText(),
            updateBy: 'Excel增量导入',
          });
        });
      }
      state.indicatorsByVersion[versionId] = tree;
    }

    syncVersionCounts(state, versionId);
    saveState(state);
  },
};
