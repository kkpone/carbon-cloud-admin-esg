/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-07-07 11:48:00
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-09 11:22:07
 */
import { FormInstance, InputNumber } from 'antd';
import { ColumnsType, ColumnType } from 'antd/lib/table';
import BigNumber from 'bignumber.js';
import { useMemo } from 'react';
import { useHistory } from 'react-router-dom';

import { sourceLevelOptions } from './const';
import {
  CarbonFactorFormula,
  EmissionFactorMenu,
  FactorInfoForms,
  FormJsonItemType,
  GasDatum,
  UploadFiles,
} from './index-type';
import { ModalLabel } from '../library/component/modal';

/**
 * @description table 表头 序号
 * @param start number 起始值
 */
export const useIndexColumn = <T,>(start: number): ColumnsType<T> =>
  useMemo(
    () => [
      {
        title: '序号',
        dataIndex: 'pk',
        fixed: 'left',
        width: 100,
        render: (t: any, _: unknown, index: number) => {
          return start + index + 1;
        },
      },
    ],
    [start],
  );

/**
 * @description column ellipsis
 */
export const addEllipsisToColumn = <T,>(
  columns: ColumnType<T>[],
  dealFn?: (c: ColumnType<T>) => boolean,
): ColumnType<T>[] => {
  return columns.map(c => ({ ...c, ellipsis: dealFn?.(c) ?? true }));
};
/**
 * @description 因子表头
 */
export const getEmissionFactorColumns = <T,>(): ColumnsType<T> => [
  {
    title: '名称',
    dataIndex: 'name',
    fixed: 'left',
    width: 180,
  },
  {
    title: '一级分类',
    dataIndex: 'firstClassify',
    width: 100,
    ellipsis: true,
  },
  {
    title: '二级分类',
    dataIndex: 'secondClassify',
    width: 100,
    ellipsis: true,
  },
  {
    title: '设施/活动',
    dataIndex: 'facilities',
    width: 180,
  },
  {
    title: '适用行业',
    dataIndex: 'business',
    width: 180,
  },
  {
    title: '发布年份',
    dataIndex: 'year',
    width: 180,
  },
  {
    title: '发布机构',
    dataIndex: 'institution',
    width: 180,
  },
  {
    title: '发布国家/组织',
    dataIndex: 'countries',
    width: 180,
  },
  {
    title: '来源类别',
    dataIndex: 'sourceLevel',
    width: 180,
  },
];

type SourceFormJson = {
  fileList: UploadFiles[];
  menuList: EmissionFactorMenu;
  documentType: string;
};

export const renderPlaceHolder =
  (isDisabled?: boolean) => (defaultPlaceholder?: string) =>
    !isDisabled ? defaultPlaceholder || '请输入' : '-';
/**
 * @description 组织信息表头
 */
export const companyInfoForm = () => {
  const placeholderFn = renderPlaceHolder(true)();
  return [
    {
      name: '发布组织',
      type: 'input',
      title: 'companyName',
      disabled: true,
      placeholder: placeholderFn,
    },
    {
      name: '组织编码',
      type: 'input',
      title: 'companyNum',
      disabled: true,
      placeholder: placeholderFn,
    },
  ];
};
const culDisAbled = () => {
  if (
    window.location.pathname.indexOf('detail') >= 0 ||
    window.location.pathname.includes('show')
  ) {
    return true;
  }
  return false;
};

const isAddFactorSource = () => window.location.pathname.includes('new');

/**
 * @description 因子来源表单字段
 */
