// utils.ts

/**
 * 获取 URL 查询参数
 * @param param 参数名称
 * @returns 参数值
 */
export const getQueryParam = (param: string): string | null => {
  return new URLSearchParams(window.location.search).get(param);
};
