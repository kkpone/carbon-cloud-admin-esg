/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-28 17:11:38
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-12-28 18:23:07
 */
import { FactorSourceType } from '../../library/utils/columns';

export // 详细可见 form-render 的使用 https://xrender.fun/form-render/advanced/form-methods
const factorSearchRecordSchema = {
  type: 'object',
  properties: {
    companyName: {
      title: '组织名称',
      type: 'string',
      width: '30%',
      placeholder: '请输入',
      labelWidth: 'auto',
    },
    companyNum: {
      title: '组织编码',
      placeholder: '请输入',
      type: 'string',
      width: '30%',
    },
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
    dataIndex: 'factorCounts',
    title: '结果条数',
  },
  {
    dataIndex: 'productType',
    title: '来源产品',
    render: (text: number) => {
      return (
        <span>
          {FactorSourceType.find(s => s.value === String(text))?.label || '-'}
        </span>
      );
    },
  },

  {
    dataIndex: 'companyName',
    title: '组织名称',
    copyable: true,
  },

  {
    copyable: true,
    dataIndex: 'companyNum',
    title: '组织编码',
  },
  {
    dataIndex: 'createBy',
    title: '搜索人',
  },
  {
    dataIndex: 'createTime',
    title: '搜索时间',
    valueType: 'dateTime',
  },
];