export const useSourceFormJson = ({
  fileList,
  menuList,
  documentType,
  form,
}: SourceFormJson) => {
  return useMemo<FormJsonItemType[]>(() => {
    const sourceProject =
      documentType === 'pg'
        ? [
            {
              name: '来源项目',
              title: 'sourceProject',
              type: 'select',
              rules: false,
              placeholder: '',
              col: 16,
              disabled: culDisAbled(),
              select_list: menuList.source_project,
              mode: 'multiple',
            },
          ]
        : [];
    const sourceIdItem = !isAddFactorSource()
      ? [
          {
            name: '来源ID',
            placeholder: !culDisAbled() ? '请填写' : '-',
            title: 'sourceId',
            type: 'oneInput1',
            disabled: true,
            maxLength: 500,
            isNeedButton: true,
            require: [],
          },
        ]
      : [];
    return [
      {
        name: '来源文件类型',
        type: 'select',
        title: 'documentType',
        disabled: culDisAbled(),
        select_list: menuList.documentType,
      },
      ...sourceProject,
      {
        name: '来源文件名称',
        placeholder: !culDisAbled() ? '请填写' : '-',
        title: 'source',
        type: 'input',
        maxLength: 100,
        rules: true,
        disabled: culDisAbled(),
        require: [
          { required: true, message: '来源文件名称不能为空' },
          { max: 500, message: '最多可输入500个字符' },
        ],
      },
      {
        name: '发布机构或出版者（全称）',
        type: 'input',
        title: 'institution',
        maxLength: 100,
        disabled: culDisAbled(),
        require: [
          { required: true, message: '发布机构或出版者（全称）不能为空' },
          { max: 50, message: '最多可输入50个字符' },
        ],
      },
      {
        name: '发布机构或出版者（简称）',
        type: 'input',
        maxLength: 50,
        title: 'institutionShort',
        disabled: culDisAbled(),
      },
      {
        name: 'GWP 转化标准',
        title: 'gwp',
        type: 'select',
        rules: false,
        placeholder: '',
        col: 16,
        disabled: culDisAbled(),
        select_list: menuList.gwpVersion,
      },
      {
        name: '发布年份',
        type: 'year',
        title: 'year',
        disabled: culDisAbled(),
        require: [{ required: true, message: '发布年份不能为空' }],
      },
      {
        name: '发布日期',
        type: 'date',
        title: 'publishDate',
        disabled: culDisAbled(),
      },
      {
        name: '发布机构地区',
        type: 'select',
        title: 'countries',
        select_list: menuList.reportCountries,
        disabled: culDisAbled(),
        require: [{ required: true, message: '请选择发布机构地区' }],
        props: {
          showSearch: true,
          filterOption: (input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
        },
      },
      {
        name: '来源类别',
        type: 'select',
        title: 'sourceLevel',
        disabled: culDisAbled(),
        select_list: menuList.sourceLevel,
      },
      {
        name: '来源级别',
        type: 'select',
        title: 'level',
        select_list: sourceLevelOptions,
        disabled: culDisAbled(),
        require: [{ required: true, message: '请选择来源级别' }],
      },
      // {
      //   name: '起止页码',
      //   type: 'input',
      //   maxLength: 50,
      //   class: 'oneRow8',
      //   title: 'startEndPage',
      //   disabled: culDisAbled(),
      // },
      ...sourceIdItem,
      {
        name: '网址资源',
        placeholder: !culDisAbled() ? '请填写' : '-',
        title: 'url',
        type: 'oneInput1',
        disabled: culDisAbled(),
        maxLength: 500,
        isNeedButton: true,
        require: [],
      },
      {
        name: '源文件',
        placeholder: !culDisAbled() ? '逗号间隔' : '-',
        title: 'multipartFileList',
        disabled: culDisAbled(),
        type: 'upload',
        class: 'oneRow3',
        require: [],
      },
    ];
  }, [fileList, menuList, documentType]);
};
type BaseFormJsonProps = Omit<SourceFormJson, 'fileList' | 'isOwner'> & {
  dataValue?: Partial<FactorInfoForms>;
  form?: FormInstance;
};
/**
 * @description 基本信息表单字段
 */
export const useBaseFormJson = ({ menuList, dataValue }: BaseFormJsonProps) =>
  useMemo<FormJsonItemType[]>(() => {
    return [
      {
        name: '名称（简体中文）',
        type: 'input',
        title: 'name',
        disabled: culDisAbled(),
        require: [
          { required: true, message: '名称（简体中文）不能为空' },
          {
            type: 'string',
            max: 100,
            message: '不能超过100个字符',
          },
        ],
      },
      {
        name: '规格/型号',
        type: 'input',
        disabled: culDisAbled(),
        title: 'specification',
        placeholder: !culDisAbled() ? '多个规格/型号用中文逗号间隔' : '-',
        require: [
          {
            type: 'string',
            max: 100,
            message: '不能超过100个字符',
          },
        ],
      },
      {
        name: '名称（源语言）',
        type: 'input',
        disabled: culDisAbled(),
        title: 'sourceLanguageName',
        require: [
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (getFieldValue('sourceLanguageName')?.length > 100) {
                return Promise.reject(new Error('不能超过100个字符'));
              }
              if (getFieldValue('sourceLanguage') && !value) {
                return Promise.reject(new Error('名称（源语言）不能为空'));
              }
              return Promise.resolve('');
            },
          }),
          { required: true, message: '名称（简体中文）不能为空' },
          {
            type: 'string',
            max: 100,
            message: '不能超过100个字符',
          },
        ],
      },
      {
        name: '因子ID',
        type: 'input',
        disabled: culDisAbled(),
        // class: 'oneRow2',
        title: 'factorSourceId',
        placeholder: !culDisAbled() ? '请输入' : '-',
        require: [
          {
            type: 'string',
            max: 50,
            message: '不能超过50个字符',
          },
        ],
      },
      {
        name: '适用行业',
        placeholder: !culDisAbled() ? '逗号间隔' : '-',
        title: 'business',
        type: 'oneInput',
        class: 'oneRow4',
        disabled: culDisAbled(),
        buttontext: '选择行业',
        modelLabel: ModalLabel.business,
        require: [{ required: true, message: '请选择适用行业' }],
      },
      {
        name: '因子标签',
        placeholder: !culDisAbled() ? '逗号间隔' : '-',
        title: 'labelFactor',
        type: 'oneInput',
        class: 'oneRow10',
        disabled: culDisAbled(),
        buttontext: '选择标签',
        modelLabel: ModalLabel.factorLabel,
        require: [{ required: true, message: '请选择因子标签' }],
      },
      {
        name: '适用场景',
        placeholder: !culDisAbled() ? '请描述该因子的适用场景' : '-',
        title: 'description',
        type: 'oneTextarea',
        disabled: culDisAbled(),
        class: 'oneRow11',
        maxLength: 1000,
        require: [
          {
            type: 'string',
            max: 1000,
            message: '不能超过1000个字符',
          },
        ],
      },
      {
        name: '备注',
        title: 'remake',
        type: 'oneTextarea',
        disabled: culDisAbled(),
        class: 'oneRow12',
        maxLength: 1000,
        require: [
          {
            type: 'string',
            max: 1000,
            message: '不能超过1000个字符',
          },
        ],
      },
    ];
  }, [dataValue, menuList]);

