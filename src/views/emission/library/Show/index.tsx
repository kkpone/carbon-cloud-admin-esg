/*
 * @@description:展示、编辑、新增因子 组织因子复制、详情
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-09-01 13:09:36
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-15 18:23:43
 */

import VerifyUtils, { PersonKeys, Toast } from '@utils/verifty';
import { Form, Button, Table, message, Row } from 'antd';
import { ColumnsType } from 'antd/lib/table/Table';
import classNames from 'classnames';
import moment from 'dayjs';
import {
  cloneDeep,
  compact,
  concat,
  head,
  initial,
  last,
  tail,
} from 'lodash-es';
import { FC, useEffect, useState, useMemo, useRef } from 'react';
import { useHistory } from 'react-router-dom';

import {
  apiListRelation,
  // listALLByDictTypeBatch,
  listALLByDictTypeData,
} from '@/api/api';
import CheckTable from '@/components/CheckTable';
import { FormActions } from '@/components/FormActions';
import {
  CardTabsBase,
  CardTabsBaseProps,
} from '@/components/Tabs/CardTabsBase';
import { RouteMaps } from '@/router';
import useSyncCallback from '@/utils/useSyncCallback';
import { SearchFormItem } from '@/views/components/SearchForm';
import EmissionModel, {
  ModalLabel,
} from '@/views/emission/library/component/modal';
import { useIndexColumn } from '@/views/emission/utils/columns';
import { EmissionFactor } from '@/views/greenMeeting/service';

import style from '../../index.module.less';
import {
  apiSourceList,
  ColUmsType,
  apiMnumListALLByDictTypeBatch,
  apiMarkAdd,
  apiMarkQuery,
  apiMarkEdit,
  apiListALLByDictTypeData,
} from '../../service';
import { checkSubmitFactorInfo, useNumberTypeColumn } from '../../utils';
import {
  companyInfoForm,
  useBaseFormJson,
  useFactorDataFormJson,
  useFormulaColumns,
  useSourceFormJson,
} from '../../utils/columns';
import { useRenderFormItems } from '../../utils/formItems';
import {
  AddFactorSource,
  CarbonFactorFormula,
  EmissionFactorMenu,
  FactorInfoForms,
  FormulaData1,
  GasDatum,
  UploadFiles,
} from '../../utils/index-type';
import Rating from '../component/Rating';
import Examine from '../component/examine';

