/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-07-11 21:42:08
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-07 15:33:43
 */
import { Rule } from 'antd/lib/form';
import { Moment } from 'moment';
import { JavaPageResponse } from '@/api/index-types';
import type { FactorList } from '../../utils/index-type';

export type SearchParams = {
  businessName?: string;
  businessLabel?: string;
  status?: string;
  unit?: string;
  // is_forbid?: boolean;
  dict_data_name?: string;
  sourceProject?: [];
  dict_data_value?: string;
  dictValue?: string;
  dictLabel?: string;
  name?: string;
  factorType?: string;
  auditStatus?: string;
  institution?: string;
  source?: string;
  year?: string;
  applyYear?: string;
  pageSize: number;
  pageNum: number;
  beginTime?: [Moment, Moment] | null; // 行业类别
  unitNames?: string;
  unitZ?: string;
  unitM?: string;
};

export const dictParams: {
  name: keyof SearchParams;
  label: string;
  required?: boolean;
  rules?: Rule[];
}[] = [
  {
    name: 'dict_data_name',
    label: '字典名称',
    rules: [
      {
        required: true,
        message: '字典名称不能为空',
      },
      {
        type: 'string',
        max: 50,
        message: '字典名称不能超过50个字符',
      },
    ],
  },
  {
    name: 'dict_data_value',
    label: '字典标识',
    rules: [
      {
        required: true,
        message: '字典标识不能为空',
      },
      {
        type: 'string',
        max: 50,
        message: '字典标识不能超过50个字符',
      },
      {
        pattern: /^[a-zA-Z0-9]+$/,
        message: '标识符只能为大小写字母、数字和下划线',
      },
    ],
  },
];
export const dictListParams: {
  name: keyof SearchParams;
  label: string;
  required?: boolean;
  rules?: Rule[];
}[] = [
  {
    name: 'dict_data_name',
    label: '分类名称',
    rules: [
      {
        required: true,
        message: '分类名称不能为空',
      },
      {
        type: 'string',
        max: 50,
        message: '分类名称不能超过50个字符',
      },
    ],
  },
  {
    name: 'dict_data_value',
    label: '分类标识',
    rules: [
      {
        required: true,
        message: '分类标识不能为空',
      },
      {
        type: 'string',
        max: 50,
        message: '分类标识不能超过50个字符',
      },
      {
        pattern: /^[a-zA-Z0-9]+$/,
        message: '标识符只能为大小写字母、数字和下划线',
      },
    ],
  },
  {
    name: 'dict_data_value',
    label: '排序',
    rules: [
      {
        required: true,
        message: '分类标识不能为空',
      },
      {
        type: 'string',
        max: 50,
        message: '分类标识不能超过50个字符',
      },
      {
        pattern: /^[a-zA-Z0-9]+$/,
        message: '标识符只能为大小写字母、数字和下划线',
      },
    ],
  },
];
export type DatasItemSearchParams = {
  dict_item_name?: string;
  dict_item_value?: string;
  relevance_value?: string;
  is_forbid?: boolean;
  weights?: string;
};

export function transformDistribute(data: JavaPageResponse<FactorList>) {
  return (data.distribute ?? []).map(distribute => {
    const distributeValues = distribute.distributeValues.map(
      distributeValue => {
        return {
          ...distributeValue,
          unitNames: `${distributeValue.t1}-${distributeValue.t2}：${distributeValue.num}个（${distributeValue.numPer}%）`,
        };
      },
    );
    return {
      ...distribute,
      distributeValues,
    };
  });
}

/**
 * transformDistribute 方法中的 distributeValues 的 unitNames 字段转换回来的逻辑。
 * 维持旧代码。
 */
export function transformValueFromUnitNames(unitNames: [string, string]) {
  const unit = unitNames?.[0];
  const t = unitNames?.[1].split('：')?.[0].split('-');
  const t1 = t?.[0];
  const t2 = t?.[1];
  return {
    unit,
    t1,
    t2,
  };
}
