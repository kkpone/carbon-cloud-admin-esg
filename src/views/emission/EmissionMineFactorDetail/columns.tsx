/* eslint-disable jsx-a11y/anchor-is-valid */
/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2023-01-10 15:17:39
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-15 22:52:13
 */
/**
 * @file 分类排放源管理表头
 * @author lxc
 * */
import {
  Cascader,
  Col,
  FormInstance,
  InputNumber,
  Row,
  Select,
  Table,
  message,
} from 'antd';
import { ColumnsType, ColumnType } from 'antd/lib/table';
import BigNumber from 'bignumber.js';
import { Moment } from 'moment';
import { useHistory } from 'react-router-dom';

import { logoutSend } from '@/api/api';
import { FromItemProps } from '@/components/FormUtil/type';
import { Options } from '@/components/Selector';
import { SearchFormItem } from '@/views/components/SearchForm';
import { GHGTree } from '@/views/enterpriseCarbonAccount2/listInfo/util';
import { EmissionFactor } from '@/views/greenMeeting/service';

import {
  downloadSourceTempCheck,
  editFactorLevel,
  editFactorLevelFromLibrary,
} from './service';
import styles from '../index.module.less';
import { apiListALLByDictTypeData, ColUmsType } from '../service';
import { fossilAndForestryUnits } from '../utils';
import { FormulaTips } from '../utils/columns';
import { sourceLevelOptions } from '../utils/const';
import { CarbonFactorFormula, Dicts, UploadFiles } from '../utils/index-type';

const yearOptions = Array.from({ length: 50 }, (_, i) => {
  const year = new Date().getFullYear() - i;
  return { label: String(year), value: String(year) };
});

export interface MenuListType {
  factorDataType: Dicts[];
  documentType: Dicts[];
  carrierTypes: Dicts[];
  sourceLevel: Dicts[];
  placeOfPublication: Dicts[];
  reportCountries: Dicts[];
  reportArea: Dicts[];
  firstClassify: Dicts[];
  sourceType: Dicts[];
  secondClassify: Dicts[];
  sourceLanguage: Dicts[];
  formulaChance: Dicts[];
  HFCsEnum: Dicts[];
  PFCseNUM: Dicts[];
  cequivalentUnitZ: Dicts[];
  business: Dicts[];
  factorLabel: Dicts[];
  source_project: Dicts[];
  gwpVersion: Dicts[];
  boundary: Dicts[];
  industry: Dicts[];
  businessList: Dicts[];
  emissionSourceType: Dicts[];
}
const fieldNames = {
  value: 'dictValue',
  label: 'dictLabel',
};
/** @description 因子单位选项 */
const selectOptionMap = {
  // CO₂e
  'CO₂e': 'cequivalentUnitZ',
  // 二氧化碳（CO₂）
  'CO₂': 'factorUnitZ',
  // 甲烷
  'CH₄': 'methaneUnitZ',
  // 氧化亚氮（N₂O）
  'N₂O': 'nitrousUnitZ',
  // 氢氟碳化物（HFCs）
  HFCs: 'hydrofluorocarbonUnitZ',
  // 全氢氟碳化物（PFCs）
  PFCs: 'perfluorocarbonUnitZ',
  // 六氟化硫（SF₆）
  'SF₆': 'sulfurUnitZ',
  // 三氟化氮（NF₃） n b
  'NF₃': 'nitrogenUnitZ',
};

