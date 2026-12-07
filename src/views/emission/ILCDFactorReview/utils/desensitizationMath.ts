/**
 * ILCD 脱敏：原始值 × (1 + 脱敏系数%)。系数由业务接口返回（百分比数值）。
 */

/** 表单项/列表列标题：在基础文案后拼接脱敏系数，如「脱敏后数量（5%）」 */
export function desensitizedFieldTitle(
  base: string,
  desensitizationCoefficient?: number,
): string {
  return desensitizationCoefficient != null
    ? `${base}（${desensitizationCoefficient}%）`
    : base;
}

/** 脱敏后的数值，固定保留 6 位小数 */
export function calcDesensitizedAmount(
  rawValue: number,
  desensitizationCoefficient: number,
): number {
  const factor = 1 + desensitizationCoefficient / 100;
  const product = rawValue * factor;
  return Math.round((product + Number.EPSILON) * 1e6) / 1e6;
}

/**
 * 脱敏结果展示：按 6 位小数精度格式化后去掉末尾无意义的 0（整数不带小数点）
 */
export function formatDesensitizedAmountString(value: number): string {
  if (!Number.isFinite(value)) {
    return '';
  }
  return value.toFixed(6).replace(/\.?0+$/, '');
}

/** 解析表单中的数量类输入（字符串/数字），非法时返回 null */
export function parseNumericFormValue(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  const n = Number(String(value).trim().replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}
