import { Workbook } from 'exceljs';
import saveAs from 'file-saver';

import {
  ESG_DIMENSION,
  ESG_DIMENSION_LABEL,
  FRAMEWORK_INDICATOR_NATURE,
  FRAMEWORK_INDICATOR_NATURE_LABEL,
  FRAMEWORK_NODE_TYPE,
  resolveFrameworkIndustryLabel,
} from '../constant';
import {
  EsgDimension,
  Framework,
  FrameworkImportMode,
  FrameworkImportRowValidation,
  FrameworkImportValidationResult,
  FrameworkIndicator,
  FrameworkIndicatorFlatRow,
  FrameworkIndicatorNature,
  FrameworkVersion,
} from './type';

export const STANDARD_EXCEL_HEADERS = [
  '一级议题*',
  '二级议题',
  '三级议题',
  '指标编码*',
  '指标名称*',
  '指标名称-英文',
  '披露内容与释义说明',
  '披露内容与释义说明-英文',
  'ESG维度',
  '指标性质*',
  '指标类型',
  '披露要求',
  '扩展属性(JSON)',
  '排序',
];

const VALID_CATEGORIES = ['管理方法', '数据绩效', '目标', '培训', '负面清单'];

const normalizeText = (val: unknown): string => {
  if (val === null || val === undefined) {
    return '';
  }
  if (
    typeof val === 'object' &&
    'richText' in (val as Record<string, unknown>)
  ) {
    const rich = (val as { richText?: { text?: string }[] }).richText || [];
    return rich
      .map(item => item.text || '')
      .join('')
      .trim();
  }
  if (typeof val === 'object' && 'text' in (val as Record<string, unknown>)) {
    return String((val as { text?: string }).text || '').trim();
  }
  if (typeof val === 'object' && 'result' in (val as Record<string, unknown>)) {
    return String((val as { result?: unknown }).result ?? '').trim();
  }
  return String(val).replace(/\r\n/g, '\n').trim();
};

const parseDimension = (raw: string): EsgDimension | null => {
  const val = raw.trim();
  if (!val) {
    return ESG_DIMENSION.GENERAL;
  }
  const upper = val.toUpperCase();
  const hasE = upper === 'E' || val.includes('环境');
  const hasS = upper === 'S' || val.includes('社会');
  const hasG = upper === 'G' || val.includes('治理') || val.includes('管治');
  const hitCount = Number(hasE) + Number(hasS) + Number(hasG);
  if (hitCount > 1) {
    return ESG_DIMENSION.GENERAL;
  }
  if (hasE) {
    return ESG_DIMENSION.E;
  }
  if (hasS) {
    return ESG_DIMENSION.S;
  }
  if (hasG) {
    return ESG_DIMENSION.G;
  }
  if (
    upper === 'GENERAL' ||
    val.includes('综合') ||
    val.includes('通用') ||
    val.includes('公司信息')
  ) {
    return ESG_DIMENSION.GENERAL;
  }
  return null;
};

const parseNature = (raw: string): FrameworkIndicatorNature | null => {
  const val = raw.trim();
  if (!val) {
    return null;
  }
  const upper = val.toUpperCase();
  if (upper === 'QUANTITATIVE' || val.includes('定量')) {
    return FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE;
  }
  if (upper === 'QUALITATIVE' || val.includes('定性')) {
    return FRAMEWORK_INDICATOR_NATURE.QUALITATIVE;
  }
  return null;
};

const formatCellWidth = (val: unknown): number => {
  return Array.from(String(val ?? '')).reduce(
    (width, char) => width + (char.charCodeAt(0) > 255 ? 2 : 1),
    0,
  );
};