/** 因子信息From表单*/
export const factorInfoFormItemFn = async ({
  menuList,
  factorType,
  setFactorType,
  form,
  canEdit,
  isAdd,
  applyYearCustom,
  numberFactorDatas,
  setNumberFactorDatas,
  factorUnitCascader,
  emissionSourceTypeList,
  showSourceProductFields = false,
}: {
  menuList: MenuListType;
  /**
   * 1 数值类型
   * 2 公式类型
   */
  factorType: '1' | '2';
  setFactorType: any;
  form: FormInstance;
  canEdit: boolean;
  isAdd?: boolean;
  applyYearCustom?: () => JSX.Element;
  numberFactorDatas: ColUmsType[];
  setNumberFactorDatas: any;
  factorUnitCascader: any;
  emissionSourceTypeList?: { dictValue: string; dictLabel: string }[];
  showSourceProductFields?: boolean;
}): Promise<FromItemProps<any>[]> => {
  const ghg = await apiListALLByDictTypeData({
    dictType: 'ghg_type',
  });
  const result = ghg.data.data;
  const propsDisabled = { disabled: canEdit };
  const factorSourceIdData = isAdd
    ? []
    : [
        {
          label: '因子ID',
          name: 'factorSourceId',
          type: 'input',
          rules: true,
          rulesCustom: [
            { required: true, message: '因子ID不能为空' },
            {
              type: 'string',
              max: 50,
              message: '不能超过50个字符',
            },
          ],
          placeholder: '',
          props: { readonly: true, ...propsDisabled },
        } as FromItemProps<any>,
      ];

  const factorValueItem =
    factorType === '1'
      ? [
          {
            label: '因子数值（单位产品二氧化碳当量）',
            name: 'factorNumber',
            type: 'render',
            rules: false,
            placeholder: '',
            render() {
              const gasType =
                numberFactorDatas[0]?.greenhouseGasesType ||
                numberFactorDatas[0]?.greenhouseGases;
              const numberTypeZ =
                // @ts-ignore
                menuList[
                  Object.entries(selectOptionMap).find((t: any) =>
                    gasType?.includes(t[0]),
                  )?.[1] || selectOptionMap['CO₂e']
                ];
              return (
                <div style={{ display: 'flex' }}>
                  <InputNumber
                    disabled={canEdit}
                    style={{ width: '100%' }}
                    placeholder={canEdit ? '-' : '请输入'}
                    value={numberFactorDatas[0]?.factorValue}
                    type='number'
                    min={0}
                    onChange={e => {
                      // @ts-ignore
                      setNumberFactorDatas(arr => {
                        // eslint-disable-next-line
                        arr[0].factorValue = e ?? '';
                        return [...arr];
                      });
                    }}
                  />
                  <Select
                    disabled={canEdit}
                    placeholder={canEdit ? '-' : '请选择'}
                    value={numberFactorDatas[0]?.factorUnit || undefined}
                    options={numberTypeZ?.map((t: any) => ({
                      value: t.dictValue,
                      label: t.dictLabel,
                    }))}
                    allowClear
                    onChange={e => {
                      // @ts-ignore
                      setNumberFactorDatas(arr => {
                        // eslint-disable-next-line
                        arr[0].factorUnit = e;
                        return [...arr];
                      });
                    }}
                  />
                  <div
                    style={{
                      width: '20px',
                      flexShrink: 0,
                      height: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      lineHeight: '32px',
                      // fontSize: '20px',
                    }}
                  >
                    /
                  </div>
                  <Cascader
                    fieldNames={{
                      label: 'dictLabel',
                      value: 'dictValue',
                      children: 'enumList',
                    }}
                    showSearch
                    displayRender={label => label[label.length - 1]}
                    options={factorUnitCascader}
                    disabled
                    placeholder='-'
                    allowClear={false}
                    value={numberFactorDatas?.[0]?.factorUnitM?.split(',')}
                    onChange={(value: any, option: any) => {
                      setNumberFactorDatas((arr: ColUmsType[]) => {
                        const factorUnitMItem = option[1].dictLabel;
                        if (factorUnitMItem) {
                          arr.forEach((item: ColUmsType) => {
                            item.factorUnitM = value.join(',');
                            item.activeUnit = factorUnitMItem;
                            // 二氧化碳当量（CO₂e）单位
                            // @ts-ignore
                            item.co2Unit = factorUnitMItem;
                            item.factorUnitM = value.join(',');
                            item.co2eFactorUnitm = value.join(',');
                          });
                        }
                        return [...arr];
                      });
                    }}
                  />
                </div>
              );
            },
            // props: {
            //   options: menuList.factorDataType,
            //   fieldNames: { value: 'dictValue', label: 'dictLabel' },
            //   allowClear: false,
            //   onChange(val: string) {
            //     const formula = form.getFieldValue('formula');
            //     const formulaData = { formula: '', formulaDisc: '' };
            //     if (!formula) {
            //       formulaData.formula = menuList?.formulaChance?.[0].dictValue;
            //       // eslint-disable-next-line prefer-destructuring
            //       formulaData.formulaDisc = FormulaTips[0];
            //     } else {
            //       formulaData.formulaDisc = FormulaTips[Number(formula) - 1];
            //       formulaData.formula = formula;
            //     }

            //     form.setFieldsValue({
            //       ...form.getFieldsValue(),
            //       ...formulaData,
            //     });
            //     setFactorType(val);
            //   },
            //   ...propsDisabled,
            // },
          },
        ]
      : [];
  const formItem: FromItemProps<any>[] = [
    {
      label: '因子名称（简体中文）',
      name: 'name',
      type: 'input',
      rules: true,
      rulesCustom: [
        { required: true, message: '因子名称（简体中文）不能为空' },
        {
          type: 'string',
          max: 100,
          message: '不能超过100个字符',
        },
      ],
      placeholder: '',
      props: propsDisabled,
    },
    {
      label: '因子名称（源语言）',
      name: 'sourceLanguageName',
      type: 'input',
      rules: false,
      placeholder: '',
      props: propsDisabled,
    },
    {
      label: '单位',
      name: 'unit',
      type: 'render',
      rules: factorType === '1',
      noShow: factorType === '2',
      placeholder: '',
      props: {
        ...propsDisabled,
      },
      render() {
        return (
          <div>
            <Cascader
              fieldNames={{
                label: 'dictLabel',
                value: 'dictValue',
                children: 'enumList',
              }}
              showSearch
              displayRender={label => label[label.length - 1]}
              options={factorUnitCascader}
              disabled={canEdit}
              placeholder={canEdit ? '-' : '请选择'}
              allowClear={false}
              value={numberFactorDatas?.[0]?.factorUnitM?.split(',')}
              onChange={(value: any, option: any) => {
                setNumberFactorDatas((arr: ColUmsType[]) => {
                  const factorUnitMItem = option[1].dictLabel;
                  if (factorUnitMItem) {
                    arr.forEach((item: ColUmsType) => {
                      item.factorUnitM = value.join(',');
                      item.activeUnit = factorUnitMItem;
                      // 二氧化碳当量（CO₂e）单位
                      // @ts-ignore
                      item.co2Unit = factorUnitMItem;
                      item.factorUnitM = value.join(',');
                      item.co2eFactorUnitm = value.join(',');
                    });
                  }
                  return [...arr];
                });
              }}
            />
          </div>
        );
      },
    },
    {
      label: '产品同义词参考',
      name: 'similar',
      type: 'input',
      col: 16,
      rules: false,
      placeholder: '',
      props: propsDisabled,
    },
    {
      label: '排放源类型',
      name: 'emissionLabel',
      type: 'select',
      rules: true,
      placeholder: '请选择',
      props: {
        ...propsDisabled,
        options: emissionSourceTypeList || [],
      },
    },
    {
      label: '行业',
      name: 'business',
      type: 'select',
      rules: true,
      placeholder: '',
      props: {
        ...propsDisabled,
        options: menuList.businessList,
        fieldNames: { value: 'dictValue', label: 'dictLabel' },
      },
    },
    {
      label: 'GHG范围',
      name: 'scope',
      type: 'cascader',
      rules: false,
      placeholder: '',
      optionsData: result,
      props: {
        ...propsDisabled,
        multiple: true,
        options: result,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          children: 'enumList',
        },
      },
    },
    {
      label: 'LCA阶段',
      name: 'boundary',
      type: 'select',
      rules: false,
      placeholder: '',
      props: {
        ...propsDisabled,
        mode: 'multiple',
        options: menuList.boundary,
        fieldNames: { value: 'dictValue', label: 'dictLabel' },
      },
    },
    {
      label: '规格/型号',
      name: 'specification',
      type: 'input',
      rules: false,
      placeholder: '多个规格/型号用中文逗号间隔',
      props: propsDisabled,
    },
    {
      label: '地区',
      name: 'areaRepresent',
      type: 'select',
      rules: true,
      placeholder: '',
      props: {
        ...propsDisabled,
        options: menuList.reportCountries,
        showSearch: true,
        filterOption: (input, option) =>
          (option?.dictLabel ?? '').toLowerCase().includes(input.toLowerCase()),
        fieldNames: { value: 'dictValue', label: 'dictLabel' },
      },
    },
    {
      label: '适用年份-结束年份',
      name: 'applyYearEnd',
      type: 'select',
      rules: true,
      noShow: true,
      col: 0,
      placeholder: '',
      props: {
        ...propsDisabled,
      },
    },

    {
      label: '起止页码',
      name: 'startEndPage',
      type: 'input',
      rules: false,
      placeholder: '',
      props: propsDisabled,
    },
    {
      label: '是否公开',
      name: 'factorOpen',
      type: 'select',
      rules: true,
      placeholder: '',
      props: {
        options: [
          { label: '是', value: '1' },
          { label: '否', value: '2' },
        ],
        ...propsDisabled,
      },
    },
    {
      label: '因子级别',
      name: 'factorLevel',
      type: 'select',
      rules: false,
      placeholder: '-',
      props: {
        // readonly: true,
        // ...propsDisabled,
        disabled:
          isAdd ||
          window.location.pathname.includes('auditFactorDetail') ||
          propsDisabled.disabled,
        options: [
          // S、I、R、A、B、C
          { label: 'S', value: 'S' }, // TODO: 替换成正确值
          { label: 'I', value: 'I' },
          { label: 'R', value: 'R' },
          { label: 'A', value: 'A' },
          { label: 'B', value: 'B' },
          { label: 'C', value: 'C' },
        ],
        onChange: async (val: string) => {
          const { search } = window.location;
          const id = new URLSearchParams(search).get('id') || '';
          if (!id) {
            return;
          }
          if (window.location.pathname.includes('library')) {
            await editFactorLevelFromLibrary({
              id,
              factorLevel: val,
            });
            message.success('修改成功');
            return;
          }
          await editFactorLevel({
            id,
            factorLevel: val,
          });
          message.success('修改成功');
        },
      },
    },
    // {
    //   label: '网址资源',
    //   name: 'url',
    //   type: 'input',
    //   rules: false,
    //   placeholder: '',
    //   props: {
    //     ...propsDisabled,
    //   },
    // },
    ...factorSourceIdData,
    ...(showSourceProductFields
      ? [
          {
            label: '来源用户',
            name: 'sourceUserName',
            type: 'input',
            rules: false,
            placeholder: '请输入',
            props: {
              maxLength: 40,
              ...propsDisabled,
            },
          },
          {
            label: '产品名称',
            name: 'productName',
            type: 'input',
            rules: false,
            placeholder: '请输入',
            props: {
              maxLength: 40,
              ...propsDisabled,
            },
          },
        ]
      : []),
    // {
    //   label: '来源项目',
    //   name: 'sourceProject',
    //   type: 'select',
    //   rules: false,
    //   placeholder: '',
    //   col: 16,
    //   props: {
    //     options: menuList.source_project,
    //     fieldNames,
    //     mode: 'multiple',
    //     ...propsDisabled,
    //   },
    // },
    {
      label: '因子补充说明',
      name: 'description',
      type: 'textArea',
      // rules: true,
      rulesCustom: [
        { required: true, message: '因子补充说明不能为空' },
        {
          type: 'string',
          max: 1000,
          message: '不能超过1000个字符',
        },
      ],
      placeholder:
        '请输入因子相关描述,如因子代表产品使用了什么技术方法、工艺流程,适用于什么场景下的碳足迹计算等补充信息',
      col: 24,
      props: {
        rows: 5,
        ...propsDisabled,
      },
    },
    {
      label: '数据类型',
      name: 'factorType',
      type: 'select',
      rules: true,
      placeholder: '',
      props: {
        options: menuList.factorDataType,
        fieldNames: { value: 'dictValue', label: 'dictLabel' },
        allowClear: false,
        onChange(val: string) {
          const formula = form.getFieldValue('formula');
          const formulaData = { formula: '', formulaDisc: '' };
          if (!formula) {
            formulaData.formula = menuList?.formulaChance?.[0].dictValue;
            // eslint-disable-next-line prefer-destructuring
            formulaData.formulaDisc = FormulaTips[0];
          } else {
            formulaData.formulaDisc = FormulaTips[Number(formula) - 1];
            formulaData.formula = formula;
          }

          form.setFieldsValue({
            ...form.getFieldsValue(),
            ...formulaData,
          });
          setFactorType(val);
        },
        ...propsDisabled,
      },
    },
    ...factorValueItem,
  ];

  return formItem;
};

