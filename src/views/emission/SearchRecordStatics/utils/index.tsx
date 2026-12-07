/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-28 17:11:38
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-28 18:29:35
 */
import { FactorSourceType } from '../../library/utils/columns';

export // 详细可见 form-render 的使用 https://xrender.fun/form-render/advanced/form-methods
const factorSearchRecordSchema = {
  type: 'object',
  properties: {
    productType: {
      placeholder: '请选择',
      title: '来源类别',
      type: 'string',
      width: '30%',
      enum: FactorSourceType.map(t => t.value),
      enumNames: FactorSourceType.map(t => t.label),
    },
  },
};

/** 排放因子搜索记录 */
export const factorSearchHistoryColumns = () => [
  {
    dataIndex: 'searchKeywords',
    title: '搜索关键词',
    fixed: 'left',
  },
  {
    dataIndex: 'searchCounts',
    title: '搜索次数',
  },
  {
    dataIndex: 'factorCounts',
    title: '平均结果条数',
  },
];
