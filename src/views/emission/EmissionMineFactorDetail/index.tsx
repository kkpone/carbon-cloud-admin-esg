/*
 * @@description:展示、编辑、新增因子 组织因子复制、详情
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-09-01 13:09:36
 * @LastEditors: hanguoqiang guoqiang@carbonstop.net
 * @LastEditTime: 2023-04-12 14:31:50
 */
import type { Form as FormilyForm } from '@formily/core';
import { Toast } from '@utils/verifty';
import { useMount } from 'ahooks';
import {
  Form,
  Button,
  Table,
  Row,
  Tabs,
  FormProps,
  Input,
  Steps,
  Spin,
  Modal,
  Popconfirm,
  Popover,
} from 'antd';
import { PaginationProps } from 'antd/lib/pagination';
import { ColumnsType } from 'antd/lib/table/Table';
import moment from 'dayjs';
import { cloneDeep, compact, omit } from 'lodash-es';
import { FC, useEffect, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { apiListRelation } from '@/api/api';
import CheckTable from '@/components/CheckTable';
import { FormActions } from '@/components/FormActions';
import FormItemUtil from '@/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@/components/FormUtil/util';
import { RouteMaps } from '@/router';
import useSyncCallback from '@/utils/useSyncCallback';
import { SearchFormItem } from '@/views/components/SearchForm';
import EmissionModel, {
  ModalLabel,
} from '@/views/emission/library/component/modal';
import { useIndexColumn } from '@/views/emission/utils/columns';
import { GHGTree } from '@/views/enterpriseCarbonAccount2/listInfo/util';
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
} from './columns';
import { CollapseLabel } from './components/CollapseLabel';
import {
  FormLabelItemInfo,
  ServiceLabelItemInfo,
} from './components/CollapseLabel/type';
import { CycleYear } from './components/CycleYear';
import { Record } from './components/Record';
import {
  apiEmissionFactorEdit,
  apiFactorQuery,
  apiListGas,
  apiMarkQuery,
  apiMineFactorAdd,
  apiMineFactorEdit,
  apiMineFactorSubmit,
  queryRecord,
  RecordType,
  getFactorLabelTypeDataEmission,
  Dict,
} from './service';
import style from '../index.module.less';
import {
  ColUmsType,
  apiMnumListALLByDictTypeBatch,
  apiListALLByDictTypeData,
} from '../service';
import { checkSubmitFactorInfo } from '../utils';
import {
  AddFactorSource,
  CarbonFactorFormula,
  Dicts,
  FactorInfoForms,
  Factors,
  UploadFiles,
} from '../utils/index-type';

export interface EmissionFactorsProps {
  showSourceProductFields?: boolean;
}