export enum FormulaTips {
  '二氧化碳排放量=低位发热量*单位热值含碳量*燃料碳氧化率*二氧化碳与碳的分子量之比',
  '林业碳汇量=基本木材密度*生物量扩展系数*（1+根茎比）*生物量含碳率*二氧化碳与碳的相对分子量之比',
  '每公里碳排放=单位体积燃油排放量/单位体积燃油可行驶里程',
  '吨公里碳排放=单位体积燃油排放量*吨公里消耗燃油量 ',
}

/**
 * @description 因子数据 表单字段
 */
export const useFactorDataFormJson = ({
  menuList,
  form,
  dataValue,
}: BaseFormJsonProps) => {
  const history = useHistory();
  return useMemo<FormJsonItemType[]>(() => {
    return [
      {
        // 1 数值类 2 公式类
        name: `数据类型`,
        type: 'select',
        title: 'factorType',
        disabled: culDisAbled(),
        placeholder: !culDisAbled() ? '请选择' : '-',
        select_list: menuList.factorDataType,
        class: 'oneRow4',
        require: !culDisAbled()
          ? [{ required: true, message: '请选择数据类型' }]
          : [],
      },
      form?.getFieldValue('factorType') === '2'
        ? {
            name: '选择公式',
            type: 'select',
            title: 'formula',
            class: 'oneRow7',
            disabled: culDisAbled(),
            desc: FormulaTips[form.getFieldValue('formula') - 1],
            placeholder: !culDisAbled() ? '请选择' : '-',
            select_list: menuList?.formulaChance,
            require: [{ required: true, message: '请选择数据类型' }],
          }
        : {},
      form?.getFieldValue('factorType') === '2'
        ? {
            name: '计算结果',
            type: 'oneResultTable',
            title: 'linkmanName',
            placeholder: !culDisAbled() ? '请输入' : '-',
            class: 'oneRow5',
            disabled: culDisAbled(),
          }
        : {
            name: '因子列表（至少必填其一）',
            type: 'oneTable',
            title: 'linkmanName',
            placeholder: !culDisAbled() ? '请输入' : '-',
            class: 'oneRow5',
            disabled: culDisAbled(),
          },
      form?.getFieldValue('factorType') === '2'
        ? {
            name: '计算参数',
            type: 'oneTable',
            title: 'result',
            placeholder: !culDisAbled() ? '请输入' : '-',
            class: 'oneRow6',
            disabled: culDisAbled(),
          }
        : {},
      history.location.pathname.indexOf('factorRating') >= 0
        ? { name: '', title: '', type: '' }
        : {
            name: '关联因子',
            placeholder: !culDisAbled() ? '请添加' : '-',
            title: 'relationFactorList',
            type: 'relevanceFector',
            disabled: culDisAbled(),
            class: 'oneRow10',
          },
    ];
  }, [dataValue, menuList]);
};