const EmissionFactors: FC = () => {
  const [fileList, setFileList] = useState<UploadFiles[]>([]);
  const history = useHistory();
  // 所有的表单字段
  const [dataValue, changeDataValue] = useState<Partial<FactorInfoForms>>();
  const [modelVisBle, changeModelVisBle] = useState<boolean>(false);
  const [currentLableIds, changeCurrentLableIds] = useState<string[]>();
  const searchs = new URLSearchParams(window.location.search);
  const editId = searchs.get('id') || '';
  const companyName = searchs.get('companyName') || '';
  const companyNum = searchs.get('companyNum') || '';
  // 判断当前的标签
  const [currentLabel, changeCurrentLabel] = useState<ModalLabel>();
  // 获取枚举值
  const [menuList, getMenuList] = useState<EmissionFactorMenu>({});

  const [cascaderOptions, getCascaderOptions] = useState([]);
  // 数值类
  const [numberFactorDatas, setNumberFactorDatas] = useState<ColUmsType[]>([]);
  // 计算参数
  const [formulaFactorDatas, setFormulaFactorDatas] = useState<
    CarbonFactorFormula[]
  >([]);

  // 计算结果
  const [formulaResult, setFormulaResult] = useState<GasDatum[]>([]);

  // 通用行业
  const [businessLableArr, getBussinessLabelArr] = useState<string[]>([]);
  const [factorLableArr, getFactorLabelArr] = useState<string[]>([]);
  // 审核 相关数据
  const examineData = useMemo(() => dataValue?.auditInfo, [dataValue]);
  // 关联排放因子
  const [visible, setVisible] = useState<boolean>(false);
  // const [reportCountriesList, setReportCountriesList] = useState<any[]>([]);

  const [page, setPage] = useState<{
    page: number;
    size: number;
    dataTotal: number;
  }>({
    page: 1,
    size: 5,
    dataTotal: 0,
  });
  const [tableData, setTableData] = useState([]);
  const indexColumn = useIndexColumn<any>((page?.page - 1) * page?.size);
  const [modalSearchParams, setModalSearchParams] = useState({
    name: '',
  });
  const [factorList, setFactorList] = useState<any[]>([]);

  const [form] = Form.useForm();
  const culDisAbled = () => {
    return ['detail', 'examine', 'rating'].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };
  // 数值类表头
  const columns = useNumberTypeColumn<ColUmsType>({
    isDisabled: culDisAbled(),
    menuList,
    cascaderOptions,
    setValues: v => setNumberFactorDatas(v),
  });
  // 计算表头
  const formulaColums = useFormulaColumns({
    dataValue,
    setValues: v => setFormulaFactorDatas(v),
    setValues2: v => setFormulaResult(v),
  });
  // 计算结果表头
  const ResultColums = useNumberTypeColumn<GasDatum>({
    type: 'result',
    isDisabled: culDisAbled(),
    menuList,
    cascaderOptions,
    dataValue,
    setValues2: v => setFormulaFactorDatas(v),
    setValues: v => setFormulaResult(v),
  });

  // 基本信息
  const basicMsg = useBaseFormJson({ menuList, dataValue });

  // 因子数据
  const rightFormList = useFactorDataFormJson({
    form,
    menuList,
    dataValue,
  });
  // 来源信息
  const sourceItemFn = useSourceFormJson({
    fileList,
    menuList,
  });
  // 计算规则
  const [formulaData, setFormulaData] = useState<FormulaData1>();
  // 或取计算类和公式类计算参数
  const apiSourceListFn = async () => {
    return apiSourceList().then(async ({ data }) => {
      if (Number(data.code) === 200) {
        setFormulaData(data.data?.formulaData);
        // 数值类
        const gasData = data.data?.gasData || [];
        setNumberFactorDatas(compact(concat(last(gasData), initial(gasData))));
      }
    });
  };
  // const getDocList = async () => {
  //   listALLByDictTypeBatch({ dictTypes: 'reportCountries' }).then(res => {
  //     const reportCountries = res.data.data.reportCountries?.map(
  //       (item: any) => {
  //         return {
  //           label: item.dictLabel,
  //           value: String(item.dictValue),
  //           prop: item.dictValue,
  //         };
  //       },
  //     );
  //     // console.log(reportCountries);
  //     setReportCountriesList(reportCountries);
  //   });
  // };
  const getFactorList = async () => {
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
  const syncGetFactorList = useSyncCallback(getFactorList);
  // factorType 1 数值类 2 公式类  formula 1 化石 2 林业
  const cacheFormula = useRef<{ factorType?: number; formula?: number }>({
    factorType: undefined,
    formula: undefined,
  });
  // 编辑详细信息 查询数据
  const apiMarkQueryFn = async () => {
    if (editId)
      return apiMarkQuery({ id: editId }, history.location.pathname).then(
        async ({ data }) => {
          const resultData = data?.data;
          if (resultData) {
            const businessStr = resultData.business?.split(',');
            let labelFactorStr: string[] = [];

            if (resultData?.labelFactor) {
              labelFactorStr = resultData?.labelFactor?.split(',');
            }
            const businessArr: string[] = [];
            const labelFactorArr: string[] = [];
            menuList.business?.forEach(item => {
              if (businessStr?.indexOf(item.dictValue) >= 0) {
                businessArr.push(item.dictLabel);
              }
            });

            menuList.factorLabel?.forEach(item => {
              if (labelFactorStr.indexOf(item.dictValue) >= 0) {
                labelFactorArr.push(item.dictLabel);
              }
            });
            setFactorList(resultData.relationFactorList);
            getBussinessLabelArr([...businessArr]);
            getFactorLabelArr([...labelFactorArr]);
            setFileList([...(resultData.sourceFileList || [])]);
            const year = resultData.year && moment(resultData.year, 'YYYY');
            // 获取二级分类
            if (resultData?.firstClassify) {
              getSecondDicts({
                dictType: 'secondClassify',
                labelValue: resultData?.firstClassify,
              });
            }
            form.setFieldsValue({
              ...resultData,
              year,
              publishDate:
                resultData.publishDate &&
                moment(resultData.publishDate, 'YYYY-MM-DD'),
            });

            const gasData = resultData?.gasData || [];
            setNumberFactorDatas(
              compact(concat(last(gasData), initial(gasData))),
            );
            cacheFormula.current.factorType = +resultData.factorType;
            cacheFormula.current.formula = +resultData.formula;
            // 计算结果
            // 化石
            if (+resultData?.formula === 1) {
              setFormulaResult([
                ...(resultData?.formulaData?.fossilFormulaData
                  ?.carbonFactorGas || []),
              ]);
              // 计算参数
              setFormulaFactorDatas([
                ...(resultData?.formulaData?.fossilFormulaData
                  ?.carbonFactorFormula || []),
              ]);
            }
            // 林业
            if (+resultData?.formula === 2) {
              setFormulaResult([
                ...(resultData?.formulaData?.forestryFormulaData
                  ?.carbonFactorGas || []),
              ]);
              // 计算参数
              setFormulaFactorDatas([
                ...(resultData?.formulaData?.forestryFormulaData
                  ?.carbonFactorFormula || []),
              ]);
            }
            // 新增公式列表
            if (+resultData?.formula === 3) {
              setFormulaResult([
                ...(resultData?.formulaData?.transportationKMFormulaData
                  ?.carbonFactorGas || []),
              ]);
              // 计算参数
              setFormulaFactorDatas([
                ...(resultData?.formulaData?.transportationKMFormulaData
                  ?.carbonFactorFormula || []),
              ]);
            }
            if (+resultData?.formula === 4) {
              setFormulaResult([
                ...(resultData?.formulaData?.transportationTKMFormulaData
                  ?.carbonFactorGas || []),
              ]);
              // 计算参数
              setFormulaFactorDatas([
                ...(resultData?.formulaData?.transportationTKMFormulaData
                  ?.carbonFactorFormula || []),
              ]);
            }

            changeDataValue({
              ...resultData,
            });
          }
        },
      );
  };
  useEffect(() => {
    if (!dataValue) return;
    const { formula, factorType } = dataValue;
    if (!factorType || !formula) return;
    if (
      !editId ||
      (editId &&
        (cacheFormula.current.factorType !== +factorType ||
          cacheFormula.current.formula !== +formula))
    ) {
      cacheFormula.current.factorType = +factorType;
      cacheFormula.current.formula = +formula;
      // 新增公式列表
      if (+formula === 1) {
        // 化石
        setFormulaResult([
          ...cloneDeep(formulaData?.fossilFormulaData?.carbonFactorGas || []),
        ]);
        setFormulaFactorDatas(
          cloneDeep(formulaData?.fossilFormulaData?.carbonFactorFormula || []),
        );
      } else if (+formula === 2) {
        // 林业
        setFormulaResult([
          ...cloneDeep(formulaData?.forestryFormulaData?.carbonFactorGas || []),
        ]);
        setFormulaFactorDatas(
          cloneDeep(
            formulaData?.forestryFormulaData?.carbonFactorFormula || [],
          ),
        );
      } else if (+formula === 3) {
        // 公里
        setFormulaResult([
          ...cloneDeep(
            formulaData?.transportationKMFormulaData?.carbonFactorGas || [],
          ),
        ]);
        setFormulaFactorDatas(
          cloneDeep(
            formulaData?.transportationKMFormulaData?.carbonFactorFormula || [],
          ),
        );
      } else if (+formula === 4) {
        // 吨公里
        setFormulaResult([
          ...cloneDeep(
            formulaData?.transportationTKMFormulaData?.carbonFactorGas || [],
          ),
        ]);
        setFormulaFactorDatas(
          cloneDeep(
            formulaData?.transportationTKMFormulaData?.carbonFactorFormula ||
              [],
          ),
        );
      }
    }
  }, [dataValue?.formula, formulaData]);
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
  const SyncCallApiMarkQueryFn = useSyncCallback(apiMarkQueryFn);
  // 表单字段获取 字典
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `sourceLanguage,factorDataType,reportArea,sourceLevel,factorUnitM,factorUnitZ,PFCseNUM,HFCsEnum,business,factorLabel,reportCountries,methaneUnitZ,nitrousUnitZ,hydrofluorocarbonUnitZ,perfluorocarbonUnitZ,sulfurUnitZ,nitrogenUnitZ,cequivalentUnitZ,firstClassify,placeOfPublication,formulaChance,documentType,carrierTypes,formulaUnitZ,formulaUnitM,forestryUnitZ,forestryUnitM,co2eFormulaUnitZ,co2eForestryUnitZ,transportationKMZ,transportationKMM,co2eTransportationKMZ,transportationTKMZ,transportationTKMM,co2eTransportationTKMZ,gwpVersion`,
    }).then(({ data }) => {
      getMenuList({ ...data.data, sourceType });
      if (history.location.search) {
        SyncCallApiMarkQueryFn();
      } else {
        form.setFieldsValue({
          factorType: '1',
        });
        changeDataValue(s => ({
          ...s,
          ...form.getFieldsValue(true),
          factorType: '1',
        }));
      }
    });
  };
  // 单位联级
  const apiListALLByDictTypeDataFn = async () => {
    await apiListALLByDictTypeData({ dictType: 'factorUnitM' }).then(
      ({ data }) => {
        getCascaderOptions(data.data);
      },
    );
  };
  useEffect(() => {
    apiMnumListALLByDictTypeBatchFn();
    apiListALLByDictTypeDataFn();
    apiSourceListFn();
    // getDocList();
  }, []);
  // 弹窗取消的方法
  const modelCancelFn = () => {
    changeModelVisBle(false);
  };
  const modelConfirmeFn = (value: React.Key[]) => {
    if (currentLabel === ModalLabel.factorLabel) {
      const factorLabelArr: string[] = []; //
      if (menuList.factorLabel) {
        menuList.factorLabel.forEach(item => {
          if (value.indexOf(item.dictValue) >= 0) {
            factorLabelArr.push(item.dictLabel);
          }
        });
      }
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        labelFactor: value.toString(),
      });
      getFactorLabelArr([...factorLabelArr]);
    }
    if (currentLabel === ModalLabel.business) {
      const businessArr: string[] = []; //
      if (menuList.business) {
        menuList.business.forEach(item => {
          if (value.indexOf(item.dictValue) >= 0) {
            businessArr.push(item.dictLabel);
          }
        });
      }
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        business: value.toString(),
      });
      getBussinessLabelArr([...businessArr]);
    }
    changeModelVisBle(false);
    changeCurrentLableIds([]);
  };
  // 获取二级分类
  const getSecondDicts = (params: {
    dictType: string | number;
    labelValue: string | number;
  }) =>
    listALLByDictTypeData(params).then(({ data }) => {
      const d = data?.data;
      getMenuList({ ...menuList, secondClassify: d });
    });
  const onConfimeRowFn = (value: AddFactorSource[]) => {
    changeModelVisBle(false);
    changeCurrentLableIds([]);
    const res = value[0];
    if (res) {
      if (value[0].sourceFileList) {
        setFileList([...value[0].sourceFileList]);
      }
      form.setFieldsValue({
        ...form.getFieldsValue(),
        ...value[0],
        year: moment(value[0].year, 'YYYY'),
        publishDate: res.publishDate && moment(res.publishDate, 'YYYY-MM-DD'),
      });
    }
  };
  // 去除排放因子审核信息
  const rmExamine = () =>
    [
      RouteMaps.factorLibrary,
      RouteMaps.myFactorsAdd,
      RouteMaps.factorOrganization,
      RouteMaps.OrganizationFactorRating,
    ].some(item => history.location.pathname.includes(item));

  const renderFormItem = useRenderFormItems({
    onSelectChange(e, item) {
      // 因子类别、因子数据部分
      if (item.title === 'factorType') {
        changeDataValue(s => ({
          ...s,
          ...form.getFieldsValue(),
          factorType: e,
          formula: s?.formula ?? '1',
        }));
        if (!dataValue?.formula) {
          form.setFieldsValue({ formula: '1' });
        }
      }
      // 一级分类 -> 一级分类英文 二级分类
      if (item.title === 'firstClassify') {
        form.setFieldsValue({
          secondClassify: undefined,
          esecondClassify: undefined,
          efirstClassify: menuList?.firstClassify?.find(l => l.dictValue === e)
            ?.relatedValue,
        });
        getSecondDicts({
          dictType: 'secondClassify',
          labelValue: e as unknown as string,
        });
      }
      if (item.title === 'secondClassify') {
        form.setFieldsValue({
          esecondClassify: menuList?.secondClassify?.find(
            l => l.dictValue === e,
          )?.relatedValue,
        });
      }
      if (item.title === 'formula') {
        changeDataValue(s => ({
          ...s,
          formula: e as unknown as string,
        }));
      }
    },
    //  // 选择标签 、使用行业
    showModal: item => {
      if (item.modelLabel === 'business') {
        if (form.getFieldValue('business')) {
          changeCurrentLableIds(form.getFieldValue('business').split(','));
        } else {
          changeCurrentLableIds([]);
        }
      }
      if (item.modelLabel === ModalLabel.factorLabel) {
        if (form.getFieldValue('labelFactor')) {
          changeCurrentLableIds(form.getFieldValue('labelFactor').split(','));
        } else {
          changeCurrentLableIds([]);
        }
      }
      changeModelVisBle(true);
      changeCurrentLabel(item.modelLabel);
    },
    // 计算结果
    renderResultTable: () => {
      return (
        <Table
          bordered
          // @ts-ignore
          dataSource={formulaResult}
          columns={ResultColums}
          pagination={false}
        />
      );
    },
    // 关联因子
    renderRelevanceFectorTable: () => {
      // getDocList();
      const columsList = [
        ...indexColumn,
        {
          title: '名称',
          dataIndex: 'name',
          ellipsis: true,
        },
        {
          title: '规格/型号',
          dataIndex: 'specification',
          render: (t: string) => {
            return <>{t || '--'}</>;
          },
        },
        {
          title: '适用场景',
          dataIndex: 'description',
          ellipsis: true,
          render: (t: string) => {
            return <p>{t || '--'}</p>;
          },
        },
        {
          title: '因子数值',
          dataIndex: 'cValue',
          ellipsis: true,
        },
        {
          title: '单位',
          dataIndex: 'unit',
          ellipsis: true,
        },
        {
          title: '发布年份',
          dataIndex: 'year',
          ellipsis: true,
        },
        {
          title: '来源文件',
          dataIndex: 'source',
          ellipsis: true,
        },
        {
          title: '发布机构',
          dataIndex: 'institution',
        },
        {
          title: '发布国家/组织',
          dataIndex: 'countries',
        },
      ];
      const formList: SearchFormItem[] = [
        {
          name: 'name',
          placeholder: '因子名称',
          label: '因子名称',
          type: 'Input',
        },
        {
          name: 'source',
          placeholder: '来源文件',
          label: '来源文件',
          type: 'Input',
        },
        {
          name: 'institution',
          placeholder: '发布机构',
          label: '发布机构',
          type: 'Input',
        },
        // {
        //   name: 'countries',
        //   placeholder: '发布国家/组织',
        //   label: '发布国家/组织',
        //   type: 'Select',
        //   showSearch: true,
        //   searchOptionData: reportCountriesList,
        // },
      ];

      const onHandleOk = (list: []) => {
        setFactorList(list);
      };
      const tableOnChange = (page: any) => {
        setPage({
          page: page.current,
          size: page.pageSize,
          dataTotal: page.total,
        });
        syncGetFactorList();
      };
      const onSearch = (params: any) => {
        setPage({
          ...page,
          page: 1,
        });
        setModalSearchParams(params);
        syncGetFactorList();
      };
      const factorColumns: ColumnsType<EmissionFactor> = [
        {
          title: '序号',
          render: (_, __, index: number) => {
            return index + 1;
          },
        },
        {
          title: '名称',
          dataIndex: 'name',
        },
        {
          title: '因子ID',
          dataIndex: 'factorSourceId',
        },
        {
          title: '规格/型号',
          dataIndex: 'specification',
        },
        {
          title: '适用场景',
          dataIndex: 'description',
        },
        {
          title: '因子数值',
          dataIndex: 'cValue',
        },
        {
          title: '单位',
          dataIndex: 'unit',
        },
        {
          title: '发布年份',
          dataIndex: 'year',
        },
        {
          title: '发布机构',
          dataIndex: 'institution',
        },
        {
          title: '发布国家/组织',
          dataIndex: 'countries',
        },
      ];
      if (
        !history.location.pathname.includes(RouteMaps.myFactorsDetail) &&
        !history.location.pathname.includes(RouteMaps.factorExamine) &&
        !history.location.pathname.includes(
          RouteMaps.factorOrganizationDetail,
        ) &&
        !history.location.pathname.includes(RouteMaps.factorLibraryDetail)
      ) {
        factorColumns.push({
          title: '操作',
          dataIndex: 'opreation',
          render: (_, record) => {
            return (
              <Button
                type='link'
                onClick={() => {
                  const index = factorList.findIndex(
                    item => item.factorId === record?.factorId || 0,
                  );
                  factorList.splice(index, 1);
                  setFactorList([...factorList]);
                }}
              >
                删除
              </Button>
            );
          },
        });
      }

      return (
        <>
          <Row gutter={24} justify='end'>
            {history.location.pathname.includes(RouteMaps.myFactorsDetail) ||
            history.location.pathname.includes(
              RouteMaps.factorOrganizationDetail,
            ) ||
            history.location.pathname.includes(RouteMaps.factorLibraryDetail) ||
            history.location.pathname.includes(RouteMaps.factorExamine) ? (
              ''
            ) : (
              <Button
                onClick={() => {
                  // syncGetFactorList();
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
            )}
          </Row>
          <Table
            bordered
            // @ts-ignore
            dataSource={factorList}
            columns={factorColumns}
            pagination={false}
          />
          <CheckTable
            columsData={columsList}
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
    },
    // 计算表格
    renderCaculateTable: () => {
      // 1数值、2公式
      return form.getFieldValue('factorType') === '1' ? (
        <Table
          bordered
          dataSource={numberFactorDatas}
          columns={columns}
          pagination={false}
        />
      ) : (
        // 1 化石、2 林业 3.交通每公里 4.吨公里
        <Table
          bordered
          dataSource={formulaFactorDatas}
          columns={formulaColums}
          pagination={false}
        />
      );
    },
    isDisabled: culDisAbled(),
    inputValues: item =>
      item.modelLabel === 'business' ? businessLableArr : factorLableArr,
    fileList,
    onfileChange: (newArr: any[]) => {
      setFileList([...newArr]);
    },
    yearPickerValue: moment(form.getFieldValue('year')),
    datePickerValue: moment(form.getFieldValue('date')),
  });
  enum TabTitle {
    '基本信息',
    '因子数据',
    '来源信息',
    '审核信息',
    '评级',
  }
  const returnRating = () => {
    return [`${RouteMaps.OrganizationFactorRating}/rating`].some(
      item => history.location.pathname.indexOf(item) >= 0,
    );
  };
  const tabs: CardTabsBaseProps['tabPane'] = compact([
    rmExamine() ? null : { tab: TabTitle[3], key: TabTitle[3] },
    returnRating() ? { tab: TabTitle[4], key: TabTitle[4] } : null,
    { tab: TabTitle[0], key: TabTitle[0] },
    { tab: TabTitle[1], key: TabTitle[1] },
    { tab: TabTitle[2], key: TabTitle[2] },
  ]);
  const [currentTab, setTabs] = useState(TabTitle[0]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [renderFormItemse, setRenderFormItemse] = useState(
    renderFormItem(basicMsg, currentTab),
  );

  const formObj = useMemo(() => {
    if (currentTab === TabTitle[0]) {
      return renderFormItem(basicMsg, currentTab);
    }
  }, [rightFormList, renderFormItemse, modelVisBle]);
  const renderForm = () => {
    return (
      <Form
        form={form}
        layout='vertical'
        size='middle'
        onValuesChange={(_, values) => {
          setRenderFormItemse(values.sourceLanguage);
        }}
      >
        {formObj}
        {currentTab === TabTitle[1] &&
          renderFormItem(rightFormList, currentTab, 'two')}
        {currentTab === TabTitle[2] && renderFormItem(sourceItemFn, currentTab)}
        {currentTab === TabTitle[3] && (
          <div>
            <Examine
              examinData={examineData}
              SyncCallApiMarkQueryFn={SyncCallApiMarkQueryFn}
            />
            <div className={style.content} />
          </div>
        )}
        {currentTab === TabTitle[4] && ( // 审核
          <div>
            <Rating examinData={examineData} />
            <div className={style.content} />
          </div>
        )}
      </Form>
    );
  };
  return (
    <div className={style.emissionFactorWrapper}>
      <div className={style.organization}>
        <div className={style.left_content}>{/* 审核组件 */}</div>
        <div className={style.left_content}>
          {/* 组织因子复制时展示 */}
          {companyName && (
            <div className={style.companyInfo}>
              <Form
                initialValues={{ companyName, companyNum }}
                layout='vertical'
                size='middle'
              >
                {renderFormItem(companyInfoForm(), 'companyInfoForm')}
              </Form>
            </div>
          )}
          <CardTabsBase
            tabPane={tabs}
            defaultActiveKey={currentTab}
            onChange={s => {
              changeDataValue(s => ({ ...s, ...form.getFieldsValue() }));
              setTabs(s);
            }}
          />
          <div className={classNames(style.content, style.contentPendding)}>
            {currentTab === TabTitle[2] && !culDisAbled() && (
              <div className={style.chooseSource}>
                <Button
                  onClick={() => {
                    changeModelVisBle(true);
                    changeCurrentLabel(ModalLabel.source);
                  }}
                >
                  选择来源
                </Button>
              </div>
            )}
            <Form form={form} layout='vertical' size='middle'>
              {renderForm()}
            </Form>
          </div>
        </div>
      </div>
      <FormActions
        buttons={compact([
          !culDisAbled()
            ? {
                type: 'primary',
                title: '提交',
                onClick: async () => {
                  return form.validateFields().then(async values => {
                    // console.log('id:', values.factorSourceId);
                    // if (!/^(\d|[a-zA-Z])+$/.test(values.factorSourceId)) {
                    //   Toast('error', '因子ID只能为字母和数字');
                    //   return;
                    // }
                    const allValues: FactorInfoForms = {
                      ...dataValue,
                      ...values,
                    };

                    if (!checkSubmitFactorInfo(allValues)) return;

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
                      obj = {
                        ...obj,
                        carbonFactorFormula: formulaFactorDatas,
                        carbonFactorGas: formulaResult,
                      };
                      const culContent = formulaResult.some(item => {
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
                      });
                      if (!culContent) {
                        return message.error('因子计算参数未填写完整');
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
                    // return;
                    if (history.location.pathname.includes('edit')) {
                      return apiMarkEdit(
                        {
                          ...obj,
                          sourceFileList: [...fileList],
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
                    }
                    return apiMarkAdd(
                      {
                        ...obj,
                        sourceFileList: [...fileList],
                      },
                      history.location.pathname,
                      editId,
                    ).then(({ data }) => {
                      VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
                      if (data.code === 200) {
                        history.go(-1);
                      }
                    });
                  });
                },
              }
            : null,
          {
            title: '返回',
            onClick: async () => {
              history.go(-1);
            },
          },
        ])}
      />
      {modelVisBle && (
        <EmissionModel
          visible={modelVisBle}
          selectKeys={currentLableIds}
          onCancel={() => {
            modelCancelFn();
            changeCurrentLableIds([]);
          }}
          onConfime={(value: React.Key[]) => modelConfirmeFn(value)}
          onConfimeRow={value => onConfimeRowFn(value)}
          currentLabel={currentLabel}
        />
      )}
    </div>
  );
};

export default EmissionFactors;
