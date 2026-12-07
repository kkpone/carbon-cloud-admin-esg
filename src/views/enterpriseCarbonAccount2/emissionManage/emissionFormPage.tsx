/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-31 17:34:12
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-06 18:27:16
 */
/**
 * @file 排放源 新增 复制 编辑 详情
 * @author lixingchen
 * */

import { FormActions } from '@src/components/FormActions';
import FormItemUtil from '@src/components/FormUtil/FormItemUtil';
import { formPropsInit } from '@src/components/FormUtil/util';
import {
  Dicts,
  EmissionFactorMenu,
} from '@src/views/emission/utils/index-type';
import {
  factorType,
  GHGFirstSelect,
  GHGSecondSelect,
  ISOFirstSelect,
  isoGhgCategory,
  ISOSecondSelect,
} from '@src/views/enterpriseCarbonAccount2/listInfo/util';
import { Button, Form, Table } from 'antd';
import { FormProps } from 'antd/lib/form';
import moment from 'dayjs';
import { cloneDeep } from 'lodash-es';
import { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import '../style.less';

import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';
import {
  apiFactorQuery,
  apiListALLByDictTypeData,
  apiMnumListALLByDictTypeBatch,
  ColUmsType,
} from '@/views/emission/service';

import { FactorGasTableColumns } from './columns';
import {
  apiDefaultValue,
  apiSourceAdd,
  apiSourceCopy,
  apiSourceEdit,
  apiSourceListGas,
  apiSourceQueryCopy,
  apiSourceQueryInfo,
  apiUnitExchange,
} from '../service';

const EmissionFormPage = () => {
  const GHGFirstSelects = cloneDeep(GHGFirstSelect);
  const GHGSecondSelects = cloneDeep(GHGSecondSelect);
  const ISOFirstSelects = cloneDeep(ISOFirstSelect);
  const ISOSecondSelects = cloneDeep(ISOSecondSelect);
  const history = useHistory();
  const [form] = Form.useForm();
  const [factorId, setFactorId] = useState(
    sessionStorage.getItem('factorId') || '',
  );
  const [gHGFirstSelect, setGHGFirstSelect] = useState<any>([]);
  const [isoFirstSelect, setIsoFirstSelect] = useState<any>();
  const [pageType, setPageType] = useState('');
  const [numberFactorDatas, setNumberFactorDatas] = useState<ColUmsType[]>([]);
  const [cascaderOptions, getCascaderOptions] = useState<Dicts[]>([]);
  const [ghgSecondSelect, setGhgSecondSelect] = useState<any>();
  const [isoSecondSelect, setIsoSecondSelect] = useState<any>();
  // 支撑材料
  // 模型排放源id
  const customSourceId =
    new URLSearchParams(location.search).get('customSourceId') || '';

  const categoryId = new URLSearchParams(location.search).get('categoryId');
  const classifyType = new URLSearchParams(location.search).get('classifyType');

  // 单位换算比例
  const [actUnit, setActUnit] = useState('');
  const [factorUnit, setFactorUnit] = useState('');
  const transUnit = (unitMListRes: any, unitMTreeRes: any, data: any) => {
    const unitMList = unitMListRes.data.data.factorUnitM;
    const unitMTree = unitMTreeRes.data.data;
    const sourceName = unitMList.find(
      (item: any) => item.dictValue === data.data.data.activityUnit,
    )?.sourceName;
    const dictValue = unitMTree.find(
      (item: any) => item.dictLabel === sourceName,
    )?.dictValue;
    return [dictValue, data.data.data.activityUnit];
  };
  // 获取枚举值
  const [menuList, getMenuList] = useState<EmissionFactorMenu>({});
  const culDisAbled = () => {
    if (history.location.pathname.includes('Add')) {
      setPageType('add');
    }
    if (history.location.pathname.includes('Edit')) {
      // 正式编辑
      setPageType('edit');
    }
    if (history.location.pathname.includes('Copy')) {
      setPageType('copy');
    }

    if (history.location.pathname.includes('Detail')) {
      setPageType('detail');

      return true;
    }
    return false;
  };
  const apiMnumListALLByDictTypeBatchFn = async () => {
    const { data } = await apiMnumListALLByDictTypeBatch({
      dictTypes: `sourceLanguage,factorDataType,reportArea,sourceLevel,factorUnitM,factorUnitZ,PFCseNUM,HFCsEnum,business,factorLabel,reportCountries,methaneUnitZ,nitrousUnitZ,hydrofluorocarbonUnitZ,perfluorocarbonUnitZ,sulfurUnitZ,nitrogenUnitZ,cequivalentUnitZ,firstClassify,placeOfPublication,formulaChance,documentType,carrierTypes,formulaUnitZ,formulaUnitM,forestryUnitZ,forestryUnitM,co2eFormulaUnitZ,co2eForestryUnitZ,transportationKMZ,co2eTransportationKMZ,transportationKMM,transportationTKMZ,co2eTransportationTKMZ,transportationTKMM`,
    });
    getMenuList({ ...data.data });
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    factorId &&
      apiFactorQuery({
        id: factorId,
      }).then((res: any) => {
        const resultData = res?.data?.data;
        // 获取因子后转换单位
        const { activityUnit } = form.getFieldsValue(true);
        const { unit } = res.data.data;
        const factorUnit = unit?.split('/')[1];
        setFactorUnit(factorUnit);
        if (activityUnit) {
          const actUnit =
            data.data?.factorUnitM?.find(
              item => item.dictValue === activityUnit,
            )?.dictLabel || '';
          setActUnit(actUnit || '');
          changUnitApi(actUnit, factorUnit);
        }
        const gasTemplate = JSON.parse(
          sessionStorage.getItem('gasTemplate') || '[]',
        );
        const factorGas = resultData.gasData;
        form.setFieldsValue({
          ...form.getFieldsValue(true),
          factorSource: resultData.institution,
          factorType: resultData.factorType,
          factorPublic: moment(resultData.year),
          factorScore: resultData.factorType,
        });
        gasTemplate?.forEach((item: any, index: number) => {
          factorGas?.forEach((ite: any) => {
            if (item.type === ite.type) {
              gasTemplate[index] = ite;
            }
          });
        });

        setNumberFactorDatas(gasTemplate);
      });
  };
  const apiListALLByDictTypeDataFn = async () => {
    await apiListALLByDictTypeData({ dictType: 'factorUnitM' }).then(
      ({ data }) => {
        getCascaderOptions(data?.data || []);
      },
    );
  };
  const changeDenominator = (option: any) => {
    let item;
    if (Array.isArray(option)) {
      item = option[option.length - 1];
    } else {
      item = option;
    }
    const { dictLabel } = item;
    setFactorUnit(dictLabel);
    changUnitApi(actUnit, dictLabel);
  };
  const columns: any = FactorGasTableColumns({
    isDisabled: pageType,
    menuList,
    factorId,
    cascaderOptions,
    setFactorDatas: setNumberFactorDatas,
    changeDenominator,
  });
  // const columns = [];
  /** 基础信息表单 */
  const basicsFormProps: FormProps = {
    ...formPropsInit(),
    form,
    layout: 'vertical',
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
  };
  const getDetailData = () => {
    let api;
    if (history.location.pathname.includes('Copy')) {
      api = apiSourceQueryCopy;
    } else {
      api = apiSourceQueryInfo;
    }

    Promise.all([
      apiMnumListALLByDictTypeBatch({ dictTypes: 'factorUnitM' }),
      apiListALLByDictTypeData({ dictType: 'factorUnitM' }),
      api(customSourceId),
    ]).then(
      ([unitMListRes, unitMTreeRes, data]: [
        unitMListRes: any,
        unitMTreeRes: any,
        data: any,
      ]) => {
        form.setFieldsValue({
          ...data.data.data,
          factorPublic: moment(data.data.data.factorPublic),
          activityUnit: transUnit(unitMListRes, unitMTreeRes, data),
        });
        setGhgSecondSelect(
          GHGSecondSelect.filter(
            item => item.pid === data.data.data.ghgCategory,
          ),
        );
        setIsoSecondSelect(
          ISOSecondSelect.filter(
            item => item.pid === data.data.data.isoCategory,
          ),
        );
        !factorId && setNumberFactorDatas(data.data.data?.gasList || []);
      },
    );

    // api(customSourceId).then((res: any) => {
    //   form.setFieldsValue({
    //     ...res.data.data,
    //     factorPublic: moment(res.data.data.factorPublic),
    //   });
    //   setGhgSecondSelect(
    //     GHGSecondSelect.filter(item => item.pid === res.data.data.ghgCategory),
    //   );
    //   setIsoSecondSelect(
    //     ISOSecondSelect.filter(item => item.pid === res.data.data.isoCategory),
    //   );
    //   !factorId && setNumberFactorDatas(res.data.data?.gasList || []);
    // });
  };
  const getGasList = () => {
    apiSourceListGas({
      sourceCategoryId: categoryId,
    }).then((res: any) => {
      sessionStorage.setItem(
        'gasTemplate',
        JSON.stringify(res.data.data.gasList),
      );
      !factorId && setNumberFactorDatas(res.data.data.gasList || []);
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        gwp: res.data.data.gwp,
        ghgCategory: res.data.data.ghgCategory,
        isoCategory: res.data.data.isoCategory,
      });
      // const ghgSeconde = GHGSecondSelect.filter(
      //   item => item.pid === res.data.data.ghgCategory,
      // );
      // const isoSecend = ISOSecondSelect.filter(
      //   item => item.pid === res.data.data.isoCategory,
      // );
      // if (classifyType !== '2') {
      //   ghgSeconde.forEach((item: any) => {
      //     if (res.data.data.ghgClassifyList?.includes(item.id)) {
      //       item.disabled = false;
      //     } else {
      //       item.disabled = true;
      //     }
      //   });
      //   isoSecend.forEach((item: any) => {
      //     if (res.data.data.isoClassifyList?.includes(item.id)) {
      //       item.disabled = false;
      //     } else {
      //       item.disabled = true;
      //     }
      //   });
      //   ISOFirstSelects.forEach((item: any) => {
      //     if (res.data.data.isoCategory === item.id) {
      //       item.disabled = false;
      //     } else {
      //       item.disabled = true;
      //     }
      //   });
      //   GHGFirstSelects.forEach((item: any) => {
      //     if (res.data.data.ghgCategory === item.id) {
      //       item.disabled = false;
      //     } else {
      //       item.disabled = true;
      //     }
      //   });
      // }

      setGHGFirstSelect(GHGFirstSelects);
      // setGhgSecondSelect(ghgSeconde);

      setIsoFirstSelect(ISOFirstSelects);
      // setIsoSecondSelect(isoSecend);
    });
  };
  useEffect(() => {
    culDisAbled();
    apiMnumListALLByDictTypeBatchFn();
    apiListALLByDictTypeDataFn();
    // 跳转选择因子后返回本页面的反显处理
    const emsInfo = JSON.parse(sessionStorage.getItem('emssionInfo') || '{}');

    const keys = Object.keys(emsInfo);
    if (keys.length) {
      keys.forEach(key => {
        if (key === 'ghgCategory') {
          const secondSelect = GHGSecondSelect.filter(
            item => item.pid === emsInfo[key],
          );
          setGhgSecondSelect(secondSelect);
        }
        if (key === 'isoCategory') {
          const secondSelect = ISOSecondSelect.filter(
            item => item.pid === emsInfo[key],
          );
          setIsoSecondSelect(secondSelect);
        }
      });
      setTimeout(() => {
        form.setFieldsValue({
          ...form.getFieldsValue(true),
          ...emsInfo,
          factorPublic: moment(emsInfo.factorPublic),
        });
      }, 200);
    } else if (customSourceId) {
      setTimeout(() => {
        getDetailData();
      }, 400);
    }
    if (!customSourceId) {
      apiDefaultValue().then((res: any) => {
        form.setFieldsValue({
          ...form.getFieldsValue(true),
          sourceId: res.data.data.sourceId,
        });
      });
    }
    getGasList();
  }, []);
  const changUnitApi = (unitOne: string, unitTwo: string) => {
    if (unitOne && unitTwo) {
      apiUnitExchange({ unitOne, unitTwo }).then((res: any) => {
        form.setFieldsValue({
          ...form.getFieldsValue(true),
          unitConver: res.data.data.unitValue,
        });
      });
    }
  };
  const resetClassify = ({
    ghgCa,
    isoCl,
    isoCa,
    ghgCl,
  }: {
    ghgCa: string | undefined | null;
    isoCl: string | undefined | null;
    isoCa: string | undefined | null;
    ghgCl: string | undefined | null;
  }) => {
    const isoSecondSelect = ISOSecondSelects.filter(item => item.pid === isoCa);
    const ghgSecondSelect = GHGSecondSelects.filter(item => item.pid === ghgCa);

    setGhgSecondSelect(ghgSecondSelect);
    setIsoSecondSelect(isoSecondSelect);
    form.setFieldsValue({
      ...form.getFieldsValue(true),
      ghgCategory: ghgCa,
      ghgClassify: ghgCl,
      isoCategory: isoCa,
      isoClassify: isoCl,
    });
  };
  const baseFormItems: any = [
    {
      label: '排放源名称',
      name: 'name',
      type: 'input',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: pageType === 'detail',
      },
    },
    {
      label: '排放源ID',
      name: 'sourceId',
      placeholder: '请选择',
      type: 'inputNumber',
      rules: pageType !== 'detail',
      props: {
        disabled: pageType === 'detail' || pageType === 'edit',
      },
    },
    {
      label: '排放设施/活动',
      name: 'facility',
      placeholder: '请输入',
      type: 'input',
      rules: pageType !== 'detail',
      padding: '0',
      props: {
        disabled: pageType === 'detail',
      },
    },
    {
      label: 'GHG分类',
      name: 'ghgCategory',
      placeholder: '请选择',
      type: 'select',
      rules: pageType !== 'detail',
      props: {
        disabled: pageType === 'detail' || classifyType === '0',
        options: gHGFirstSelect,
        fieldNames: {
          label: 'category',
          value: 'id',
        },
        onChange(id: string) {
          const { ghgClassify, isoCategory, isoClassify } =
            form.getFieldsValue(true);
          const [ghgCa, ghgCl, isoCa, isoCl] = isoGhgCategory({
            ghgCategory: id,
            ghgClassify,
            isoCategory,
            isoClassify,
            type: 'ghgCategory',
          });
          resetClassify({ ghgCa, ghgCl, isoCl, isoCa });
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            ghgClassify: undefined,
            isoClassify: undefined,
          });
        },
      },
    },
    {
      label: 'GHG类别',
      name: 'ghgClassify',
      placeholder: '请选择',
      type: 'select',
      rules: pageType !== 'detail',
      props: {
        disabled: pageType === 'detail',
        options: ghgSecondSelect,
        fieldNames: {
          label: 'category',
          value: 'id',
        },
        onChange(id: string) {
          const { ghgCategory, isoCategory, isoClassify } =
            form.getFieldsValue(true);
          const [ghgCa, ghgCl, isoCa, isoCl] = isoGhgCategory({
            ghgCategory,
            ghgClassify: id,
            isoCategory,
            isoClassify,
            type: 'ghgClassify',
          });
          resetClassify({ ghgCa, ghgCl, isoCl, isoCa });
        },
      },
    },
    {
      label: '',
      name: '',
      placeholder: '',
      type: '',
      rules: false,
      props: {
        style: { display: 'none' },
      },
    },
    {
      label: 'ISO分类',
      name: 'isoCategory',
      placeholder: '请选择',
      type: 'select',
      // padding: '0',
      rules: pageType !== 'detail',
      props: {
        disabled: pageType === 'detail' || classifyType === '1',
        options: isoFirstSelect,
        fieldNames: {
          label: 'category',
          value: 'id',
        },
        onChange(id: string) {
          const { ghgClassify, ghgCategory, isoClassify } =
            form.getFieldsValue(true);
          const [ghgCa, ghgCl, isoCa, isoCl] = isoGhgCategory({
            ghgCategory,
            ghgClassify,
            isoCategory: id,
            isoClassify,
            type: 'isoCategory',
          });
          resetClassify({ ghgCa, ghgCl, isoCl, isoCa });
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            ghgClassify: undefined,
            isoClassify: undefined,
          });
        },
      },
    },
    {
      label: 'ISO类别',
      name: 'isoClassify',
      placeholder: '请选择',
      type: 'select',
      rules: pageType !== 'detail',
      props: {
        disabled: pageType === 'detail',
        options: isoSecondSelect,
        fieldNames: {
          label: 'category',
          value: 'id',
        },
        onChange(id: string) {
          const { ghgClassify, ghgCategory, isoCategory } =
            form.getFieldsValue(true);
          const [ghgCa, ghgCl, isoCa, isoCl] = isoGhgCategory({
            ghgCategory,
            ghgClassify,
            isoCategory,
            isoClassify: id,
            type: 'isoClassify',
          });
          resetClassify({ ghgCa, ghgCl, isoCl, isoCa });
        },
      },
    },
  ];
  const activeFormItems: any = [
    // {
    //   label: '活动数据单位',
    //   name: 'activityUnit',
    //   type: 'select',
    //   rules: pageType !== 'detail',
    //   placeholder: '请输入',
    //   props: {
    //     disabled: pageType === 'detail',
    //     options: menuList.factorUnitM?.map(item => {
    //       return {
    //         value: item.dictValue,
    //         label: item.dictLabel,
    //       };
    //     }),
    //     onChange(value: string, item: any) {
    //       const { label } = item;
    //       setActUnit(label);
    //       changUnitApi(label, factorUnit);
    //     },
    //   },
    // },
    {
      label: '活动数据单位',
      name: 'activityUnit',
      type: 'cascader',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: pageType === 'detail',
        options: cascaderOptions,
        displayRender(label: any) {
          return label[label.length - 1];
        },
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          children: 'enumList',
        },
        onChange(value: string, item: any) {
          if (item.length === 2) {
            const { dictLabel } = item[1];
            setActUnit(dictLabel);
            changUnitApi(dictLabel, factorUnit);
          }
        },
      },
    },
    {
      label: '活动数据记录方式',
      name: 'activityRecordWay',
      type: 'input',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: pageType === 'detail',
      },
    },
    {
      label: '活动数据保存部门',
      name: 'activityDept',
      padding: '0',
      type: 'input',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: pageType === 'detail',
      },
    },
    {
      label: '活动数据类别',
      name: 'activityCategory',
      type: 'select',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: pageType === 'detail',
        options: [
          { value: '6', label: '自动连续测量' },
          { value: '3', label: '定期测量' },
          { value: '1', label: '自行推估' },
        ],
        onChange(e: string) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            activityScore: e,
          });
        },
      },
    },
    {
      label: '活动数据评分',
      padding: '0',
      name: 'activityScore',
      type: 'input',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: true,
      },
    },
  ];
  const evaluateFormItems: any = [
    {
      label: '排放因子类别',
      name: 'factorType',
      type: 'select',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: pageType === 'detail',
        options: factorType,
        onChange(value: string) {
          form.setFieldsValue({
            ...form.getFieldsValue(true),
            factorScore: value,
          });
        },
      },
    },
    {
      label: '排放因子评分',
      name: 'factorScore',
      type: 'input',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: true,
      },
    },
    {
      label: '排放因子来源',
      name: 'factorSource',
      type: 'input',
      padding: '0',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        disabled: pageType === 'edit' || pageType === 'detail' || !!factorId,
      },
    },
    {
      label: '发布年份',
      name: 'factorPublic',
      type: 'date',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        picker: 'year',
        disabled: pageType === 'edit' || pageType === 'detail' || !!factorId,
      },
    },
  ];
  const gasEmissionFormItems: any = [
    {
      label: '',
      name: 'gasList',
      type: 'render',
      rules: false,
      placeholder: '',
      col: 24,
      padding: '0',
      render() {
        return (
          <Table
            style={{ marginTop: 12 }}
            bordered
            dataSource={numberFactorDatas}
            columns={columns}
            pagination={false}
          />
        );
      },
    },
    {
      label: '单位换算比例（活动数据单位/排放因子分母单位）',
      name: 'unitConver',
      type: 'inputNumber',
      rules: pageType !== 'detail',
      placeholder: '请输入',
      props: {
        // eslint-disable-next-line @typescript-eslint/no-loss-of-precision
        max: 99999999999.9999999999,
        min: 0.0000000001,
        disabled: pageType === 'detail',
      },
    },
  ];

  const renturnBtnArr = () => {
    const cancel = {
      type: 'default',
      title: '取消',
      onClick: async () => {
        history.goBack();
        sessionStorage.removeItem('factorId');
        sessionStorage.removeItem('emssionInfo');
      },
    };
    const save = {
      type: 'primary',
      title: '保存',
      onClick: async () => {
        form.validateFields().then(values => {
          const data = {
            ...values,
            factorPublic: moment(values.factorPublic).format('YYYY-MM-DD'),
            gasList: numberFactorDatas,
            categoryId,
            factorId: factorId || form.getFieldValue('factorId'),
            customSourceId,
            activityUnit: values.activityUnit.length && values.activityUnit[1],
          };
          let api;

          if (pageType === 'copy') {
            api = apiSourceCopy;
          } else if (pageType === 'edit') {
            api = apiSourceEdit;
          } else {
            api = apiSourceAdd;
          }

          api(data).then((res: any) => {
            if (res.data.code === 200) {
              Toast('success', '操作成功');
              sessionStorage.removeItem('factorId');
              sessionStorage.removeItem('emssionInfo');
              setTimeout(() => {
                history.goBack();
              }, 500);
            }
          });
        });
      },
    };

    if (pageType === 'detail') {
      return [cancel];
    }
    return [save, cancel];
  };
  const clearFactor = () => {
    setFactorId('');
    sessionStorage.removeItem('factorId');
    apiSourceListGas({
      sourceCategoryId: categoryId,
    }).then((res: any) => {
      sessionStorage.setItem(
        'gasTemplate',
        JSON.stringify(res.data.data.gasList),
      );
      setNumberFactorDatas(res.data.data.gasList || []);
      form.setFieldsValue({
        ...form.getFieldsValue(true),
        gwp: '',
        factorType: '',
        factorScore: '',
        factorSource: '',
        factorPublic: '',
      });
    });
  };
  return (
    <div style={{ padding: 0 }} className='emission-box'>
      <div className='form-box'>
        <span className='title'>基本信息</span>
        <FormItemUtil
          antdFormProps={basicsFormProps}
          formItems={baseFormItems}
          paddRight={30}
        />
      </div>
      <div className='form-box'>
        <span className='title'>活动数据</span>
        <FormItemUtil
          antdFormProps={basicsFormProps}
          formItems={activeFormItems}
          paddRight={30}
        />
      </div>

      <div className='form-box'>
        <span className='title'>温室气体排放</span>
        <div className='flex-d-c'>
          <div className='flex-j-b flex-a-c'>
            <span>排放因子（以下温室气体类型必填其一）</span>
            {pageType === 'detail' ? (
              ''
            ) : (
              <div>
                {factorId ? (
                  <Button
                    type='default'
                    style={{ marginRight: 20 }}
                    onClick={clearFactor}
                  >
                    取消选择
                  </Button>
                ) : (
                  ''
                )}
                <Button
                  type='primary'
                  onClick={() => {
                    sessionStorage.setItem(
                      'emssionInfo',
                      JSON.stringify({
                        ...form.getFieldsValue(true),
                      }),
                    );

                    history.push(
                      `${RouteMaps.enterpriseCarbonDicSelectFactor}`,
                    );
                  }}
                >
                  选择排放因子
                </Button>
              </div>
            )}
          </div>
          <FormItemUtil
            antdFormProps={basicsFormProps}
            formItems={gasEmissionFormItems}
            paddRight={30}
          />
        </div>
      </div>
      <div className='form-box'>
        <span className='title'>排放因子评价</span>
        <FormItemUtil
          antdFormProps={basicsFormProps}
          formItems={evaluateFormItems}
          paddRight={30}
        />
      </div>
      {/* @ts-ignore */}
      <FormActions place='center' buttons={renturnBtnArr()} />
    </div>
  );
};
export default EmissionFormPage;
