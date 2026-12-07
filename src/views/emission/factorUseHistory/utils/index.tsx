/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-28 17:11:38
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-28 19:01:05
 */

export // 详细可见 form-render 的使用 https://xrender.fun/form-render/advanced/form-methods
const factorSearchRecordSchema = {
  type: 'object',
  properties: {
    companyName: {
      placeholder: '请填写',
      title: '组织名称',
      type: 'string',
      width: '30%',
    },
    companyNum: {
      placeholder: '请填写',
      title: '组织编码',
      type: 'string',
      width: '30%',
    },
  },
};

/** 排放因子搜索记录 */
export const factorSearchHistoryColumns = () => [
  {
    dataIndex: 'factorName',
    title: '因子名称',
    fixed: 'left',
  },
  {
    dataIndex: 'factorId',
    title: '因子标识',
  },
  {
    dataIndex: 'useCounts',
    title: '使用次数',
  },

  {
    dataIndex: 'companyName',
    title: '组织名称',

    copyable: true,
  },

  {
    dataIndex: 'companyNum',
    title: '组织编码',
    copyable: true,
  },
];