export const flattenIndicatorTree = (
  tree: FrameworkIndicator[],
): FrameworkIndicatorFlatRow[] => {
  const rows: FrameworkIndicatorFlatRow[] = [];

  const walk = (nodes: FrameworkIndicator[], path: string[]) => {
    nodes.forEach(node => {
      const isCategory =
        node.nodeType === FRAMEWORK_NODE_TYPE.CATEGORY ||
        (node.children && node.children.length > 0);

      if (isCategory) {
        walk(node.children || [], [...path, node.name]);
        return;
      }

      rows.push({
        level1: path[0] || '未分类',
        level2: path[1] || '',
        level3: path.length > 2 ? path.slice(2).join(' / ') : '',
        number: node.number,
        name: node.name,
        nameEn: node.nameEn || '',
        disclosureDesc: node.disclosureDesc || '',
        disclosureDescEn: node.disclosureDescEn || '',
        esgDimension: node.esgDimension || ESG_DIMENSION.GENERAL,
        nature: node.nature || FRAMEWORK_INDICATOR_NATURE.QUALITATIVE,
        indicatorCategory: node.indicatorCategory || '',
        disclosureLevel: node.disclosureLevel || '',
        extraAttrs: node.extraAttrs || {},
        orderNum: node.orderNum || rows.length + 1,
      });
    });
  };

  walk(tree, []);
  return rows;
};

export const collectIndicatorLeafNodes = (
  tree: FrameworkIndicator[],
): FrameworkIndicator[] => {
  const leaves: FrameworkIndicator[] = [];
  const walk = (nodes: FrameworkIndicator[]) => {
    nodes.forEach(node => {
      const isCategory =
        node.nodeType === FRAMEWORK_NODE_TYPE.CATEGORY ||
        (node.children && node.children.length > 0);
      if (isCategory) {
        walk(node.children || []);
      } else {
        leaves.push(node);
      }
    });
  };
  walk(tree);
  return leaves;
};

export const computeIndicatorStats = (tree: FrameworkIndicator[]) => {
  const leaves = collectIndicatorLeafNodes(tree);
  const stats = {
    total: leaves.length,
    eCount: 0,
    sCount: 0,
    gCount: 0,
    generalCount: 0,
    quantitativeCount: 0,
    qualitativeCount: 0,
    mandatoryCount: 0,
  };

  leaves.forEach(item => {
    if (item.esgDimension === ESG_DIMENSION.E) {
      stats.eCount += 1;
    } else if (item.esgDimension === ESG_DIMENSION.S) {
      stats.sCount += 1;
    } else if (item.esgDimension === ESG_DIMENSION.G) {
      stats.gCount += 1;
    } else {
      stats.generalCount += 1;
    }

    if (item.nature === FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE) {
      stats.quantitativeCount += 1;
    } else {
      stats.qualitativeCount += 1;
    }

    if (item.disclosureLevel?.includes('强制')) {
      stats.mandatoryCount += 1;
    }
  });

  return stats;
};

const applySheetStyling = (
  sheet: ReturnType<Workbook['addWorksheet']>,
  headerRowIndex: number,
  headers: string[],
) => {
  const headerRow = sheet.getRow(headerRowIndex);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0CBF9F' },
  };
  headerRow.alignment = {
    vertical: 'middle',
    horizontal: 'center',
    wrapText: true,
  };
  headerRow.height = 28;

  sheet.columns.forEach((column, idx) => {
    let maxWidth = Math.max(12, formatCellWidth(headers[idx] || ''));
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber > headerRowIndex) {
        const cellVal = row.getCell(idx + 1).value;
        maxWidth = Math.max(maxWidth, Math.min(48, formatCellWidth(cellVal)));
      }
    });
    column.width = Math.min(52, maxWidth + 4);
  });

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber > headerRowIndex) {
      row.eachCell(cell => {
        cell.alignment = { vertical: 'middle', wrapText: true };
      });
    }
  });

  sheet.views = [{ state: 'frozen', ySplit: headerRowIndex }];
};

