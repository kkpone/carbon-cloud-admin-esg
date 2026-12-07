/*
 * @@description: 我的因子、 排放因子库 产品列表 证书查询
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 16:26:33
 * @LastEditors: hanguoqiang guoqiang@carbonstop.net
 * @LastEditTime: 2023-04-12 11:12:45
 */
import { IconFont } from '@components/IconFont';
import ComStomFrom from '@views/carbonNeutral/component/From';
import SearchForm, { SearchFormItem } from '@views/components/SearchForm';
import { Form, Input, message, Modal, Button, FormInstance, Tabs } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import moment from 'dayjs';
import { FC, useEffect, useState, useMemo, useRef } from 'react';
import { useHistory } from 'react-router-dom';

import { DistributeType } from '@/api/index-types';
import { createSysDict, sysDictUpdate } from '@/api/industry';
import { SysDictDataResult } from '@/api/industry/index-type';
import { Table } from '@/components/AutoHeightTable';
import { RouteMaps } from '@/router';
import { useIndexColumn } from '@/utils/columns';
import Permission from '@/utils/permission';

import useSyncCallback from '@/utils/useSyncCallback';
import { dictParams, SearchParams } from './utils';
import { useDictColumn } from './utils/columns';
import style from '../index.module.less';

import {
  apiBusinessList,
  apiFactorList,
  apiMarkList,
  apiPompanyList,
  apiBusinessStatus,
  apiCompanyList,
  apiProductList,
  apiQueryCompany,
  apiEditFactorStatus,
  certificateManageList,
  certificateManageDel,
  certificateManageEdit,
  apiSaasFactorManage,
  apiListALLByDictTypeData,
  apifAuditDetailList,
  apisAuditDetailList,
  apitAuditDetailList,
  getFinalAssessmentList,
} from '../service';

import VerifyUtils, { PersonKeys, Toast } from '@/utils/verifty';

import { Dicts } from '../utils/index-type';

import {
  checkPermissions,
  diffObject,
  querystringToObject,
  shakingObj,
  updateUrl,
} from '@/utils';
import { listALLByDictTypeBatchUsingGET1CDictEnumControllerApi } from '@/sdks/java/v3';

/**
 * 待审核、待复核、待初评、待終评 初始查询参数
 */
const defaultParams = {
  auditList: {
    fAuditResult: 0,
  },
  recheckList: {
    sAuditResult: 0,
  },
  foreignList: {
    tAuditResult: 0,
  },
  finalAssessment: {
    fhAuditResult: 0,
  },
} as const;

const defaultSearch = {
  pageNum: 1,
  pageSize: 10,
};

