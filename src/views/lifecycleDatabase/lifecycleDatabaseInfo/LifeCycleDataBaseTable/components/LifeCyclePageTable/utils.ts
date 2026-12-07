/** 搜索区域select组件配置 */
export const SelectUtils = {
  allowClear: true,
  showSearch: true,
  filterOption: (input: string, option: { label: string }) =>
    (option?.label ?? '').includes(input),
};