export const downloadStandardImportTemplate = async () => {
  const workbook = new Workbook();

  const guideSheet = workbook.addWorksheet('填写说明');
  guideSheet.addRow(['字段名称', '是否必填', '填报规范与枚举说明']);
  const guideRows = [
    [
      '一级议题*',
      '必填',
      '框架最顶层议题/主题名称，例如：D部分：气候相关披露、IFRS S2、GRI 300：环境议题',
    ],
    [
      '二级议题',
      '选填',
      '二级议题/层面名称，例如：（I）管治、层面A1：排放物、核心内容-治理',
    ],
    [
      '三级议题',
      '选填',
      '三级细分议题名称（如需更深层级可用 / 分隔），系统自动按层级聚合议题树',
    ],
    [
      '指标编码*',
      '必填',
      '同一版本内必须唯一，增量更新模式按此编码匹配更新',
    ],
    ['指标名称*', '必填', '指标或披露要点名称，建议不超过200字符'],
    ['指标名称-英文', '选填', '对应英文标准条款或指标名称'],
    ['披露内容与释义说明', '选填', '详细披露要求、计算方法或释义说明'],
    ['披露内容与释义说明-英文', '选填', '对应英文披露要求或释义说明'],
    [
      'ESG维度',
      '选填',
      '支持：环境（E）/ 社会（S）/ 治理（G）/ 综合/通用（也支持简写 E/S/G）',
    ],
    ['指标性质*', '必填', '支持：定量指标 / 定性指标'],
    ['指标类型', '选填', '推荐枚举：管理方法、数据绩效、目标、培训、负面清单'],
    [
      '披露要求',
      '选填',
      '如：强制披露、不遵守就解释、鼓励披露、核心披露、评级考察',
    ],
    [
      '扩展属性(JSON)',
      '选填',
      '框架特有扩展字段，JSON 对象格式，例如 {"评分类别/机制":"公司治理扣分制"}',
    ],
    ['排序', '选填', '正整数，留空默认按行号顺序生成'],
  ];
  guideRows.forEach(row => guideSheet.addRow(row));
  applySheetStyling(guideSheet, 1, [
    '字段名称',
    '是否必填',
    '填报规范与枚举说明',
  ]);

  const dataSheet = workbook.addWorksheet('框架指标数据');
  dataSheet.addRow(STANDARD_EXCEL_HEADERS);
  dataSheet.addRow([
    'D部分：气候相关披露',
    '（I）管治',
    '',
    'D部分第19(a)段',
    '气候相关治理机构监管架构、技能及获悉机制',
    'Climate Governance Oversight Structure',
    '披露负责监督气候相关风险与机遇的治理机构职责、技能胜任能力、获悉方式与频率。',
    '',
    '环境（E）',
    '定性指标',
    '管理方法',
    '不遵守就解释（大型股2026年起强制）',
    '',
    1,
  ]);
  dataSheet.addRow([
    'D部分：气候相关披露',
    '（IV）指标及目标-温室气体排放',
    '',
    'D部分第28(a)段',
    '范围1直接温室气体绝对总排放量（tCO2e）',
    'Scope 1 Absolute GHG Emissions',
    '披露汇报期内范围1直接温室气体绝对总排放量（tCO2e）。',
    '',
    '环境（E）',
    '定量指标',
    '数据绩效',
    '强制披露',
    '',
    2,
  ]);
  applySheetStyling(dataSheet, 1, STANDARD_EXCEL_HEADERS);

  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    'ESG框架标准库_指标初始化标准模板.xlsx',
  );
};

