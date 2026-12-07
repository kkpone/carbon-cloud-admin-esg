import { ISchema } from '@formily/react';
import { DefaultOptionType } from 'antd/lib/cascader';

import {
  ALL_EMISSION,
  CALC_WAY,
  MODEL_EMISSION_MATCH_WAY,
  MODEL_EMISSION_MATCH_WAY_ICON,
  MODEL_EMISSION_MATCH_WAY_LABEL,
  TRANS_ENUM,
} from '@/views/subModules/CarbonFootprintModel/constant';

const { FACTOR } = MODEL_EMISSION_MATCH_WAY;

const { FACTOR_ICON } = MODEL_EMISSION_MATCH_WAY_ICON;

export const genEmissionBasicSchema: (
  onBasicNameChange: (name: string) => void,
) => ISchema = onBasicNameChange => {
  const schema: ISchema = {
    type: 'void',
    properties: {
      grid: {
        type: 'void',
        'x-component': 'FormGrid',
        'x-component-props': {
          maxColumns: 2,
          columnGap: 24,
        },
        properties: {
          type: {
            type: 'number',
            title: '类型',
            required: true,
            'x-decorator': 'FormItem',
            'x-component': 'Select',
            'x-validator': {
              required: true,
              message: '请选择类型',
            },
            'x-component-props': {
              placeholder: '类型',
            },
          },

          name: {
            type: 'string',
            title: '名称',
            required: true,
            'x-decorator': 'FormItem',
            'x-component': 'Input',
            'x-validator': {
              required: true,
              message: '请输入名称',
            },
            'x-component-props': {
              placeholder: '输入名称',
              onBlur: (val: React.FocusEvent<HTMLInputElement, Element>) => {
                if (val.target.value) {
                  onBasicNameChange(val.target.value);
                }
              },
              maxLength: 100,
            },
          },

          amountColumn: {
            type: 'void',
            title: '单位',
            'x-decorator': 'FormItem',
            'x-component': 'FormGrid',
            'x-decorator-props': {
              asterisk: true,
            },
            'x-reactions': [
              {
                dependencies: ['.type'],
                fulfill: {
                  schema: {
                    'x-decorator-props':
                      '{{$deps[0] === 7 ? {asterisk: false} : { asterisk: true }}}',
                  },
                },
              },
            ],
            properties: {
              unitCode: {
                type: 'number',
                'x-reactions': [
                  {
                    target: 'factorObjUnitString',
                    when: '{{$self.value?.length > 0}}',
                    fulfill: {
                      state: {
                        value: '{{$self.value}}',
                      },
                    },
                  },
                  '{{useFieldUnitDictSource("factorUnitM")}}',
                  '{{useFieldSetValueByLabel}}',
                  {
                    dependencies: ['.type'],
                    fulfill: {
                      schema: {
                        required: '{{$deps[0] === 7 ? false : true }}',
                      },
                    },
                  },
                ],
                'x-decorator': 'FormItem',
                'x-component': 'Cascader',
                'x-component-props': {
                  placeholder: '单位',
                  displayRender: (labels: string[]) => labels?.[1],
                  showSearch: (inputValue: string, path: DefaultOptionType[]) =>
                    path.some(
                      option =>
                        (option.label as string)
                          .toLowerCase()
                          .indexOf(inputValue.toLowerCase()) > -1,
                    ),
                },
              },
            },
          },
          noData: {
            type: 'string',
            'x-decorator': 'FormItem',
            'x-component': '',
            'x-decorator-props': {
              gridSpan: 1,
            },
            // 'x-reactions': [
            //   {
            //     dependencies: ['type'],
            //     fulfill: {
            //       schema: {
            //         'x-visible': `{{$deps[0] !== ${ALL_EMISSION.TRANS}}}`,
            //       },
            //     },
            //   },
            // ],
          },
          remark: {
            type: 'string',
            title: '备注',
            required: false,
            'x-decorator': 'FormItem',
            'x-component': 'Input.TextArea',
            'x-component-props': {
              placeholder: '备注',
              rows: 4,
              maxLength: 150,
              showCount: true,
            },

            'x-decorator-props': {
              gridSpan: 2,
            },
            'x-validator': {
              max: 150,
            },
          },
        },
      },
    },
  };

  return schema;
};

/**
 * 自定义 - 新版因子信息
 * @returns
 */
export const getNewEmissionFactorSchema: () => ISchema = () => ({
  type: 'void',
  properties: {
    factorObj: {
      type: 'object',
      'x-component': 'FormilyFactor',
      properties: {
        name: {
          type: 'string',
          title: '排放因子名称',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        factor: {
          type: 'string',
          title: '排放因子数值',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        numeratorUnit: {
          type: 'string',
          title: '分子单位',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        denominatorUnit: {
          type: 'string',
          title: '分母单位',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        unit: {
          type: 'string',
          title: '整合分子分母单位',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        rate: {
          type: 'string',
          title: '单位换算比例',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        institution: {
          type: 'string',
          title: '排放因子来源',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        year: {
          type: 'string',
          title: '发布年份',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
        matchWay: {
          type: 'string',
          title: '匹配方式',
          required: false,
          'x-decorator': 'FormItem',
          'x-component': 'Input',
          'x-hidden': true,
        },
      },
    },
    factorObjUnitString: {
      type: 'string',
      title: '需要进行换算比例的单位',
      required: false,
      'x-decorator': 'FormItem',
      'x-component': 'Input',
      'x-hidden': true,
    },
  },
});

/**
 * @description: 选择因子和新建因子的按钮
 */
export const genEmissionMatchWaySchema: () => ISchema = () => ({
  type: 'void',
  properties: {
    matchWay: {
      type: 'number',
      enum: [
        {
          value: FACTOR,
          label: MODEL_EMISSION_MATCH_WAY_LABEL[FACTOR],
          icon: FACTOR_ICON,
        },
      ],
      default: FACTOR,
      'x-component': 'FormilyButtonSelect',
      'x-reactions': [
        {
          dependencies: ['grid.type'],
          fulfill: {
            schema: {
              'x-hidden': `{{$deps[0] === 7}}`,
            },
          },
        },
      ],
    },
  },
});

export const genEmissionFileSchema: (
  readPretty?: boolean,
) => ISchema = readPretty => ({
  type: 'void',
  'x-component': 'FormGrid.GridColumn',
  'x-component-props': {
    gridSpan: 2,
  },
  properties: {
    files: {
      type: 'Array',
      'x-component': 'FormilyFileUpload',
      'x-component-props': {
        isDetail: !!readPretty,
      },
    },
  },
});
