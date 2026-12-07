import {
  FormItem,
  Input,
  ArrayCollapse,
  Select,
  FormLayout,
  FormGrid,
  Radio,
  PreviewText,
  Cascader,
} from '@formily/antd-v5';
import { createForm, onFieldChange } from '@formily/core';
import type { Field, Form } from '@formily/core';
import { FormProvider, createSchemaField } from '@formily/react';
import { action } from '@formily/reactive';
import { useMount } from 'ahooks';
import { isNil } from 'lodash-es';
import {
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
  useRef,
} from 'react';

import DropdownInput from '@/components/Formily/DropdownInput';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';

import {
  genCarbonFootprintSchemaProperties,
  genEnergyConsumptionSchemaProperties,
  genEnterpriseSchemaProperties,
  genTravelSchemaProperties,
  genWaterConsumptionSchemaProperties,
  transportSchemaProperties,
} from './schema';
import { factorLabelTypeTree } from '../../service';
import type { DataType, Dict } from '../../service';

const SchemaField = createSchemaField({
  components: {
    FormItem,
    Input,
    ArrayCollapse,
    Select,
    FormLayout,
    FormGrid,
    Radio,
    DropdownInput,
    Cascader,
  },
});

type Option = {
  label: string;
  value: string;
  children?: Option[];
};

const getFuel = async () => {
  const { data } = await apiMnumListALLByDictTypeBatch({
    dictTypes: 'transportFuel',
  });
  return data.data.transportFuel.map(item => ({
    label: item.dictLabel,
    value: item.dictValue,
  }));
};

const useAsyncDataSource =
  (service: (p: any) => Promise<any[]>) => (field: any) => {
    field.loading = true;
    service(field).then(
      (action as any).bound((data: any) => {
        field.dataSource = data;
        field.loading = false;
      }),
    );
  };

const getOptions = (arrays: string[], options: Option[]) => {
  return options.map(({ children, ...item }) => ({
    ...item,
    disabled: arrays.includes(item.value),
  }));
};

