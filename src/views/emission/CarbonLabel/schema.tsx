import { ISchema } from '@formily/react';
import { DefaultOptionType } from 'antd/es/select';
import { toUpperAndLower } from '@/utils';
import {
  initFormilyCascader,
  initFormilyDatePicker,
  initFormilyInput,
  uitlNodeTitle,
} from '@/utils/formily/util';
import {
  genLengthValidator,
  genRequiredValidator,
} from '@/utils/formily/verify';
import { Dicts } from '../utils/index-type';
import { AuditForSource, StageListConsts } from './constant';

/**
 * 碳标签 碳信用抵消量
 */
export const carbonLabelOffsetSchema = ({
  options,
  haveAudit,
}: {
  options: Dicts[];
  haveAudit?: boolean;
}): ISchema => {
  return {
    type: 'object',
    properties: {
      offsetObj: {
        type: 'object',
        'x-component': 'FormGrid',
        'x-component-props': {
          maxColumns: 3,
          columnGap: 50,
        },
        properties: {
          perEmissionObj: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('碳信用抵消量'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyAccountEmission',
            'x-component-props': {
              options,
              disabledSelect: true,
              placeholder: '碳信用抵消量',
            },
            'x-reactions': `{{useFieldUnitCodeValue}}`,
          },
          noData: {
            type: 'string',
            'x-decorator': 'FormItem',
            'x-component': '',
            'x-decorator-props': {
              gridSpan: 2,
            },
          },
          offsetScope: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: (
              <div style={{ display: 'inline-block' }}>
                <span>中和范围</span>
                <span style={{ fontSize: 12, color: '#999EA4' }}>
                  （请至少选择一种说明此次被中和的产品范围）
                </span>
              </div>
            ),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyOffsetScope',
            'x-component-props': {},

            'x-decorator-props': {
              gridSpan: 3,
            },
          },
          offsetPic: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('碳中和证书'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyImageUpload',
            'x-component-props': {
              maxCount: 1,
              maxFileSize: 5,
              acceptTypeArr: ['png', 'PNG', 'jpg', 'JPG', 'JPEG', 'jpeg'],
            },
            'x-decorator-props': {
              gridSpan: 3,
            },
          },
          offsetFiles: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('碳中和相关文件'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyFileUpload',
            'x-component-props': {
              maxCount: 5,
              maxFileSize: 50,
              haveAudit,
              acceptTypeArr: toUpperAndLower([
                'pdf',
                'jpg',
                'jpeg',
                'png',
                'word',
                'doc',
                'docx',
                'zip',
                'xls',
                'xlsx',
              ]),
            },
          },
        },
      },
    },
  };
};

/**
 * 碳标签 主动减碳
 */
export const carbonLabelReduceSchema = ({
  options,
  haveAudit,
}: {
  options: Dicts[];
  haveAudit?: boolean;
}): ISchema => {
  return {
    type: 'object',
    properties: {
      reduceObj: {
        type: 'object',
        'x-component': 'FormGrid',
        'x-component-props': {
          maxColumns: 3,
          columnGap: 50,
        },
        properties: {
          perEmissionObj: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('单位产品主动减碳量'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyAccountEmission',
            'x-component-props': {
              options,
              disabledSelect: true,
              placeholder: '单位产品主动减碳量',
            },
            'x-reactions': `{{useFieldUnitCodeValue}}`,
          },
          reduceDesc: {
            type: 'string',
            ...initFormilyInput('减碳方式说明', true, {}),
            'x-validator': [
              genRequiredValidator({ title: '减碳方式说明' }),
              genLengthValidator({ max: 100 }),
            ],
            'x-decorator-props': {
              gridSpan: 2,
            },
          },
          stageList: {
            type: 'array',
            'x-decorator': 'FormItem',
            // title: uitlNodeTitle(
            //   '原单位产品排放量分布()',
            // ),
            title: (
              <div style={{ display: 'inline-block' }}>
                <span>减碳分布</span>
                <span style={{ fontSize: 12, color: '#999EA4' }}>
                  （请至少填写一个阶段的减碳量）
                </span>
              </div>
            ),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyStageList',
            'x-component-props': {
              isReduce: true,
            },
            'x-decorator-props': {
              gridSpan: 3,
            },
            'x-reactions': `{{useFieldStageListValue}}`,
          },
          reducePic: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('减碳证书'),
            'x-validator': {
              required: false,
            },
            'x-component': 'FormilyImageUpload',
            'x-component-props': {
              maxCount: 1,
              maxFileSize: 5,
              acceptTypeArr: ['png', 'PNG', 'jpg', 'JPG', 'JPEG', 'jpeg'],
            },
            'x-decorator-props': {
              gridSpan: 3,
            },
          },
          reduceFiles: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('减碳相关文件'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyFileUpload',
            'x-component-props': {
              maxCount: 5,
              maxFileSize: 50,
              haveAudit,
              acceptTypeArr: toUpperAndLower([
                'pdf',
                'jpg',
                'jpeg',
                'png',
                'word',
                'doc',
                'docx',
                'zip',
                'xls',
                'xlsx',
              ]),
            },
          },
        },
      },
    },
  };
};