/** 因子信息Table数值类表单*/
export const factorInfoNumberItemFn = ({
  menuList,
  numberFactorDatas,
  setNumberFactorDatas,
  factorUnitCascader,
  canEdit,
}: {
  menuList: MenuListType;
  numberFactorDatas: ColUmsType[];
  setNumberFactorDatas: any;
  factorUnitCascader: any;
  canEdit: boolean;
}): FromItemProps<any>[] => {
  const factorList: ColumnType<any>[] = [
    {
      title: '温室气体类型',
      dataIndex: 'greenhouseGasesType',
      width: 150,
      fixed: 'left',
    },
    {
      title: '温室气体',
      dataIndex: 'greenhouseGases',
      width: 150,
      render: (value: string, record, index: number) => {
        if (['g4', 'g5'].includes(record.type)) {
          return (
            <Select
              disabled={canEdit}
              value={`${value}`?.length > 0 ? value : null}
              placeholder={canEdit ? '-' : '请选择'}
              onChange={e => {
                setNumberFactorDatas((arr: ColUmsType[]) => {
                  arr[index].greenhouseGases = e;
                  return [...arr];
                });
              }}
              // disabled={isDisabled}
            >
              {record.type === 'g4'
                ? menuList.HFCsEnum?.map(item => (
                    <Select.Option value={item.dictValue}>
                      {item.dictLabel}
                    </Select.Option>
                  ))
                : menuList.PFCseNUM?.map(item => (
                    <Select.Option value={item.dictValue}>
                      {item.dictLabel}
                    </Select.Option>
                  ))}
            </Select>
          );
        }
        return record.greenhouseGases;
      },
    },
    {
      title: '因子数值',
      dataIndex: 'factorValue',
      width: 150,
      render: (value: number, record: any, index: number) => (
        <InputNumber
          disabled={canEdit}
          style={{ width: '100%' }}
          placeholder={canEdit ? '-' : '请输入'}
          value={value}
          type='number'
          min={0}
          onChange={e => {
            // @ts-ignore
            setNumberFactorDatas(arr => {
              // eslint-disable-next-line
              arr[index].factorValue = e ?? '';
              return [...arr];
            });
          }}
        />
      ),
    },
    {
      title: '因子单位',
      dataIndex: 'activeUnit',
      width: 300,
      render: (value, record: any, index: number) => {
        const gasType = record?.greenhouseGasesType || record?.greenhouseGases;
        const numberTypeZ =
          // @ts-ignore
          menuList[
            Object.entries(selectOptionMap).find((t: any) =>
              gasType.includes(t[0]),
            )?.[1] || selectOptionMap['CO₂e']
          ];
        return (
          <Row gutter={24}>
            <Col span='11'>
              <Select
                disabled={canEdit}
                placeholder={canEdit ? '-' : '请选择'}
                value={record?.factorUnit || undefined}
                options={numberTypeZ?.map((t: any) => ({
                  value: t.dictValue,
                  label: t.dictLabel,
                }))}
                onChange={e => {
                  // @ts-ignore
                  setNumberFactorDatas(arr => {
                    // eslint-disable-next-line
                    arr[index].factorUnit = e;
                    return [...arr];
                  });
                }}
              />
            </Col>
            /
            <Col span='11'>
              <Cascader
                fieldNames={{
                  label: 'dictLabel',
                  value: 'dictValue',
                  children: 'enumList',
                }}
                showSearch
                displayRender={label => label[label.length - 1]}
                options={factorUnitCascader}
                disabled
                placeholder='-'
                allowClear={false}
                value={record?.factorUnitM?.split(',')}
                onChange={(value: any, option: any) => {
                  setNumberFactorDatas((arr: ColUmsType[]) => {
                    const factorUnitMItem = option[1].dictLabel;
                    if (factorUnitMItem) {
                      arr.forEach((item: ColUmsType) => {
                        item.factorUnitM = value.join(',');
                        item.activeUnit = factorUnitMItem;
                        // 二氧化碳当量（CO₂e）单位
                        // @ts-ignore
                        item.co2Unit = factorUnitMItem;
                        item.factorUnitM = value.join(',');
                        item.co2eFactorUnitm = value.join(',');
                      });
                    }
                    return [...arr];
                  });
                }}
              />
            </Col>
          </Row>
        );
      },
    },
    {
      title: '二氧化碳当量（CO₂e）',
      dataIndex: 'co2eValue',
      width: 180,
      render: (value, record: any, index: number) => {
        if (['g2', 'g3'].includes(record.type)) {
          return (
            <InputNumber
              style={{ width: '100%' }}
              disabled={canEdit}
              placeholder={canEdit ? '-' : '请输入'}
              // TODO还需处理字段
              max={record.paraUnit?.includes('%') ? 100.0 : 99999.99999}
              value={record.co2eValue}
              onChange={e => {
                // @ts-ignore
                setNumberFactorDatas(arr => {
                  // eslint-disable-next-line
                  arr[index].co2eValue = e ?? '';
                  return [...arr];
                });
              }}
            />
          );
        }
        return value;
      },
    },
    {
      title: '二氧化碳当量（CO₂e）单位',
      dataIndex: 'co2eFactorUnit',
      // fixed: 'right',
      width: 300,
      render: (value, record: any, index: number) => {
        if (['g2', 'g3'].includes(record.type)) {
          return (
            <Row gutter={24}>
              <Col span='11'>
                <Select
                  disabled={canEdit}
                  placeholder={canEdit ? '-' : '请选择'}
                  value={record?.co2eFactorUnit || undefined}
                  onChange={e => {
                    // @ts-ignore
                    setNumberFactorDatas(arr => {
                      // eslint-disable-next-line
                      arr[index].co2eFactorUnit = e;
                      return [...arr];
                    });
                  }}
                  options={menuList.cequivalentUnitZ?.map((t: any) => ({
                    value: t.dictValue,
                    label: t.dictLabel,
                  }))}
                />
              </Col>
              /
              <Col span='11'>
                <Cascader
                  fieldNames={{
                    label: 'dictLabel',
                    value: 'dictValue',
                    children: 'enumList',
                  }}
                  displayRender={label => label[label.length - 1]}
                  options={factorUnitCascader}
                  disabled
                  placeholder='-'
                  allowClear={false}
                  value={record?.co2eFactorUnitm?.split(',')}
                  onChange={(value: any, option: any) => {
                    setNumberFactorDatas((arr: ColUmsType[]) => {
                      const factorUnitMItem = option[1].dictLabel;
                      if (factorUnitMItem) {
                        arr.forEach((item: ColUmsType) => {
                          item.factorUnitM = value.join(',');
                          item.activeUnit = factorUnitMItem;
                          // 二氧化碳当量（CO₂e）单位
                          // @ts-ignore
                          item.co2Unit = factorUnitMItem;
                          item.co2eFactorUnitm = value.join(',');
                        });
                      }
                      return [...arr];
                    });
                  }}
                />
              </Col>
            </Row>
          );
        }
        return value;
      },
    },
    {
      title: '二氧化碳当量总和',
      dataIndex: 'co2eSum',
      width: 150,
      onCell: (_, index = 0) => {
        if (index > 1) {
          return { rowSpan: 0 };
        }
        return { rowSpan: 7 };

        return {};
      },
      render: () => (
        <div>
          {numberFactorDatas[0].calValue}
          {numberFactorDatas[0].calValueUnit}
        </div>
      ),
    },
  ];

  return [
    {
      label: '因子列表（至少必填其一）',
      name: 'formula',
      type: 'render',
      rules: false,
      col: 24,
      render() {
        return (
          <Table
            columns={factorList}
            rowClassName={(record, index) =>
              index === 0 ? styles.hiddenRow : ''
            }
            dataSource={numberFactorDatas}
            pagination={false}
          />
        );
      },
    },
  ];
};

