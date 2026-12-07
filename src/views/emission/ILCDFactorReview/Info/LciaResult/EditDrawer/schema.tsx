import {
  Input,
  Select,
  Form,
  FormItem,
  FormGrid,
  FormLayout,
  NumberPicker,
} from '@formily/antd-v5';
import { createSchemaField } from '@formily/react';
import {
  renderEmptySchema,
  renderFormItemSchema,
  renderFromGridSchema,
} from '@/views/website/utils';

export const SchemaField = createSchemaField({
  components: {
    Form,
    FormItem,
    FormGrid,
    FormLayout,
    Input,
    Select,
    NumberPicker,
  },
});

export const editSchema = () => ({
  type: 'object',
  properties: {
    layout: {
      type: 'void',
      'x-component': 'FormLayout',
      'x-component-props': { layout: 'vertical' },
      properties: {
        grid: {
          ...renderFromGridSchema({ columns: 2 }),
          properties: {
            lciaMethod: renderFormItemSchema({
              title: 'LCIA方法',
              'x-component': 'Select',
              'x-component-props': {
                allowClear: true,
                showSearch: true,
                optionFilterProp: 'label',
              },
            }),
            unitName: renderFormItemSchema({
              title: '单位',
              required: false,
              'x-disabled': true,
              'x-component': 'Input',
            }),
            lciaCategory: renderFormItemSchema({
              title: '类别',
              'x-component': 'Select',
              'x-component-props': {
                allowClear: true,
                showSearch: true,
                optionFilterProp: 'label',
              },
            }),
            lciaIndicator: renderFormItemSchema({
              title: '指标',
              'x-component': 'Select',
              'x-component-props': {
                allowClear: true,
                showSearch: true,
                optionFilterProp: 'label',
              },
            }),
            rawDataLciaResultAmount: renderFormItemSchema({
              title: 'LCIA值',
              'x-component': 'Input',
            }),
            lciaResultAmount: renderFormItemSchema({
              title: '脱敏后LCIA结果',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            desensitizationCoefficient: renderFormItemSchema({
              title: '脱敏规则',
              'x-component': 'NumberPicker',
              'x-component-props': {
                style: { width: '100%' },
                addonAfter: '%',
                min: -100,
                max: 100,
                precision: 0,
              },
            }),
            uncertaintyType: renderFormItemSchema({
              title: '不确定性分布类型',
              required: false,
              'x-component': 'Select',
              'x-component-props': {
                allowClear: true,
                showSearch: true,
                optionFilterProp: 'label',
              },
            }),
            relativeStddev95: renderFormItemSchema({
              title: '相对标准差（95%）',
              required: false,
              'x-component': 'Input',
            }),
            empty: renderEmptySchema(),
            generalComment: renderFormItemSchema({
              title: '备注',
              'x-component': 'Input.TextArea',
              'x-component-props': { rows: 4 },
              'x-decorator-props': { gridSpan: 2 },
            }),
          },
        },
      },
    },
  },
});