/**
 * 碳标签 碳足迹核算信息
 */
export const carbonLabelAccountSchema = ({
  options,
  haveAudit,
  sourceCode,
}: {
  options: Dicts[];
  haveAudit?: boolean;
  sourceCode?: number;
}): ISchema => {
  return {
    type: 'object',
    properties: {
      accountObj: {
        type: 'object',
        'x-component': 'FormGrid',
        'x-component-props': {
          maxColumns: 3,
          columnGap: 50,
        },
        properties: {
          perEmissionObj: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('单位产品排放量'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyAccountEmission',
            'x-component-props': {
              options,
            },
          },
          noData: {
            type: 'string',
            'x-decorator': 'FormItem',
            'x-component': '',
            'x-decorator-props': {
              gridSpan: 2,
            },
          },
          stageList: {
            type: 'array',
            'x-decorator': 'FormItem',
            // title: uitlNodeTitle(
            //   '原单位产品排放量分布()',
            // ),
            title: (
              <div style={{ display: 'inline-block' }}>
                <span>原单位产品排放量分布</span>
                <span style={{ fontSize: 12, color: '#999EA4' }}>
                  （请至少填写一个阶段的碳排放）
                </span>
              </div>
            ),
            default: StageListConsts,
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyStageList',
            'x-decorator-props': {
              gridSpan: 3,
            },
          },
          accountPic: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('核算证书'),
            'x-validator': {
              required: false,
            },
            'x-component': 'FormilyImageUpload',
            'x-component-props': {
              maxCount: 1,
              maxFileSize: 5,
              acceptTypeArr: ['png', 'PNG', 'jpg', 'JPG', 'JPEG', 'jpeg'],
              haveAudit,
            },
            'x-decorator-props': {
              gridSpan: 3,
            },
            'x-visible': sourceCode !== AuditForSource.SAAS,
          },
          accountFiles: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('碳核算相关文件'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyFileUpload',
            'x-component-props': {
              maxCount: 5,
              maxFileSize: 50,
              haveAudit,
              acceptTypeArr: toUpperAndLower([
                'pdf',
                'jpg',
                'jpeg',
                'png',
                'word',
                'doc',
                'docx',
                'zip',
                'xls',
                'xlsx',
              ]),
            },
            'x-visible': sourceCode !== AuditForSource.SAAS,
          },
        },
      },
    },
  };
};

/**
 * 碳标签产品信息
 */
export const carbonLabelProductSchema: () => ISchema = () => {
  return {
    type: 'object',
    properties: {
      grid: {
        type: 'void',
        'x-component': 'FormGrid',
        'x-component-props': {
          maxColumns: 3,
          columnGap: 50,
        },
        properties: {
          /** 0 碳足迹核算 1 主动减排 2 碳信用抵消*/
          labelType: {
            type: 'string',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('核算标签类型'),
            'x-validator': {
              required: true,
            },
            default: 0,
            'x-component': 'FormilyProductTabs',
            'x-decorator-props': {
              gridSpan: 3,
            },
          },
          productName: {
            type: 'string',
            ...initFormilyInput('产品名称', true, {}),
            'x-validator': [
              genRequiredValidator({ title: '产品名称' }),
              genLengthValidator({ max: 15 }),
            ],
          },
          specs: {
            type: 'string',
            ...initFormilyInput('规格型号', true, {}),
            'x-validator': [
              genRequiredValidator({ title: '规格型号' }),
              genLengthValidator({ max: 20 }),
            ],
          },
          unitCodeArr: {
            type: 'string',
            ...initFormilyCascader('核算单位', true, {
              fieldNames: {
                label: 'dictLabel',
                value: 'dictValue',
                children: 'enumList',
              },
              displayRender: (label: string[]) => {
                if (!label) return '';
                if (label.length === 2) {
                  return [label[1]];
                }
                return label;
              },
              showSearch: (inputValue: string, path: DefaultOptionType[]) =>
                path.some(
                  option =>
                    (option.label as string)
                      .toLowerCase()
                      .indexOf(inputValue.toLowerCase()) > -1,
                ),
            }),
          },
          startEndTime: {
            type: 'string',
            ...initFormilyDatePicker('核算周期', true, {}),
          },
          brand: {
            type: 'string',
            ...initFormilyInput('品牌名称', true, {}),
            'x-validator': [
              genRequiredValidator({ title: '品牌名称' }),
              genLengthValidator({ max: 10 }),
            ],
          },
          noData: {
            type: 'string',
            'x-decorator': 'FormItem',
            'x-component': '',
            'x-decorator-props': {
              gridSpan: 1,
            },
          },
          productPicFile: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('产品图片'),
            'x-validator': {
              required: true,
            },
            'x-component': 'FormilyImageUpload',
            'x-component-props': {
              maxCount: 1,
              maxFileSize: 5,
              acceptTypeArr: ['png', 'PNG', 'jpg', 'JPG', 'JPEG', 'jpeg'],
            },
            'x-decorator-props': {
              gridSpan: 3,
            },
          },
        },
      },
    },
  };
};
