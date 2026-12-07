/**
 * @file 分类排放源管理表头
 * @author lxc
 * */

import {
  Button,
  Popconfirm,
  Cascader,
  Col,
  InputNumber,
  Row,
  Select,
} from 'antd';
import { ColumnsType } from 'antd/lib/table';
import '../style.less';
import BigInteger from 'bignumber.js';
// @ts-ignore
import { History } from 'history';
import { Dicts, EmissionFactorMenu } from '@/views/emission/utils/index-type';
import { selectOptionMap } from '@/views/emission/utils';
// import Permission from '@/utils/permission';
import { GHGFirstSelect, ISOFirstSelect } from '../listInfo/util';
import { RouteMaps } from '@/router';
import { Toast } from '@/utils/verifty';
import { apiCategorySourceDeleted } from '../service';

export const getAccountTableColumns = (
  history: History,
  refrash: () => void,
  changeClaasify: (item: any) => void,
  categoryId: number,
): ColumnsType => {
  const classifyType =
    new URLSearchParams(location.search).get('classifyType') || '0';
  const GHGClassify = {
    title: 'ISO分类',
    dataIndex: 'isoCategory',
    ellipsis: true,
    width: 160,
    render: (text: number) => {
      return <div>{ISOFirstSelect[text]?.category || '--'}</div>;
    },
  };
  const ISOClassify = {
    title: 'GHG分类',
    dataIndex: 'ghgCategory',
    ellipsis: true,
    width: 220,
    render: (text: number) => {
      return <div>{GHGFirstSelect[text]?.category || '--'}</div>;
    },
  };
  const accountColumn = [
    {
      title: '排放源名称',
      dataIndex: 'name',
      fixed: 'left',
      ellipsis: true,
      width: 120,
      render: (text: number) => {
        return <span>{text || '--'}</span>;
      },
    },
    {
      title: '排放源ID',
      dataIndex: 'sourceId',
      ellipsis: true,
      width: 200,
      render: (text: number) => {
        return <div>{text || '--'}</div>;
      },
    },
    {
      title: '排放设施/活动',
      dataIndex: 'facility',
      ellipsis: true,
      width: 140,
      render: (text: number) => {
        return <div>{text || '--'}</div>;
      },
    },
  ];

  const opreation = {
    title: '操作',
    dataIndex: 'supplyQuantity',
    fixed: 'right',
    width: 150,
    render: (text: string, record: any) => {
      return (
        <>
          <Button
            type='link'
            onClick={() => {
              changeClaasify?.(record);
            }}
          >
            变更分类
          </Button>
          <Popconfirm
            title='确认删除该排放源?'
            onConfirm={() => {
              apiCategorySourceDeleted({
                customSourceCategoryMiddleId:
                  record.customSourceCategoryMiddleId,
              }).then((res: any) => {
                if (res.data.code === 200) {
                  Toast('success', '删除成功');
                  refrash();
                }
              });
            }}
            okText='是'
            cancelText='否'
          >
            <Button type='link'>删除</Button>
          </Popconfirm>
          <Button
            type='link'
            onClick={() => {
              history.push(
                `${RouteMaps.enterpriseCarbonAccountAccountEmissionDetial}?customSourceId=${record.customSourceId}&categoryId=${categoryId}`,
              );
            }}
          >
            查看
          </Button>
        </>
      );
    },
  };

  if (classifyType === '2') {
    // @ts-ignore
    return [...accountColumn, GHGClassify, ISOClassify, opreation];
  }
  if (classifyType === '1') {
    // @ts-ignore
    return [...accountColumn, ISOClassify, opreation];
  }
  if (classifyType === '0') {
    // @ts-ignore
    return [...accountColumn, GHGClassify, opreation];
  }
  return [];
};

