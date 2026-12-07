/* eslint-disable react/no-array-index-key */
import { PlusCircleFilled } from '@ant-design/icons';
import FormulaInput from '@components/FormulaInput';
import {
  FormItem,
  FormGrid,
  FormLayout,
  Cascader,
  Radio,
} from '@formily/antd-v5';
import { ArrayField as ArrayFieldType } from '@formily/core';
import {
  observer,
  useField,
  Field,
  ObjectField,
  FormConsumer,
  useForm,
} from '@formily/react';
import { Button } from 'antd';
import { useEffect } from 'react';

import { IconAlibaba } from '@/components/IconFont';
import { useScope } from '@/hooks/useQuery';

import styles from './index.module.less';
import { PARAM_TYPE, PARAM_TYPE_LABEL } from '../../constant';
import { MeasuresType } from '../../type';
import { formulaValidator } from '../../utils';

const ReductionEffect = observer<{ disabled: boolean }>(({ disabled }) => {
  const scope = useScope();

  const field = useField<ArrayFieldType>();

  const form = useForm();

  const remove = (index: number) => {
    field.remove(index);
  };

  useEffect(() => {
    form.query('reduceResult.*.scope').forEach(scopeField => {
      scopeField.setComponentProps({
        options: scope.map(scopeItem => {
          return {
            value: scopeItem.value,
            label: scopeItem.name,
            children: scopeItem.classifyList.map(classify => ({
              value: classify.value,
              label: classify.name,
            })),
          };
        }),
      });
    });
  }, [scope, form]);

  return (
    <>
      {field.value?.map((_, index) => {
        return (
          <div className={styles.effectItem} key={index}>
            {!disabled && (
              <FormConsumer>
                {formIns =>
                  (
                    (
                      formIns.values as {
                        reduceResult: MeasuresType['reduceResult'];
                      }
                    ).reduceResult || []
                  ).length > 1 ? (
                    <div
                      className={styles.deleteIcon}
                      onClick={() => remove(index)}
                    >
                      <IconAlibaba type='icon-icon_delete' />
                    </div>
                  ) : (
                    <div />
                  )
                }
              </FormConsumer>
            )}
            <ObjectField name={index}>
              <FormLayout layout='vertical' colon={false}>
                <FormGrid maxColumns={2} columnGap={32} rowGap={20}>
                  <Field
                    required
                    name='scope'
                    title={
                      <span className={styles.baseFormLabel}>影响范围</span>
                    }
                    decorator={[
                      FormItem,
                      { className: styles.baseFormItem, gridSpan: 1 },
                    ]}
                    component={[
                      Cascader,
                      {
                        options: scope.map(scopeItem => {
                          return {
                            value: scopeItem.value,
                            label: scopeItem.name,
                            children: scopeItem.classifyList.map(classify => ({
                              value: classify.value,
                              label: classify.name,
                            })),
                          };
                        }),
                        placeholder: '影响范围',
                      },
                    ]}
                  />
                  <Field
                    required
                    name='type'
                    title={
                      <span className={styles.baseFormLabel}>减排类型</span>
                    }
                    decorator={[
                      FormItem,
                      { className: styles.baseFormItem, gridSpan: 1 },
                    ]}
                    component={[
                      Radio.Group,
                      {
                        options: Object.values(PARAM_TYPE).map(paramType => ({
                          value: paramType,
                          label: PARAM_TYPE_LABEL[paramType],
                        })),
                      },
                    ]}
                  />
                  <Field
                    required
                    name='formula'
                    title={
                      <span className={styles.baseFormLabel}>减排量公式</span>
                    }
                    decorator={[
                      FormItem,
                      { className: styles.baseFormItem, gridSpan: 2 },
                    ]}
                    component={[FormulaInput, { placeholder: '减排量公式' }]}
                    validator={[formulaValidator]}
                  />
                </FormGrid>
              </FormLayout>
            </ObjectField>
          </div>
        );
      })}
      {!disabled && (
        <Button
          className={styles.addBtn}
          icon={<PlusCircleFilled />}
          type='dashed'
          onClick={() =>
            field.push({
              type: PARAM_TYPE.ABSOLUTE,
            })
          }
        >
          添加影响
        </Button>
      )}
    </>
  );
});

export default ReductionEffect;