const Dict: FC = () => {
  const history = useHistory();

  const [isSimpleSearch, setIsSimpleSearch] = useState(true);

  const isFactorLib = useMemo(
    () => history.location.pathname.includes(RouteMaps.factorLibrary),
    [],
  );

  const isMyFactor = useMemo(
    () => history.location.pathname.includes(RouteMaps.myFactors),
    [],
  );

  const [searchParams, setSearchParams] = useState<SearchParams>({
    ...defaultSearch,
  });
  const [form] = Form.useForm<SysDictDataResult>();
  const [modalOkLoading, setModalOkLoading] = useState(false);
  const [pageCount, setPageCount] = useState<number>(10);
  // const [factorUnitParams, setFactorUnitParams] = useState({
  //   unitNames: '',
  //   t1: null,
  //   t2: null,
  // });
  // 获取枚举值
  const [menuList, getMenuList] = useState<{
    factorDataType?: Dicts[]; // 因子数据类型
    reportCountries?: Dicts[]; // 发布地区
    sourceLanguage?: Dicts[]; // 源语音
    sourceLevel?: Dicts[]; // 来源类别
    factorUnitZ?: Dicts[]; // 分子单位
    factorUnitM?: Dicts[]; // 分母单位
    PFCseNUM?: Dicts[]; // 全氟化碳
    HFCsEnum?: Dicts[]; // 氢氟碳化物
    business?: Dicts[]; // 行业
    factorLabel?: Dicts[]; // 因子标签
    firstClassify?: Dicts[]; // 一级分类
    secondClassify?: Dicts[]; // 二级分类
    source_project?: Dicts[]; // 来源项目
  }>({});
  const [cascaderOptions, getCascaderOptions] = useState([]);
  const [numDistributionOption, setNumDistributionOption] = useState<
    DistributeType[]
  >([]);
  const [resetForm, setResetForm] = useState(false);

  const [orgDetail, getOrgDetail] = useState<{
    companyName: string;
    companyId: string;
    companyPhone: string;
    companyNum: string;
  }>({
    companyName: '',
    companyId: '',
    companyPhone: '',
    companyNum: '',
  });
  // 评价因子等级 弹窗显示
  const [visableFactorRate, changeVisableFactorRate] = useState(false);
  const [auditType, setAuditType] = useState<string>(
    sessionStorage.getItem('auditType') || 'auditList',
  );
  const editId = new URLSearchParams(window.location.search).get('id') || '';
  const [modalFormVal, setModalFormVal] =
    useState<Partial<SysDictDataResult>>();
  const [dataSource, getDataSource] = useState<any[]>([]);
  const getDatas = async (search?: SearchParams) => {
    const newSearch = { ...searchParams, ...search };
    // 业务方接口
    if (history.location.pathname.includes('emission-factor/business')) {
      await apiBusinessList({ ...newSearch }).then(({ data }) => {
        getDataSource(data.rows);
        setPageCount(data.total);
      });
    }
    if (history.location.pathname.includes(RouteMaps.myFactors)) {
      await apiMarkList({
        factorMarkType: 'all',
        ...newSearch,
        // pageNum,
        // pageSize,
      }).then(({ data }) => {
        getDataSource(data.rows);
        setPageCount(data.total);
      });
    }
    if (
      history.location.pathname.includes(RouteMaps.OrganizationFactorRating)
    ) {
      await apiSaasFactorManage({
        ...newSearch,
        beginTime: newSearch?.beginTime?.[0]?.format('YYYY-MM-DD') || null,
        endTime: newSearch?.beginTime?.[1]?.format('YYYY-MM-DD') || null,
      }).then(({ data }) => {
        getDataSource(data.data.rows);
        setPageCount(data.data.total);
      });
    }
    if (history.location.pathname.includes(RouteMaps.certificatequery)) {
      await certificateManageList({
        ...newSearch,
      }).then(({ data }) => {
        getDataSource(data.data.rows);
        setPageCount(data.data.total);
      });
    }
    if (
      // 产品列表
      history.location.pathname.indexOf(
        'emission-factor/orgConfig/product-list',
      ) >= 0
    ) {
      // 产品列表
      await apiProductList({
        companyId: editId,
        ...newSearch,
      }).then(({ data }) => {
        getDataSource(data.data);
        setPageCount(data.total);
      });
      // 组织详情
      await apiQueryCompany({
        companyId: editId,
      }).then(({ data }) => {
        getOrgDetail(data.data);
      });
      return;
    }
    // 组织因子配置
    if (history.location.pathname.indexOf('emission-factor/orgConfig') >= 0) {
      await apiCompanyList({ ...newSearch }).then(({ data }) => {
        getDataSource(data.rows);
        setPageCount(data.total);
      });
    }
    // // 排放因子审核列表
    if (history.location.pathname.indexOf('emission-factor/examine') >= 0) {
      /** 审核 */
      if (auditType === 'auditList') {
        await apifAuditDetailList({
          commitNumber: '',
          factorIsNew: '',
          fAuditResult: '0',
          createBy: '',
          ...newSearch,
        }).then(({ data }) => {
          getDataSource(data.rows);
          setPageCount(data.total);
        });
      }
      /** 复核 */
      if (auditType === 'recheckList') {
        await apisAuditDetailList({
          commitNumber: '',
          factorIsNew: '',
          fAuditResult: '',
          createBy: '',
          ...newSearch,
          // pageNum,
          // pageSize,
        }).then(({ data }) => {
          getDataSource(data.rows);
          setPageCount(data.total);
        });
      }
      /** 评估 */
      if (auditType === 'foreignList') {
        await apitAuditDetailList({
          commitNumber: '',
          factorIsNew: '',
          fAuditResult: '',
          createBy: '',
          ...newSearch,
          // pageNum,
          // pageSize,
        }).then(({ data }) => {
          getDataSource(data.rows);
          setPageCount(data.total);
        });
      }
      /** 终评 */
      if (auditType === 'finalAssessment') {
        await getFinalAssessmentList({
          commitNumber: '',
          factorIsNew: '',
          fAuditResult: '',
          createBy: '',
          ...newSearch,
        }).then(({ data }) => {
          getDataSource(data.rows);
          setPageCount(data.total);
        });
      }
    }

    // 排放因子库
    if (history.location.pathname.includes(RouteMaps.factorLibrary)) {
      newSearch?.status === '3'
        ? delete newSearch?.status
        : (newSearch.status = newSearch?.status || '1');

      newSearch.applyYear = newSearch?.applyYear
        ? moment(newSearch.applyYear).format('YYYY')
        : '';
      let unit = '';
      let t1 = null;
      let t2 = null;
      if (newSearch?.unitZ && !newSearch?.unitM)
        return Toast('warn', '请选择分母');
      // if (!newSearch?.unitZ && newSearch?.unitM)
      //   return Toast('warn', '请选择分子');

      if (newSearch?.unit) {
        let unitNamesArr = [];
        if (Array.isArray(newSearch?.unit)) {
          unitNamesArr = newSearch?.unit;
        } else {
          unitNamesArr = JSON.parse(newSearch?.unit);
        }
        unit = unitNamesArr?.[0];
        const t = unitNamesArr?.[1].split('：')?.[0].split('-');
        t1 = t?.[0];
        t2 = t?.[1];
      }
      if (newSearch?.unitM) {
        unit = newSearch.unitM;
      }
      delete newSearch?.unitZ;
      delete newSearch?.unitM;

      await apiFactorList({
        ...newSearch,
        // ...factorUnitParams,
        unit,
        t1,
        t2,
      }).then(({ data }) => {
        getDataSource(data.rows);
        setPageCount(data.total);
        const distribute = data.distribute || [];
        distribute.forEach(pitem => {
          pitem?.distributeValues?.forEach(citem => {
            citem.unitNames = `${citem.t1}-${citem.t2}：${citem.num}个（${citem.numPer}%）`;
          });
        });
        setNumDistributionOption(distribute || []);
      });
    }
    // 组织排放因子
    if (
      history.location.pathname.indexOf('emission-factor/organization') >= 0
    ) {
      await apiPompanyList({
        ...newSearch,
      }).then(({ data }) => {
        getDataSource(data.rows);
        setPageCount(data.total);
      });
    }
  };

  const syncCallbackFn = useSyncCallback(getDatas);
  const successFn = () => {
    setModalFormVal(undefined);
    syncCallbackFn();
  };
  const updateDict = async (dict: SysDictDataResult) => {
    await sysDictUpdate(dict).then(({ data }) => {
      if (data?.id) {
        message.success('数据更新成功');
        successFn();
      }
    });
  };

  const searchForm = useRef<FormInstance>();
  const formList = useMemo<SearchFormItem[]>(() => {
    sessionStorage.removeItem('auditType');

    // 排放因子库
    if (history.location.pathname.indexOf('emission-factor/library') >= 0) {
      const searchForms: SearchFormItem[] = [
        {
          name: 'name',
          label: '因子名称',
          type: 'Input',
          placeholder: '请填写',
          xxlCol: 5,
          rules: [],
        },
        {
          name: 'applyYear',
          label: '适用年份',
          type: 'DatePicker',
          placeholder: '请填写',
        },
        {
          name: 'institution',
          label: '发布机构或出版社',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'source',
          label: '来源文件',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },

        {
          name: 'sourceProject',
          label: '来源项目',
          type: 'Select',
          placeholder: '请选择',
          props: {
            mode: 'multiple',
          },
          searchOptionData: menuList?.source_project,
        },
        {
          name: 'unitZ',
          label: '因子单位（分子）',
          type: 'Select',
          col: 4,
          searchOptionData: [
            { value: 'tCO₂e', label: 'tCO₂e' },
            { value: 'kgCO₂e', label: 'kgCO₂e' },
            { value: 'gCO₂e', label: 'gCO₂e' },
          ],
          props: {
            onChange: (value: any) => {
              searchForm.current?.setFieldsValue({
                ...searchForm.current?.getFieldsValue(true),
                unit: null,
                unitZ: value,
              });
            },
          },
        },
        {
          name: 'unitM',
          label: '/',
          type: 'Cascader',
          col: 4,
          colon: true,
          props: {
            fieldNames: {
              label: 'dictLabel',
              value: 'dictValue',
              children: 'enumList',
            },
            showSearch: true,
            placeholder: '因子单位（分母）',
            options: cascaderOptions,
            onChange: (values: any, items: string | any[]) => {
              if (items.length === 2) {
                searchForm.current?.setFieldsValue({
                  ...searchForm.current?.getFieldsValue(true),
                  unit: null,
                  unitM: items[1].dictLabel,
                });
              }
            },
          },
        },
        {
          name: 'factorOpen',
          label: '对外公开状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            { value: '1', label: '公开' },
            { value: '2', label: '未公开' },
            { value: '3', label: '待评估' },
          ],
        },
        {
          name: 'status',
          label: '因子状态',
          type: 'Select',
          placeholder: '请填写状态',
          searchOptionData: [
            {
              label: '启用',
              value: '1',
            },
            {
              label: '禁用',
              value: '0',
            },
            {
              label: '全部',
              value: '3',
            },
          ],
        },
        {
          name: 'factorSourceId',
          label: '因子ID',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
      ];

      const tco1: SearchFormItem = {
        name: 'unit',
        label: '数值区间分布',
        type: 'Cascader',
        col: 12,
        placeholder: '请选择',
        xxlCol: 8,
        props: {
          allowClear: true,
          options: numDistributionOption,
          fieldNames: {
            label: 'unitNames',
            value: 'unitNames',
            children: 'distributeValues',
          },
        },
      };
      numDistributionOption?.length && searchForms.splice(3, 0, tco1);
      searchForm.current?.setFieldsValue({
        ...searchForm.current.getFieldsValue(true),
        status: searchForm.current.getFieldValue('status') || '1',
      });
      return searchForms;
    }
    // 我的排放因子库
    if (history.location.pathname.includes(RouteMaps.myFactors)) {
      return [
        {
          name: 'name',
          label: '名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [
            {
              type: 'string',
              max: 50,
              message: '名称不能超过50个字符',
            },
          ],
        },
        {
          name: 'factorMarkType',
          label: '类型',
          type: 'Select',
          searchOptionData: [
            {
              dictValue: 'add',
              dictLabel: '新增因子',
            },
            {
              dictValue: 'edit',
              dictLabel: '修改因子',
            },
          ],
          placeholder: '请填写类型',
        },
        {
          name: 'institution',
          label: '发布机构或出版社',
          type: 'Input',
          placeholder: '请填写',
          rules: [
            {
              type: 'string',
              max: 50,
              message: '名称不能超过50个字符',
            },
          ],
        },
        {
          name: 'fauditResult',
          label: '审核状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            {
              dictValue: '0',
              dictLabel: '待审核',
            },
            {
              dictValue: '1',
              dictLabel: '审核通过',
            },
            {
              dictValue: '2',
              dictLabel: '审核不通过',
            },
          ],
        },
        {
          name: 'sauditResult',
          label: '复核状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            {
              dictValue: '0',
              dictLabel: '待复核',
            },
            {
              dictValue: '1',
              dictLabel: '复核通过',
            },
            {
              dictValue: '2',
              dictLabel: '复核不通过',
            },
          ],
        },
        {
          name: 'tauditResult',
          label: '对外公开评估状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            {
              dictValue: '3',
              dictLabel: '无需评估',
            },
            {
              dictValue: '0',
              dictLabel: '待评估',
            },
            {
              dictValue: '1',
              dictLabel: '评估通过',
            },
            {
              dictValue: '2',
              dictLabel: '评估不通过',
            },
          ],
        },
      ];
    }
    // 排放因子审核
    if (history.location.pathname.indexOf('emission-factor/examine') >= 0) {
      sessionStorage.setItem('auditType', auditType);

      const auditObj: any = {
        auditList: '审核',
        recheckList: '复核',
        foreignList: '初评',
        finalAssessment: '终评',
      };
      return [
        {
          name: 'commitNumber',
          label: '提交编号',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'factorIsNew',
          label: '类型',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            {
              dictValue: 'add',
              dictLabel: '新增因子',
            },
            {
              dictValue: 'edit',
              dictLabel: '修改因子',
            },
          ],
        },
        {
          name:
            auditType === 'auditList'
              ? 'fAuditResult'
              : auditType === 'recheckList'
              ? 'sAuditResult'
              : auditType === 'finalAssessment'
              ? 'fhAuditResult'
              : 'tAuditResult',
          label: `${auditObj[auditType]}状态`,
          type: 'Select',
          placeholder: '请选择',
          initialValue: '0',
          searchOptionData: [
            {
              dictValue: '0',
              dictLabel: `待${auditObj[auditType]}`,
            },
            {
              dictValue: '1',
              dictLabel: `${auditObj[auditType]}通过`,
            },
            {
              dictValue: '2',
              dictLabel: `${auditObj[auditType]}不通过`,
            },
          ],
        },
        {
          name: 'createBy',
          label: '提交人',
          type: 'Input',
          placeholder: '请填写',
        },
      ];
    }
    // 组织排放因子
    if (
      history.location.pathname.indexOf('emission-factor/organization') >= 0
    ) {
      return [
        {
          name: 'name',
          label: '名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'facilities',
          label: '设施/活动',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'business',
          label: '适用行业',
          type: 'Select',
          searchOptionData: menuList.business,
          placeholder: '请选择',
        },
        {
          name: 'sourceLevel',
          label: '来源类别',
          type: 'Select',
          searchOptionData: menuList.sourceLevel,
          placeholder: '请选择',
        },
      ];
    }
    // 排放因子业务方
    if (history.location.pathname.indexOf('emission-factor/business') >= 0) {
      return [
        {
          name: 'businessName',
          label: '业务方名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'businessLabel',
          label: '业务方标识',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'status',
          label: '状态',
          type: 'Select',
          placeholder: '请选择',
          searchOptionData: [
            {
              label: '启用',
              value: '1',
            },
            {
              label: '禁用',
              value: '0',
            },
          ],
        },
      ];
    }

    // 组织因子评级
    if (
      history.location.pathname.indexOf(RouteMaps.OrganizationFactorRating) >= 0
    ) {
      return [
        {
          name: 'factorName',
          label: '名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
          maxLength: 50,
        },
        {
          name: 'userName',
          label: '提交人',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
          maxLength: 50,
        },
        {
          name: 'type',
          label: '来源',
          type: 'select',
          placeholder: '请填写',
          rules: [],
          searchOptionData: [
            {
              label: '碳云',
              value: 1,
            },
            {
              label: '小程序',
              value: 2,
            },
          ],
        },
        {
          name: 'beginTime',
          label: '提交时间',
          type: 'selectTimck',
          placeholder: '请填写',
          rules: [],
        },
        {
          name: 'opStatus',
          label: '审核状态',
          type: 'select',
          placeholder: '请填写',
          searchOptionData: [
            {
              label: '待审核',
              value: '0',
            },
            {
              label: '审核通过',
              value: '1',
            },
            {
              label: '审核不通过',
              value: '2',
            },
          ],
        },
      ];
    }
    // 证书查询
    if (history.location.pathname.indexOf(RouteMaps.certificatequery) >= 0) {
      return [
        {
          name: 'certificateNum',
          label: '证书编号',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
          maxLength: 50,
        },
        {
          name: 'companyNum',
          label: '组织编号',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
          maxLength: 50,
        },
        {
          name: 'companyName',
          label: '组织名称',
          type: 'Input',
          placeholder: '请填写',
          rules: [],
          maxLength: 50,
        },
        {
          name: 'status',
          label: '证书状态',
          type: 'Select',
          placeholder: '请填写',
          rules: [],
          searchOptionData: [
            {
              label: '正常',
              value: '1',
            },
            {
              label: '冻结',
              value: '2',
            },
          ],
        },
      ];
    }
    return [];
  }, [menuList, auditType, numDistributionOption]);

  const indexColumn = useIndexColumn<SysDictDataResult>(
    (Number(searchParams.pageNum) - 1) * Number(searchParams.pageSize),
  );
  const columns = useDictColumn<SysDictDataResult>({
    onEdit: record => {
      form.setFieldsValue({
        ...record,
      });
    },
    updateStatus: async record => {
      if (history.location.pathname.indexOf('emission-factor/library') >= 0) {
        await apiEditFactorStatus({ id: record.id }).then(({ data }) => {
          VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
          syncCallbackFn();
        });
        return;
      }
      await apiBusinessStatus({ id: record.id }).then(({ data }) => {
        VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
        syncCallbackFn();
      });
    },
    delFn: async record => {
      if (history.location.pathname.includes(RouteMaps.certificatequery)) {
        Modal.confirm({
          title: '证书删除',
          content: '此操作将永久删除, 是否继续?',
          async onOk() {
            await certificateManageDel({ id: record.id }).then(({ data }) => {
              VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
              syncCallbackFn();
            });
          },
        });
      }

      return '';
    },
    factorRatingFn: async () => {
      changeVisableFactorRate(true);
    },
    certifiStatus: async record => {
      await certificateManageEdit({
        id: record.id,
        status: Number(record.status) === 1 ? 2 : 1,
      }).then(({ data }) => {
        VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
        syncCallbackFn();
      });
    },
    history,
    auditType,
    syncCallbackFn,
  });

  const createDictFields = dictParams;
  const closeCreateDictModal = () => {
    setModalFormVal(undefined);
  };

  const onSearch = (params: SearchParams) => {
    if (history.location.pathname.includes(RouteMaps.factorLibrary)) {
      Object.assign(params, {
        year: params?.year && moment(params?.year).format('YYYY'),
        sourceProject:
          params?.sourceProject && params?.sourceProject?.join(','),
        applyYear:
          params?.applyYear && moment(params?.applyYear).format('YYYY'),
      });
    }
    if (Object.keys(params).length)
      setSearchParams({ ...params, pageNum: 1, pageSize: 10 });
    else setSearchParams(pre => ({ ...pre, pageNum: 1, pageSize: 10 }));
  };
  // 获取需要的枚举值 行业 数据类型 发布国家组织 来源类别 状态
  const apiMnumListALLByDictTypeBatchFn = async () => {
    await listALLByDictTypeBatchUsingGET1CDictEnumControllerApi(
      `sourceLanguage,factorDataType,reportCountries,source_project,sourceLevel,factorUnitM,factorUnitZ,PFCseNUM,HFCsEnum,business,factorLabel,firstClassify`,
    ).then(({ data }) => {
      getMenuList({ ...data.data });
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
  const lastSearch = useRef<SearchParams>();
  useEffect(() => {
    if (history.location.pathname === RouteMaps.factorLibrary) {
      apiListALLByDictTypeDataFn();
    }
    if (!lastSearch.current) {
      lastSearch.current = defaultSearch;
      apiMnumListALLByDictTypeBatchFn();
      const searchObj = querystringToObject<SearchParams>();
      if (Object.keys(searchObj).length) {
        const newSearch: SearchParams = {
          ...searchObj,
          pageNum: +searchObj.pageNum,
          pageSize: +searchObj.pageSize,
        };
        lastSearch.current = newSearch;
        setSearchParams(newSearch);
      }

      getDatas(lastSearch.current);
    } else if (
      diffObject(
        shakingObj({ ...lastSearch.current }),
        shakingObj({ ...searchParams }),
      )
    ) {
      lastSearch.current = searchParams;
      getDatas(lastSearch.current);
    }
    updateUrl({ id: editId, ...searchParams });
  }, [searchParams]);
  const returnText = () => {
    if (history.location.pathname === '/emission-factor/business') {
      return '新增业务方';
    }
    if (history.location.pathname === RouteMaps.myFactors) {
      return '新增因子';
    }

    if (history.location.pathname.includes(RouteMaps.certificatequery)) {
      return '新增证书';
    }

    return '';
  };

  const searchFormNameList = useMemo(() => {
    if (isFactorLib) {
      const baseFormNameList = ['name', 'institution', 'unit'];
      return isSimpleSearch
        ? baseFormNameList
        : [...baseFormNameList, 'source', 'sourceProject', 'factorSourceId'];
    }

    if (isMyFactor) {
      return ['name', 'institution'];
    }

    return formList.map(({ name }) => name);
  }, [isFactorLib, isSimpleSearch, formList]);

  const secondaryFormList: SearchFormItem[] = useMemo(() => {
    let secondaryFormNameList: string[] = [];
    if (isFactorLib) {
      secondaryFormNameList = ['applyYear', 'unitM', 'factorOpen', 'status'];
    }

    if (isMyFactor) {
      secondaryFormNameList = [
        'factorMarkType',
        'fauditResult',
        'sauditResult',
        'tauditResult',
      ];
    }

    return formList
      .filter(item => secondaryFormNameList.includes(item.name))
      .map(item => ({
        ...item,
        showLabel: false,
        placeholder: item.label,
        label: '',
      }));
  }, [isFactorLib, formList]);

  return (
    <div className={style.dictWrapper} style={{ flex: '1' }}>
      {/* 组织因子产品列表 */}
      {![RouteMaps.factorProducts].some(item =>
        history.location.pathname.includes(item),
      ) ? (
        <>
          {history.location.pathname.includes(RouteMaps.factorExamine) ? (
            <Tabs
              defaultActiveKey={auditType}
              items={[
                {
                  key: 'auditList',
                  label: `审核列表`,
                },
                {
                  key: 'recheckList',
                  label: `复核列表`,
                },
                {
                  key: 'foreignList',
                  label: `对外公开评估（初评）列表`,
                },
                {
                  key: 'finalAssessment',
                  label: '对外公开评估（终评）列表',
                },
              ]}
              onChange={(key: string) => {
                setAuditType(key);
                form.resetFields();
                setResetForm(!resetForm);
                setSearchParams({
                  pageSize: 10,
                  pageNum: 1,
                  ...defaultParams[key as keyof typeof defaultParams],
                });
                syncCallbackFn();
              }}
            />
          ) : (
            ''
          )}
          <div className={style.header}>
            <SearchForm
              formList={formList.filter(({ name }) =>
                searchFormNameList.includes(name),
              )}
              secondaryFormList={secondaryFormList}
              momentValueTypeNames={['applyYear']}
              onSearch={onSearch}
              visible={resetForm}
              actions={
                isFactorLib
                  ? [
                      {
                        name: isSimpleSearch ? '更多搜索' : '简易搜索',
                        type: 'primary',
                      },
                    ]
                  : undefined
              }
              onClick={index => {
                if (index === 0) {
                  setIsSimpleSearch(!isSimpleSearch);
                }
              }}
              getForm={() => f => {
                searchForm.current = f;
              }}
            />
          </div>
        </>
      ) : (
        <div style={{ padding: '10px 16px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <p>组织名称：{orgDetail.companyName}</p>
            <p style={{ marginLeft: '100px' }}>
              组织编码：{orgDetail.companyNum}
            </p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <p>组织负责人账号：{orgDetail.companyPhone}</p>
          </div>
        </div>
      )}
      <div className={style.tableWrapper}>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          {history.location.pathname === RouteMaps.myFactors ? (
            <Permission flag='system:mark:import'>
              <Button
                icon={<IconFont type='icon-icon-piliangdaoru-1' />}
                type='link'
                className={style.addDict}
                onClick={() => {
                  history.push(RouteMaps.importFactor);
                }}
              >
                导入因子
              </Button>
            </Permission>
          ) : (
            ''
          )}
          {[
            RouteMaps.myFactors,
            RouteMaps.factorBusiness,
            RouteMaps.factorProducts,
            RouteMaps.certificatequery,
          ].some(item => history.location.pathname.indexOf(item) >= 0) && (
            <Permission
              flag={
                // eslint-disable-next-line no-nested-ternary
                history.location.pathname.includes(RouteMaps.myFactors)
                  ? 'system:mark:add'
                  : // eslint-disable-next-line no-nested-ternary
                  history.location.pathname.includes(RouteMaps.factorBusiness)
                  ? 'system:business:add'
                  : history.location.pathname.includes(
                      RouteMaps.certificatequery,
                    )
                  ? 'certificatequery:add'
                  : ''
              }
              isNeedPermision={history.location.pathname.includes(
                RouteMaps.factorProducts,
              )}
            >
              <Button
                className={style.addDict}
                type='link'
                icon={<IconFont type='icon-icon-tianjia' />}
                onClick={() => {
                  if (
                    history.location.pathname === '/emission-factor/business'
                  ) {
                    history.push('/emission-factor/business/add');
                  }
                  if (
                    history.location.pathname.includes(RouteMaps.factorProducts)
                  ) {
                    // todo 排放因子/组织因子配置/产品列表 search 修改
                    history.push(`${RouteMaps.factorProductsAdd}?id=${editId}`);
                  }
                  // 我的因子单据
                  if (history.location.pathname.includes(RouteMaps.myFactors)) {
                    history.push(RouteMaps.mineFactorAdd);
                  }

                  // 新增证书
                  if (
                    history.location.pathname.includes(
                      RouteMaps.certificatequery,
                    )
                  ) {
                    history.push(`${RouteMaps.certificatequery}/add`);
                  }
                }}
              >
                {returnText()}
              </Button>
            </Permission>
          )}
        </div>
        <Table
          columns={
            [...indexColumn, ...columns].map(column => {
              return {
                ...column,
                onCell: (record: { id: number }) => {
                  return {
                    onClick: () => {
                      // @ts-ignore
                      if (column.dataIndex === 'actions') {
                        return;
                      }

                      if (isFactorLib) {
                        if (checkPermissions('system:mark:addByFactor', true)) {
                          history.push(
                            `${RouteMaps.emissionsFactorEdit}?id=${record.id}`,
                          );
                        } else if (
                          checkPermissions('system:factor:query', true)
                        ) {
                          history.push(
                            `${RouteMaps.emissionsFactorDetail}?id=${record.id}`,
                          );
                        }
                      }
                    },
                  };
                },
              };
            }) as ColumnsType<SysDictDataResult>
          }
          dataSource={dataSource}
          className={style.table}
          scroll={{ x: 1300 }}
          pagination={{
            pageSize: Number(searchParams.pageSize),
            total: pageCount || 0,
            current: Number(searchParams.pageNum),
            onChange: (number, size) => {
              setSearchParams(pre => ({
                ...pre,
                pageNum: number,
                pageSize: size,
              }));
            },
          }}
          onChange={(
            pager,
            filter,
            sorter:
              | {
                  field?: React.Key | readonly React.Key[];
                  order?: string | null;
                }
              | {
                  field?: React.Key | readonly React.Key[];
                  order?: string | null;
                }[],
            extra: { action: string },
          ) => {
            if (extra?.action === 'sort' && sorter && !('length' in sorter)) {
              setSearchParams(pre => ({
                ...pre,
                sortKey: sorter.field,
                sortOrderBy: sorter.order === 'ascend' ? 'asc' : 'desc',
              }));
            }
          }}
        />
      </div>
      <Modal
        title='新增字典'
        open={!!modalFormVal}
        onCancel={() => closeCreateDictModal()}
        maskClosable={false}
        width={400}
        className={style.dictModal}
        onOk={async () => {
          setModalOkLoading(true);
          await form
            .validateFields()
            .then(fields => {
              // edit
              if (modalFormVal?.id) {
                return updateDict({ ...modalFormVal, ...fields });
              }
              // create;
              return createSysDict({ ...modalFormVal, ...fields }).then(
                ({ data }) => {
                  if (data?.id) {
                    message.success('创建成功');
                    successFn();
                  }
                },
              );
            })
            .finally(() => {
              setModalOkLoading(false);
            });
        }}
        okButtonProps={{
          loading: modalOkLoading,
        }}
      >
        <Form form={form}>
          {createDictFields.map(item => (
            <Form.Item {...item}>
              <Input placeholder='请输入' />
            </Form.Item>
          ))}
        </Form>
      </Modal>
      <Modal
        title='评价因子等级'
        open={!!visableFactorRate}
        onCancel={() => {
          changeVisableFactorRate(false);
        }}
        maskClosable={false}
        width={400}
        className={style.dictModal}
        onOk={async () => {
          setModalOkLoading(true);
          await form
            .validateFields()
            .then(fields => {
              // edit
              if (modalFormVal?.id) {
                return updateDict({ ...modalFormVal, ...fields });
              }
              // create;
              return createSysDict({ ...modalFormVal, ...fields }).then(
                ({ data }) => {
                  if (data?.id) {
                    message.success('创建成功');
                    successFn();
                  }
                },
              );
            })
            .finally(() => {
              setModalOkLoading(false);
            });
        }}
        okButtonProps={{
          loading: modalOkLoading,
        }}
      >
        <ComStomFrom
          form={form}
          // layout='horizontal'
          listArr={[
            {
              label: '等级选择',
              name: 'goodsName',
              className: 'a1',
              rules: [{ required: true, message: '商品名称不能为空' }],
              baseType: 'Select',
              baseItem: {
                placeholder: '请选择',
                style: { width: '100%' },
                options: [
                  {
                    label: 'A级',
                    value: 1,
                  },
                  {
                    label: 'B级',
                    value: 2,
                  },
                  {
                    label: 'C级',
                    value: 3,
                  },
                  {
                    label: 'S级',
                    value: 4,
                  },
                ],
              },
            },
            {
              label: '奖励类型',
              name: 'goodsName-1',
              className: 'a1',
              rules: [{ required: true, message: '商品名称不能为空' }],
              baseType: 'RadioGroup',
              baseItem: {
                style: { width: '100%' },
                options: [
                  {
                    label: '现金',
                    value: 1,
                  },
                  {
                    label: '查询次数',
                    value: 2,
                  },
                ],
              },
            },
            {
              label: '奖励数额',
              name: 'goodsName-1',
              className: 'a1',
              rules: [{ required: true, message: '商品名称不能为空' }],
              baseType: 'InputNumber',
              baseItem: {
                style: { width: '100%' },
                placeholder: '请输入',
                addonAfter: '元',
              },
            },
            {
              label: '说明',
              name: 'goodsName-1',
              className: 'a1',
              rules: [{ required: true, message: '商品名称不能为空' }],
              baseType: 'TextArea',
              baseItem: {
                placeholder: '请输入',
              },
            },
          ]}
        />
      </Modal>
    </div>
  );
};

export default Dict;