export const exportFrameworkVersionToExcel = async (params: {
  framework: Framework;
  version: FrameworkVersion;
  indicators: FrameworkIndicator[];
  filteredOnly?: boolean;
  industryLabel?: string;
}) => {
  const { framework, version, indicators, filteredOnly, industryLabel } = params;
  const workbook = new Workbook();
  const flatRows = flattenIndicatorTree(indicators);
  const stats = computeIndicatorStats(indicators);

  const summarySheet = workbook.addWorksheet('版本概览统计');
  summarySheet.addRow(['项目', '内容']);
  const summaryRows = [
    ['框架名称', framework.name],
    ['框架编码', framework.code || '-'],
    [
      '适用行业',
      industryLabel || resolveFrameworkIndustryLabel(framework.industry),
    ],
    ['版本号', version.versionCode],
    ['版本说明', version.releaseNote || '-'],
    ['生效日期', version.effectiveDate || '-'],
    ['导出范围', filteredOnly ? '当前筛选结果' : '当前版本全量数据'],
    ['导出时间', new Date().toLocaleString()],
    ['指标总数', stats.total],
    ['环境（E）指标数', stats.eCount],
    ['社会（S）指标数', stats.sCount],
    ['治理（G）指标数', stats.gCount],
    ['综合/通用指标数', stats.generalCount],
    ['定量指标数', stats.quantitativeCount],
    ['定性指标数', stats.qualitativeCount],
    ['强制披露指标数', stats.mandatoryCount],
  ];
  summaryRows.forEach(row => summarySheet.addRow(row));
  applySheetStyling(summarySheet, 1, ['项目', '内容']);

  const dataSheet = workbook.addWorksheet('框架指标数据');
  dataSheet.addRow(STANDARD_EXCEL_HEADERS);
  flatRows.forEach((row, index) => {
    const extraJson =
      row.extraAttrs && Object.keys(row.extraAttrs).length > 0
        ? JSON.stringify(row.extraAttrs)
        : '';
    dataSheet.addRow([
      row.level1,
      row.level2 || '',
      row.level3 || '',
      row.number,
      row.name,
      row.nameEn || '',
      row.disclosureDesc || '',
      row.disclosureDescEn || '',
      ESG_DIMENSION_LABEL[row.esgDimension] || row.esgDimension,
      FRAMEWORK_INDICATOR_NATURE_LABEL[row.nature] || row.nature,
      row.indicatorCategory || '',
      row.disclosureLevel || '',
      extraJson,
      row.orderNum || index + 1,
    ]);
  });
  applySheetStyling(dataSheet, 1, STANDARD_EXCEL_HEADERS);

  const buffer = await workbook.xlsx.writeBuffer();
  const suffix = filteredOnly ? '_筛选导出' : '';
  const safeName = `${framework.code || framework.name}_${version.versionCode}_指标库${suffix}.xlsx`.replace(
    /[\\/:*?"<>|]/g,
    '_',
  );

  saveAs(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    safeName,
  );
};

export const downloadImportErrorsExcel = async (
  validation: FrameworkImportValidationResult,
) => {
  const workbook = new Workbook();
  const sheet = workbook.addWorksheet('导入校验明细');
  const headers = [...STANDARD_EXCEL_HEADERS, '校验状态', '错误原因', '警告提示'];
  sheet.addRow(headers);

  validation.rows.forEach(item => {
    const { raw } = item;
    const statusLabel =
      item.action === 'error'
        ? '失败'
        : item.action === 'update'
          ? '通过(更新)'
          : '通过(新增)';
    sheet.addRow([
      raw.level1,
      raw.level2 || '',
      raw.level3 || '',
      raw.number,
      raw.name,
      raw.nameEn || '',
      raw.disclosureDesc || '',
      raw.disclosureDescEn || '',
      ESG_DIMENSION_LABEL[raw.esgDimension] || raw.esgDimension,
      FRAMEWORK_INDICATOR_NATURE_LABEL[raw.nature] || raw.nature,
      raw.indicatorCategory || '',
      raw.disclosureLevel || '',
      raw.extraAttrs && Object.keys(raw.extraAttrs).length > 0
        ? JSON.stringify(raw.extraAttrs)
        : '',
      raw.orderNum,
      statusLabel,
      item.errors.join('；'),
      item.warnings.join('；'),
    ]);
  });

  applySheetStyling(sheet, 1, headers);
  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    'ESG框架指标导入_校验明细.xlsx',
  );
};

const findHeaderIndexByKeywords = (
  headers: string[],
  keywords: string[],
): number => {
  return headers.findIndex(header =>
    keywords.some(kw => header.replace(/\*/g, '').includes(kw)),
  );
};