/** 因子信息Table公式类表单*/
export const factorInfoFormulaItemFn = ({
  form,
  menuList,
  formulaFactorDatas,
  setFormulaFactorDatas,
  canEdit,
}: {
  form: FormInstance;
  formulaFactorDatas?: CarbonFactorFormula[];
  menuList: MenuListType | any;
  setFormulaFactorDatas: any;
  canEdit: boolean;
}): FromItemProps<any>[] => {
  const keyObj = [
    'fossilFormulaData',
    'forestryFormulaData',
    'transportationKMFormulaData',
    'transportationTKMFormulaData',
  ];

  const resultColumns: ColumnType<any>[] = [
    {
      title: '温室气体',
      width: 100,
      dataIndex: 'greenhouseGases',
    },
    {
      title: '因子数值',
      width: 150,
      dataIndex: 'factorValue',
      render: (value: number) => value,
    },
    {
      title: '因子单位',
      width: 400,
      dataIndex: 'factorUnit',
      render: (value, record: any, index: number) => {
        let co2Z =
          menuList[
            fossilAndForestryUnits[form.getFieldValue('formula') || 1][0]
          ];
        let co2M =
          menuList[
            fossilAndForestryUnits[form.getFieldValue('formula') || 1][1]
          ];
        let co2eZ =
          menuList[
            fossilAndForestryUnits[form.getFieldValue('formula') || 1][2]
          ];

        const factorType = (+form.getFieldValue('formula') || 1) as number;
        const formula = +form.getFieldValue('formula') || 1;
        if (factorType === 2) {
          if (+formula === 1) {
            co2Z = menuList[fossilAndForestryUnits[formula][0]];
            co2M = menuList[fossilAndForestryUnits[formula][1]];
            co2eZ = menuList[fossilAndForestryUnits[formula][2]];
          } else if (+formula === 2) {
            co2Z = menuList[fossilAndForestryUnits[formula][0]];
            co2eZ = menuList[fossilAndForestryUnits[formula][2]];
            co2M = menuList[fossilAndForestryUnits[formula][1]];
          } else if (+formula === 3) {
            co2Z = menuList[fossilAndForestryUnits[formula][0]];
            co2eZ = menuList[fossilAndForestryUnits[formula][2]];
            co2M = menuList[fossilAndForestryUnits[formula][1]];
          } else if (+formula === 4) {
            co2Z = menuList[fossilAndForestryUnits[formula][0]];
            co2eZ = menuList[fossilAndForestryUnits[formula][2]];
            co2M = menuList[fossilAndForestryUnits[formula][1]];
          }
        }
        const gasType = record?.greenhouseGasesType || record?.greenhouseGases;

        const formulaNumerator = gasType.includes('CO₂e') ? co2eZ : co2Z;
        return (
          <Row gutter={24}>
            <Col span='11'>
              <Select
                disabled={canEdit}
                placeholder={canEdit ? '-' : '请选择'}
                value={record?.factorUnit || undefined}
                onChange={e => {
                  setFormulaFactorDatas((s: any) => {
                    s[
                      keyObj[form.getFieldValue('formula') - 1]
                    ].carbonFactorGas[index].factorUnit = e;
                    return { ...s };
                  });
                }}
                options={formulaNumerator?.map(
                  (t: { dictValue: any; dictLabel: any }) => ({
                    value: t.dictValue,
                    label: t.dictLabel,
                  }),
                )}
              />
            </Col>
            /
            <Col span='11'>
              <Select<string>
                placeholder={canEdit ? '-' : '请选择'}
                value={record.factorUnitM}
                disabled={canEdit}
                onChange={(e, option) => {
                  const v = option as Options;
                  if (v.label) {
                    // 计算参数
                    // @ts-ignore
                    setFormulaFactorDatas(s => {
                      if (v.label === 't' || v.label === '万Nm³') {
                        const curFormulaItem =
                          s[keyObj[form.getFieldValue('formula') - 1]]
                            ?.carbonFactorFormula[0];
                        curFormulaItem.activeUnit = v.label;
                        curFormulaItem.paraUnit = `${
                          curFormulaItem?.paraUnit?.split('/')?.[0] || 'kg'
                        }/${v.label}`;
                      }

                      const result = {
                        ...s,
                        [keyObj[form.getFieldValue('formula') - 1]]: {
                          ...s[keyObj[form.getFieldValue('formula') - 1]],
                          carbonFactorGas: s[
                            keyObj[form.getFieldValue('formula') - 1]
                          ]?.carbonFactorGas?.map((ite: any) => {
                            return {
                              ...ite,
                              factorUnitM: e,
                              activeUnit: v.label,
                            };
                          }),
                        },
                      };
                      return result;
                    });
                  }
                }}
                // @ts-ignore
                options={co2M?.map(t => ({
                  value: t.dictValue,
                  label: t.dictLabel,
                }))}
              />
            </Col>
          </Row>
        );
      },
    },
    {
      title: '活动数据单位',
      dataIndex: 'activeUnit',
      render: (t: string) => {
        return t;
      },
    },
  ];

  const computedColumns: ColumnType<any>[] = [
    {
      title: '参数名称',
      dataIndex: 'paraName',
    },
    {
      title: '参数值',
      dataIndex: 'paraValue',
      width: 150,
      key: 'paraValue',
      render: (value, record, index) => {
        return (
          <InputNumber
            placeholder='请输入'
            style={{ width: '100%' }}
            value={value}
            max={record.paraUnit.includes('%') ? 100.0 : 99999.99999}
            disabled={!!record.paraName.includes('分子量之比') || canEdit}
            onChange={e => {
              const formula = form.getFieldValue('formula');
              // @ts-ignore
              setFormulaFactorDatas(s => {
                const key = keyObj[form.getFieldValue('formula') - 1];
                const carbonFactorFormula = s[key]?.carbonFactorFormula;
                const carbonFactorGas = s[key]?.carbonFactorGas;

                if (record.paraUnit.includes('%')) {
                  // eslint-disable-next-line
                  carbonFactorFormula[index].paraValue = e
                    ? `${new BigNumber(e).toFixed(2)}`
                    : '';
                } else {
                  // eslint-disable-next-line
                  carbonFactorFormula[index].paraValue = e || '';
                }
                let resultValue = new BigNumber(
                  Number(carbonFactorFormula[0].paraValue),
                );
                // 新增公式列表
                if (formula === '1') {
                  resultValue = resultValue
                    .multipliedBy(carbonFactorFormula[1].paraValue)
                    .multipliedBy(carbonFactorFormula[2].paraValue)
                    .multipliedBy(
                      carbonFactorFormula[3]?.paraValue?.split('/')[0],
                    )
                    .dividedBy(carbonFactorFormula[3]?.paraValue?.split('/')[1])
                    .dividedBy(100);
                }

                if (formula === '2') {
                  resultValue = resultValue
                    .multipliedBy(carbonFactorFormula[1]?.paraValue)
                    .multipliedBy(
                      new BigNumber(carbonFactorFormula[2]?.paraValue).plus(1),
                    )
                    .multipliedBy(carbonFactorFormula[3]?.paraValue)
                    .multipliedBy(
                      carbonFactorFormula[4]?.paraValue?.split('/')?.[0],
                    )
                    .dividedBy(
                      carbonFactorFormula[4]?.paraValue?.split('/')?.[1],
                    );
                }
                if (formula === '3') {
                  resultValue = resultValue.dividedBy(
                    new BigNumber(carbonFactorFormula[1]?.paraValue),
                  );
                }
                if (formula === '4') {
                  resultValue = resultValue.multipliedBy(
                    new BigNumber(carbonFactorFormula[1]?.paraValue),
                  );
                }

                const result = resultValue?.isNaN()
                  ? '0'
                  : resultValue?.toFixed(5);
                // @ts-ignore
                carbonFactorGas?.forEach(reco => {
                  reco.factorValue = result;
                });
                return { ...s, [key]: { ...s[key], carbonFactorGas } };
              });
              setFormulaFactorDatas({ ...formulaFactorDatas });
            }}
          />
        );
      },
    },
    {
      title: '参数单位',
      dataIndex: 'paraUnit',
      key: 'paraUnit',
      width: 250,
      render: (paraUnit: string) => {
        return paraUnit;
      },
    },
  ];

  return [
    {
      label: '选择公式',
      name: 'formula',
      type: 'select',
      rules: true,
      props: {
        options: menuList?.formulaChance,
        fieldNames,
        onChange(value: string) {
          form.setFieldsValue({
            ...form.getFieldsValue(),
            formulaDisc: FormulaTips[Number(value) - 1],
          });
          setFormulaFactorDatas({ ...formulaFactorDatas });
        },
        disabled: canEdit,
      },
    },
    {
      label: '\n',
      name: 'formulaDisc',
      type: 'input',
      col: 16,
      rules: false,
      props: {
        defaultValue: FormulaTips[Number(form.getFieldValue('formula')) - 1],
        readOnly: true,
      },
    },
    {
      label: '计算结果',
      name: 'formula',
      type: 'render',
      rules: false,
      col: 24,
      render() {
        return (
          <Table
            columns={resultColumns}
            dataSource={
              // @ts-ignore
              formulaFactorDatas?.[keyObj[form.getFieldValue('formula') - 1]]
                ?.carbonFactorGas || []
            }
            pagination={false}
          />
        );
      },
    },
    {
      label: '计算参数',
      name: 'formula',
      type: 'render',
      rules: false,
      col: 24,
      render() {
        return (
          <Table
            columns={computedColumns}
            dataSource={
              // @ts-ignore
              formulaFactorDatas?.[keyObj[form.getFieldValue('formula') - 1]]
                ?.carbonFactorFormula || []
            }
            pagination={false}
          />
        );
      },
    },
  ];
};

