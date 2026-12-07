import { ISchema } from '@formily/react';
import { UploadFile } from 'antd';
import saveAs from 'file-saver';
import {
  initFormilyDate,
  initFormilyInput,
  initFormilyInputNumber,
  initFormilyInputTextArea,
  initFormilyRadio,
  initFormilySelect,
  uitlNodeTitle,
} from '@/utils/formily/util';
import {
  genLengthValidator,
  genRequiredValidator,
} from '@/utils/formily/verify';
import { FactorAddTabsDicts } from './type';
import {
  GreenhouseGasesCH4Type,
  GreenhouseGasesHFCsType,
  GreenhouseGasesN2OType,
  GreenhouseGasesPFCsType,
} from './constants';
import { Toast } from '@/utils/verifty';
import { getDownloadWran } from '@/views/emission/ProjectFactor/service';

/**
 * 因子信息
 */
export const factorBasicInfoSchema: () => ISchema = () => {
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
          sourceName: {
            type: 'string',
            ...initFormilyInput('排放源名称', true, {}),
            'x-validator': [
              genRequiredValidator({ title: '排放源名称' }),
              genLengthValidator({ max: 100 }),
            ],
          },
          name: {
            type: 'string',
            ...initFormilyInput('因子名称（简体中文）', true, {}),
            'x-validator': [
              genRequiredValidator({ title: '因子名称（简体中文）' }),
              genLengthValidator({ max: 100 }),
            ],
          },
          sourceLanguageName: {
            type: 'string',
            ...initFormilyInput('因子名称（源语言）', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
          },
          specification: {
            type: 'string',
            ...initFormilyInput('规格型号', false, {
              placeholder: '多个规格/型号用中文逗号间隔',
            }),
            'x-validator': [genLengthValidator({ max: 100 })],
          },
          startEndPage: {
            type: 'string',
            ...initFormilyInput('起止页码', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
          },
          url: {
            type: 'string',
            ...initFormilyInput('网址资源', false, {}),
          },
          description: {
            type: 'string',
            ...initFormilyInputTextArea('适用场景', false, {
              rows: 4,
              showCount: true,
              maxLength: 500,
            }),
            'x-validator': [genLengthValidator({ max: 500 })],
            'x-decorator-props': {
              gridSpan: 2,
            },
          },
        },
      },
    },
  };
};

/**
 * 因子信息 - 表格
 */