type FormulaColumnsProps = {
  setValues: (v: CarbonFactorFormula[]) => void;
  setValues2: (v: GasDatum[]) => void;
  dataValue?: Partial<FactorInfoForms>;
};
/**
 * @description 计算表头
 */
export const useFormulaColumns = ({
  setValues,
  setValues2,
  dataValue,
}: FormulaColumnsProps): ColumnsType<CarbonFactorFormula> => {
  return [
    {
      title: '参数名称',
      dataIndex: 'paraName',
      key: 'paraName',
    },
    {
      title: '参数值',
      dataIndex: 'paraValue',
      key: 'paraValue',
      render: (value, record, index) => {
        return (
          <InputNumber
            placeholder='请输入'
            style={{ width: '100%' }}
            value={value}
            max={record.paraUnit.includes('%') ? 100.0 : 99999.99999}
            disabled={
              record.paraName.includes('分子量之比') ? true : culDisAbled()
            }
            onChange={e => {
              // @ts-ignore
              setValues(arr => {
                if (record.paraUnit.includes('%')) {
                  // eslint-disable-next-line
                  arr[index].paraValue = e
                    ? `${new BigNumber(e).toFixed(2)}`
                    : '';
                } else {
                  // eslint-disable-next-line
                  arr[index].paraValue = e || '';
                }
                let resultValue = new BigNumber(Number(arr[0].paraValue));
                // 新增公式列表
                if (dataValue?.formula === '1') {
                  resultValue = resultValue
                    .multipliedBy(arr[1].paraValue)
                    .multipliedBy(arr[2].paraValue)
                    .multipliedBy(arr[3]?.paraValue?.split('/')[0])
                    .dividedBy(arr[3]?.paraValue?.split('/')[1])
                    .dividedBy(100);
                }

                if (dataValue?.formula === '2') {
                  resultValue = resultValue
                    .multipliedBy(arr[1]?.paraValue)
                    .multipliedBy(new BigNumber(arr[2]?.paraValue).plus(1))
                    .multipliedBy(arr[3]?.paraValue)
                    .multipliedBy(arr[4]?.paraValue?.split('/')?.[0])
                    .dividedBy(arr[4]?.paraValue?.split('/')?.[1]);
                }
                if (dataValue?.formula === '3') {
                  resultValue = resultValue.dividedBy(
                    new BigNumber(arr[1]?.paraValue),
                  );
                }
                if (dataValue?.formula === '4') {
                  resultValue = resultValue.multipliedBy(
                    new BigNumber(arr[1]?.paraValue),
                  );
                }

                const result = resultValue?.isNaN()
                  ? '0'
                  : resultValue?.toFixed(5);
                // @ts-ignore
                setValues2((resultArr: GasDatum[]) => {
                  // eslint-disable-next-line
                  resultArr.forEach(reco => (reco.factorValue = result));
                  return [...resultArr];
                });
                return [...arr];
              });
            }}
          />
        );
      },
    },
    {
      title: '参数单位',
      dataIndex: 'paraUnit',
      key: 'paraUnit',
      render: (paraUnit: string) => {
        return paraUnit;
      },
    },
  ];
};