/** 来源信息From表单*/
export const sourceInfoFormItemFn = ({
  menuList,
  sourceFileList,
  history,
  documentType,
}: {
  menuList: MenuListType;
  sourceFileList: UploadFiles[];
  history: ReturnType<typeof useHistory>;
  documentType: string;
}): FromItemProps<any>[] => {
  const sourceProjectItem =
    documentType === 'pg'
      ? [
          {
            label: '来源项目',
            name: 'sourceProject',
            type: 'select',
            rules: false,
            placeholder: '',
            props: {
              options: menuList.source_project,
              fieldNames,
              disabled: true,
              mode: 'multiple',
            },
          },
        ]
      : [];
  return [
    {
      label: '来源文件类型',
      type: 'select',
      name: 'documentType',
      rules: false,
      props: {
        options: menuList.documentType,
        fieldNames,
        disabled: true,
      },
    },
    ...sourceProjectItem,
    {
      label: '来源文件名称',
      placeholder: '-',
      name: 'source',
      type: 'input',
      rules: true,
      props: {
        disabled: true,
      },
    },
    {
      label: '发布机构或出版者（全称）',
      type: 'input',
      name: 'parentName',
      rules: true,
      props: {
        disabled: true,
      },
    },
    {
      label: '数据版本名称',
      type: 'input',
      name: 'institution',
      rules: false,
      props: {
        disabled: true,
      },
    },
    {
      label: 'GWP 转化标准',
      name: 'gwp',
      type: 'select',
      rules: false,
      placeholder: '',
      props: {
        disabled: true,
        options: menuList.gwpVersion,
        fieldNames,
      },
    },
    {
      label: '发布年份',
      type: 'date',
      name: 'year',
      rules: true,
      props: {
        disabled: true,
        picker: 'year',
      },
    },
    {
      label: '发布日期',
      type: 'date',
      name: 'publishDate',
      rules: false,
      props: {
        disabled: true,
      },
    },
    {
      label: '发布机构地区',
      type: 'select',
      name: 'countries',
      rules: false,
      props: {
        disabled: true,
        showSearch: true,
        options: menuList.reportCountries,
        fieldNames,
      },
    },

    {
      label: '来源类别',
      type: 'select',
      name: 'sourceLevel',
      // disabled: culDisAbled(),
      // select_list: menuList.sourceLevel,
      rules: false,
      placeholder: '',
      props: {
        options: menuList.sourceLevel,
        fieldNames,
        disabled: true,
      },
    },
    {
      label: '来源级别',
      type: 'select',
      name: 'level',
      // select_list: sourceLevelOptions,
      // disabled: culDisAbled(),
      // require: [{ required: true, message: '请选择来源级别' }],
      rules: false,
      props: {
        options: menuList.sourceLevel,
        fieldNames,
        disabled: true,
      },
    },
    {
      label: '数据版本ID',
      placeholder: '-',
      name: 'sourceIdNumber',
      type: 'input',
      rules: false,
      props: {
        disabled: true,
      },
      // disabled: true,
      // maxLength: 500,
      // isNeedButton: true,
      // require: [],
    },
    {
      label: '网址资源',
      placeholder: '-',
      name: 'url',
      type: 'input',
      rules: false,
      props: {
        disabled: true,
      },
      // disabled: culDisAbled(),
      // maxLength: 500,
      // isNeedButton: true,
      // require: [],
    },
    {
      label: '数据有效年(开始)',
      type: 'select',
      name: 'applyYear',
      rules: false,
      props: {
        options: yearOptions,
        disabled: true,
      },
    },
    {
      label: '数据有效年(截止)',
      type: 'select',
      name: 'applyYearEnd',
      rules: false,
      props: {
        options: yearOptions,
        disabled: true,
      },
    },
    {
      label: '数据类型',
      type: 'select',
      name: 'dataType',
      rules: false,
      props: {
        options: [
          { label: '活动因子', value: '1' },
          { label: '经济因子', value: '2' },
          { label: '活动因子&经济因子', value: '3' },
        ],
        disabled: true,
      },
    },
    {
      label: '源文件',
      name: 'sourceFileList',
      type: 'render',
      rules: false,
      col: 24,
      render() {
        const arr = sourceFileList?.map(item => {
          return (
            <div className={styles.uploadWrapper}>
              <span>{item.sourceUrlName}</span>
              <a
                style={{ paddingLeft: 10 }}
                target='blank'
                // href={item.sourceUrl}
                onClick={async e => {
                  e.preventDefault();
                  downloadSourceTempCheck()
                    .then(() => {
                      window.open(item.sourceUrl);
                    })
                    .catch(err => {
                      logoutSend().finally(() => {
                        sessionStorage.clear();
                        localStorage.clear();
                        history.push('/system/login');
                      });
                      throw err;
                    });
                }}
              >
                预览
              </a>
            </div>
          );
        });
        return <>{!arr.length ? '-' : arr}</>;
      },
    },
  ];
  return [
    {
      label: '文献类型',
      name: 'documentType',
      type: 'select',
      rules: false,
      props: {
        options: menuList.documentType,
        fieldNames,
        disabled: true,
      },
    },
    {
      label: '来源类别',
      name: 'sourceLevel',
      type: 'select',
      rules: false,
      placeholder: '',
      props: {
        options: menuList.sourceLevel,
        fieldNames,
        disabled: true,
      },
    },
    {
      label: '发布机构或出版者（全称）',
      name: 'institution',
      type: 'input',
      rules: true,
      rulesCustom: [
        { required: true, message: '发布机构或出版者（全称）不能为空' },
        { max: 50, message: '最多可输入50个字符' },
      ],
      props: {
        disabled: true,
      },
    },
    {
      label: '发布机构或出版者（简称）',
      name: 'institutionShort',
      type: 'input',
      rules: false,
      props: {
        maxLength: 50,
        disabled: true,
      },
    },
    {
      label: '发布年份',
      name: 'year',
      type: 'date',
      rules: true,
      placeholder: '',
      props: {
        picker: 'year',
        disabled: true,
      },
    },
    {
      label: '发布日期',
      name: 'publishDate',
      type: 'date',
      rules: false,
      placeholder: '',
      props: {
        disabledDate: (current: Moment) => {
          return current.isAfter(Date.now());
        },
        disabled: true,
      },
    },
    {
      label: '发布国家/组织',
      name: 'countries',
      type: 'select',
      rules: true,
      placeholder: '',
      props: {
        options: menuList.reportCountries,
        fieldNames,
        disabled: true,
      },
    },
    {
      label: '来源文件名称',
      name: 'source',
      type: 'input',
      rules: false,
      rulesCustom: [{ max: 500, message: '最多可输入500个字符' }],
      placeholder: '',
      col: 16,
      props: {
        maxLength: 500,
        disabled: true,
      },
    },
    // {
    //   label: '网址资源',
    //   name: 'url',
    //   type: 'input',
    //   rules: false,
    //   placeholder: '',
    //   col: 16,
    //   props: { disabled: true },
    // },
    {
      label: '来源ID',
      name: 'sourceIdNumber',
      type: 'input',
      rules: false,
      placeholder: '',
      col: 16,
      props: {
        maxLength: 50,
        disabled: true,
      },
    },
    {
      label: '来源级别',
      name: 'level',
      type: 'select',
      rules: false,
      placeholder: '',
      col: 8,
      props: {
        disabled: true,
        options: sourceLevelOptions,
        fieldNames,
        mode: 'multiple',
      },
    },
    {
      label: '源文件',
      name: 'sourceFileList',
      type: 'render',
      rules: false,
      col: 24,
      render() {
        const arr = sourceFileList?.map(item => {
          return (
            <div className={styles.uploadWrapper}>
              <span>{item.sourceUrlName}</span>
              <a
                style={{ paddingLeft: 10 }}
                target='blank'
                // href={item.sourceUrl}
                onClick={async e => {
                  e.preventDefault();
                  downloadSourceTempCheck()
                    .then(() => {
                      window.open(item.sourceUrl);
                    })
                    .catch(err => {
                      logoutSend().finally(() => {
                        sessionStorage.clear();
                        localStorage.clear();
                        history.push('/system/login');
                      });
                      throw err;
                    });
                }}
              >
                预览
              </a>
            </div>
          );
        });
        return <>{!arr.length ? '-' : arr}</>;
      },
    },
  ];
};

