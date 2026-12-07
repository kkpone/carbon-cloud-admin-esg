/* eslint-disable @typescript-eslint/no-unused-vars */
/*
 * @@description:展示、编辑、新增因子 组织因子复制、详情
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-09-01 13:09:36
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-21 18:37:35
 */

import type { Form as FormilyForm } from '@formily/core';
import VerifyUtils, { PersonKeys, Toast } from '@utils/verifty';
import {
  Form,
  Button,
  Table,
  Row,
  Tabs,
  FormProps,
  Input,
  Spin,
  Select,
} from 'antd';
import { PaginationProps } from 'antd/lib/pagination';
import { ColumnsType } from 'antd/lib/table/Table';
import moment from 'dayjs';
import { compact, concat, head, initial, last, tail } from 'lodash-es';
import { FC, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { apiListRelation } from '@/api/api';
import CheckTable from '@/components/CheckTable';
import { FormActions } from '@/components/FormActions';
import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import { FromItemProps } from '@/components/FormUtil/type';
import { formPropsInit } from '@/components/FormUtil/util';
import { RouteMaps } from '@/router';
import useSyncCallback from '@/utils/useSyncCallback';
import { SearchFormItem } from '@/views/components/SearchForm';
import EmissionModel, {
  ModalLabel,
} from '@/views/emission/library/component/modal';
import { useIndexColumn } from '@/views/emission/utils/columns';
import { EmissionFactor } from '@/views/greenMeeting/service';

import {
  factorInfoFormItemFn,
  factorInfoFormulaItemFn,
  factorInfoNumberItemFn,
  MenuListType,
  otherInfoFormItemFn,
  relevanceColumns,
  relevanceModalColumns,
  relevanceModalForm,
  sourceInfoFormItemFn,
} from '../EmissionMineFactorDetail/columns';
import { CollapseLabel } from '../EmissionMineFactorDetail/components/CollapseLabel';
import { FormLabelItemInfo } from '../EmissionMineFactorDetail/components/CollapseLabel/type';
import { CycleYear } from '../EmissionMineFactorDetail/components/CycleYear';
import { apiListGas } from '../EmissionMineFactorDetail/service';
import style from '../index.module.less';
import {
  ColUmsType,
  apiMnumListALLByDictTypeBatch,
  apiListALLByDictTypeData,
  apiMarkQuery,
  apiMarkAdd,
} from '../service';
import { checkSubmitFactorInfo, factorPublishYear } from '../utils';
import {
  AddFactorSource,
  CarbonFactorFormula,
  Dicts,
  FactorInfoForms,
  Factors,
  UploadFiles,
} from '../utils/index-type';

const EmissionFactors: FC = () => {
  const [form] = Form.useForm();
  const history = useHistory();
  /** 弹窗页数 */
  const [page, setPage] = useState<{
    page: number;
    size: number;
    dataTotal?: number;
  }>({
    page: 1,
    size: 5,
    dataTotal: 0,
  });
  const indexColumn = useIndexColumn((page?.page - 1) * page?.size);
  /** 关联因子列表 */
  const [factorList, setFactorList] = useState<Factors[]>([]);

  const [sourceId, setSourceId] = useState<number | undefined>();
  /** 字典 */
  const [menuList, setMenuList] = useState<MenuListType>({
    factorDataType: [],
    documentType: [],
    carrierTypes: [],
    sourceLevel: [],
    placeOfPublication: [],
    reportCountries: [],
    reportArea: [],
    firstClassify: [],
    sourceType: [],
    secondClassify: [],
    sourceLanguage: [],
    formulaChance: [],
    HFCsEnum: [],
    PFCseNUM: [],
    cequivalentUnitZ: [],
    business: [],
    factorLabel: [],
    source_project: [],
    gwpVersion: [],
    industry: [],
    boundary: [],
  });
  /** 适用行业id */
  const [businessIds, setBusinessIds] = useState<React.Key[]>();
  /** 因子标签id */
  const [factorLableIds, setFactorLabelIds] = useState<React.Key[]>([]);
  /** 适用行业标签 */
  const [bussinessLabelArr, setBussinessLabelArr] = useState<string[]>();

  // const [fileList, setFileList] = useState<UploadFiles[]>([]);

  /** 因子标签标签 */
  const [factorLabel, setFactorLabel] = useState<string[]>();
  /** 页面类型 */
  const [pageType, setPageType] = useState<'edit' | 'add' | 'detail'>('add');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const searchs = new URLSearchParams(window.location.search);
  const editId = searchs.get('id') || '';
  const companyName = searchs.get('companyName') || '';
  const companyNum = searchs.get('companyNum') || '';
  const [modelVisBle, setModelVisBle] = useState<boolean>(false);
  const [modelContType, setModelContType] = useState<ModalLabel>(
    ModalLabel.business,
  );
  const [modalSearchParams, setModalSearchParams] = useState({
    name: '',
    source: '',
    institution: '',
  });
  // 数值类
  const [numberFactorDatas, setNumberFactorDatas] = useState<ColUmsType[]>([]);
  // 因子单位
  const [factorUnitCascader, setFactorUnitCascader] = useState<ColUmsType[]>(
    [],
  );

  /** 公式类 */
  const [formulaFactorDatas, setFormulaFactorDatas] = useState<
    CarbonFactorFormula[] | any
  >([]);
  // 关联排放因子
  const [visible, setVisible] = useState<boolean>(false);
  // 所有的表单字段
  const [dataValue, setDataValue] = useState<Partial<FactorInfoForms>>();
  const [factorType, setFactorType] = useState<string>('1');
  const [sourceFileList, setSourceFileList] = useState<UploadFiles[]>([]);
  const [collapseLabelFormValue, setCollapseLabelFormValue] = useState<{
    carbonFactorLabelList: FormLabelItemInfo[];
  }>({
    carbonFactorLabelList: [],
  });
  const collapseLabelRef = useRef<FormilyForm>(null);

  const [tableData, setTableData] = useState([]);
  const formProps: FormProps = {
    ...formPropsInit(),
    form,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  /** id=>label适用行业和因子标签 */
  const idToLabel = (dicArr: Dicts[], idString: React.Key[] | string) => {
    const labels = dicArr.filter(item => idString?.includes(item.dictValue));

    return labels.map(item => item.dictLabel);
  };
  /** 获取关联因子 */
  const getListRelation = async () => {
    return apiListRelation({
      ...modalSearchParams,
      id: history.location.pathname.includes('myemission/edit')
        ? dataValue?.factorId
        : editId,
      pageNum: page.page,
      pageSize: page.size,
    }).then(async ({ data }) => {
      setTableData(data.rows);
      setPage({ ...page, dataTotal: data.total });
    });
  };
  const syncgetListRelation = useSyncCallback(getListRelation);

  /** 适用行业 */
  const renderBusiness = () => {
    return (
      <div style={{ display: 'flex' }}>
        <Input
          disabled
          value={bussinessLabelArr}
          style={{ marginRight: pageType !== 'detail' ? 20 : 0 }}
        />
        <Button
          onClick={() => {
            setModelContType(ModalLabel.business);
            setModelVisBle(true);
          }}
        >
          选择行业
        </Button>
      </div>
    );
  };
  /** 因子标签 */
  const renderFactorLabel = () => {
    return (
      <div style={{ display: 'flex' }}>
        <Input
          value={factorLabel}
          disabled
          style={{ marginRight: pageType !== 'detail' ? 20 : 0 }}
        />
        <Button
          onClick={() => {
            setModelContType(ModalLabel.factorLabel);
            setModelVisBle(true);
          }}
        >
          选择范围
        </Button>
      </div>
    );
  };
  const renderCollapseLabel = () => {
    return (
      <CollapseLabel
        ref={collapseLabelRef}
        readPretty={pageType === 'detail'}
        formValue={collapseLabelFormValue}
      />
    );
  };

  /** 关联因子 */
  const renderRelevanceFectorTable = () => {
    /** 关联因子弹窗tabel colums */
    const columnsList: ColumnsType<EmissionFactor> = relevanceModalColumns({
      indexColumn,
    });
    /** 关联因子外面的tabel colums */
    let factorColumns: ColumnsType<EmissionFactor> = relevanceColumns;
    /** 关联因子弹窗form表单 */
    const formList: SearchFormItem[] = relevanceModalForm;
    const onHandleOk = (list: []) => {
      setFactorList(list);
    };
    const tableOnChange = (pages: PaginationProps) => {
      setPage({
        page: pages.current || 1,
        size: pages.pageSize || 5,
        dataTotal: pages.total,
      });
      syncgetListRelation();
    };
    const onSearch = (params: any) => {
      setPage({
        ...page,
        page: 1,
      });
      setModalSearchParams(params);
      syncgetListRelation();
    };
    if (
      !history.location.pathname.includes(RouteMaps.myFactorsDetail) &&
      !history.location.pathname.includes(RouteMaps.factorExamine) &&
      !history.location.pathname.includes(RouteMaps.factorOrganizationDetail) &&
      !history.location.pathname.includes(RouteMaps.factorLibraryDetail) &&
      pageType !== 'detail'
    ) {
      factorColumns = [
        ...factorColumns,
        {
          title: '操作',
          dataIndex: 'opreation',
          render: (_, record) => {
            return (
              <Button
                type='link'
                onClick={() => {
                  const index = factorList.findIndex(
                    item => item.id === record?.id || 0,
                  );

                  factorList.splice(index, 1);
                  setFactorList([...factorList]);
                }}
              >
                删除
              </Button>
            );
          },
        },
      ];
    }

    return (
      <>
        <Row gutter={24} justify='end'>
          {pageType !== 'detail' ? (
            <Button
              onClick={() => {
                // syncgetListRelation();
                setVisible(true);
              }}
              style={{
                position: 'relative',
                top: '-32px',
                right: '10px',
              }}
            >
              新增
            </Button>
          ) : (
            ''
          )}
        </Row>
        <Table
          bordered
          dataSource={factorList}
          // @ts-ignore
          columns={factorColumns}
          pagination={false}
        />
        <CheckTable
          columsData={columnsList}
          dataSource={tableData}
          outList={factorList}
          page={page}
          closeModel={() => setVisible(false)}
          visible={visible}
          formList={formList}
          onHandleOk={onHandleOk}
          tableOnChange={tableOnChange}
          onSearch={onSearch}
        />
      </>
    );
  };

  /** 因子信息From表单*/
  const [factorInfoFormItem, setFactorInfoFormItem] = useState<
    FromItemProps<any>[]
  >([]);

  useEffect(() => {
    const getFactorInfoFormItem = async () => {
      const factorInfoFormItemCb = await factorInfoFormItemFn({
        menuList,
        setFactorType,
        form,
        canEdit: pageType === 'detail',
        isAdd: true,
        applyYearCustom: () => (
          <CycleYear
            startTime={form.getFieldValue('applyYear')}
            endTime={form.getFieldValue('applyYearEnd')}
            onChangeStartValue={value => {
              form.setFieldsValue({
                applyYear: value,
              });
            }}
            onChangeEndValue={value => {
              form.setFieldsValue({
                applyYearEnd: value,
              });
            }}
          />
        ),
      });
      setFactorInfoFormItem(factorInfoFormItemCb);
    };
    getFactorInfoFormItem();
  }, []);
  /** 因子信息Tabek数值类计算表单*/
  const factorInfoNumberItem = factorInfoNumberItemFn({
    menuList,
    numberFactorDatas,
    setNumberFactorDatas,
    factorUnitCascader,
    canEdit: pageType === 'detail',
  });
  /** 因子信息Tabek公式计算表单*/
  const factorInfoFormulaItem = factorInfoFormulaItemFn({
    menuList,
    form,
    formulaFactorDatas,
    setFormulaFactorDatas,
    canEdit: pageType === 'detail',
  });

  /** 来源信息From表单*/
  const sourceInfoFormItem = sourceInfoFormItemFn({
    menuList,
    sourceFileList,
    history,
    documentType: '',
  });
  /** 其他信息From表单*/
  const otherInfoFormItem = otherInfoFormItemFn({
    menuList,
    form,
    renderBusiness,
    renderFactorLabel,
    renderRelevanceFectorTable,
    canEdit: pageType === 'detail',
    renderCollapseLabel,
  });

  /** 因子信息DOM渲染*/
  const renderFactorInfo = () => (
    <>
      <FormItemUtil
        antdFormProps={formProps}
        formItems={factorInfoFormItem}
        paddRight={50}
      />
      <FormItemUtil
        antdFormProps={formProps}
        formItems={
          factorType === '1' ? factorInfoNumberItem : factorInfoFormulaItem
        }
        paddRight={50}
      />
    </>
  );
  /** 来源信息DOM渲染*/
  const renderSourceInfo = () => (
    <div className={style.sourceBox}>
      {pageType !== 'detail' ? (
        <Button
          style={{ marginRight: 50 }}
          onClick={() => {
            setModelContType(ModalLabel.source);
            setModelVisBle(true);
          }}
        >
          选择来源
        </Button>
      ) : (
        ''
      )}
      <FormItemUtil
        antdFormProps={formProps}
        formItems={sourceInfoFormItem}
        paddRight={50}
      />
    </div>
  );
  /** 其他信息DOM渲染*/
  const renderOtherInfo = () => (
    <FormItemUtil
      antdFormProps={formProps}
      formItems={otherInfoFormItem}
      paddRight={50}
    />
  );

  /** tab页签DOM渲染 */
  const renderTabs = () => {
    const items = [
      {
        label: `因子信息`,
        key: 'factorInfo',

        children: isLoading ? (
          <Spin className={style.spin} size='large' />
        ) : (
          renderFactorInfo()
        ),
      },
      {
        label: `来源信息`,
        key: 'sourceInfo',
        children: renderSourceInfo(),
      },
      {
        label: `标签信息`,
        key: 'otherInfo',
        children: renderOtherInfo(),
      },
    ];
    return (
      <Tabs
        defaultActiveKey='factorInfo'
        style={{ marginBottom: 32 }}
        items={items}
      />
    );
  };
  /** 获取因子详情 */
  const getFactorDetail = async () => {
    apiMarkQuery({ id: editId }, history.location.pathname).then(({ data }) => {
      const gasData = data.data?.gasData || [];
      setNumberFactorDatas(compact(concat(last(gasData), initial(gasData))));

      setFormulaFactorDatas(data.data?.formulaData);
      setCollapseLabelFormValue({
        carbonFactorLabelList: data.data?.carbonFactorLabelList?.map(item => ({
          ...item,
          transportFuel: compact(item.transportFuel?.split(',')),
          transportTool: compact(item.transportTool?.split(',')),
          discardType: compact(
            (item as unknown as { discardType?: string }).discardType?.split(
              ',',
            ),
          ),
          ghgType: compact(
            (item as unknown as { ghgTypeList?: string[] }).ghgTypeList?.map(
              type => type.split(','),
            ),
          ),
        })),
      });
      const res = data.data;
      form.setFieldsValue({
        ...res,
        publishDate: res.publishDate && moment(res.publishDate, 'YYYY-MM-DD'),
        year: res.year && moment(res.year, 'YYYY'),
      });
      setDataValue(res);
      setFactorLabel(idToLabel(menuList.factorLabel, res.labelFactor));
      setBussinessLabelArr(idToLabel(menuList.business, res.business));
      setBusinessIds(res?.business?.split(','));
      setFactorLabelIds(res?.labelFactor?.split(','));
      setFactorList(res?.relationFactorList);
      setFactorType(res?.factorType);
      setIsLoading(false);
      apiListGas().then(({ data }) => {
        if (res?.factorType === '1') {
          setFormulaFactorDatas(data.data?.formulaData);
        } else {
          const gasData = data.data?.gasData || [];
          setNumberFactorDatas(
            compact(concat(last(gasData), initial(gasData))),
          );
        }
      });
    });
  };
  const SyncCallApiMarkQueryFn = useSyncCallback(getFactorDetail);
  // 表单字段获取 字典
  const apiMnumListALLByDictTypeBatchFn = async () => {
    const sourceType = [
      {
        dictLabel: '公开',
        dictValue: '1',
      },
      {
        dictLabel: '自研',
        dictValue: '2',
      },
    ];
    history.location.pathname === RouteMaps.mineFactorAdd || setIsLoading(true);
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `sourceLanguage,factorDataType,reportArea,sourceLevel,factorUnitM,source_project,factorUnitZ,PFCseNUM,HFCsEnum,business,factorLabel,reportCountries,methaneUnitZ,nitrousUnitZ,hydrofluorocarbonUnitZ,perfluorocarbonUnitZ,sulfurUnitZ,nitrogenUnitZ,cequivalentUnitZ,firstClassify,placeOfPublication,formulaChance,documentType,carrierTypes,formulaUnitZ,formulaUnitM,forestryUnitZ,forestryUnitM,co2eFormulaUnitZ,co2eForestryUnitZ,transportationKMZ,transportationKMM,co2eTransportationKMZ,transportationTKMZ,transportationTKMM,co2eTransportationTKMZ,secondClassify,gwpVersion`,
    }).then(({ data }) => {
      // @ts-ignore
      setMenuList({ ...data.data, sourceType });
      if (history.location.search) {
        SyncCallApiMarkQueryFn();
      } else {
        form.setFieldsValue({ factorType: '1' });
        setIsLoading(false);
      }
    });
  };
  // 单位联级
  const apiListALLByDictTypeDataFn = async () => {
    await apiListALLByDictTypeData({ dictType: 'factorUnitM' }).then(
      ({ data }) => {
        setFactorUnitCascader(data.data);
      },
    );
  };
  useEffect(() => {
    if (history.location.pathname === RouteMaps.mineFactorAdd) {
      setPageType('add');
      apiListGas().then(({ data }) => {
        setFormulaFactorDatas(data.data?.formulaData);
        const gasData = data.data?.gasData || [];
        setNumberFactorDatas(compact(concat(last(gasData), initial(gasData))));
      });
    } else if (
      history.location.pathname === RouteMaps.mineFactorEdit ||
      history.location.pathname === RouteMaps.emissionsFactorEdit
    ) {
      setPageType('edit');
    } else if (
      history.location.pathname === RouteMaps.emissionsFactorDetail ||
      history.location.pathname === RouteMaps.mineFactorDetail
    ) {
      setPageType('detail');
    }
    apiMnumListALLByDictTypeBatchFn();
    apiListALLByDictTypeDataFn();
  }, []);

  return (
    <div className={style.emissionFactorBox}>
      {companyName && (
        <div className={style.companyInfo}>
          <Form
            initialValues={{ companyName, companyNum }}
            layout='inline'
            size='middle'
          >
            <Form.Item label='发布组织' name='companyName'>
              <Input disabled />
            </Form.Item>
            <Form.Item label='组织编码' name='companyNum'>
              <Input disabled />
            </Form.Item>
          </Form>
        </div>
      )}
      {renderTabs()}

      <FormActions
        buttons={
          pageType === 'add' || pageType === 'edit'
            ? [
                {
                  type: 'primary',
                  title: '提交',
                  onClick: async () => {
                    const collapseLabelData =
                      await collapseLabelRef.current?.submit<{
                        carbonFactorLabelList: FormLabelItemInfo[];
                      }>();
                    const carbonFactorLabelList =
                      collapseLabelData?.carbonFactorLabelList?.map(item => {
                        return {
                          ...item,
                          transportFuel: item.transportFuel?.join(','),
                          transportTool: item.transportTool?.join(','),
                          discardType: (
                            item as unknown as { discardType?: string[] }
                          ).discardType?.join(','),
                          ghgType: (
                            item as unknown as { ghgType: [string, string][] }
                          ).ghgType
                            ?.map(([, ghgType]) => ghgType)
                            .join(','),
                        };
                      });
                    // 排放因子编辑，我的因子新增，编辑
                    return form
                      .validateFields()
                      .then(async values => {
                        // if (!/^(\d|[a-zA-Z])+$/.test(values.factorSourceId)) {
                        //   Toast('error', '因子ID只能为字母和数字');
                        //   return;
                        // }
                        const allValues: FactorInfoForms = {
                          ...dataValue,
                          ...values,
                          sourceProject: values.sourceProject
                            ? values.sourceProject.join(',')
                            : '',
                          sourceId,
                        };
                        let obj: Partial<FactorInfoForms> = {
                          ...allValues,
                          year: moment(allValues.year).format('YYYY'),
                          publishDate: allValues?.publishDate
                            ? moment(allValues.publishDate).format('YYYY-MM-DD')
                            : '',
                          multipartFileList: [],
                          relationFactorList: factorList,
                        };

                        if (allValues.factorType === '2') {
                          // 公式
                          const keyObj = [
                            'fossilFormulaData',
                            'forestryFormulaData',
                            'transportationKMFormulaData',
                            'transportationTKMFormulaData',
                          ];
                          const formulaData =
                            formulaFactorDatas[
                              keyObj[form.getFieldValue('formula') - 1]
                            ];
                          obj = {
                            ...obj,
                            carbonFactorFormula:
                              formulaData.carbonFactorFormula,
                            carbonFactorGas: formulaData.carbonFactorGas,
                          };

                          const culContent = formulaData.carbonFactorGas.some(
                            (item: any) => {
                              if (!item.activeUnit) {
                                return false;
                              }
                              if (!item.factorUnit) {
                                return false;
                              }
                              if (!item.factorUnitM) {
                                return false;
                              }
                              if (!(Number(item.factorValue) > 0)) {
                                return false;
                              }
                              return true;
                            },
                          );
                          if (!culContent) {
                            return Toast('error', '因子计算参数未填写完整');
                          }
                        } else {
                          // 数值
                          obj.carbonFactorGas = compact(
                            concat(
                              tail(numberFactorDatas),
                              head(numberFactorDatas),
                            ),
                          );

                          const mustChooseCarbonFactorGas =
                            obj.carbonFactorGas?.[7];

                          if (
                            mustChooseCarbonFactorGas &&
                            (!mustChooseCarbonFactorGas?.activeUnit ||
                              !mustChooseCarbonFactorGas?.factorUnit ||
                              !mustChooseCarbonFactorGas.factorUnitM ||
                              !mustChooseCarbonFactorGas.factorValue)
                          ) {
                            Toast('error', '二氧化碳当量（CO₂e）数据不完整');
                            return false;
                          }
                        }
                        if (!checkSubmitFactorInfo(allValues)) return;
                        apiMarkAdd(
                          {
                            ...obj,
                            carbonFactorLabelList,
                            sourceFileList: [...sourceFileList],
                          },
                          history.location.pathname,
                          editId,
                        ).then(({ data }) => {
                          VerifyUtils.ToastText(
                            data.code as PersonKeys,
                            data.msg,
                          );
                          if (data.code === 200) {
                            history.go(-1);
                          }
                        });
                      })
                      .catch(
                        (error: { errorFields?: { errors: string[] }[] }) => {
                          if (
                            error?.errorFields &&
                            error?.errorFields.length > 0
                          ) {
                            form.isFieldValidating('applyYear');
                            const warnText = error?.errorFields
                              .map(errField => errField.errors[0])
                              .join(',');
                            Toast('warn', warnText);
                          }
                        },
                      );
                  },
                },
                {
                  title: '返回',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
            : [
                {
                  title: '返回',
                  onClick: async () => {
                    history.go(-1);
                  },
                },
              ]
        }
      />
      {modelVisBle && (
        <EmissionModel
          visible={modelVisBle}
          selectKeys={
            modelContType === 'business'
              ? businessIds
              : modelContType === 'factorLabel'
              ? factorLableIds
              : []
          }
          onCancel={() => {
            setModelVisBle(false);
          }}
          onConfime={(value: React.Key[]) => {
            if (modelContType === ModalLabel.factorLabel) {
              setFactorLabelIds(value);
              setFactorLabel(idToLabel(menuList.factorLabel, value));
              form.setFieldsValue({
                ...form.getFieldsValue(true),
                labelFactor: value.toString(),
              });
            } else if (modelContType === ModalLabel.business) {
              if (menuList.business) {
                setBussinessLabelArr(idToLabel(menuList.business, value));
              }
              setBusinessIds(value);
              form.setFieldsValue({
                ...form.getFieldsValue(true),
                business: value.toString(),
              });
            }
            setModelVisBle(false);
          }}
          onConfimeRow={(value: AddFactorSource[]) => {
            if (!value.length) return;
            delete value[0]?.sourceProject;

            form.setFieldsValue({
              ...form.getFieldsValue(true),
              ...value[0],
              year: moment(value[0]?.year),
              publishDate:
                value[0]?.publishDate && moment(value[0]?.publishDate),
              sourceId: value[0].id,
            });
            setSourceId(value[0].id);
            setModelVisBle(false);
          }}
          currentLabel={modelContType}
        />
      )}
    </div>
  );
};

export default EmissionFactors;
