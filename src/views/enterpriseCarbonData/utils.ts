import { Metric } from './types';

export const display = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === '' ? '—' : String(value);

// Legacy imports may contain Python-style dictionaries joined with “、”.
// Extract names for display only; never evaluate or rewrite the source value.
export function formerNamesDisplay(value: unknown): string {
  const names = (input: unknown): string[] => {
    if (Array.isArray(input)) return input.flatMap(names);
    if (input && typeof input === 'object') {
      return names((input as { formerName?: unknown }).formerName);
    }
    if (typeof input !== 'string' || !input.trim()) return [];
    const text = input.trim();
    if (!/^[{[]/.test(text)) return [text];
    try {
      return names(JSON.parse(text));
    } catch {
      const entry =
        /\{\s*(['"])formerName\1\s*:\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)')\s*\}/g;
      const matches = Array.from(text.matchAll(entry));
      // Only accept a complete list of known objects, preserving unknown formats.
      if (!matches.length || !/^[\s[\],、]*$/.test(text.replace(entry, ''))) {
        return [text];
      }
      return matches
        .map(match =>
          (match[2] ?? match[3]).replace(/\\(['"\\])/g, '$1').trim(),
        )
        .filter(Boolean);
    }
  };
  return names(value).join('、') || '—';
}

export const metricDisplay = (metric: Metric) => {
  if (metric.valueText?.trim()) return metric.valueText;
  return display(metric.valueNumeric);
};

export const isYear = (period: string) => /^[0-9]{4}$/.test(period);

export const marketLabel = (market: string) =>
  market === 'f9' ? '企业详情' : market;

export const localTime = (value: string | null) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
};

export const safeHttpUrl = (value: string | null): string | undefined => {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? value
      : undefined;
  } catch {
    return undefined;
  }
};

export function trendGroups(records: Metric[]) {
  const groups = new Map<
    string,
    { unit: string; currency: string; data: { year: string; value: number }[] }
  >();
  records.forEach(record => {
    if (
      !isYear(record.statisticalPeriod) ||
      record.valueNumeric === null ||
      record.valueNumeric === ''
    )
      return;
    const value = Number(record.valueNumeric);
    if (!Number.isFinite(value)) return;
    const key = JSON.stringify([record.unit || '', record.currency || '']);
    const group = groups.get(key) || {
      unit: record.unit || '',
      currency: record.currency || '',
      data: [],
    };
    group.data.push({ year: record.statisticalPeriod, value });
    groups.set(key, group);
  });
  return Array.from(groups.entries()).map(([key, group]) => ({
    key,
    ...group,
    data: group.data.sort((a, b) => Number(a.year) - Number(b.year)),
  }));
}

// Display-only cleanup: indicator identity and raw classification paths stay untouched.
export const displayPath = (parts: string[]) =>
  parts
    .map(part => part.trim())
    .filter((part, index, values) => part && part !== values[index - 1])
    .join(' / ');

export const metricCategory = (metric: Metric) =>
  displayPath(metric.categoryName?.split('/') || metric.path.slice(0, -1)) ||
  '其他指标';

// Carbon display rules apply before paging; every period of an indicator stays together.
export function carbonMetricPage(
  records: Metric[],
  pageNum: number,
  pageSize: number,
) {
  const groups = new Map<string, { category: string; records: Metric[] }>();
  records.forEach(record => {
    const category = metricCategory(record);
    if (category === '温室气体 / 温室气体管理') return;
    const key = JSON.stringify([record.dimension, category]);
    const group = groups.get(key) || { category, records: [] };
    group.records.push(record);
    groups.set(key, group);
  });
  const ordered = Array.from(groups.values());
  const emissions = ordered.findIndex(
    group => group.category === '温室气体 / 碳排放量',
  );
  const intensity = ordered.findIndex(
    group => group.category === '温室气体 / 碳排放强度',
  );
  if (intensity >= 0 && emissions > intensity) {
    [ordered[intensity], ordered[emissions]] = [
      ordered[emissions],
      ordered[intensity],
    ];
  }
  const values = ordered.flatMap(group => group.records);
  const codes = Array.from(new Set(values.map(record => record.indicatorCode)));
  const selected = new Set(
    codes.slice((pageNum - 1) * pageSize, pageNum * pageSize),
  );
  return {
    total: codes.length,
    records: values.filter(record => selected.has(record.indicatorCode)),
  };
}

export const capitalDisplay = (amount: string | null, unit: string | null) => {
  if (!amount?.trim()) return '—';
  const text = amount.trim();
  const suffix = unit?.trim() || '';
  const raw =
    suffix && text.endsWith(suffix)
      ? text.slice(0, -suffix.length).trim()
      : text;
  // Group digits without converting a decimal string to a JS number.
  const match = raw.match(/^([+-]?)(\d+)(\.\d+)?([^\d.,]*)$/);
  const formatted = match
    ? `${match[1]}${match[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${
        match[3] || ''
      }${match[4]?.trim() ? ` ${match[4].trim()}` : ''}`
    : raw;
  return `${formatted}${suffix ? ` ${suffix}` : ''}`;
};

export const localDate = (value: string | null) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
      ].join('-');
};
