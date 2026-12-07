import {
  Input,
  Select,
  Form,
  FormItem,
  FormGrid,
  FormLayout,
  NumberPicker,
  PreviewText,
} from '@formily/antd-v5';
import { createSchemaField } from '@formily/react';
import {
  renderFormItemSchema,
  renderFromGridSchema,
} from '@/views/website/utils';
import { FormilySelectAndButton } from '../../../components/FormilySelectAndButton';
import { desensitizedFieldTitle } from '../../../utils/desensitizationMath';

export const SchemaField = createSchemaField({
  components: {
    Form,
    FormItem,
    FormGrid,
    FormLayout,
    Input,
    Select,
    NumberPicker,
    PreviewText,
    FormilySelectAndButton,
  },
});

export const editSchema = ({
  onSelectFlowClick,
  desensitizationCoefficient,
}: {
  onSelectFlowClick: (fieldName: string) => void;
  desensitizationCoefficient?: number;
}) => ({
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
            referenceToFlow: renderFormItemSchema({
              title: '流名称',
              'x-component': 'FormilySelectAndButton',
              'x-component-props': {
                allowClear: true,
                showSearch: true,
                optionFilterProp: 'label',
                onClick: () => onSelectFlowClick('referenceToFlow'),
                buttonText: '选择流',
              },
              'x-reactions': [
                {
                  fulfill: {
                    schema: {
                      'x-visible': `{{ (!$form.readPretty) }}`,
                    },
                  },
                },
              ],
            }),
            referenceToFlowName: renderFormItemSchema({
              title: '流名称',
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
              'x-reactions': [
                {
                  fulfill: {
                    schema: {
                      'x-visible': `{{ ($form.readPretty) }}`,
                    },
                  },
                },
              ],
            }),
            unitName: renderFormItemSchema({
              title: '单位',
              required: false,
              'x-disabled': true,
              'x-component': 'Input',
            }),
            typeOfFlow: renderFormItemSchema({
              title: '类别',
              required: false,
              'x-disabled': true,
              'x-component': 'Input',
            }),
            classification: renderFormItemSchema({
              title: '分类名称',
              required: false,
              'x-disabled': true,
              'x-component': 'Input',
            }),
            rawDataAmount: renderFormItemSchema({
              title: '数量',
              'x-component': 'Input',
            }),
            meanAmount: renderFormItemSchema({
              title: desensitizedFieldTitle(
                '脱敏后数量',
                desensitizationCoefficient,
              ),
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            exchangeDirection: renderFormItemSchema({
              title: '输入输出标识',
              'x-component': 'Select',
              enum: [
                { label: '输入', value: '0' },
                { label: '输出', value: '1' },
              ],
            }),
            referenceToVariable: renderFormItemSchema({
              title: '数学模型变量引用',
              required: false,
              'x-component': 'Input',
            }),
            rawDataResultingAmount: renderFormItemSchema({
              title: '计算结果',
              required: false,
              'x-component': 'NumberPicker',
              'x-component-props': { min: 0 },
            }),
            resultingAmount: renderFormItemSchema({
              title: desensitizedFieldTitle(
                '脱敏后计算结果',
                desensitizationCoefficient,
              ),
              required: false,
              'x-component': 'Input',
              'x-disabled': true,
            }),
            maximumAmount: renderFormItemSchema({
              title: '最大值',
              required: false,
              'x-component': 'NumberPicker',
            }),
            minimumAmount: renderFormItemSchema({
              title: '最小值',
              required: false,
              'x-component': 'NumberPicker',
            }),
            relativeStddev95: renderFormItemSchema({
              title: '相对标准差（95%）',
              required: false,
              'x-component': 'Input',
            }),
            uncertaintyDistributionType: renderFormItemSchema({
              title: '不确定性分布类型',
              required: false,
              'x-component': 'Select',
              'x-component-props': {
                showSearch: true,
                optionFilterProp: 'label',
                allowClear: true,
              },
            }),
            dataSourceType: renderFormItemSchema({
              title: '数据来源类型',
              'x-component': 'Select',
              'x-component-props': {
                showSearch: true,
                optionFilterProp: 'label',
                allowClear: true,
              },
            }),
            location: renderFormItemSchema({
              title: '地点',
              required: false,
              'x-component': 'Input',
            }),
            dataDerivationTypeStatus: renderFormItemSchema({
              title: '数据获取方式',
              'x-component': 'Select',
              'x-component-props': {
                showSearch: true,
                optionFilterProp: 'label',
                allowClear: true,
              },
            }),
            allocationInfo: renderFormItemSchema({
              title: '分配信息',
              required: false,
              'x-component': 'Input',
            }),
            generalComment: renderFormItemSchema({
              title: '备注',
              required: true,
              'x-component': 'Input.TextArea',
              'x-component-props': { rows: 4, maxLength: 200 },
              'x-validator': { required: true, maxLength: 200 },
              'x-decorator-props': { gridSpan: 2 },
            }),
          },
        },
      },
    },
  },
});