export const CollapseLabel = forwardRef(
  (
    props: {
      readPretty?: boolean;
      formValue: any;
    },
    ref,
  ) => {
    const formRef = useRef<Form<any>>(null);
    useImperativeHandle(
      ref,
      () => {
        return {
          async submit() {
            const formData = await formRef.current?.submit();
            return formData;
          },
        };
      },
      [],
    );

    const { readPretty, formValue } = props;

    const [options, setOptions] = useState<DataType[]>([]);

    const getTransportTypeDataSource = (labelType: string) => {
      return options
        .filter(item => item.dictValue === labelType)?.[0]
        ?.transportTypeList?.map(item => ({
          ...item,
          label: item.dictLabel,
          value: item.dictValue,
        }));
    };

    const getComputeTypeDataSource = (
      labelType: string,
      transportType: string,
    ) => {
      return (
        options
          .filter(item => item.dictValue === labelType)?.[0]
          ?.transportTypeList?.filter(
            item => item.dictValue === transportType,
          )?.[0]
          ?.computeTypeList.map(item => ({
            ...item,
            label: item.dictLabel,
            value: item.dictValue,
          })) || []
      );
    };

    const getTransportToolDataSource = (
      labelType: string,
      transportType: string,
    ) => {
      return options
        .filter(item => item.dictValue === labelType)?.[0]
        ?.transportTypeList?.filter(
          item => item.dictValue === transportType,
        )?.[0]
        ?.transportToolList.map(item => ({
          ...item,
          label: item.dictLabel,
          value: item.dictValue,
        }));
    };

    const formilyForm = useMemo(
      () =>
        createForm({
          readPretty,
          visible: options.length > 0,
          effects: form => {
            onFieldChange(
              'carbonFactorLabelList.*.labelType',
              ['value'],
              field => {
                const { index, dataSource, value } = field as Field;
                if (!isNil(value)) {
                  const labelTypeName = (dataSource || []).find(
                    ({ dictValue }) => dictValue === value,
                  )?.dictLabel;
                  form
                    .query(`carbonFactorLabelList.${index}`)
                    .take()
                    ?.setComponentProps({
                      header: labelTypeName,
                    });
                }
              },
            );
          },
        }),
      [options.length],
    );

    useEffect(() => {
      /** ts-ignore */
      (formRef.current as any) = formilyForm;
    }, [formilyForm]);

    useMount(async () => {
      /** TODO: 获取因子标签类型数据 */
      const data = await factorLabelTypeTree();
      const result = data.data.data.map(item => ({
        ...item,
        label: item.dictLabel,
        value: item.dictValue,
      }));
      setOptions(result);
    });

    useEffect(() => {
      formilyForm.setValues(formValue);
    }, [formilyForm, formValue]);

    const optionsMap = useMemo(() => {
      const optMap: Record<string, Dict[]> = {
        discardTypeList: [],
        ghgTypeList: [],
        travelSceneList: [],
        energyTypeList: [],
        energyStageList: [],
        waterTypeList: [],
      };
      options.forEach(item => {
        switch (item.dictValue) {
          case '2':
            optMap.discardTypeList = item.discardTypeList || [];
            break;
          case '3':
            optMap.ghgTypeList = item.ghgTypeList || [];
            break;
          case '4':
            optMap.travelSceneList = item.travelSceneList || [];
            break;
          case '5':
            optMap.energyTypeList = item.energyTypeList || [];
            optMap.energyStageList = item.energyStageList || [];
            break;
          case '6':
            optMap.waterTypeList = item.waterTypeList || [];
            break;
          default:
            break;
        }
        return optMap;
      });
      return optMap;
    }, [options]);

    return (
      <PreviewText.Placeholder value='--'>
        <FormProvider form={formilyForm}>
          <SchemaField
            schema={{
              type: 'object',
              properties: {
                carbonFactorLabelList: {
                  type: 'array',
                  'x-component': 'ArrayCollapse',
                  'x-component-props': {
                    defaultOpenPanelCount: 1,
                  },
                  'x-decorator': 'FormItem',
                  items: {
                    type: 'object',
                    'x-component': 'ArrayCollapse.CollapsePanel',
                    'x-component-props': {
                      header: '标签分类',
                    },
                    properties: {
                      index: {
                        type: 'void',
                        'x-component': 'ArrayCollapse.Index',
                      },
                      layout: {
                        type: 'void',
                        'x-component': 'FormLayout',
                        'x-component-props': {
                          labelCol: 6,
                          wrapperCol: 24,
                          layout: 'vertical',
                        },
                        properties: {
                          grid: {
                            type: 'void',
                            'x-component': 'FormGrid',
                            'x-component-props': {
                              minColumns: [3, 3, 3],
                              maxColumns: [3, 3, 3],
                            },
                            properties: {
                              labelType: {
                                type: 'string',
                                title: '标签分类',
                                'x-decorator': 'FormItem',
                                required: true,
                                'x-component': 'Select',
                                'x-reactions': [
                                  {
                                    dependencies: ['carbonFactorLabelList'],
                                    fulfill: {
                                      state: {
                                        dataSource:
                                          '{{getOptions($deps[0].map(item => item.labelType), options)}}',
                                      },
                                    },
                                  },
                                ],
                              },
                              transport: {
                                type: 'void',
                                'x-reactions': [
                                  {
                                    dependencies: ['.labelType'],
                                    fulfill: {
                                      schema: {
                                        'x-visible': '{{$deps[0] === "1"}}',
                                      },
                                    },
                                  },
                                ],
                                properties: transportSchemaProperties,
                              },
                              carbonFootprint: {
                                type: 'void',
                                'x-reactions': [
                                  {
                                    dependencies: ['.labelType'],
                                    fulfill: {
                                      schema: {
                                        'x-visible': '{{$deps[0] === "2"}}',
                                      },
                                    },
                                  },
                                ],
                                properties: genCarbonFootprintSchemaProperties({
                                  discardTypeList: optionsMap.discardTypeList,
                                }),
                              },
                              enterprise: {
                                type: 'void',
                                'x-reactions': [
                                  {
                                    dependencies: ['.labelType'],
                                    fulfill: {
                                      schema: {
                                        'x-visible': '{{$deps[0] === "3"}}',
                                      },
                                    },
                                  },
                                ],
                                properties: genEnterpriseSchemaProperties({
                                  ghgTypeList: optionsMap.ghgTypeList.map(
                                    item => {
                                      return {
                                        ...item,
                                        label: item.dictLabel,
                                        value: item.dictValue,
                                        children: item.enumList.map(
                                          enumItem => {
                                            return {
                                              ...enumItem,
                                              label: enumItem.dictLabel,
                                              value: enumItem.dictValue,
                                            };
                                          },
                                        ),
                                      };
                                    },
                                  ),
                                }),
                              },
                              travel: {
                                type: 'void',
                                'x-reactions': [
                                  {
                                    dependencies: ['.labelType'],
                                    fulfill: {
                                      schema: {
                                        'x-visible': '{{$deps[0] === "4"}}',
                                      },
                                    },
                                  },
                                ],
                                properties: genTravelSchemaProperties({
                                  travelSceneList: optionsMap.travelSceneList,
                                }),
                              },
                              energyConsumption: {
                                type: 'void',
                                'x-reactions': [
                                  {
                                    dependencies: ['.labelType'],
                                    fulfill: {
                                      schema: {
                                        'x-visible': '{{$deps[0] === "5"}}',
                                      },
                                    },
                                  },
                                ],
                                properties:
                                  genEnergyConsumptionSchemaProperties({
                                    energyTypeList: optionsMap.energyTypeList,
                                    energyStageList: optionsMap.energyStageList,
                                  }),
                              },
                              waterConsumption: {
                                type: 'void',
                                'x-reactions': [
                                  {
                                    dependencies: ['.labelType'],
                                    fulfill: {
                                      schema: {
                                        'x-visible': '{{$deps[0] === "6"}}',
                                      },
                                    },
                                  },
                                ],
                                properties: genWaterConsumptionSchemaProperties(
                                  {
                                    waterTypeList: optionsMap.waterTypeList,
                                  },
                                ),
                              },
                            },
                          },
                        },
                      },
                      remove: {
                        type: 'void',
                        'x-component': 'ArrayCollapse.Remove',
                      },
                    },
                  },
                  properties: {
                    addition: {
                      'x-reactions': {
                        dependencies: ['..carbonFactorLabelList'],
                        when: '{{$deps[0]?.length >= options.length}}',
                        fulfill: {
                          state: {
                            display: 'none',
                          },
                        },
                        otherwise: {
                          state: {
                            display: 'visible',
                          },
                        },
                      },
                      type: 'void',
                      title: '添加标签分类',
                      'x-component': 'ArrayCollapse.Addition',
                    },
                  },
                },
              },
            }}
            scope={{
              useAsyncDataSource,
              options,
              getOptions,
              getFuel,
              getTransportTypeDataSource,
              getComputeTypeDataSource,
              getTransportToolDataSource,
            }}
          />
        </FormProvider>
      </PreviewText.Placeholder>
    );
  },
);
