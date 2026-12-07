import FormulaInput, {
  PARAM_CHAR_SIGN,
  INPUT_CHAR_PREFIX,
} from '@components/FormulaInput';
import {
  FormItem,
  Input,
  FormGrid,
  Select,
  Radio,
  ArrayTable,
  Cascader,
  FormLayout,
  NumberPicker,
  Form,
} from '@formily/antd-v5';
import {
  createForm,
  onFieldChange,
  Field,
  Form as FormType,
} from '@formily/core';
import { createSchemaField } from '@formily/react';
import { Button, Drawer, Spin } from 'antd';
import {
  FC,
  ReactElement,
  useState,
  cloneElement,
  useMemo,
  useEffect,
} from 'react';

import { useFactorUnitM } from '@/hooks/useQuery';
import { nanoid } from '@/utils';

import ParamAdd from './ParamAdd';
import ParamRemove from './ParamRemove';
import ReductionEffect from './ReductionEffect';
import styles from './index.module.less';
import {
  COST_EARN_UNIT,
  FEASIBILITY,
  FEASIBILITY_LABEL,
  MEASURES_TYPE,
  MEASURES_TYPE_LABEL,
  PARAM_TYPE,
  PARAM_TYPE_LABEL,
  REDUCTION_EFFECT_UNIT,
} from '../constant';
import { getMeasures } from '../service';
import { MeasuresType } from '../type';
import { formulaValidator } from '../utils';

const SchemaField = createSchemaField({
  components: {
    FormItem,
    Input,
    FormGrid,
    Select,
    Radio,
    ArrayTable,
    Cascader,
    FormLayout,
    ParamRemove,
    ParamAdd,
    ReductionEffect,
    FormulaInput,
    NumberPicker,
    PercentUnit: () => <div>%</div>,
  },
});

