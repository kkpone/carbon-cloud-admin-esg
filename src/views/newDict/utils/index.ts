import { Rule } from 'antd/lib/form';

export type SearchParams = {
  dictType?: string;
  dictName?: string;
  dictLabel?: string;
  dictSort?: string;
  dictValue?: string;
  relatedValue?: string;
  sourceType?: string;
};
export const dictMenuParams: {
  name: keyof SearchParams;
  label: string;
  required?: boolean;
  rules?: Rule[];
  itemType?: string;
}[] = [
  {
    name: 'dictLabel',
    label: '枚举值',
    rules: [
      {
        required: true,
        message: '枚举值不能为空',
      },
      {
        type: 'string',
        max: 100,
        message: '枚举值不能超过100个字符',
      },
    ],
  },
  {
    name: 'dictValue',
    label: '枚举值标识',
    rules: [
      {
        required: true,
        message: '枚举值标识不能为空',
      },
      {
        type: 'string',
        max: 50,
        message: '枚举值标识不能超过50个字符',
      },
      {
        pattern: /^[a-zA-Z0-9_-]+$/,
        message: '标识符只能为大小写字母、数字和下划线',
      },
    ],
  },
  {
    name: 'relatedValue',
    label: '关联值',
    rules: [
      {
        type: 'string',
        max: 100,
        message: '关联值不能超过100个字符',
      },
    ],
  },
  {
    name: 'dictSort',
    label: '排序',
    rules: [
      {
        required: true,
        message: '排序不能为空',
      },
      {
        type: 'number',
        max: 99999,
        message: '最大只能输入99999',
      },
    ],
  },
  {
    name: 'sourceType',
    label: '所属分类',
    itemType: 'select',
    rules: [
      {
        required: true,
        message: '请选择',
      },
    ],
  },
];
export const dictParams: {
  name: keyof SearchParams;
  label: string;
  required?: boolean;
  rules?: Rule[];
}[] = [
  {
    name: 'dictName',
    label: '字典名称',
    rules: [
      {
        required: true,
        message: '字典名称不能为空',
      },
      {
        type: 'string',
        max: 100,
        message: '字典名称不能超过100个字符',
      },
    ],
  },
  {
    name: 'dictType',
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
        pattern: /^[a-zA-Z0-9_-]+$/,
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
  itemType?: string;
  type?: string;
}[] = [
  {
    name: 'dictLabel',
    label: '分类名称',
    rules: [
      {
        required: true,
        message: '分类名称不能为空',
      },
      {
        type: 'string',
        max: 100,
        message: '分类名称不能超过50个字符',
      },
    ],
  },
  {
    name: 'dictValue',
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
        pattern: /^[^\u4e00-\u9fa5]+$/,
        message: '不可包含中文',
      },
    ],
  },
  {
    name: 'dictSort',
    label: '排序',
    rules: [
      {
        required: true,
        message: '排序不能为空',
      },
      {
        type: 'number',
        max: 99999,
        message: '最大只能输入99999',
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