/** 其他信息From表单*/
export const otherInfoFormItemFn = ({
  menuList,
  form,
  renderBusiness,
  renderFactorLabel,
  renderRelevanceFectorTable,
  canEdit,
  renderCollapseLabel,
}: {
  menuList: MenuListType;
  form: FormInstance;
  renderBusiness: () => JSX.Element;
  renderFactorLabel: () => JSX.Element;
  renderRelevanceFectorTable: () => JSX.Element;
  canEdit: boolean;
  renderCollapseLabel: () => JSX.Element;
}): FromItemProps<any>[] => {
  const propsDisabled = { disabled: canEdit };
  return [
    // {
    //   label: '适用行业',
    //   name: 'business',
    //   type: 'render',
    //   col: 17,
    //   rules: false,
    //   placeholder: '逗号间隔',
    //   render: () => renderBusiness(),
    //   props: propsDisabled && form && menuList,
    // },
    {
      label: '使用范围',
      name: 'labelFactor',
      type: 'render',
      col: 17,
      rules: false,
      placeholder: '逗号间隔',
      render: () => renderFactorLabel(),
      props: propsDisabled,
    },
    {
      label: '标签分类',
      name: 'collapseLabel',
      type: 'render',
      col: 24,
      rules: false,
      render: () => renderCollapseLabel?.(),
      props: propsDisabled,
    },
    {
      label: '备注',
      name: 'remake',
      type: 'textArea',
      col: 24,
      rules: false,
      rulesCustom: [
        {
          type: 'string',
          max: 1000,
          message: '不能超过1000个字符',
        },
      ],
      props: {
        rows: 5,
        ...propsDisabled,
      },
    },
    {
      label: '关联因子',
      name: 'relationFactorList',
      type: 'render',
      col: 24,
      rules: false,
      render: () => renderRelevanceFectorTable(),
    },
  ];
};

/** 其他信息From表单中关联因子外面的tabel columns */
export const relevanceColumns: ColumnsType<EmissionFactor> = [
  {
    title: '序号',
    render: (_: string, __: EmissionFactor, index: number) => {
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

/** 其他信息From表单中关联因子弹窗tabel columns */
export const relevanceModalColumns = ({
  indexColumn,
}: {
  indexColumn: any;
}): ColumnsType<EmissionFactor> => [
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

/** 其他信息From表单中关联因子弹窗form表单 */
export const relevanceModalForm: SearchFormItem[] = [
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
];