const Measures: FC<{ form: FormType }> = ({ form }) => {
  const units = useFactorUnitM() as {
    dictLabel: string;
    dictValue: string;
    enumList: { dictLabel: string; dictValue: string }[];
  }[];

  useEffect(() => {
    form.query('paramItem.*.unit').forEach(unitField => {
      unitField.setComponentProps({
        options: units.map(unit => ({
          label: unit.dictLabel,
          value: unit.dictValue,
          children: unit.enumList.map(item => ({
            label: item.dictLabel,
            value: item.dictValue,
          })),
        })),
      });
    });
  }, [form, units]);

  return (
    <div>
      <Form form={form} previewTextPlaceholder='-'>
        <div className={styles.formBlock}>
          <div className={styles.formBlockTitle}>基本信息</div>
          <SchemaField
            schema={{
              type: 'object',
              properties: {
                layout: {
                  type: 'void',
                  'x-component': 'FormLayout',
                  'x-component-props': {
                    layout: 'vertical',
                  },
                  properties: {
                    grid: {
                      type: 'void',
                      'x-component': 'FormGrid',
                      'x-component-props': {
                        maxColumns: 2,
                        columnGap: 32,
                        rowGap: 20,
                      },
                      properties: {
                        name: {
                          title: (
                            <span className={styles.baseFormLabel}>
                              措施名称
                            </span>
                          ),
                          required: true,
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            className: styles.baseFormItem,
                            gridSpan: 2,
                            colon: false,
                          },
                          'x-component': 'Input',
                          'x-component-props': {
                            placeholder: '措施名称',
                            maxLength: 20,
                          },
                        },
                        measureDesc: {
                          title: (
                            <span className={styles.baseFormLabel}>描述</span>
                          ),
                          required: true,
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            className: styles.baseFormItem,
                            gridSpan: 2,
                            colon: false,
                          },
                          'x-component': 'Input.TextArea',
                          'x-component-props': {
                            placeholder: '描述',
                            maxLength: 500,
                            showCount: true,
                          },
                        },
                        type: {
                          title: (
                            <span className={styles.baseFormLabel}>
                              措施类型
                            </span>
                          ),
                          required: true,
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            className: styles.baseFormItem,
                            colon: false,
                          },
                          'x-component': 'Select',
                          'x-component-props': {
                            options: Object.values(MEASURES_TYPE).map(
                              measuresType => ({
                                value: measuresType,
                                label: MEASURES_TYPE_LABEL[measuresType],
                              }),
                            ),
                            placeholder: '措施类型',
                          },
                        },
                        feasibility: {
                          title: (
                            <span className={styles.baseFormLabel}>可行性</span>
                          ),
                          required: true,
                          'x-decorator': 'FormItem',
                          'x-decorator-props': {
                            className: styles.baseFormItem,
                            colon: false,
                          },
                          'x-component': 'Radio.Group',
                          'x-component-props': {
                            options: Object.values(FEASIBILITY).map(
                              measuresType => ({
                                value: measuresType,
                                label: FEASIBILITY_LABEL[measuresType],
                              }),
                            ),
                          },
                        },
                      },
                    },
                  },
                },
              },
            }}
          />
        </div>
        <div className={styles.formBlock}>
          <div className={styles.formBlockTitle}>参数项</div>
          <SchemaField
            schema={{
              type: 'object',
              properties: {
                paramItem: {
                  type: 'array',
                  'x-component': 'ArrayTable',
                  'x-component-props': {
                    pagination: { pageSize: 100000 },
                    className: styles.paramItemTable,
                  },
                  items: {
                    type: 'object',
                    properties: {
                      nameColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          width: 344,
                          title: '参数名称',
                          maxLength: 20,
                        },
                        properties: {
                          name: {
                            type: 'string',
                            required: true,
                            'x-decorator': 'FormItem',
                            'x-component': 'Input',
                            'x-component-props': {
                              placeholder: '参数名称',
                              maxLength: 20,
                            },
                            'x-validator': (
                              paramName: string,
                              _: { message: string },
                              { field }: { field: Field },
                            ) => {
                              const { index } = field;
                              const paramItem =
                                (form.values as MeasuresType).paramItem || [];
                              if (
                                paramItem
                                  .filter((param, idx) => idx !== index)
                                  .some(param => param.name === paramName)
                              ) {
                                return '参数名称不能与已有参数相同';
                              }
                              return '';
                            },
                          },
                        },
                      },
                      typeColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          width: 216,
                          title: '参数类型',
                        },
                        properties: {
                          type: {
                            type: 'string',
                            required: true,
                            'x-decorator': 'FormItem',
                            'x-component': 'Radio.Group',
                            'x-component-props': {
                              options: Object.values(PARAM_TYPE).map(
                                paramType => ({
                                  value: paramType,
                                  label: PARAM_TYPE_LABEL[paramType],
                                }),
                              ),
                            },
                          },
                        },
                      },
                      unitColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          width: 152,
                          title: '单位',
                        },
                        properties: {
                          unit: {
                            type: 'string',
                            'x-reactions': [
                              {
                                dependencies: ['.type'],
                                when: `{{$deps[0] == ${PARAM_TYPE.ABSOLUTE} }}`,
                                fulfill: {
                                  schema: {
                                    required: true,
                                    'x-decorator': 'FormItem',
                                    'x-component': 'Input',
                                    'x-component-props': {
                                      options: units.map(unit => ({
                                        label: unit.dictLabel,
                                        value: unit.dictValue,
                                        children: unit.enumList.map(item => ({
                                          label: item.dictLabel,
                                          value: item.dictValue,
                                        })),
                                      })),
                                      placeholder: '单位',
                                    },
                                  },
                                },
                                otherwise: {
                                  schema: {
                                    required: false,
                                    'x-component': 'PercentUnit',
                                  },
                                },
                              },
                            ],
                          },
                        },
                      },
                      defaultValueColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          width: 152,
                          title: '缺省值',
                        },
                        properties: {
                          defaultValue: {
                            type: 'string',
                            'x-component': 'NumberPicker',
                            'x-component-props': {
                              className: styles.defaultValueInput,
                              placeholder: '缺省值',
                              controls: false,
                            },
                          },
                        },
                      },
                      deleteColumn: {
                        type: 'void',
                        'x-component': 'ArrayTable.Column',
                        'x-component-props': {
                          width: 72,
                          title: '操作',
                          align: 'center',
                        },
                        properties: {
                          remove: {
                            type: 'void',
                            'x-component': 'ParamRemove',
                          },
                        },
                      },
                    },
                  },
                },
                paramAdd: {
                  type: 'void',
                  'x-decorator': 'FormItem',
                  'x-component': 'ParamAdd',
                },
              },
            }}
          />
        </div>
        <div className={styles.formBlock}>
          <div className={styles.formBlockTitle}>
            减排效果<span className={styles['caption-s']}>每年减排量</span>
          </div>
          <SchemaField
            schema={{
              type: 'object',
              properties: {
                reduceResult: {
                  type: 'array',
                  'x-decorator': 'FormItem',
                  'x-component': 'ReductionEffect',
                },
              },
            }}
          />
        </div>
        <div className={styles.formBlock}>
          <div className={styles.formBlockTitle}>成本收益</div>
          <div className={styles.costFormContent}>
            <SchemaField
              schema={{
                type: 'object',
                properties: {
                  layout: {
                    type: 'void',
                    'x-component': 'FormLayout',
                    'x-component-props': {
                      layout: 'vertical',
                    },
                    properties: {
                      grid: {
                        type: 'void',
                        'x-component': 'FormGird',
                        'x-component-props': {
                          rowGap: 20,
                          maxColumns: 2,
                        },
                        properties: {
                          cost: {
                            title: (
                              <span className={styles.baseFormLabel}>
                                成本公式
                              </span>
                            ),
                            'x-decorator': 'FormItem',
                            'x-decorator-props': {
                              className: styles.baseFormItem,
                              colon: false,
                              gridSpan: 2,
                            },
                            'x-component': 'FormulaInput',
                            'x-component-props': {
                              unitText: COST_EARN_UNIT.COST,
                              placeholder: '成本公式',
                            },
                            'x-validator': [formulaValidator],
                          },
                          earnings: {
                            title: (
                              <span className={styles.baseFormLabel}>
                                每年收益
                              </span>
                            ),
                            'x-decorator': 'FormItem',
                            'x-decorator-props': {
                              className: styles.baseFormItem,
                              colon: false,
                              gridSpan: 2,
                            },
                            'x-component': 'FormulaInput',
                            'x-component-props': {
                              unitText: COST_EARN_UNIT.EARN,
                              placeholder: '每年收益',
                            },
                            'x-validator': [formulaValidator],
                          },
                        },
                      },
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      </Form>
    </div>
  );
};

type MeasuresProps = {
  children: ReactElement;
  id?: number;
  readPretty?: boolean;
  onConfirm?: (val: MeasuresType) => void | Promise<void>;
};

const MeasuresDrawer: FC<MeasuresProps> = ({
  children,
  id,
  readPretty,
  onConfirm,
}) => {
  const [open, setOpen] = useState(false);

  const form = useMemo(
    () =>
      createForm({
        validateFirst: true,
        readPretty,
        effects: formIns => {
          onFieldChange('reduceResult.*.type', ['value'], field => {
            setTimeout(() => {
              formIns
                .query(`${field.parent.address.entire}.formula`)
                .take()
                ?.setComponentProps({
                  unitText:
                    REDUCTION_EFFECT_UNIT[(field as Field).value as number],
                });
            }, 50);
          });
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, readPretty],
  );

  const [confirmLoading, setConfirmLoading] = useState(false);

  const [loading, setLoading] = useState(false);

  const submit = async () => {
    try {
      setConfirmLoading(true);
      const val = await form.submit<MeasuresType>();
      const { paramItem } = val;

      const formulaToString = (
        formula: { label: string; value: string }[] = [],
      ) =>
        formula
          .map(({ label, value }) =>
            value.startsWith(INPUT_CHAR_PREFIX)
              ? label
              : value.split(PARAM_CHAR_SIGN)[0],
          )
          .join('');

      const transformFormula = (
        formula: { value: string; label: string }[] = [],
      ) =>
        formula.map(item => {
          const value = item.value.split(PARAM_CHAR_SIGN)[0];
          return {
            value,
            label:
              paramItem.find(param => param.id === value)?.name || item.label,
          };
        });

      await onConfirm?.({
        ...val,
        reduceResult: (val.reduceResult || []).map(reduceItem => ({
          ...reduceItem,
          formula: transformFormula(reduceItem.formula),
          formulaString: formulaToString(reduceItem.formula),
        })),
        cost: transformFormula(val.cost),
        costString: formulaToString(val.cost),
        earnings: transformFormula(val.earnings),
        earningsString: formulaToString(val.earnings),
      });
      setOpen(false);
    } finally {
      setConfirmLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      if (id) {
        setLoading(true);

        const transformFormula = (
          formula: { value: string; label: string }[],
        ) => {
          return formula?.map(({ value, label }) => {
            return {
              value: value.startsWith(INPUT_CHAR_PREFIX)
                ? value
                : `${value}${PARAM_CHAR_SIGN}${nanoid()}`,
              label,
            };
          });
        };

        getMeasures({ id })
          .then(({ data }) => {
            const value = data.data;
            form.setValues({
              ...value,
              reduceResult: value.reduceResult.map(reduceResultItem => {
                return {
                  ...reduceResultItem,
                  formula: transformFormula(reduceResultItem.formula),
                };
              }),
              cost: transformFormula(value.cost),
              earnings: transformFormula(value.cost),
            });
          })
          .finally(() => {
            setLoading(false);
          });
      } else {
        form.setValues({
          paramItem: [
            { id: nanoid(), name: '默认参数', type: PARAM_TYPE.ABSOLUTE },
          ],
          reduceResult: [
            {
              type: PARAM_TYPE.ABSOLUTE,
            },
          ],
        });
      }
    }
  }, [open, form, id]);
  return (
    <>
      <Drawer
        className={styles.measuresDrawer}
        title={id ? '措施详情' : '新增措施'}
        width={896}
        open={open}
        destroyOnClose
        footer={
          <>
            <Button onClick={() => setOpen(false)}>取消</Button>
            {onConfirm && (
              <Button type='primary' loading={confirmLoading} onClick={submit}>
                确认
              </Button>
            )}
          </>
        }
        onClose={() => setOpen(false)}
      >
        <Spin spinning={loading}>
          <Measures form={form} />
        </Spin>
      </Drawer>
      {cloneElement(children, {
        onClick: () => setOpen(true),
      })}
    </>
  );
};

export default MeasuresDrawer;