interface FactorGasType {
  isDisabled: string;
  menuList: EmissionFactorMenu;
  cascaderOptions: Dicts[];
  setFactorDatas: (item: any) => any;
  changeDenominator: (item: any) => void;
  factorId?: number | string;
}
export const FactorGasTableColumns = ({
  isDisabled,
  menuList,
  cascaderOptions,
  setFactorDatas,
  changeDenominator,
  factorId,
}: FactorGasType): ColumnsType => {
  const selectGas = ['HFCs', 'PFCs'];
  const menuKey = Object.keys(menuList).filter(k =>
    selectGas?.some(g => k.includes(g)),
  );
  return [
    {
      title: '温室气体类型',
      dataIndex: 'greenhouseGasesType',
      render(t: string) {
        return <span>{t}</span>;
      },
    },
    {
      title: '温室气体',
      dataIndex: 'greenhouseGases',
      render: (value: string, record: any, index: number) => {
        const matchKey = selectGas?.find(g =>
          record?.greenhouseGasesType?.includes?.(g),
        );

        if (matchKey) {
          return (
            <Select
              value={`${value}`?.length > 0 ? value : undefined}
              placeholder={isDisabled ? '-' : '请选择'}
              onChange={e => {
                setFactorDatas((arr: any) => {
                  arr[index].greenhouseGases = e;
                  return [...arr];
                });
              }}
              disabled={isDisabled === 'detail'}
              options={menuList[
                menuKey?.find(k =>
                  k.includes(matchKey),
                ) as keyof EmissionFactorMenu
              ]?.map(d => ({ label: d.dictLabel, value: d.dictValue }))}
            />
          );
        }
        return record.greenhouseGases;
      },
    },
    {
      title: '因子数值',
      dataIndex: 'factorValue',
      render: (value: number, _, index: number) => {
        return (
          <InputNumber
            style={{ width: '100%' }}
            placeholder={isDisabled ? '-' : '请输入'}
            value={value}
            disabled={isDisabled === 'detail' || !!factorId}
            type='number'
            min={0}
            max={99999.99999}
            onChange={e => {
              // @ts-ignore
              setFactorDatas(arr => {
                arr[index].factorValue = e
                  ? new BigInteger(Number(e)).toFixed(9)
                  : '';
                return [...arr];
              });
            }}
          />
        );
      },
    },
    {
      title: '因子单位',
      dataIndex: 'nuit',
      width: 300,
      render: (value, record: any, index: number) => {
        // debugger;
        const gasType = record?.greenhouseGasesType || record?.greenhouseGases;
        const numberTypeZ =
          menuList[
            (Object.entries(selectOptionMap).find(t =>
              gasType.includes(t[0]),
            )?.[1] || selectOptionMap['CO₂e']) as keyof EmissionFactorMenu
          ];
        return (
          <Row gutter={24}>
            <Col span='11'>
              <Select
                disabled={isDisabled === 'detail' || !!factorId}
                placeholder={isDisabled ? '-' : '请选择'}
                // @ts-ignore
                value={record?.factorUnit || undefined}
                onChange={e => {
                  // @ts-ignore
                  setFactorDatas(arr => {
                    // eslint-disable-next-line no-param-reassign
                    arr[index].factorUnit = e;
                    return [...arr];
                  });
                }}
                options={numberTypeZ?.map(t => ({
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
                // @ts-ignore
                options={cascaderOptions}
                placeholder={isDisabled ? '-' : '请选择'}
                allowClear={false}
                value={record?.factorUnitM?.split(',')}
                disabled={isDisabled === 'detail' || !!factorId}
                onChange={(value: any, option: any) => {
                  changeDenominator(option);
                  // @ts-ignore
                  setFactorDatas(arr => {
                    const factorUnitMItem = option[1].dictLabel;
                    if (factorUnitMItem) {
                      // @ts-ignore
                      arr.forEach(item => {
                        // eslint-disable-next-line no-param-reassign
                        item.factorUnitM = value.join(',');
                        // eslint-disable-next-line no-param-reassign
                        item.activeUnit = factorUnitMItem;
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
      title: 'GWP数值',
      dataIndex: 'gwp',
      render(text) {
        return <span>{text || '-'}</span>;
      },
    },
  ];
};
