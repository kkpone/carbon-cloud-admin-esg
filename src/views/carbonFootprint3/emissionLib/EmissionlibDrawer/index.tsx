import {
  FormItem,
  FormGrid,
  ArrayCollapse,
  Input,
  NumberPicker,
  Select,
  Radio,
  Cascader,
  DatePicker,
  Form,
  FormLayout,
} from '@formily/antd-v5';
import { createForm } from '@formily/core';
import { FormConsumer, FormProvider, createSchemaField } from '@formily/react';
import { toJS } from '@formily/reactive';
import I18N from '@src/lang/I18N';
import { useMount, useUnmount } from 'ahooks';
import { App, Button, Drawer, Spin } from 'antd';
import classNames from 'classnames';
import { CSSProperties, FC, useMemo, useRef, useState } from 'react';

import useFieldFlattenUnitDictSource from '@/hooks/useFieldFlattenUnitDataSource';
import useFieldSetValueByLabel from '@/hooks/useFieldSetValueByLabel';
import useFieldUnitDictSource from '@/hooks/useFieldUnitDictSource';
import { Toast } from '@/utils/verifty';
import { CustomHeaderIndex } from '@/views/subModules/CarbonFootprintModel/components/EmissionSourceDrawer/components/CustomHeader';
import { ModalConfirm } from '@/views/subModules/CarbonFootprintModel/components/EmissionSourceDrawer/components/ModelConfirm';
import { ArrayRemove } from '@/views/subModules/CarbonFootprintModel/components/EmissionSourceDrawer/components/Remove';
import { libTransportSchema } from '@/views/subModules/CarbonFootprintModel/components/EmissionSourceDrawer/libTransportSchema';
import {
  getNewEmissionFactorSchema,
  useFactorObjReaction,
  useNeedTransportReaction,
  AdditionalFormItemMaps,
  useFieldDataSourceReaction,
  useFactorObjUnitStringReaction,
  useUnitDataSourceReaction,
} from '@/views/subModules/CarbonFootprintModel/components/EmissionSourceDrawer/transportSchema';
import {
  serviceToForm,
  TransportListTransToService,
  formCache,
} from '@/views/subModules/CarbonFootprintModel/components/EmissionSourceDrawer/transportUtil';
import {
  CALC_WAY,
  ECOINVENT_TEXT,
  MODEL_EMISSION_MATCH_WAY,
  TRANS_EMISSION_UNIT_LABEL,
} from '@/views/subModules/CarbonFootprintModel/constant';
import { QUICK_ACCOUNT_EMISSION } from '@/views/subModules/CarbonFootprintModel/fontprintConstant';
import FormilyButtonSelect from '@/views/subModules/CarbonFootprintModel/formilyComponents/FormilyButtonSelect';
import FormilyFactor from '@/views/subModules/CarbonFootprintModel/formilyComponents/FormilyFactor';
import { OptionsTypesData } from '@/views/subModules/CarbonFootprintModel/type';
import {
  getQuickEmissionType,
  postAutoMatchFactor,
} from '@/views/subModulesCommon/carbonFootprintModel/service';

import styles from './index.module.less';
import { genEmissionBasicSchema, genEmissionMatchWaySchema } from './schema';
import {
  ALL_EMISSION,
  ALL_EMISSION_LABEL,
  FactorPatternType,
} from '../../constant';
import {
  getEmissionSoureLibraryTableDataDetail,
  posEmissionSoureLibraryAdd,
  posEmissionSoureLibraryEdit,
} from '../service';

type EmissionSourceLibDrawerProps = {
  visible: boolean;
  status: string;
  initValues?: Record<string, any>;
  emissionId?: number;
  onSub?: () => void;
  onClose: () => void;
};

