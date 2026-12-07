import { ISchema } from '@formily/react';
import {
  renderFormItemSchema,
  renderFromGridSchema,
  renderEmptySchema,
} from '@/views/website/utils';

export const schema = (): ISchema => ({
  type: 'object',
  properties: {
    layout: {
      type: 'void',
      'x-component': 'FormLayout',
      'x-component-props': { layout: 'vertical' },
      properties: {
        grid: {
          ...renderFromGridSchema(),
          properties: {
            infoTitle1: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: 'LCI方法和分配' },
              'x-decorator-props': { gridSpan: 3 },
            },
            lciMethodPrinciple: renderFormItemSchema({
              title: '生命周期清单（LCI）方法原则',
              required: false,
              'x-component': 'Select',
              'x-component-props': {
                showSearch: true,
                optionFilterProp: 'label',
                allowClear: true,
              },
            }),
            deviationsFromLciMethodPrinciple: renderFormItemSchema({
              title: '生命周期清单方法原则的偏离说明',
              required: false,
              'x-component': 'Input',
            }),
            lciMethodApproaches: renderFormItemSchema({
              title: '生命周期清单建模方法的具体技术路径',
              required: false,
              'x-component': 'Input',
            }),
            deviationsFromLciMethodApproaches: renderFormItemSchema({
              title: '生命周期清单建模方法路径的偏离说明与补充解释',
              required: false,
              'x-component': 'Input',
            }),
            modellingConstants: renderFormItemSchema({
              title: '建模常数',
              required: false,
              'x-component': 'Input',
            }),
            deviationsFromModellingConstants: renderFormItemSchema({
              title: '对建模常数的偏离与解释',
              required: false,
              'x-component': 'Input',
            }),
            lcaMethodologyReport: renderFormItemSchema({
              title: '生命周期评估方法报告',
              required: false,
              'x-component': 'Input',
            }),
            emptyOne: renderEmptySchema({
              'x-decorator-props': { gridSpan: 2 },
            }),
            infoTitle2: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '数据来源、处理和代表性' },
              'x-decorator-props': { gridSpan: 3 },
            },
            dataCutoffNCompletenessPrinciples: renderFormItemSchema({
              title: '数据截断与完整性原则',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 500 },
              'x-validator': { required: true, maxLength: 500 },
            }),
            deviationsFromCutoffNCompletenessPrinciples: renderFormItemSchema({
              title: '数据截断与完整性偏离说明',
              required: false,
              'x-component': 'Input',
            }),
            dataSelectionNCombinationPrinciples: renderFormItemSchema({
              title: '数据选取与整合原则',
              required: false,
              'x-component': 'Input',
            }),
            deviationsFromSelectionNCombinationPrinciples: renderFormItemSchema(
              {
                title: '数据选取与整合偏离说明',
                required: false,
                'x-component': 'Input',
              },
            ),
            dataTreatmentNExtrapolationsPrinciples: renderFormItemSchema({
              title: '数据处理与外推原则',
              required: false,
              'x-component': 'Input',
            }),
            deviationsFromTreatmentNExtrapolationPrinciples:
              renderFormItemSchema({
                title: '数据处理与外推偏离说明',
                required: false,
                'x-component': 'Input',
              }),
            percentageSupplyOrProductionCovered: renderFormItemSchema({
              title: '市场覆盖比例',
              required: false,
              'x-component': 'Input',
            }),
            annualSupplyOrProductionVolume: renderFormItemSchema({
              title: '年度产量或供应量',
              required: true,
              'x-component': 'Input',
              'x-component-props': { maxLength: 40 },
              'x-validator': { required: true, maxLength: 40 },
            }),
            samplingProcedure: renderFormItemSchema({
              title: '采样方法',
              required: false,
              'x-component': 'Input',
            }),
            dataCollectionPeriod: renderFormItemSchema({
              title: '数据采集时间',
              required: false,
              'x-component': 'DatePicker',
            }),
            uncertaintyAdjustments: renderFormItemSchema({
              title: '不确定性调整说明',
              required: false,
              'x-component': 'Input',
            }),
            useAdviceForDataset: renderFormItemSchema({
              title: '数据使用建议',
              required: false,
              'x-component': 'Input',
            }),
            infoTitle3: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '完整性' },
              'x-decorator-props': { gridSpan: 3 },
            },
            completenessProductModel: renderFormItemSchema({
              title: '产品模型的流项完整性',
              required: false,
              'x-component': 'Select',
              'x-component-props': {
                showSearch: true,
                optionFilterProp: 'label',
                allowClear: true,
              },
            }),
            supportedLciaMethods: renderFormItemSchema({
              title: '支持的LCIA方法',
              required: false,
              'x-disabled': true,
              'x-component': 'Input',
            }),
            completenessOtherFields: renderFormItemSchema({
              title: '其他问题领域的覆盖说明',
              required: false,
              'x-component': 'Input',
            }),
            infoTitle4: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '验证' },
              'x-decorator-props': { gridSpan: 3 },
            },
            reviewInfo: renderFormItemSchema({
              title: '评审信息',
              required: false,
              'x-component': 'Input',
            }),
            emptyTwo: renderEmptySchema({
              'x-decorator-props': { gridSpan: 2 },
            }),
            infoTitle5: {
              type: 'void',
              'x-decorator': 'FormItem',
              'x-component': 'SectionTitle',
              'x-component-props': { title: '合规声明' },
              'x-decorator-props': { gridSpan: 3 },
            },
            complianceInfo: renderFormItemSchema({
              title: '合规信息',
              required: false,
              'x-component': 'Input',
            }),
          },
        },
      },
    },
  },
});
