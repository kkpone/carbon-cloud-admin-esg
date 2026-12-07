export const FACTOR_SOURCE_STATUS = {
  ENABLED: '1',
  DISABLED: '0',
} as const;

export const FACTOR_SOURCE_STATUS_LABEL = {
  [FACTOR_SOURCE_STATUS.ENABLED]: '启用',
  [FACTOR_SOURCE_STATUS.DISABLED]: '禁用',
} as const;