const EmissionFactors: FC<EmissionFactorsProps> = ({
  showSourceProductFields = false,
}) => {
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
  const [sourceFileList, setSourceFileList] = useState<UploadFiles[]>([]);
  const [collapseLabelFormValue, setCollapseLabelFormValue] = useState<{
    carbonFactorLabelList: FormLabelItemInfo[];
  }>({
    carbonFactorLabelList: [],
  });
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
    boundary: [],
    industry: [],
    businessList: [],
    emissionSourceType: [],
  });
  /** 适用行业id */
  const [businessIds, setBusinessIds] = useState<React.Key[]>();
  /** 因子标签id */
  const [factorLableIds, setFactorLabelIds] = useState<React.Key[]>([]);
  /** 适用行业标签 */
  const [bussinessLabelArr, setBussinessLabelArr] = useState<string[]>();
  /** 审核进度列表 */
  const [auditProgressList, setAuditProgressList] = useState<
    { title: string; description: string | React.ReactNode }[]
  >([
    {
      title: '',
      description: '',
    },
  ]);

  /** 因子标签标签 */
  const [factorLabel, setFactorLabel] = useState<string[]>();
  /** 页面类型 */
  const [pageType, setPageType] = useState<'edit' | 'add' | 'detail'>('add');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [modelVisBle, setModelVisBle] = useState<boolean>(false);
  const [modelContType, setModelContType] = useState<ModalLabel>(
    ModalLabel.business,
  );
  const [modalSearchParams, setModalSearchParams] = useState({
    name: '',
    source: '',
    institution: '',
  });

  const collapseLabelRef =
    useRef<FormilyForm<{ carbonFactorLabelList: FormLabelItemInfo[] }>>(null);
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
  const [tableData, setTableData] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  // 排放源类型数据
  const [emissionSourceTypeList, setEmissionSourceTypeList] = useState<
    { dictValue: string; dictLabel: string }[]
  >([]);

  const formProps: FormProps = {
    ...formPropsInit(),
    form,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  const searchs = new URLSearchParams(window.location.search);
  const editId = searchs.get('id') || '';
  /** id=>label适用行业和因子标签 */
  const idToLabel = (dicArr: Dicts[], idString: React.Key[]) => {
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
        {pageType !== 'detail' ? (
          <Button
            onClick={() => {
              setModelContType(ModalLabel.business);
              setModelVisBle(true);
            }}
          >
            选择行业
          </Button>
        ) : (
          ''
        )}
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
        {pageType !== 'detail' ? (
          <Button
            onClick={() => {
              setModelContType(ModalLabel.factorLabel);
              setModelVisBle(true);
            }}
          >
            选择范围
          </Button>
        ) : (
          ''
        )}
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

  const [factorInfoFormItem, setFactorInfoFormItem] = useState<any>();

  // 获取排放源类型数据
  useEffect(() => {
    const getEmissionSourceType = async () => {
      try {
        const { data } = await apiListALLByDictTypeData({
          dictType: 'emission_type_label',
        });
        if (data?.data && Array.isArray(data.data)) {
          const formattedData: { value: string; label: string }[] = [];
          data.data.forEach((item: any) => {
            item.enumList?.forEach((itemInner: Dict) => {
              formattedData.push({
                value: itemInner.dictValue,
                label: itemInner.dictLabel,
              });
            });
          });
          setEmissionSourceTypeList(formattedData);
        }
      } catch (error) {
        console.error('获取排放源类型数据失败:', error);
      }
    };
    getEmissionSourceType();
  }, []);

  useEffect(() => {
    const getInfo = async () => {
      const factorInfoFormItemCb = await factorInfoFormItemFn({
        menuList,
        factorType,
        setFactorType,
        form,
        numberFactorDatas,
        setNumberFactorDatas,
        factorUnitCascader,
        canEdit: pageType === 'detail',
        isAdd: pageType === 'add',
        emissionSourceTypeList,
        showSourceProductFields,
        applyYearCustom: () => (
          <CycleYear
            disabled={pageType === 'detail'}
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
    getInfo();
  }, [
    menuList,
    factorType,
    setFactorType,
    form,
    numberFactorDatas,
    setNumberFactorDatas,
    factorUnitCascader,
    pageType,
    emissionSourceTypeList,
    showSourceProductFields,
  ]);

  /** 因子信息From表单*/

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

  const documentType = Form.useWatch('documentType', form);
  /** 来源信息From表单*/
  const sourceInfoFormItem = sourceInfoFormItemFn({
    menuList,
    sourceFileList,
    history,
    documentType,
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
      <FormItemUtil
        antdFormProps={formProps}
        paddRight={50}
        title={factorType === '1' ? '其他数值' : ''}
        formItems={
          factorType === '1'
            ? [
                {
                  label: '因子数值',
                  name: 'otherFcValue',
                  type: 'input',
                  rules: false,
                  props: {
                    disabled: pageType === 'detail',
                    placeholder: pageType === 'detail' ? '-' : '请输入',
                  },
                },
                {
                  label: '因子单位',
                  name: 'otherFcUnit',
                  type: 'input',
                  rules: false,
                  props: {
                    disabled: pageType === 'detail',
                    placeholder: pageType === 'detail' ? '-' : '请输入',
                  },
                },
              ]
            : []
        }
      />
    </>
  );
  /** 来源信息DOM渲染*/
  const renderSourceInfo = () => (
    <div className={style.sourceBox}>
      {pageType !== 'detail' ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: 20,
          }}
        >
          <Button
            style={{ marginRight: 50 }}
            onClick={() => {
              setModelContType(ModalLabel.source);
              setModelVisBle(true);
            }}
          >
            选择来源
          </Button>
        </div>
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
  /** 审核信息DOM渲染*/
  const renderAuditInfo = () => {
    return (
      <Steps
        size='small'
        className={style.stepsBox}
        direction='vertical'
        current={auditProgressList?.length - 1}
        items={auditProgressList}
      />
    );
  };

  const ghgType = useRef<any>();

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
        label: '标签信息',
        key: 'otherInfo',
        children: renderOtherInfo(),
      },
    ];
    const auditInfo = {
      label: `审核信息`,
      key: 'auditInfo',
      children: renderAuditInfo(),
    };
    pageType !== 'add' && items.splice(2, 0, auditInfo);
    return (
      <Tabs
        defaultActiveKey='factorInfo'
        style={{ marginBottom: 32 }}
        items={items}
      />
    );
  };

  const [record, setRecord] = useState<RecordType[]>([]);
  /** 获取因子详情 */

  useMount(async () => {
    const ghg = await apiListALLByDictTypeData({
      dictType: 'ghg_type',
    });
    const result = ghg.data.data;
    ghgType.current = result;
  });
  const getFactorDetail = async () => {
    let detailApi;

    if (
      history.location.pathname.includes(RouteMaps.mineFactorDetail) ||
      history.location.pathname.includes(RouteMaps.mineFactorEdit) ||
      history.location.pathname.includes(
        RouteMaps.emissionsAuditFactorDetail,
      ) ||
      history.location.pathname.includes(
        RouteMaps.assessOpreationFactorDetail,
      ) ||
      history.location.pathname.includes(RouteMaps.assessDetailFactorDetail) ||
      history.location.pathname.includes(
        RouteMaps.reAuditOpreationFactorDetail,
      ) ||
      history.location.pathname.includes(RouteMaps.reAuditDetailFactorDetail) ||
      history.location.pathname.includes(RouteMaps.auditFactorDetail) ||
      history.location.pathname.includes(RouteMaps.auditDetailFactorDetail) ||
      history.location.pathname ===
        RouteMaps.finalAssessmentDetailFactorDetail ||
      history.location.pathname ===
        RouteMaps.finalAssessmentOpreationFactorDetail
    ) {
      detailApi = apiMarkQuery;
    } else {
      detailApi = apiFactorQuery;
    }

    detailApi({ id: editId }).then(async ({ data }) => {
      setNumberFactorDatas(data.data?.gasData || []);
      setFormulaFactorDatas(data.data?.formulaData);
      setCollapseLabelFormValue({
        carbonFactorLabelList: data.data?.carbonFactorLabelList?.map(
          (item: ServiceLabelItemInfo) => ({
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
          }),
        ),
      });
      const res = data.data;

      const scope: string[][] = [];

      const ghg = await apiListALLByDictTypeData({
        dictType: 'ghg_type',
      });
      const result = ghg.data.data;
      ghgType.current = result;

      (res.scope?.split(',') || []).forEach((item: string) => {
        result.forEach(ghg => {
          if (ghg?.enumList?.find(c => c?.dictValue === item)) {
            scope.push([ghg?.dictValue, item]);
          }
        });
      });

      form.setFieldsValue({
        ...res,
        scope,
        publishDate: res.publishDate && moment(res.publishDate, 'YYYY-MM-DD'),
        year: res.year && moment(res.year, 'YYYY'),
        sourceProject: res.sourceProject?.split(','),
        boundary: res.boundary?.split(','),
        emissionLabel: res.emissionLabel,
      });
      setDataValue(res);
      setFactorLabel(idToLabel(menuList.factorLabel, res.labelFactor));
      setBussinessLabelArr(idToLabel(menuList.business, res.business));
      setBusinessIds(res?.business?.split(','));
      setFactorLabelIds(res?.labelFactor?.split(','));
      setFactorList(res?.relationFactorList);
      setFactorType(res?.factorType);
      setIsLoading(false);
      setSourceFileList([...res?.sourceFileList]);

      apiListGas().then(({ data }) => {
        if (res?.factorType === '1') {
          setFormulaFactorDatas(data.data?.formulaData);
        } else {
          setNumberFactorDatas(data.data?.gasData);
        }
      });
      const auditList = cloneDeep(data.data?.auditInfo)!;
      if (auditList?.length) {
        for (let i = 0; i < auditList.length; i++) {
          const item = auditList[i];
          item.title = item.stage;
          if (item.stage?.includes('不')) {
            item.status = 'error';
          } else {
            item.status = 'finish';
          }
          if (auditList.length - 1 === i) {
            if (item.stage === '终评通过') {
              item.status = 'finish';
            } else {
              item.status = 'wait';
            }
          }
          item.description = (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {auditList.length - 1 !== i ||
                (auditList.length - 1 === i &&
                  ['初评通过', '终评通过'].includes(item.stage)) ||
                (auditList.length - 1 === i && item?.stage?.includes('不')) ? (
                  <span>操作人：{item?.createBy || '-'}</span>
                ) : (
                  ''
                )}
                {/* <span>操作人：{item?.createBy || '-'}</span> */}
                {item?.factorLevel ? (
                  <span>因子评级：{item?.factorLevel || '-'}</span>
                ) : (
                  ''
                )}
                {auditList.length - 1 !== i ||
                (auditList.length - 1 === i &&
                  ['初评通过', '终评通过'].includes(item.stage)) ||
                (auditList.length - 1 === i && item.stage?.includes('不')) ? (
                  <span>操作时间：{item?.createTime || '-'}</span>
                ) : (
                  ''
                )}
                {/* <span>操作时间：{item?.createTime || '-'}</span> */}
              </div>
              {item?.content ? (
                <Input.TextArea
                  style={{ marginTop: 10 }}
                  disabled
                  value={item?.content}
                />
              ) : (
                ''
              )}
            </>
          );
        }
      }

      setAuditProgressList(auditList);
    });
    const { data: recordData } = await queryRecord({ id: editId });
    setRecord(recordData.data.records);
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
    await apiListALLByDictTypeData({
      dictType: 'business',
    }).then(({ data }) => {
      setMenuList(pre => ({
        ...pre,
        businessList: data.data,
      }));
    });
    await apiMnumListALLByDictTypeBatch({
      dictTypes: `sourceLanguage,factorDataType,reportArea,sourceLevel,factorUnitM,source_project,factorUnitZ,PFCseNUM,HFCsEnum,business,factorLabel,reportCountries,methaneUnitZ,nitrousUnitZ,hydrofluorocarbonUnitZ,perfluorocarbonUnitZ,sulfurUnitZ,nitrogenUnitZ,cequivalentUnitZ,firstClassify,placeOfPublication,formulaChance,documentType,carrierTypes,formulaUnitZ,formulaUnitM,forestryUnitZ,forestryUnitM,co2eFormulaUnitZ,co2eForestryUnitZ,transportationKMZ,transportationKMM,co2eTransportationKMZ,transportationTKMZ,transportationTKMM,co2eTransportationTKMZ,secondClassify,gwpVersion,boundary,industry,emission_source_type`,
    }).then(({ data }) => {
      // @ts-ignore
      setMenuList(pre => ({ ...pre, ...data.data, sourceType }));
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
        setNumberFactorDatas(data.data?.gasData);
      });
    } else if (
      history.location.pathname === RouteMaps.mineFactorEdit ||
      history.location.pathname === RouteMaps.emissionsFactorEdit
    ) {
      setPageType('edit');
    } else if (
      history.location.pathname === RouteMaps.emissionsFactorDetail ||
      history.location.pathname === RouteMaps.mineFactorDetail ||
      history.location.pathname.includes(
        RouteMaps.emissionsAuditFactorDetail,
      ) ||
      history.location.pathname === RouteMaps.assessDetailFactorDetail ||
      history.location.pathname === RouteMaps.assessOpreationFactorDetail ||
      history.location.pathname === RouteMaps.reAuditOpreationFactorDetail ||
      history.location.pathname === RouteMaps.reAuditDetailFactorDetail ||
      history.location.pathname === RouteMaps.auditFactorDetail ||
      history.location.pathname === RouteMaps.auditDetailFactorDetail ||
      history.location.pathname ===
        RouteMaps.finalAssessmentDetailFactorDetail ||
      history.location.pathname ===
        RouteMaps.finalAssessmentOpreationFactorDetail
    ) {
      setPageType('detail');
    }
    apiMnumListALLByDictTypeBatchFn();
    apiListALLByDictTypeDataFn();
  }, []);

  const checkFactorGasValue = (gasValue: string) => {
    return gasValue !== null && gasValue !== undefined && gasValue !== '';
  };

  const checkFactorGasComplete = (factorGasData: ColUmsType[]) => {
    return factorGasData.every(gas => {
      const {
        type,
        factorUnit,
        factorValue,
        co2eFactorUnit,
        co2eValue,
        greenhouseGases,
      } = gas;
      const factorInfoIsEmpty =
        !factorUnit && !checkFactorGasValue(factorValue);
      const factorInfoIsComplete =
        !!factorUnit && checkFactorGasValue(factorValue);
      if (['g2', 'g3'].includes(type)) {
        // 甲烷，氧化亚氮：有二氧化碳当量值和单位
        const co2eInfoIsEmpty =
          !co2eFactorUnit && !checkFactorGasValue(co2eValue);
        const co2eInfoIsComplete =
          !!co2eFactorUnit && checkFactorGasValue(co2eValue);
        return (
          (factorInfoIsEmpty || factorInfoIsComplete) &&
          (co2eInfoIsEmpty || co2eInfoIsComplete)
        );
      }
      if (['g4', 'g5'].includes(type)) {
        // greenhouseGases 氢氟碳化物 全氟化碳：有温室气体
        return (
          (factorInfoIsEmpty && !greenhouseGases) ||
          (factorInfoIsComplete && !!greenhouseGases)
        );
      }
      return factorInfoIsEmpty || factorInfoIsComplete;
    });
  };

  useEffect(() => {
    form.setFieldsValue({
      unit: numberFactorDatas?.[0]?.factorUnitM,
    });
  }, [numberFactorDatas]);

  const [open, setOpen] = useState(false);

  const handleCancel = () => {
    setOpen(false);
  };

  /**
   * 因子审核详情
   */
  const isAuditFactorDetail =
    history.location.pathname.includes(RouteMaps.auditFactorDetail) ||
    history.location.pathname.includes(
      RouteMaps.reAuditOpreationFactorDetail,
    ) ||
    history.location.pathname.includes(RouteMaps.assessOpreationFactorDetail) ||
    history.location.pathname.includes(
      RouteMaps.finalAssessmentDetailFactorDetail,
    );

  enum EOperatorType {
    'save' = '1',
    'submit' = '2',
  }

  const isEmissionsFactorEdit =
    history.location.pathname === RouteMaps.emissionsFactorEdit;

  const submit = async (operatorType: EOperatorType) => {
    let addParams = {};
    if (history.location.pathname === RouteMaps.mineFactorAdd) {
      addParams = {
        operatorType,
      };
    }
    const collapseLabelData = await collapseLabelRef.current?.submit<{
      carbonFactorLabelList: FormLabelItemInfo[];
    }>();
    const carbonFactorLabelList = collapseLabelData?.carbonFactorLabelList?.map(
      item => {
        return {
          ...item,
          transportFuel: item.transportFuel?.join(','),
          transportTool: item.transportTool?.join(','),
          discardType: (
            item as unknown as { discardType?: string[] }
          ).discardType?.join(','),
          ghgType: (item as unknown as { ghgType: [string, string][] }).ghgType
            ?.map(([, ghgType]) => ghgType)
            .join(','),
        };
      },
    );
    // 排放因子编辑，我的因子新增，编辑
    return form
      .validateFields()
      .then(async values => {
        // if (!/^(\d|[a-zA-Z])+$/.test(values.factorSourceId)) {
        //   Toast('error', '因子ID只能为字母和数字');
        //   return;
        // }
        if (!(values.scope?.length > 0 || values.boundary?.length > 0)) {
          Toast('error', '请选择适用范围或适用边界');
          return;
        }
        const submitScope = values.scope
          ?.map((item: string[]) => {
            if (item.length === 1) {
              return (ghgType.current || [])
                .find(t => t.dictValue === item[0])
                ?.enumList?.map(c => c.dictValue);
            }
            return item[1];
          })
          .flat()
          .join(',');
        const allValues: FactorInfoForms = {
          ...dataValue,
          ...omit(values, ['unit']),
          boundary: values.boundary?.join(','),
          scope: submitScope,
          sourceId: form.getFieldValue('sourceId'),
          sourceProject: values.sourceProject
            ? values.sourceProject.join(',')
            : '',
        };
        let obj: Partial<FactorInfoForms> = {
          ...allValues,
          factorId: allValues.id,
          year: moment(allValues.year).format('YYYY'),
          publishDate: allValues?.publishDate
            ? moment(allValues.publishDate).format('YYYY-MM-DD')
            : '',

          multipartFileList: [],
          relationFactorList: factorList,
        };
        let saveApi = apiMineFactorAdd;
        if (history.location.pathname === RouteMaps.mineFactorAdd) {
          // 我的因子新增
          saveApi = apiMineFactorAdd;
        } else if (history.location.pathname === RouteMaps.mineFactorEdit) {
          delete obj.factorId;
          // 我的因子编辑
          saveApi = apiMineFactorEdit;
          if (operatorType === EOperatorType.submit) {
            saveApi = apiMineFactorSubmit;
          }
        } else if (
          history.location.pathname === RouteMaps.emissionsFactorEdit
        ) {
          // 排放因子编辑
          saveApi = apiEmissionFactorEdit;
        }
        if (allValues.factorType === '2') {
          // 公式
          const keyObj = [
            'fossilFormulaData',
            'forestryFormulaData',
            'transportationKMFormulaData',
            'transportationTKMFormulaData',
          ];
          const formulaData =
            formulaFactorDatas[keyObj[form.getFieldValue('formula') - 1]];
          obj = {
            ...obj,
            carbonFactorFormula: formulaData.carbonFactorFormula,
            carbonFactorGas: formulaData.carbonFactorGas,
          };

          const culContent = formulaData.carbonFactorGas.some((item: any) => {
            if (!item.activeUnit) {
              return true;
            }
            if (!item.factorUnit) {
              return true;
            }
            if (!item.factorUnitM) {
              return true;
            }
            if (!(Number(item.factorValue) > 0)) {
              return true;
            }
            return false;
          });
          if (culContent) {
            return Toast('error', '因子计算参数未填写完整');
          }
        } else {
          // 数值
          obj.carbonFactorGas = numberFactorDatas;

          const hasOneCompleteData = obj.carbonFactorGas.some(factorGas => {
            const valueUnitComplete =
              (!!factorGas.factorUnit &&
                !!factorGas.factorUnitM &&
                checkFactorGasValue(factorGas.factorValue)) ||
              (!!factorGas.co2eFactorUnit &&
                !!factorGas.co2eFactorUnitm &&
                checkFactorGasValue(factorGas.co2eValue));
            return (
              valueUnitComplete &&
              (!['g4', 'g5'].includes(factorGas.type) ||
                !!factorGas.greenhouseGases)
            );
          });
          if (!hasOneCompleteData) {
            Toast('error', '至少填写一行/一个温室气体数值以及对应单位');
            return false;
          }

          if (!checkFactorGasComplete(obj.carbonFactorGas)) {
            Toast('error', '因子列表未填写完整');
            return false;
          }
        }
        if (!checkSubmitFactorInfo(allValues)) return;

        setSubmitLoading(true);
        saveApi({
          ...obj,
          carbonFactorLabelList:
            carbonFactorLabelList ?? obj.carbonFactorLabelList,
          sourceFileList: [...sourceFileList],
          ...addParams,
        })
          .then(({ data }) => {
            setSubmitLoading(false);
            if (data.code === 200) {
              history.go(-1);
            }

            if (data.code === 701) {
              Modal.confirm({
                title: '提示',
                content: data.msg,
                okText: '确认提交',
                onOk: () => {
                  setSubmitLoading(true);
                  saveApi({
                    ...obj,
                    carbonFactorLabelList:
                      carbonFactorLabelList ?? obj.carbonFactorLabelList,
                    sourceFileList: [...sourceFileList],
                    submitType: '1',
                  } as any).then(({ data: { code } }) => {
                    setSubmitLoading(false);
                    if (code === 200) {
                      history.go(-1);
                    }
                  });
                },
              });
            }
          })
          .finally(() => {
            setSubmitLoading(false);
          });
      })
      .catch((error: { errorFields?: { errors: string[] }[] }) => {
        if (error?.errorFields && error?.errorFields.length > 0) {
          form.isFieldValidating('applyYear');
          const warnText = error?.errorFields
            .map(errField => errField.errors[0])
            .join(',');
          Toast('warn', warnText);
        }
      });
  };

  return (
    <div className={style.emissionFactorBox}>
      {isAuditFactorDetail && (
        <Popover
          title='修改记录'
          // description="Open Popconfirm with async logic"
          placement='bottomLeft'
          content={
            <div>
              <Record record={record} close={() => setOpen(false)} />
            </div>
          }
          open={open}
          // onConfirm={handleOk}
          // okButtonProps={{ loading: confirmLoading }}
          //
          // onCancel={handleCancel}
        >
          <Button
            type='default'
            className={style.rocordList}
            onClick={() => setOpen(true)}
          >
            修改记录
          </Button>
        </Popover>
      )}
      {renderTabs()}

      <FormActions
        buttons={
          pageType === 'add' || pageType === 'edit'
            ? [
                {
                  type: 'primary',
                  title: '提交',
                  disabled: dataValue?.auditCounts === '1',
                  tip:
                    dataValue?.auditCounts === '1'
                      ? '因子审核中，不可重复提交'
                      : '',
                  loading: submitLoading,
                  onClick: async () => {
                    submit(EOperatorType.submit);
                  },
                },
                isEmissionsFactorEdit
                  ? undefined
                  : {
                      title: '保存',
                      loading: submitLoading,
                      onClick: async () => {
                        submit(EOperatorType.save);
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
          filterDisabled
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
            delete value[0].startEndPage;

            setSourceFileList([...value[0]?.sourceFileList]);
            form.setFieldsValue({
              ...form.getFieldsValue(true),
              ...value[0],
              year: moment(value[0]?.year),
              publishDate:
                value[0]?.publishDate && moment(value[0]?.publishDate),
              sourceProject: value[0]?.sourceProject?.split(','),
              sourceId: value[0].id,
              sourceIdNumber: value[0].sourceIdNumber,
            });
            setModelVisBle(false);
          }}
          currentLabel={modelContType}
        />
      )}
    </div>
  );
};

export default EmissionFactors;