const footerStyle: CSSProperties = {
  padding: '0px 24px',
  height: 52,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const statusLabel = {
  add: '新增排放源',
  edit: '编辑排放源',
  detail: '查看排放源',
  copy: '复制排放源',
} as Record<string, string>;

const { FACTOR, FACTOR_CREATE } = MODEL_EMISSION_MATCH_WAY;

export const EmissionSourceLibDrawer: FC<EmissionSourceLibDrawerProps> = ({
  visible,
  status,
  emissionId,
  onClose,
  onSub,
  initValues,
}) => {
  // 缓存当前的表单旧名称，判断是否改变
  const formNameUseRef = useRef('');

  const readPretty = status === 'detail';

  const copyStatus = status === 'copy';

  /** 排放源中的搜索类别 */
  const [emissionOptions, setEmissionOptions] = useState<OptionsTypesData[]>(
    [],
  );

  /** 根据名称自动匹配因子loading */
  const [autoMatchFactorLoading, setAutoMatchFactorLoading] = useState(false);

  /** '1'-普通因子 '2'-ecoinvent因子 */
  const [factorPattern, setFactorPattern] = useState<FactorPatternType>();

  /** 储存因子数值 */
  const [fealFactor, setFealFactor] = useState<string | number>();

  const [submitLoading, setSubmitLoading] = useState(false);

  const SchemaField = createSchemaField({
    components: {
      FormItem,
      FormGrid,
      Input,
      Select,
      Radio,
      Cascader,
      FormilyButtonSelect,
      DatePicker,
      FormilyFactor,
      ArrayCollapse,
      CustomHeaderIndex,
      NumberPicker,
      ArrayRemove,
      FormLayout,
    },
  });

  const form = useMemo(
    () =>
      createForm({
        readPretty,
        validateFirst: true,
        initialValues: initValues,
      }),
    [visible],
  );

  const { clearCache } = formCache(
    form,
    'emissionSourceLibDrawer',
    status === 'add',
  );

  const onSubmit = async () => {
    const formValues = await form.submit<Record<string, any>>();
    const { factorObj, typeExtra = {}, ...restValues } = formValues;
    const { rate, ...restFactorObj } = factorObj || {};
    Object.assign(restFactorObj || {}, {
      ...restFactorObj,
      numeratorUnit: undefined,
      denominatorUnit: undefined,
      rate: undefined,
    });
    const submitData: any = {
      ...restValues,
      name: restValues.name || restValues.selectName,
      type: restValues.type,
      matchWay: restValues.matchWay,
      rate,
      factorObj: restFactorObj,
      accountEmissionTransportList: TransportListTransToService(
        restValues.accountEmissionTransportList,
        restValues.name,
      ),
    };

    if (factorPattern === FactorPatternType.eCoinVent) {
      submitData.factorObj.factor = fealFactor;
    }

    // if (restValues.type !== ALL_EMISSION.TRANS) {
    submitData.unitCode = (restValues.unitCode as unknown as string[])?.[1];
    submitData.unitName =
      (
        form.getFieldState('unitCode').inputValues as {
          label: string;
        }[][]
      )?.[1]?.[1]?.label || form.getFieldState('unitCode').data?.label;
    // }

    try {
      setSubmitLoading(true);

      // 复制
      if (status === 'copy') {
        await posEmissionSoureLibraryAdd(submitData);
        Toast('success', '复制成功');

        if (onSub) onSub();

        setFactorPattern(FactorPatternType.ordinaryFactor);
        setSubmitLoading(false);
        return;
      }

      if (emissionId && status === 'edit') {
        await posEmissionSoureLibraryEdit({
          ...submitData,
          id: emissionId,
        });
        Toast('success', '编辑成功');
      } else {
        await posEmissionSoureLibraryAdd(submitData);
        Toast('success', '新增成功');
      }

      if (onSub) onSub();

      setFactorPattern(FactorPatternType.ordinaryFactor);
    } finally {
      setSubmitLoading(false);
      clearCache();
    }
  };

  /**
   * 基本信息 名称输入框输入后动态获取因子信息
   * @param newName 名称
   */
  const onBasicNameChange = async (needNew: boolean = false) => {
    // 没有更改表单直接返回
    // if (!form.modified) return;

    const newName = form.getValuesIn('name');

    if (needNew) {
      if (Object.keys(toJS(form.getValuesIn('factorObj') || {})).length > 0) {
        return;
      }
    }

    // 如果因子为手动填写也返回 - 手动填写的因子更改名称不自动匹配因子
    if (
      form.getValuesIn('factorObj.matchWay') === FACTOR_CREATE ||
      form.getValuesIn('matchWay') === FACTOR_CREATE ||
      form.getValuesIn('type') === QUICK_ACCOUNT_EMISSION.TRANS
    )
      return;

    // 名称相同不出发
    // if (formNameUseRef.current === newName) return;

    // formNameUseRef.current = newName;

    const formType = form.getValuesIn('type');

    // 只有排放源名称更改后才会自动匹配 不论是否已经存在因子 - 3.5.5测试用例评审更改需求 10-08
    try {
      setAutoMatchFactorLoading(true);
      const { data } = await postAutoMatchFactor({
        name: newName,
        factorType: '3',
        emissionType: formType ? ALL_EMISSION_LABEL[formType] : undefined,
      });
      if (data.data) {
        const [numeratorUnit, denominatorUnit] = (data.data.unit || '').split(
          '/',
        );
        const formFactorObjValue = form.getValuesIn('factorObj');
        form.setValuesIn('factorObj', {
          ...formFactorObjValue,
          ...data.data,
          numeratorUnit,
          denominatorUnit,
          matchWay: FACTOR,
        });
        form.setValuesIn('matchWay', FACTOR);
      }
    } catch (e) {
      form.setValuesIn('factorObj', undefined);
    } finally {
      setAutoMatchFactorLoading(false);
    }
  };

  useMount(async () => {
    if (emissionId && status !== 'add') {
      const back = await getEmissionSoureLibraryTableDataDetail({
        id: emissionId,
      });

      const {
        name,
        amount,
        type,
        matchWay,
        rate,
        unitCode,
        files,
        unitName,
        remark,
        accountEmissionTransportList,
      } = back.data.data as unknown as Record<string, any>;
      let { factorObj, typeExtra } = back.data.data as unknown as Record<
        string,
        any
      >;

      factorObj = factorObj || {};
      typeExtra = typeExtra || {};
      factorObj.rate = rate;

      const { factorPattern, factor } = factorObj;
      setFealFactor(factor);
      setFactorPattern(factorPattern);

      const initialValues: Record<string, any> = {
        type,
        remark,
        needTransport:
          accountEmissionTransportList?.length ||
          type === QUICK_ACCOUNT_EMISSION.TRANS
            ? 2
            : 1,
        accountEmissionTransportList: serviceToForm(
          accountEmissionTransportList,
        ),
        name: copyStatus ? `${name}的副本` : name,
        matchWay:
          MODEL_EMISSION_MATCH_WAY.FACTOR === matchWay ||
          MODEL_EMISSION_MATCH_WAY.FACTOR_CREATE === matchWay ||
          MODEL_EMISSION_MATCH_WAY.SUPPLIER === matchWay
            ? matchWay
            : MODEL_EMISSION_MATCH_WAY.FACTOR,
        files,
        factorObj: {
          ...factorObj,
          ...form.getValuesIn('factorObj'),
          matchWay,
          noMatchFactor: true,
          numeratorUnit: (factorObj.unit || '').split('/')[0] || undefined,
          denominatorUnit: (factorObj.unit || '').split('/')[1] || undefined,
          factor:
            factorPattern === FactorPatternType.eCoinVent
              ? ECOINVENT_TEXT
              : factor,
        },
      };

      form.setFieldState('unitCode', {
        data: { value: unitCode, label: unitName },
      });

      initialValues.amount = amount;
      if (typeExtra) {
        switch (typeExtra.way) {
          case CALC_WAY.PRODUCT_WEIGHT:
            initialValues.typeExtra = {
              way: typeExtra.way,
              unitCode: typeExtra.unitCode,
              unitName: typeExtra.unitName,
            };
            break;
          case CALC_WAY.BEARING_RATIO:
            initialValues.typeExtra = {
              way: typeExtra.way,
            };
            break;
          case CALC_WAY.ENERGY_CONSUMPTION:
            initialValues.typeExtra = {
              way: typeExtra.way,
            };
            form.setFieldState('typeExtra.energyUnitCode', {
              data: { value: typeExtra.unitCode, label: typeExtra.unitName },
            });
            break;
          default:
        }
      }
      // form.setFieldState('factorObj.denominatorUnit', {
      //   data: { label: (factorObj.unit || '').split('/')[1] },
      // });

      form.setValues(initialValues);
    }
  });

  /**
   * @description: 设置从接口拿到的输入和排放源类型
   */
  const getOptionTypeData = async () => {
    if (emissionOptions.length > 0) return emissionOptions;
    // 设置输出类型
    const typeData = await getQuickEmissionType({});
    setEmissionOptions(typeData.data.data);
    return typeData.data.data;
  };

  useMount(async () => {
    const typeData = await getOptionTypeData();
    if (!visible) {
      formNameUseRef.current = '';
    }
    // 动态添加下拉类型
    form.setFieldState('type', {
      dataSource: typeData,
    });
  });

  useUnmount(() => {
    formNameUseRef.current = '';
  });

  const { modal } = App.useApp();

  return (
    <Drawer
      open={visible}
      width={728}
      destroyOnClose
      closable={false}
      rootClassName={styles.emissionSourceDrawer}
      title={statusLabel[status]}
      footerStyle={footerStyle}
      bodyStyle={{
        padding: 16,
      }}
      footer={
        !readPretty ? (
          <div>
            <Button
              rootClassName={styles.btns}
              onClick={() => {
                if (readPretty || !form.getFormState().modified) {
                  onClose();
                  return;
                }
                ModalConfirm(modal, () => {
                  clearCache();
                  onClose();
                });
              }}
            >
              取消
            </Button>
            <FormProvider form={form}>
              <FormConsumer>
                {() => (
                  <Button
                    rootClassName={classNames(styles.btns)}
                    style={{ marginLeft: 10 }}
                    type='primary'
                    loading={submitLoading}
                    onClick={onSubmit}
                  >
                    确认
                  </Button>
                )}
              </FormConsumer>
            </FormProvider>
          </div>
        ) : (
          <Button
            rootClassName={styles.btns}
            onClick={() => {
              if (readPretty || !form.getFormState().modified) {
                clearCache();
                onClose();
                return;
              }
              ModalConfirm(modal, () => {
                clearCache();
                onClose();
              });
            }}
          >
            关闭
          </Button>
        )
      }
      onClose={() => {
        if (readPretty || !form.getFormState().modified) {
          clearCache();
          onClose();
          return;
        }
        ModalConfirm(modal, () => {
          clearCache();
          onClose();
        });
      }}
    >
      <Form form={form} previewTextPlaceholder='-'>
        <FormLayout layout='vertical' colon={false}>
          <>
            <div className={styles.titleContainer}>
              <div className={styles.title}>基本信息</div>
            </div>
            <SchemaField
              schema={genEmissionBasicSchema(() => onBasicNameChange(true))}
              scope={{
                useFieldUnitDictSource,
                useFieldSetValueByLabel,
                useFieldFlattenUnitDictSource,
              }}
            />

            <FormConsumer>
              {_form => {
                const type = _form.getValuesIn('type');
                if (type !== 7) {
                  return (
                    <div className={styles.titleContainer}>
                      <div className={styles.title}>
                        {I18N.carbonFootprint3.emissionData}
                      </div>
                    </div>
                  );
                }
                return '';
              }}
            </FormConsumer>
            <div className={styles.matchWayContainer}>
              <SchemaField schema={genEmissionMatchWaySchema()} />
            </div>
            <Spin spinning={autoMatchFactorLoading}>
              <SchemaField
                schema={getNewEmissionFactorSchema(undefined, undefined, () =>
                  onBasicNameChange(),
                )}
                scope={{ AdditionalFormItemMaps }}
              />
            </Spin>
            <div className={styles.titleContainer}>
              <div className={styles.title}>
                {I18N.carbonFootprint3.transportationInformation}
              </div>
            </div>
            <div className={styles.wrapper}>
              <SchemaField
                schema={libTransportSchema(true)}
                scope={{
                  useNeedTransportReaction,
                  AdditionalFormItemMaps,
                  useFieldUnitDictSource,
                  useFieldSetValueByLabel,
                  useFactorObjReaction,
                  useFieldDataSourceReaction,
                  useFactorObjUnitStringReaction,
                  useUnitDataSourceReaction,
                }}
              />
            </div>
          </>
        </FormLayout>
      </Form>
    </Drawer>
  );
};
