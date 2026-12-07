/**
 * 新建因子 - tabs切换的页面因子组件（因子信息，来源信息）
 */

import {
  ArrayTable,
  Cascader,
  DatePicker,
  Editable,
  Form,
  FormGrid,
  FormItem,
  FormLayout,
  Input,
  Radio,
  Select,
} from '@formily/antd-v5';
import { createForm, onFieldValueChange } from '@formily/core';
import {
  FormConsumer,
  FormProvider,
  ISchema,
  createSchemaField,
} from '@formily/react';
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { Button, InputNumber, Tabs } from 'antd';
import useUrlState from '@ahooksjs/use-url-state';
import { AxiosResponse } from 'axios';
import { omit, uniqueId } from 'lodash-es';
import {
  factoSourceDataSchema,
  factorBasicInfoSchema,
  factorBasicOtherDataSchema,
  factorBasicTableSchema,
} from './schema';
import './index.less';
import { getFactorTableListGas, getListDictTypeAndDataByType } from './service';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import {
  FactorAddTabsDicts,
  SourceInfoSubFormValues,
  SubFactorTabsValues,
} from './type';
import FactorJointUnit from '@/components/Formily/FactorJointUnit';
import FormilyFileUpload from '@/components/Formily/FileUpload';

import EmissionModel, {
  ModalLabel,
} from '@/views/emission/library/component/modal';
import { AddFactorSource } from '@/views/emission/utils/index-type';
import { SubFactorTabsApiValues } from '@/views/emission/ProjectFactor/type';

const Text: React.FC<{
  value?: string;
  content?: string;
  mode?: 'normal' | 'h1' | 'h2' | 'h3' | 'p';
}> = ({ value, mode, content, ...props }) => {
  const tagName = mode === 'normal' || !mode ? 'div' : mode;
  return React.createElement(tagName, props, String(value) || content);
};

const SchemaField = createSchemaField({
  // 组件列表
  components: {
    FormLayout,
    FormGrid,
    FormItem,
    Input,
    InputNumber,
    Cascader,
    Select,
    ArrayTable,
    Editable,
    Text,
    Radio,
    DatePicker,
    FactorJointUnit,
    FormilyFileUpload,
  },
});

type Props = {
  isDetail?: boolean;
  getFactorInfo?: (params: {
    id: number;
  }) => Promise<AxiosResponse<{ data: SubFactorTabsApiValues }, any>>;
};

type urlParams = {
  status: 'add' | 'edit' | 'detail';
  itemTemporaryId?: number;
  id?: number;
};

const disabledFiledPath =
  '*(documentType,sourceLevel,institution, institutionShort, year, publishDate, countries, source, sourceId, fileList)';

export const FactorAddTabs = forwardRef<
  {
    getFormValues: () => Promise<SubFactorTabsValues>;
  },
  Props
