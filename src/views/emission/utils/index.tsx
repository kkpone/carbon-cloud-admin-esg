/*
 * @@description:
 * @Author: 李星辰 xingchen@carbonstop.net
 * @Date: 2022-10-18 09:36:21
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-08 14:41:54
 */
import { Cascader, Col, InputNumber, Row, Select } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { compact } from 'lodash-es';
import { useEffect, useRef } from 'react';
import {
  EmissionFactorMenu,
  Dicts,
  FactorInfoForms,
  GasDatum,
  CarbonFactorFormula,
} from './index-type';
import { ColUmsType } from '../service';
import { Toast } from '@/utils/verifty';
import { Options } from '@/components/Selector';

// 发布年份：必选项，枚举值，1990年-当前年份
export const factorPublishYear = () => {
  const yearNow = new Date().getFullYear();
  const results = new Array(yearNow - 1990 + 1).fill(yearNow);
  return results.map((y, i) => y - i);
};

/**
 * @description 因子单位选项
 */
export const selectOptionMap: {
  [k: string]: keyof EmissionFactorMenu;
} = {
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
/**
 * react中异步回调中的state,是创建的那次渲染中看到的,不是最新的state
 * 这个hook使用useRef保存那个state,确保获取最新的state
 * @param state
 * @returns
 */
export function useStateRef<T>(state: T) {
  const stateRef = useRef<T>();
  useEffect(() => {
    stateRef.current = state;
    return () => {};
  }, [state]);
  return stateRef;
}
/**
 * @description 化石、林业单位表
 * 1 化石、
 *  分母 formulaUnitM  分子 formulaUnitZ  co2e co2eFormulaUnitZ
 * 2林业
 * 分母 forestryUnitM  分子  forestryUnitZ  co2e co2eForestryUnitZ
 */
export const fossilAndForestryUnits: {
  [k in FactorInfoForms['formula']]: (keyof EmissionFactorMenu)[];
} = {
  1: ['formulaUnitZ', 'formulaUnitM', 'co2eFormulaUnitZ'],
  2: ['forestryUnitZ', 'forestryUnitM', 'co2eForestryUnitZ'],
  3: ['transportationKMZ', 'transportationKMM', 'co2eTransportationKMZ'],
  4: ['transportationTKMZ', 'transportationTKMM', 'co2eTransportationTKMZ'],
};

type FactorTypeColumnProps<T extends GasDatum | ColUmsType> = {
  isDisabled: boolean;
  menuList: EmissionFactorMenu;
  setValues?: (v: T[]) => void;
  type?: 'number' | 'result';
  cascaderOptions: Dicts[];
};
type NumberTypeColumnProps = FactorTypeColumnProps<ColUmsType> & {
  type?: 'number';
};
type ResultColumsProps = FactorTypeColumnProps<GasDatum> & {
  type: 'result';
  setValues2?: (v: CarbonFactorFormula[]) => void;
  dataValue: Partial<FactorInfoForms> | undefined;
};
const MaxNumber = 99999.99999;
/**
 * @description 数值类型表头 技算结果表头
 */
export const useNumberTypeColumn = <T extends GasDatum | ColUmsType>({
  type = 'number',
  isDisabled,
  menuList,
  setValues,
  // @ts-ignore
  dataValue,
  // @ts-ignore
  setValues2,
  cascaderOptions,
}: // @ts-ignore
NumberTypeColumnProps | ResultColumsProps): ColumnsType<T> => {
  // co2 & co2e // factorType 1 数值类 2 公式类  formula 1 化石 2 林业 3.公里 4.吨公里

  let co2Z = menuList[fossilAndForestryUnits[dataValue?.formula || 1][0]];
  let co2M = menuList[fossilAndForestryUnits[dataValue?.formula || 1][1]];
  let co2eZ = menuList[fossilAndForestryUnits[dataValue?.formula || 1][2]];

  const factorType = (+dataValue?.factorType || 1) as number;
  const formula = +dataValue?.formula || 1;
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

  return compact([
    type === 'number' && {
      title: '温室气体类型',
      dataIndex: 'greenhouseGasesType',
    },
    {
      title: '温室气体',
      dataIndex: 'greenhouseGases',
      render: (value: string, record, index: number) => {
        if ([3, 4].indexOf(index) >= 0) {
          return (
            <Select
              value={`${value}`?.length > 0 ? value : null}
              placeholder={isDisabled ? '-' : '请选择'}
              onChange={e => {
                // @ts-ignore
                setValues(arr => {
                  // eslint-disable-next-line
                  arr[index].greenhouseGases = e;
                  return [...arr];
                });
              }}
              disabled={isDisabled}
            >
              {index === 3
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
      render: (value: number, record: any, index: number) => {
        return type === 'number' ? (
          <InputNumber
            style={{ width: '100%' }}
            placeholder={isDisabled ? '-' : '请输入'}
            value={value}
            disabled={isDisabled}
            type='number'
            min={0}
            max={MaxNumber}
            onChange={e => {
              // @ts-ignore
              setValues(arr => {
                // eslint-disable-next-line
                arr[index].factorValue = e || '';
                return [...arr];
              });
            }}
          />
        ) : (
          value
        );
      },
    },
    {
      title: '因子单位',
      dataIndex: 'nuit',
      render: (value, record: any, index: number) => {
        const gasType = record?.greenhouseGasesType || record?.greenhouseGases;
        const numberTypeZ =
          menuList[
            (Object.entries(selectOptionMap).find(t =>
              gasType.includes(t[0]),
            )?.[1] || selectOptionMap['CO₂e']) as keyof EmissionFactorMenu
          ];
        const formulaNumerator = gasType.includes('CO₂e') ? co2eZ : co2Z;
        return (
          <Row gutter={24}>
            <Col span='11'>
              <Select
                disabled={isDisabled}
                placeholder={isDisabled ? '-' : '请选择'}
                // @ts-ignore
                value={record?.factorUnit || undefined}
                onChange={e => {
                  // @ts-ignore
                  setValues(arr => {
                    // eslint-disable-next-line
                    arr[index].factorUnit = e;
                    return [...arr];
                  });
                }}
                options={(factorType === 1
                  ? numberTypeZ
                  : formulaNumerator
                )?.map(t => ({
                  value: t.dictValue,
                  label: t.dictLabel,
                }))}
              />
            </Col>
            /
            <Col span='11'>
              {type === 'number' ? (
                <Cascader
                  fieldNames={{
                    label: 'dictLabel',
                    value: 'dictValue',
                    children: 'enumList',
                  }}
                  displayRender={label => label[label.length - 1]}
                  // @ts-ignore
                  options={cascaderOptions}
                  placeholder={isDisabled ? '-' : '请选择'}
                  allowClear={false}
                  value={record?.factorUnitM?.split(',')}
                  disabled={isDisabled}
                  onChange={(value: any, option: any) => {
                    // @ts-ignore
                    setValues(arr => {
                      const factorUnitMItem = option[1].dictLabel;
                      if (factorUnitMItem) {
                        // @ts-ignore
                        arr.forEach(item => {
                          // eslint-disable-next-line
                          item.factorUnitM = value.join(',');
                          // eslint-disable-next-line
                          item.activeUnit = factorUnitMItem;
                        });
                      }
                      return [...arr];
                    });
                  }}
                />
              ) : (
                <Select<string>
                  placeholder='请选择'
                  value={record.factorUnitM}
                  disabled={isDisabled}
                  onChange={(e, option) => {
                    const v = option as Options;
                    if (v.label) {
                      // 计算参数
                      setTimeout(() => {
                        if (
                          record.activeUnit === 't' ||
                          record.activeUnit === '万Nm³'
                        ) {
                          setValues2((arr: CarbonFactorFormula[]) => {
                            // eslint-disable-next-line
                            arr[0].activeUnit = v.label;
                            // eslint-disable-next-line
                            arr[0].paraUnit = `${
                              arr[0]?.paraUnit?.split('/')?.[0] || 'kg'
                            }/${v.label}`;
                            return [...arr];
                          });
                        }
                      }, 100);
                      // @ts-ignore
                      setValues((formulaArr: ColUmsType[]) => {
                        formulaArr.forEach(reco => {
                          // eslint-disable-next-line
                          reco.factorUnitM = e;
                          // eslint-disable-next-line
                          reco.activeUnit = v.label;
                        });
                        return [...formulaArr];
                      });
                    }
                  }}
                  // @ts-ignore
                  options={co2M?.map(t => ({
                    value: t.dictValue,
                    label: t.dictLabel,
                  }))}
                />
              )}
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
  ]);
};

/**
 * @description 必选字段检查
 */
export const checkSubmitFactorInfo = (
  value: FactorInfoForms,
  step?: 1 | 2 | 3,
): boolean => {
  switch (true) {
    // case !value.firstClassify && (!step || step === 1):
    //   Toast('error', '请选择一级分类');
    //   return false;
    // case !value.secondClassify && (!step || step === 1):
    //   Toast('error', '请选择二级分类');
    //   return false;
    case !value.name && (!step || step === 1):
      Toast('error', '名称(简体)不能为空');
      return false;
    // case !value.business && (!step || step === 1):
    //   Toast('error', '请选择适用行业');
    //   return false;
    // case !value.labelFactor && (!step || step === 1):
    //   Toast('error', '请选择因子标签');
    //   return false;
    // 因子数据
    case !value.factorType && (!step || step === 2):
      Toast('error', '请选择数据类型');
      return false;
    case !value.institution && (!step || step === 3):
      Toast('error', '发布机构（全称）不能为空');
      return false;
    case !value.year && (!step || step === 3):
      Toast('error', '请选择发布年份');
      return false;
    case !value.countries && (!step || step === 3):
      Toast('error', '请选择发布国家/组织');
      return false;
    // case !value.factorOpen && (!step || step === 1):
    //   Toast('error', '请选类型');
    //   return false;
    default:
      return true;
  }
};