export const factorBasicTableSchema: (
  dicts: Omit<FactorAddTabsDicts, 'sourceLevel' | 'reportCountries'>,
) => ISchema = dicts => {
  const { PFCseNUM, HFCsEnum, cequivalentUnitZ } = dicts;

  const defaultSelectOptions = cequivalentUnitZ.map(dic => {
    return { label: dic.dictLabel, value: dic.dictValue };
  });

  return {
    type: 'object',
    properties: {
      activeUnitDenominator: {
        type: 'string',
        ...initFormilyInput('单位的分母联动', true, {}),
        'x-hidden': true,
      },
      array: {
        type: 'array',
        'x-decorator': 'FormItem',
        'x-component': 'ArrayTable',
        items: {
          type: 'object',
          properties: {
            // colid: {
            //   type: 'void',
            //   'x-component': 'ArrayTable.Column',
            //   'x-component-props': {},
            //   'x-display': 'visible',
            //   properties: {
            //     id: {
            //       type: 'string',
            //       'x-component': 'Text',
            //     },
            //   },
            // },
            col1: {
              type: 'void',
              'x-component': 'ArrayTable.Column',
              'x-component-props': {
                title: '温室气体类型',
                width: 150,
              },
              properties: {
                greenhouseGasesType: {
                  type: 'string',
                  'x-component': 'Text',
                  'x-decorator': 'FormItem',
                },
              },
            },
            col2: {
              type: 'void',
              'x-component': 'ArrayTable.Column',
              'x-component-props': {
                title: '温室气体',
                width: 130,
              },
              properties: {
                type: {
                  type: 'string',
                  'x-component': 'Text',
                  'x-hidden': true,
                },
                greenhouseGases: {
                  type: 'string',
                  'x-component': 'Text',
                  'x-decorator': 'FormItem',
                  'x-reactions': [
                    {
                      dependencies: ['.type'],
                      when: `{{$deps[0] == '${GreenhouseGasesHFCsType}'}}`,
                      fulfill: {
                        schema: {
                          'x-component': 'Select',
                          'x-component-props': {
                            placeholder: '请选择',
                          },
                          enum: HFCsEnum.map(PF => {
                            return {
                              label: PF.dictLabel,
                              value: PF.dictValue,
                            };
                          }),
                          'x-value': '{{$self.value || null}}',
                        },
                      },
                    },
                    {
                      dependencies: ['.type'],
                      when: `{{$deps[0] == '${GreenhouseGasesPFCsType}'}}`,
                      fulfill: {
                        schema: {
                          'x-component': 'Select',
                          'x-component-props': {
                            placeholder: '请选择',
                          },
                          enum: PFCseNUM.map(PF => {
                            return {
                              label: PF.dictLabel,
                              value: PF.dictValue,
                            };
                          }),
                          'x-value': '{{$self.value || null}}',
                        },
                      },
                    },
                  ],
                },
              },
            },
            col3: {
              type: 'void',
              'x-component': 'ArrayTable.Column',
              'x-component-props': {
                title: '因子数值',
                width: 130,
              },
              properties: {
                factorValue: {
                  ...initFormilyInputNumber(
                    '',
                    false,
                    {
                      placeholder: '请输入',
                    },
                    true,
                  ),
                  // 'x-validator': [
                  //   genNumberValidator({
                  //     max: 100000,
                  //     decimalPlace: 2,
                  //     includeMax: true,
                  //   }),
                  // ],
                },
              },
            },
            col4: {
              type: 'void',
              'x-component': 'ArrayTable.Column',
              'x-component-props': {
                title: '因子单位',
                width: 300,
              },
              properties: {
                activeUnit: {
                  type: 'object',
                  'x-component': 'FactorJointUnit',
                  'x-component-props': {
                    dicts,
                  },
                  'x-reactions': [
                    {
                      dependencies: ['activeUnitDenominator'],
                      when: `{{$deps[0]}}`,
                      fulfill: {
                        schema: {
                          'x-value':
                            '{{ {numerator: $self?.value?.numerator || null, denominator: $values.activeUnitDenominator} }}',
                        },
                      },
                    },
                  ],
                },
              },
            },
            col5: {
              type: 'void',
              'x-component': 'ArrayTable.Column',
              'x-component-props': {
                title: '二氧化碳当量（CO₂e）',
                width: 200,
              },
              properties: {
                co2eValue: {
                  type: 'string',
                  'x-component': 'Text',
                  'x-decorator': 'FormItem',
                  'x-value': '',
                  'x-reactions': [
                    {
                      dependencies: ['.type'],
                      when: `{{$deps[0] == '${GreenhouseGasesCH4Type}'}}`,
                      fulfill: {
                        schema: {
                          'x-component': 'InputNumber',
                          'x-component-props': {
                            placeholder: '请输入',
                          },
                        },
                      },
                    },
                    {
                      dependencies: ['.type'],
                      when: `{{$deps[0] == '${GreenhouseGasesN2OType}'}}`,
                      fulfill: {
                        schema: {
                          'x-component': 'InputNumber',
                          'x-component-props': {
                            placeholder: '请输入',
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
            col6: {
              type: 'void',
              'x-component': 'ArrayTable.Column',
              'x-component-props': {
                title: '二氧化碳当量（CO₂e）单位',
                width: 200,
              },
              properties: {
                co2eUnit: {
                  type: 'string',
                  'x-component': 'Text',
                  'x-decorator': 'FormItem',
                  'x-value': '',
                  'x-reactions': [
                    {
                      dependencies: ['.type'],
                      when: `{{$deps[0] == '${GreenhouseGasesCH4Type}'}}`,
                      fulfill: {
                        schema: {
                          'x-component': 'FactorJointUnit',
                          'x-component-props': {
                            dicts,
                            numeratorOptions: defaultSelectOptions,
                          },
                        },
                      },
                    },
                    {
                      dependencies: ['.type'],
                      when: `{{$deps[0] == '${GreenhouseGasesN2OType}'}}`,
                      fulfill: {
                        schema: {
                          'x-component': 'FactorJointUnit',
                          'x-component-props': {
                            dicts,
                            numeratorOptions: defaultSelectOptions,
                          },
                        },
                      },
                    },
                    {
                      dependencies: ['activeUnitDenominator', '.type'],
                      when: `{{$deps[0] && ['${GreenhouseGasesCH4Type}', '${GreenhouseGasesN2OType}'].includes($deps[1])}}`,
                      fulfill: {
                        schema: {
                          'x-value':
                            '{{ {numerator: $self?.value?.numerator || null, denominator: $values.activeUnitDenominator} }}',
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
      },
    },
  };
};

/**
 * 因子信息 - 其他数值
 */
export const factorBasicOtherDataSchema: () => ISchema = () => {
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
          otherFcValue: {
            type: 'string',
            ...initFormilyInput('因子数值', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-decorator-props': {
              gridSpan: 1,
            },
          },
          otherFcUnit: {
            type: 'string',
            ...initFormilyInput('因子单位', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-decorator-props': {
              gridSpan: 1,
            },
          },
        },
      },
    },
  };
};

/**
 * 因子信息 - 来源信息
 */
export const factoSourceDataSchema: () => ISchema = () => {
  /** 是否显示 */
  const RadiorRactions = {
    dependencies: ['sourceType'],
    when: `{{$deps[0] != ${1}}}`,
    fulfill: {
      schema: {
        'x-hidden': false,
      },
    },
    otherwise: {
      schema: {
        'x-hidden': true,
      },
    },
  };

  /** 是否显示来源ID */
  const SourceIdRactions = {
    dependencies: ['sourceType'],
    when: `{{$deps[0] === ${2}}}`,
    fulfill: {
      schema: {
        'x-hidden': false,
      },
    },
    otherwise: {
      schema: {
        'x-hidden': true,
      },
    },
  };
  /** 是否禁止填写 */
  // const RadiorRactionsDisbled = {
  //   dependencies: ['sourceType'],
  //   when: `{{$deps[0] == ${2}}}`,
  //   fulfill: {
  //     schema: {
  //       'x-disabled': true,
  //     },
  //   },
  //   otherwise: {
  //     schema: {
  //       'x-disabled': false,
  //     },
  //   },
  // };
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
          sourceType: {
            type: 'number',
            default: 2,
            enum: [
              {
                label: '项目计算值',
                value: 1,
              },
              {
                label: '选择来源',
                value: 2,
              },
              {
                label: '自建来源',
                value: 3,
              },
            ],
            ...initFormilyRadio('因子来源', false, {}),
            'x-decorator-props': {
              gridSpan: 3,
            },
          },
          documentType: {
            type: 'string',
            ...initFormilySelect('文献类型', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-reactions': [RadiorRactions],
          },
          sourceLevel: {
            type: 'string',
            ...initFormilySelect('来源类别', false, {}),
            'x-reactions': [RadiorRactions],
          },
          institution: {
            type: 'string',
            ...initFormilyInput('文献类发布机构或出版者（全称）', true, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-reactions': [RadiorRactions],
          },
          institutionShort: {
            type: 'string',
            ...initFormilyInput('发布机构或出版者（简称）', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-reactions': [RadiorRactions],
          },
          year: {
            type: 'string',
            ...initFormilyDate('发布年份', true, { picker: 'year' }),
            'x-validator': {
              required: true,
              message: '该字段是必填字段',
            },
            'x-reactions': [RadiorRactions],
          },
          publishDate: {
            type: 'string',
            ...initFormilyDate('发布日期', false, { mode: 'date' }),
            'x-reactions': [RadiorRactions],
          },
          countries: {
            type: 'string',
            ...initFormilySelect('发布国家/组织', true, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-reactions': [RadiorRactions],
          },
          source: {
            type: 'string',
            ...initFormilyInput('来源文件名称', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-reactions': [RadiorRactions],
            'x-decorator-props': {
              gridSpan: 1,
            },
          },
          sourceId: {
            type: 'string',
            ...initFormilyInput('来源ID', false, {}),
            'x-validator': [genLengthValidator({ max: 100 })],
            'x-reactions': [RadiorRactions, SourceIdRactions],
          },
          noData: {
            type: 'string',
            'x-decorator': 'FormItem',
            'x-component': '',
            'x-decorator-props': {
              gridSpan: 1,
            },
            'x-reactions': [
              {
                dependencies: ['sourceType'],
                when: `{{$deps[0] === ${3}}}`,
                fulfill: {
                  schema: {
                    'x-hidden': false,
                  },
                },
                otherwise: {
                  schema: {
                    'x-hidden': true,
                  },
                },
              },
            ],
          },
          // multipartFileList: {
          //   type: 'string',
          //   ...initFormilyInput('源文件', false, {}),
          //   'x-validator': [genLengthValidator({ max: 100 })],
          //   'x-reactions': [RadiorRactions],
          //   'x-decorator-props': {
          //     gridSpan: 3,
          //   },
          // },

          fileList: {
            type: 'number',
            'x-decorator': 'FormItem',
            title: uitlNodeTitle('源文件'),
            'x-validator': {
              required: false,
            },
            'x-component': 'FormilyFileUpload',
            'x-component-props': {
              maxCount: 5,
              maxFileSize: 50,
              acceptTypeArr: [
                'png',
                'PNG',
                'jpg',
                'JPG',
                'JPEG',
                'jpeg',
                'doc',
                'DOC',
                'docx',
                'DOCX',
                'pdf',
                'PDF',
                'rar',
                'RAR',
                'zip',
                'ZIP',
              ],
              downloadCallback: async (file: UploadFile<any>) => {
                const data = await getDownloadWran();
                if (data.data.code !== 200) {
                  Toast('error', data.data.msg);
                  return;
                }
                if (file.url) {
                  Toast('success', '文件下载中');
                  saveAs(file.url, file.name);
                }
              },
            },
            'x-reactions': [RadiorRactions],
          },
        },
      },
    },
  };
};