>(({ isDetail, getFactorInfo }, ref) => {
  const [urlParams] = useUrlState<urlParams>();

  const factorForm = useMemo(
    () =>
      createForm<Record<string, any>>({
        readPretty: isDetail,
      }),
    [],
  );

  /** 来源信息form */
  const sourceTypeForm = useMemo(
    () =>
      createForm<Record<string, any>>({
        readPretty: isDetail,
        effects() {
          onFieldValueChange('sourceType', (field, form) => {
            const { value } = field;
            if (value === 2) {
              form.reset(disabledFiledPath);
              form.setFieldState(disabledFiledPath, {
                disabled: true,
              });
            }
            if (value === 3) {
              form.reset(disabledFiledPath);
              form.setFieldState(disabledFiledPath, {
                disabled: false,
              });
            }
          });
        },
      }),
    [],
  );

  /** 新建因子集合字段 */
  const [dicts, setDicts] = useState<FactorAddTabsDicts>({
    cequivalentUnitZ: [],
    // 氢氟碳化物（HFCs）
    HFCsEnum: [],
    // 全氟化碳（PFCs）
    PFCseNUM: [],
    unitM: [],
    sourceLevel: [],
    reportCountries: [],
  });

  /** 表格Schema */
  const [tableSchema, setTableSchema] = useState<ISchema>();

  /** 选择排放源 */
  const [modelVisBle, changeModelVisBle] = useState<boolean>(false);

  /**
   * 新增因子初始化表格
   */
  const initAddTable = async () => {
    const { data } = await getFactorTableListGas();
    const initAddGasData = data.data.gasData;
    factorForm.setValuesIn('array', initAddGasData);
  };

  /**
   * 通过接口设置下拉需要的dataSource
   */
  const initDicts = async () => {
    const { data: unitMData } = await getListDictTypeAndDataByType({
      dictType: 'factorUnitM',
    });

    await apiMnumListALLByDictTypeBatch({
      dictTypes: `PFCseNUM,HFCsEnum,cequivalentUnitZ,factorUnitZ,methaneUnitZ,nitrousUnitZ,hydrofluorocarbonUnitZ,perfluorocarbonUnitZ,sulfurUnitZ,nitrogenUnitZ,sourceLevel,reportCountries,documentType,cequivalentUnitZ`,
    }).then(({ data }) => {
      const dictsData: FactorAddTabsDicts = {
        cequivalentUnitZ: data.data.cequivalentUnitZ,
        HFCsEnum: data.data.HFCsEnum,
        PFCseNUM: data.data.PFCseNUM,
        sourceLevel: data.data.sourceLevel,
        reportCountries: data.data.reportCountries,
        unitM: unitMData.data,
        ...data.data,
      };

      setDicts(dictsData);

      // setDicts(dictsData);
      setTableSchema(factorBasicTableSchema(dictsData));
    });
  };

  /**
   * 切换tabs
   * @param activeKey 当前切换的key
   */
  const changeTabs = (activeKey: string) => {
    if (activeKey === 'sourceInfo') {
      sourceTypeForm.setFieldState('sourceLevel', {
        dataSource: dicts?.sourceLevel?.map(dict => {
          return { label: dict.dictLabel, value: dict.dictValue };
        }),
      });
      sourceTypeForm.setFieldState('countries', {
        dataSource: dicts?.reportCountries?.map(dict => {
          return { label: dict.dictLabel, value: dict.dictValue };
        }),
      });

      sourceTypeForm.setFieldState('documentType', {
        dataSource: dicts?.documentType?.map(dict => {
          return { label: dict.dictLabel, value: dict.dictValue };
        }),
      });

      if (sourceTypeForm.getValuesIn('sourceType') === 2) {
        sourceTypeForm.setFieldState(disabledFiledPath, {
          disabled: true,
        });
      }
    }
  };

  /** 主动获取表单的输入值 */
  const getFormValues = async () => {
    const factorInfoFormValues = await factorForm.submit<
      Omit<SubFactorTabsValues, 'itemFactorSourceDto'>
    >();
    const sourceInfoFormValues =
      await sourceTypeForm.submit<SourceInfoSubFormValues>();

    return {
      ...factorInfoFormValues,
      sourceType: sourceInfoFormValues.sourceType || 2,
      itemFactorSourceDto: sourceInfoFormValues,
      id: urlParams?.id,
    };
  };

  /** 选择来源 */
  const selectSource = (sourceSelectData: AddFactorSource[]) => {
    sourceTypeForm.setFieldState('sourceType', {
      value: 2,
    });
    sourceTypeForm.setValues({
      ...sourceSelectData[0],
      fileList: sourceSelectData[0]?.sourceFileList.map(fileData => {
        return {
          ...fileData,
          uid: uniqueId(),
        };
      }),
    });
    changeModelVisBle(false);
  };

  useImperativeHandle(ref, () => ({
    getFormValues,
    subStatus: urlParams?.status,
  }));

  /**
   * 初始化因子的详情
   * @param factorApiInfo 接口返回的因子详情
   */
  const initDetailFactor = (factorApiInfo: SubFactorTabsApiValues) => {
    const { carbonFactorGas } = factorApiInfo;
    const initFactorInfo: SubFactorTabsValues = {
      ...factorApiInfo,
      // @ts-ignore
      array: carbonFactorGas.map(gas => {
        return {
          ...gas,
          co2eValue: gas?.co2eValue || '',
          activeUnit:
            gas?.factorUnit || gas?.factorUnitM
              ? {
                  numerator: gas?.factorUnit,
                  denominator: gas?.factorUnitM?.split(','),
                }
              : '',
          co2eUnit:
            gas?.co2eFactorUnit || gas?.co2eFactorUnitm
              ? {
                  numerator: gas?.co2eFactorUnit,
                  denominator: gas?.co2eFactorUnitm?.split(','),
                }
              : '',
        };
      }),
    };
    factorForm.setValues(omit(initFactorInfo, ['itemFactorSourceDto']));
    sourceTypeForm.setValues(
      initFactorInfo.itemFactorSourceDto
        ? {
            ...initFactorInfo.itemFactorSourceDto,
            sourceType: factorApiInfo.sourceType,
            fileList: initFactorInfo?.itemFactorSourceDto?.fileList?.map(
              fileInfo => {
                return {
                  url: fileInfo.sourceUrl,
                  uid: fileInfo.sourceId || uniqueId(),
                  name: fileInfo.sourceUrlName,
                };
              },
            ),
          }
        : { sourceType: initFactorInfo?.sourceType || 2 },
    );
  };

  const init = async () => {
    await initDicts();
    await initAddTable();

    if (urlParams?.id && getFactorInfo) {
      const { data } = await getFactorInfo({ id: urlParams.id });
      initDetailFactor(data.data);
    }
  };

  useEffect(() => {
    init();
  }, []);
  return (
    <div className='factorAddTabsMain'>
      <Tabs
        defaultActiveKey='factorInfo'
        style={{ marginBottom: 0 }}
        items={[
          {
            label: `因子信息`,
            key: 'factorInfo',
            children: (
              <Form form={factorForm} previewTextPlaceholder='-'>
                <FormLayout layout='vertical'>
                  <SchemaField schema={factorBasicInfoSchema()} />
                  <div className='factorTableTitle'>
                    因子列表（至少填写其一）
                  </div>
                  <SchemaField schema={tableSchema} />
                  <div className='factorTableTitle'>其他数值</div>
                  <SchemaField schema={factorBasicOtherDataSchema()} />
                </FormLayout>
              </Form>
            ),
          },
          {
            label: `来源信息`,
            key: 'sourceInfo',
            children: (
              <Form form={sourceTypeForm} previewTextPlaceholder='-'>
                <FormProvider form={sourceTypeForm}>
                  <FormConsumer>
                    {_form => {
                      return (
                        <div className='selectSourceBtn'>
                          {_form.values.sourceType === 2 && !isDetail && (
                            <>
                              <Button
                                type='primary'
                                onClick={() => {
                                  changeModelVisBle(true);
                                }}
                              >
                                选择来源
                              </Button>
                            </>
                          )}
                        </div>
                      );
                    }}
                  </FormConsumer>
                </FormProvider>
                <FormLayout layout='vertical'>
                  <SchemaField schema={factoSourceDataSchema()} />
                </FormLayout>
              </Form>
            ),
          },
        ]}
        onChange={changeTabs}
      />
      <EmissionModel
        visible={modelVisBle}
        currentLabel={ModalLabel.source}
        onCancel={() => {
          changeModelVisBle(false);
        }}
        onConfime={() => {}}
        onConfimeRow={selectSource}
      />
    </div>
  );
});
