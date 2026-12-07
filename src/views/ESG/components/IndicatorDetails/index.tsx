import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import {
  FormItem,
  Input,
  FormGrid,
  Form,
  NumberPicker,
  Cascader,
  Radio,
  Select,
} from '@formily/antd-v5';
import { createForm, onFieldInputValueChange } from '@formily/core';
import { createSchemaField } from '@formily/react';
import { Button, Space, Switch } from 'antd';
import { isNil } from 'lodash-es';
import { FC, useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { FormilyFileUpload } from '@/components/FormilyFileUpload';
import useFieldUnitDictSource from '@/hooks/useFieldUnitDictSource';
import { RouteMaps } from '@/router';
import { nanoid } from '@/utils';
import { Toast } from '@/utils/verifty';

import styles from './index.module.less';
import {
  addIndicator,
  editIndicator,
  getAllFrameworkIndicatorTree,
  getIndicator,
  getSimpleIndicatorList,
} from './service';
import { Indicator } from '../../IndicatorLib/type';
import { getFrameworkIndustryOptions } from '../../FrameworkLib/service';
import {
  DISCLOSURE_LEVEL_OPTIONS,
  ESG_DIMENSION,
  ESG_DIMENSION_OPTIONS,
  FRAMEWORK_INDICATOR_CATEGORY_OPTIONS,
  FRAMEWORK_INDICATOR_NATURE,
  FRAMEWORK_INDICATOR_NATURE_OPTIONS,
  FRAMEWORK_INDUSTRY_ALL_VALUE,
  FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS,
  FrameworkIndustryOption,
  INDICATOR_FILL_WAY,
  INDICATOR_FILL_WAY_LABEL,
  INDICATOR_NATURE_TYPE,
  INDICATOR_NATURE_TYPE_LABEL,
  INDICATOR_SUB_COMPANY_SUMMARY_TYPE,
  INDICATOR_SUB_COMPANY_SUMMARY_TYPE_LABEL,
  INDICATOR_UNIT_TYPE,
  INDICATOR_UNIT_TYPE_LABEL,
  INDICATOR_YEAR_SUMMARY_TYPE,
  INDICATOR_YEAR_SUMMARY_TYPE_LABEL,
} from '../../constant';
import { EsgDimension } from '../../FrameworkLib/type';
import { UnitFieldEffects } from '../../utils';
import IndicatorFormulaInput, {
  FORMULA_PATTERN_TYPE,
  PARAM_CHAR_SIGN,
} from '../IndicatorFormulaInput';
import MultiUnitSelect from '../MultiUnitSelect';

const renderCascaderOption = (opt: { label: string }) => (
  <div className={styles.cascaderOpt} title={opt.label}>
    {opt.label}
  </div>
);

type ExtraAttrRow = {
  id: string;
  key: string;
  value: string;
};

const moduleIdToEsgDimension = (moduleId?: number): EsgDimension => {
  if (Number(moduleId) === 1) return ESG_DIMENSION.E;
  if (Number(moduleId) === 2) return ESG_DIMENSION.S;
  if (Number(moduleId) === 3) return ESG_DIMENSION.G;
  return ESG_DIMENSION.GENERAL;
};

const ExtraAttrsInput: FC<{
  value?: ExtraAttrRow[];
  onChange?: (next: ExtraAttrRow[]) => void;
}> = ({ value = [], onChange }) => {
  const updateRow = (index: number, field: 'key' | 'value', text: string) => {
    const next = value.map((item, idx) =>
      idx === index ? { ...item, [field]: text } : item,
    );
    onChange?.(next);
  };
  const removeRow = (index: number) => {
    onChange?.(value.filter((_, idx) => idx !== index));
  };
  const addRow = () => {
    onChange?.([...value, { id: nanoid(), key: '', value: '' }]);
  };

  return (
    <Space direction='vertical' style={{ width: '100%' }}>
      {value.map((row, index) => (
        <Space key={row.id} align='baseline' style={{ width: '100%' }}>
          <Input
            placeholder='属性名'
            style={{ width: 220 }}
            value={row.key}
            onChange={e => updateRow(index, 'key', e.target.value)}
          />
          <Input
            placeholder='属性值'
            style={{ width: 340 }}
            value={row.value}
            onChange={e => updateRow(index, 'value', e.target.value)}
          />
          <MinusCircleOutlined onClick={() => removeRow(index)} />
        </Space>
      ))}
      <Button type='dashed' block icon={<PlusOutlined />} onClick={addRow}>
        新增扩展属性
      </Button>
    </Space>
  );
};

const SchemaField = createSchemaField({
  components: {
    FormItem,
    FormGrid,
    Input,
    NumberPicker,
    Cascader,
    Radio,
    Select,
    Switch,
    MultiUnitSelect,
    IndicatorFormulaInput,
    FormilyFileUpload,
    ExtraAttrsInput,
  },
});

const IndicatorDetails: FC<{ parentIds?: number[]; id?: number }> = ({
  parentIds,
  id,
}) => {
  const form = useMemo(
    () =>
      createForm({
        validateFirst: true,
        effects: () => {
          onFieldInputValueChange('indicatorType', field => {
            const isNumeric = field.value === INDICATOR_NATURE_TYPE.NUMERIC;
            form.setValues({
              indicatorFormula: undefined,
              nature: isNumeric
                ? FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE
                : FRAMEWORK_INDICATOR_NATURE.QUALITATIVE,
            });
          });
          onFieldInputValueChange('unitType', field => {
            const isPercent = field.value === INDICATOR_UNIT_TYPE.PERCENT;
            form.setValues({
              unit: isPercent ? '%' : undefined,
              yearSummary: isPercent
                ? INDICATOR_YEAR_SUMMARY_TYPE.NOT_SUMMARY
                : INDICATOR_YEAR_SUMMARY_TYPE.SUMMARY,
              subCompanySummary: isPercent
                ? INDICATOR_SUB_COMPANY_SUMMARY_TYPE.NOT_SUMMARY
                : INDICATOR_SUB_COMPANY_SUMMARY_TYPE.SUMMARY,
            });
          });
        },
      }),
    [],
  );

  const [submitLoading, setSubmitLoading] = useState(false);
  const [industryOptions, setIndustryOptions] = useState<
    FrameworkIndustryOption[]
  >(FRAMEWORK_INDUSTRY_FALLBACK_OPTIONS);

  const history = useHistory();

  const backToList = () => {
    history.push(RouteMaps.ESGIndicatorLib);
  };

  const submit = async () => {
    try {
      setSubmitLoading(true);
      const { unit, unitType, extraAttrList, ...val } = await form.submit<
        Indicator & { extraAttrList?: ExtraAttrRow[] }
      >();

      const extraAttrs: Record<string, string> = {};
      (extraAttrList || []).forEach(item => {
        const k = item?.key?.trim();
        if (k) {
          extraAttrs[k] = (item.value || '').trim();
        }
      });

      const transformFormula = (
        formula: { value: string; label: string; type: string }[] = [],
      ) =>
        formula.map(item => {
          return {
            ...item,
            value: item.value.split(PARAM_CHAR_SIGN)[0],
          };
        });

      const data = {
        ...val,
        extraAttrs,
        indicatorFormula: transformFormula(val.indicatorFormula),
        parentId: val.parentIds[val.parentIds.length - 1],
        standardIds: val.standard,
        standard: val.standard?.join(','),
        unit:
          unitType === INDICATOR_UNIT_TYPE.SINGLE
            ? [unit as unknown as string[]]
            : unit,
        unitType,
      };

      if (isNil(data.id)) {
        await addIndicator(data);
      } else {
        await editIndicator(data);
      }
      Toast('success', '操作成功');
      backToList();
    } finally {
      setSubmitLoading(false);
    }
  };

  useEffect(() => {
    getFrameworkIndustryOptions().then(setIndustryOptions);
    getSimpleIndicatorList().then(({ data }) => {
      const transformIndicator: (
        indicators?: Indicator[],
      ) => Indicator[] | undefined = indicators => {
        return indicators?.map(indicator => {
          return {
            ...indicator,
            value: indicator.id,
            label: indicator.name,
            children: transformIndicator(indicator.children),
          } as Indicator;
        });
      };

      const options = transformIndicator(data.data);
      form.query('parentIds').take()?.setComponentProps({
        options,
      });
    });

    getAllFrameworkIndicatorTree().then(({ data }) => {
      form
        .query('standard')
        .take()
        ?.setComponentProps({
          options: (data.data || []).map(({ frameId, frameName, tree }) => {
            return { id: frameId, name: frameName, children: tree };
          }),
        });
    });
  }, [form]);

  useEffect(() => {
    if (isNil(id)) {
      form.setValues({
        parentIds,
        esgDimension: parentIds?.length
          ? moduleIdToEsgDimension(parentIds[0])
          : ESG_DIMENSION.E,
        nature: FRAMEWORK_INDICATOR_NATURE.QUANTITATIVE,
        indicatorCategory: '数据绩效',
        industry: FRAMEWORK_INDUSTRY_ALL_VALUE,
        indicatorType: INDICATOR_NATURE_TYPE.NUMERIC,
        unitType: INDICATOR_UNIT_TYPE.SINGLE,
        fillWay: INDICATOR_FILL_WAY.MANUAL,
        yearSummary: INDICATOR_YEAR_SUMMARY_TYPE.SUMMARY,
        subCompanySummary: INDICATOR_SUB_COMPANY_SUMMARY_TYPE.SUMMARY,
        allowOverrideAtTask: true,
        extraAttrList: [],
      });
    } else {
      const transformFormula = (
        formula: { value: string; label: string; type: string }[],
      ) => {
        return formula?.map(formulaItem => {
          const { value, type } = formulaItem;
          return {
            ...formulaItem,
            value:
              type === FORMULA_PATTERN_TYPE.CALC
                ? value
                : `${value}${PARAM_CHAR_SIGN}${nanoid()}`,
          };
        });
      };
      getIndicator({ id }).then(({ data }) => {
        const indicatorInfo = data.data;
        if (!indicatorInfo) {
          return;
        }
        form.setValues({
          ...indicatorInfo,
          industry: indicatorInfo.industry || FRAMEWORK_INDUSTRY_ALL_VALUE,
          esgDimension:
            indicatorInfo.esgDimension ||
            moduleIdToEsgDimension(indicatorInfo.parentIds?.[0]),
          extraAttrList: Object.entries(indicatorInfo.extraAttrs || {}).map(
            ([key, value]) => ({ id: nanoid(), key, value }),
          ),
          allowOverrideAtTask: indicatorInfo.allowOverrideAtTask ?? true,
          standard: (indicatorInfo as unknown as { standardIds: number[] })
            .standardIds || indicatorInfo.standard,
          indicatorFormula: transformFormula(indicatorInfo.indicatorFormula),
          unit:
            indicatorInfo.unitType === INDICATOR_UNIT_TYPE.SINGLE
              ? indicatorInfo.unit?.[0]
              : indicatorInfo.unitType === INDICATOR_UNIT_TYPE.PERCENT
              ? '%'
              : indicatorInfo.unit,
        });
      });
    }
  }, [form, id, parentIds]);

  return (
    <div>
      <Form form={form} layout='vertical'>
        <div>
          <div className={styles.title}>指标标准属性</div>
          <SchemaField
            schema={{
              type: 'object',
              properties: {
                basicInfoGrid: {
                  type: 'void',
                  'x-component': 'FormGrid',
                  'x-component-props': {
                    columnGap: 32,
                    maxColumns: 2,
                  },
                  properties: {
                    code: {
                      type: 'string',
                      title: '指标编码',
                      required: true,
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Input',
                      'x-component-props': {
                        maxLength: 80,
                        placeholder: '请输入指标编码',
                      },
                    },
                    name: {
                      type: 'string',
                      title: '指标名称',
                      required: true,
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Input',
                      'x-component-props': {
                        maxLength: 100,
                        placeholder: '请输入指标名称',
                      },
                    },
                    parentIds: {
                      type: 'string',
                      title: '所属议题',
                      required: true,
                      'x-disabled': !isNil(id),
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Cascader',
                      'x-component-props': {
                        placeholder: '请选择',
                        changeOnSelect: true,
                        showSearch: true,
                        expandTrigger: 'hover',
                        optionRender: renderCascaderOption,
                        onChange: (
                          _: number[] | undefined,
                          opts: Indicator[] | undefined,
                        ) => {
                          if (opts) {
                            const selectedOpt = opts[opts.length - 1];
                            form.setValues({
                              parentLevel: selectedOpt.level,
                              esgDimension: moduleIdToEsgDimension(opts[0]?.id),
                            });
                          }
                        },
                      },
                      'x-validator': (val: number[]) => {
                        if (val && val.length <= 1) {
                          return '不能选择分组';
                        }
                        return '';
                      },
                    },
                    showName: {
                      type: 'string',
                      title: '指标名称-英文',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Input',
                      'x-component-props': {
                        maxLength: 100,
                        placeholder: '请输入英文名称',
                      },
                    },
                    esgDimension: {
                      type: 'string',
                      title: 'ESG维度',
                      required: true,
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Select',
                      'x-component-props': {
                        placeholder: '请选择ESG维度',
                        options: ESG_DIMENSION_OPTIONS,
                      },
                    },
                    nature: {
                      type: 'string',
                      title: '指标性质',
                      required: true,
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Select',
                      'x-component-props': {
                        placeholder: '请选择指标性质',
                        options: FRAMEWORK_INDICATOR_NATURE_OPTIONS,
                      },
                    },
                    indicatorCategory: {
                      type: 'string',
                      title: '指标类型',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Select',
                      'x-component-props': {
                        allowClear: true,
                        placeholder: '请选择指标类型',
                        options: FRAMEWORK_INDICATOR_CATEGORY_OPTIONS,
                      },
                    },
                    disclosureLevel: {
                      type: 'string',
                      title: '披露要求',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Select',
                      'x-component-props': {
                        allowClear: true,
                        showSearch: true,
                        placeholder: '请选择披露要求',
                        options: DISCLOSURE_LEVEL_OPTIONS,
                      },
                    },
                    standard: {
                      type: 'string',
                      title: '参考标准',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Select',
                      'x-component-props': {
                        placeholder: '请选择',
                        mode: 'multiple',
                        fieldNames: {
                          value: 'id',
                          label: 'name',
                        },
                      },
                    },
                    industry: {
                      type: 'string',
                      title: '适用行业',
                      required: true,
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'Select',
                      'x-component-props': {
                        placeholder: '请选择适用行业',
                        showSearch: true,
                        optionFilterProp: 'label',
                        options: industryOptions,
                      },
                    },
                    orderNum: {
                      type: 'string',
                      title: '排序',
                      required: true,
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 1,
                      },
                      'x-component': 'NumberPicker',
                      'x-component-props': {
                        controls: false,
                        precision: 0,
                        placeholder: '请输入排序',
                      },
                    },
                    description: {
                      type: 'string',
                      title: '披露内容与释义说明',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 2,
                      },
                      'x-component': 'Input.TextArea',
                      'x-component-props': {
                        rows: 4,
                        maxLength: 2000,
                        showCount: true,
                        placeholder: '请输入披露内容与释义说明',
                      },
                    },
                    descriptionEn: {
                      type: 'string',
                      title: '披露内容与释义说明-英文',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 2,
                      },
                      'x-component': 'Input.TextArea',
                      'x-component-props': {
                        rows: 3,
                        maxLength: 2000,
                        showCount: true,
                        placeholder: '请输入英文披露内容与释义说明',
                      },
                    },
                    extraAttrList: {
                      type: 'array',
                      title: '扩展属性',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 2,
                      },
                      'x-component': 'ExtraAttrsInput',
                    },
                    example: {
                      type: 'string',
                      title: '参考示例',
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 2,
                      },
                      'x-component': 'FormilyFileUpload',
                      'x-component-props': {
                        showUploadTips: false,
                      },
                    },
                  },
                },
              },
            }}
          />
        </div>
        <div>
          <div className={styles.sectionHeader}>
            <span className={styles.title}>默认采集与汇总规则</span>
            <span className={styles.sectionTag}>下发收资时可按企业覆盖</span>
          </div>
          <SchemaField
            scope={{
              useFieldUnitDictSource,
              UnitFieldEffects,
            }}
            schema={{
              type: 'object',
              properties: {
                introGrid: {
                  type: 'void',
                  'x-component': 'FormGrid',
                  'x-component-props': {
                    columnGap: 32,
                    maxColumns: 2,
                  },
                  properties: {
                    indicatorType: {
                      type: 'string',
                      title: '采集形态',
                      required: true,
                      default: INDICATOR_NATURE_TYPE.NUMERIC,
                      'x-decorator': 'FormItem',
                      'x-decorator-props': {
                        gridSpan: 2,
                      },
                      'x-component': 'Radio.Group',
                      enum: Object.values(INDICATOR_NATURE_TYPE).map(type => ({
                        value: type,
                        label: INDICATOR_NATURE_TYPE_LABEL[type],
                      })),
                    },
                    quantitative: {
                      type: 'void',
                      'x-reactions': {
                        dependencies: ['.indicatorType'],
                        fulfill: {
                          state: {
                            visible: `{{$deps[0] === ${INDICATOR_NATURE_TYPE.NUMERIC}}}`,
                          },
                        },
                      },
                      properties: {
                        unitType: {
                          type: 'string',
                          title: '默认单位类型',
                          required: true,
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 1,
                          },
                          default: INDICATOR_UNIT_TYPE.SINGLE,
                          'x-component': 'Radio.Group',
                          enum: Object.values(INDICATOR_UNIT_TYPE).map(
                            type => ({
                              value: type,
                              label: INDICATOR_UNIT_TYPE_LABEL[type],
                            }),
                          ),
                        },
                        unit: {
                          type: 'string',
                          title: '默认指标单位',
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 1,
                          },
                          'x-component': 'Cascader',
                          'x-component-props': {
                            placeholder: '请选择',
                          },
                          'x-reactions': [
                            {
                              dependencies: ['.unitType'],
                              fulfill: {
                                state: {
                                  run: '{{UnitFieldEffects($self, $deps[0])}}',
                                },
                              },
                            },
                            '{{useFieldUnitDictSource("factorUnitM")}}',
                          ],
                        },
                        fillWay: {
                          type: 'string',
                          title: '默认填报方式',
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 2,
                          },
                          'x-component': 'Radio.Group',
                          enum: Object.values(INDICATOR_FILL_WAY).map(type => ({
                            value: type,
                            label: INDICATOR_FILL_WAY_LABEL[type],
                          })),
                        },
                        indicatorFormula: {
                          type: 'string',
                          title: '推荐计算公式模板',
                          required: true,
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 2,
                          },
                          'x-component': 'IndicatorFormulaInput',
                          'x-component-props': {
                            placeholder: '计算公式',
                          },
                          'x-reactions': [
                            {
                              dependencies: ['.fillWay'],
                              fulfill: {
                                state: {
                                  visible: `{{$deps[0] == ${INDICATOR_FILL_WAY.AC}}}`,
                                },
                              },
                            },
                          ],
                        },
                        yearSummary: {
                          type: 'string',
                          title: '默认年度汇总',
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 1,
                          },
                          'x-component': 'Radio.Group',
                          enum: Object.values(INDICATOR_YEAR_SUMMARY_TYPE).map(
                            type => ({
                              value: type,
                              label: INDICATOR_YEAR_SUMMARY_TYPE_LABEL[type],
                            }),
                          ),
                        },
                        subCompanySummary: {
                          type: 'string',
                          title: '默认子公司汇总',
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 1,
                          },
                          'x-component': 'Radio.Group',
                          enum: Object.values(
                            INDICATOR_SUB_COMPANY_SUMMARY_TYPE,
                          ).map(type => ({
                            value: type,
                            label:
                              INDICATOR_SUB_COMPANY_SUMMARY_TYPE_LABEL[type],
                          })),
                        },
                        allowOverrideAtTask: {
                          type: 'boolean',
                          title: '下发收资时允许企业覆盖规则',
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            gridSpan: 2,
                          },
                          'x-component': 'Switch',
                        },
                      },
                    },
                  },
                },
              },
            }}
          />
        </div>
      </Form>
      <div className={styles.footer}>
        <Button onClick={backToList}>返回</Button>
        <Button type='primary' loading={submitLoading} onClick={submit}>
          保存
        </Button>
      </div>
    </div>
  );
};

export default IndicatorDetails;