export const parseAndValidateFrameworkExcel = async (params: {
  file: File;
  sheetName?: string;
  mode: FrameworkImportMode;
  existingNumbers: Set<string>;
}): Promise<{
  sheetNames: string[];
  activeSheet: string;
  validation: FrameworkImportValidationResult;
}> => {
  const { file, sheetName, mode, existingNumbers } = params;
  const arrayBuffer = await file.arrayBuffer();
  const workbook = new Workbook();
  await workbook.xlsx.load(arrayBuffer);

  const sheetNames = workbook.worksheets.map(ws => ws.name);
  const preferredSheet =
    (sheetName && workbook.getWorksheet(sheetName)) ||
    workbook.getWorksheet('框架指标数据') ||
    workbook.worksheets.find(
      ws => ws.name !== '填写说明' && ws.name !== '版本概览统计',
    ) ||
    workbook.worksheets[0];

  if (!preferredSheet) {
    throw new Error('未在 Excel 文件中读取到有效工作表');
  }

  const matrix: string[][] = [];
  preferredSheet.eachRow(row => {
    const values: string[] = [];
    for (let col = 1; col <= row.cellCount; col += 1) {
      values.push(normalizeText(row.getCell(col).value));
    }
    if (values.some(Boolean)) {
      matrix.push(values);
    }
  });

  let headerRowIdx = 0;
  for (let i = 0; i < Math.min(matrix.length, 8); i += 1) {
    const joined = matrix[i].join('|');
    if (
      joined.includes('一级议题') ||
      joined.includes('一级分类') ||
      joined.includes('指标编码') ||
      joined.includes('条款/指标编号') ||
      joined.includes('指标名称') ||
      joined.includes('披露要点名称') ||
      joined.includes('CSA问题名称') ||
      joined.includes('度量指标名称')
    ) {
      headerRowIdx = i;
      break;
    }
  }

  const headers = matrix[headerRowIdx] || [];
  const dataMatrix = matrix.slice(headerRowIdx + 1);

  const idxLevel1 = findHeaderIndexByKeywords(headers, [
    '一级议题',
    '一级分类',
    '守则部分',
    '准则编号',
    '标准系列',
    'ESG支柱',
    'CSA评估维度',
    '指标板块',
    '阶段分类',
  ]);
  const idxLevel2 = findHeaderIndexByKeywords(headers, [
    '二级议题',
    '二级分类',
    '议题/层面',
    '核心模块',
    '一级主题',
    'MSCI主题',
    'CSA标准',
    '议题 (Topic)',
    '目标年份',
  ]);
  const idxLevel3 = findHeaderIndexByKeywords(headers, [
    '三级议题',
    '三级分类',
    '议题/主题',
    '关键议题',
  ]);
  const idxNumber = findHeaderIndexByKeywords(headers, [
    '指标编码',
    '条款/指标编号',
    '港交所条款',
    '准则段落编号',
    'GRI指标编号',
    '指标编号',
    '题项编号',
    'SASB代码',
    '编号',
  ]);
  const idxName = findHeaderIndexByKeywords(headers, [
    '指标名称',
    '披露要点名称',
    '考察指标名称',
    'CSA问题名称',
    '度量指标名称',
    'SBTi目标指标名称',
  ]);
  const idxNameEn = findHeaderIndexByKeywords(headers, [
    '指标名称-英文',
    '指标英文名',
    '英文名',
  ]);
  const idxDescEn = findHeaderIndexByKeywords(headers, [
    '披露内容与释义说明-英文',
    '释义说明-英文',
    '披露内容-英文',
  ]);
  const idxDesc = headers.findIndex(
    (header, i) =>
      i !== idxDescEn &&
      [
        '披露内容与释义说明',
        '披露内容',
        '核心披露要求',
        '方法论评估要点',
        '核心填报',
        '技术协议',
        '目标内容',
      ].some(kw => header.replace(/\*/g, '').includes(kw)),
  );
  const idxDim = findHeaderIndexByKeywords(headers, [
    'ESG维度',
    '对应ESG维度',
    'ESG支柱',
    'CSA评估维度',
  ]);
  const idxNature = findHeaderIndexByKeywords(headers, ['指标性质']);
  const idxCategory = findHeaderIndexByKeywords(headers, ['指标类型']);
  const idxLevel = findHeaderIndexByKeywords(headers, [
    '披露要求',
    '披露责任要求',
  ]);
  const idxExtra = findHeaderIndexByKeywords(headers, [
    '扩展属性',
    '评分类别/机制',
    '当前进展状态',
  ]);
  const idxOrder = findHeaderIndexByKeywords(headers, ['排序', '序号']);

  const seenNumbers = new Set<string>();
  const categoryKeys = new Set<string>();
  const rows: FrameworkImportRowValidation[] = [];

  let createCount = 0;
  let updateCount = 0;
  let errorCount = 0;
  let warningCount = 0;

  dataMatrix.forEach((cols, index) => {
    const getCol = (colIdx: number) => (colIdx >= 0 ? cols[colIdx] || '' : '');

    const level1 = getCol(idxLevel1);
    const level2 = getCol(idxLevel2);
    const level3 = getCol(idxLevel3);
    const number = getCol(idxNumber);
    const name = getCol(idxName);
    const nameEn = getCol(idxNameEn);
    const disclosureDesc = getCol(idxDesc);
    const disclosureDescEn = getCol(idxDescEn);
    const dimRaw = getCol(idxDim);
    const natureRaw = getCol(idxNature);
    const indicatorCategory = getCol(idxCategory);
    const disclosureLevel = getCol(idxLevel);
    const extraRaw = getCol(idxExtra);
    const orderRaw = getCol(idxOrder);

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!level1) {
      errors.push('一级议题不能为空');
    }
    if (!number) {
      errors.push('指标编码不能为空');
    } else if (seenNumbers.has(number)) {
      errors.push(`文件中存在重复指标编码：${number}`);
    } else {
      seenNumbers.add(number);
    }
    if (!name) {
      errors.push('指标名称不能为空');
    }

    let parsedDim = parseDimension(dimRaw);
    if (!parsedDim) {
      errors.push(`ESG维度枚举不合法：${dimRaw}`);
      parsedDim = ESG_DIMENSION.GENERAL;
    }

    let parsedNature = parseNature(natureRaw);
    if (!parsedNature) {
      errors.push(
        natureRaw ? `指标性质不合法：${natureRaw}` : '指标性质不能为空',
      );
      parsedNature = FRAMEWORK_INDICATOR_NATURE.QUALITATIVE;
    }

    if (indicatorCategory && !VALID_CATEGORIES.includes(indicatorCategory)) {
      warnings.push(
        `指标类型「${indicatorCategory}」非标准字典值，将按原文保留`,
      );
    }

    let extraAttrs: Record<string, string> = {};
    if (extraRaw) {
      if (extraRaw.startsWith('{')) {
        try {
          const parsed = JSON.parse(extraRaw) as Record<string, unknown>;
          extraAttrs = Object.fromEntries(
            Object.entries(parsed).map(([k, v]) => [k, String(v ?? '')]),
          );
        } catch {
          errors.push('扩展属性 JSON 格式解析失败');
        }
      } else {
        const headerName = idxExtra >= 0 ? headers[idxExtra] : '扩展说明';
        extraAttrs = { [headerName]: extraRaw };
      }
    }

    const orderNum = Number(orderRaw) > 0 ? Number(orderRaw) : index + 1;

    const flatRow: FrameworkIndicatorFlatRow = {
      level1,
      level2,
      level3,
      number,
      name,
      nameEn,
      disclosureDesc,
      disclosureDescEn,
      esgDimension: parsedDim,
      nature: parsedNature,
      indicatorCategory,
      disclosureLevel,
      extraAttrs,
      orderNum,
    };

    if (level1) {
      categoryKeys.add(level1);
      if (level2) categoryKeys.add(`${level1}::${level2}`);
      if (level2 && level3) categoryKeys.add(`${level1}::${level2}::${level3}`);
    }

    let action: 'create' | 'update' | 'error' = 'create';
    if (errors.length > 0) {
      action = 'error';
      errorCount += 1;
    } else if (mode === 'incremental' && existingNumbers.has(number)) {
      action = 'update';
      updateCount += 1;
    } else {
      action = 'create';
      createCount += 1;
    }

    if (warnings.length > 0) {
      warningCount += 1;
    }

    rows.push({
      rowIndex: headerRowIdx + index + 2,
      raw: flatRow,
      action,
      errors,
      warnings,
    });
  });

  return {
    sheetNames,
    activeSheet: preferredSheet.name,
    validation: {
      totalRows: rows.length,
      validRows: rows.length - errorCount,
      createCount,
      updateCount,
      errorCount,
      warningCount,
      categoryCount: categoryKeys.size,
      rows,
    },
  };
};
