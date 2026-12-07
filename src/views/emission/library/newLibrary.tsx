/*
 * @@description: 排放因子库
 */
import { ProTable } from '@ant-design/pro-components';
import type {
  ProColumns,
  ActionType,
  FormInstance,
} from '@ant-design/pro-components';
import { useMount } from 'ahooks';
import {
  Button,
  Space,
  Popconfirm,
  Cascader,
  Card,
  Descriptions,
  Tabs,
  TabsProps,
} from 'antd';
import { keyBy, omitBy, isNil, mapValues, range } from 'lodash-es';
import { FC, useMemo, useRef, useState } from 'react';
import { useHistory } from 'react-router-dom';

import { DistributeType } from '@/api/index-types';
import { DropdownInput } from '@/components/Formily/DropdownInput';
import {
  useFactorUnitM,
  useCounties,
  useSourceProjectOptions,
} from '@/hooks/useQuery';
import { RouteMaps } from '@/router';
import { checkPermissions } from '@/utils';
import Permission from '@/utils/permission';
import VerifyUtils, { PersonKeys } from '@/utils/verifty';

import styles from './index.module.less';
import {
  transformDistribute,
  transformValueFromUnitNames,
} from './utils/index';
import {
  DataType,
  Dict,
  factorLabelTypeTree,
  getFactorLabelSearchText,
  EmissionSourceTypeItem,
} from '../EmissionMineFactorDetail/service';
import {
  apiFactorList,
  apiEditFactorStatus,
  apiListALLByDictTypeData,
} from '../service';

enum FactorStatus {
  /** 启用 */
  on = '1',
  /** 禁用 */
  off = '0',
}

/** 因子可进行操作的文案 */
const FactorOperateText = {
  /** 启用状态下可禁用 */
  [FactorStatus.on]: '禁用',
  /** 禁用状态下可启用 */
  [FactorStatus.off]: '启用',
} as const;

/**
 * 获取从 2000 年到今年的年份的 filter
 *
 */
function getyearText() {
  const year = new Date().getFullYear();
  return range(2000, year + 1).map(item => {
    return {
      text: item,
      value: item,
    };
  });
}

const filterYears = getyearText();

const NewLibrary: FC = () => {
  const history = useHistory();

  const sourceProjectOption = useSourceProjectOptions();

  const factorUnitMData = useFactorUnitM();

  const countiesData = useCounties();

  const tableRef = useRef<ActionType>();
  const formRef = useRef<FormInstance>();
  const [optionsTree, setOptionsTree] = useState<DataType[]>();
  const [labelType, setLabelType] = useState<string>();
  const [transportType, setTransportType] = useState<string[]>();
  const [emissionSourceTypeOptions, setEmissionSourceTypeOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [ghgTypeOptions, setGhgTypeOptions] = useState<any[]>([]);
  const [boundaryOptions, setBoundaryOptions] = useState<Dict[]>([]);

  const labelTypeOptions = optionsTree;
  const transportTypeOptions = useMemo(() => {
    return optionsTree?.find(o => o.dictValue === labelType)?.transportTypeList;
  }, [optionsTree, labelType]);

  const transportFuelOptions = useMemo(() => {
    return optionsTree?.find(o => o.dictValue === labelType)?.transportFuelList;
  }, [optionsTree, labelType]);

  const transportToolOptions = useMemo(() => {
    const optionMaps = optionsTree
      ?.find(o => o.dictValue === labelType)
      ?.transportTypeList?.map(transportTypeItem => {
        if (transportType?.includes(transportTypeItem.dictValue)) {
          return transportTypeItem.transportToolList;
        }
        return [];
      });
    return optionMaps?.flat();
  }, [optionsTree, labelType, transportType]);

  const {
    discardTypeList,
    ghgTypeList,
    travelSceneList,
    energyTypeList,
    waterTypeList,
  } = useMemo(() => {
    const optionsMap: Record<string, Dict[]> = {};
    optionsTree?.forEach(option => {
      switch (option.dictValue) {
        case '2':
          optionsMap.discardTypeList = option.discardTypeList;
          break;
        case '3':
          optionsMap.ghgTypeList = option.ghgTypeList;
          break;
        case '4':
          optionsMap.travelSceneList = option.travelSceneList;
          break;
        case '5':
          optionsMap.energyTypeList = option.energyTypeList;
          break;
        case '6':
          optionsMap.waterTypeList = option.waterTypeList;
          break;
        default:
          break;
      }
    });
    return optionsMap;
  }, [optionsTree]);

  useMount(async () => {
    const options = await factorLabelTypeTree();
    setOptionsTree(options?.data?.data);

    // 获取排放源类型数据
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
        setEmissionSourceTypeOptions(formattedData);
      }
    } catch (error) {
      // 获取排放源类型数据失败
    }

    // 获取GHG范围数据
    try {
      const { data } = await apiListALLByDictTypeData({
        dictType: 'ghg_type',
      });
      if (data?.data) {
        setGhgTypeOptions(data.data);
      }
    } catch (error) {
      // 获取GHG范围数据失败
    }

    // 获取LCA阶段数据
    try {
      const { data } = await apiListALLByDictTypeData({
        dictType: 'boundary',
      });
      if (data?.data) {
        setBoundaryOptions(data.data[0]?.enumList || []);
      }
    } catch (error) {
      // 获取LCA阶段数据失败
    }
  });

  // 数值区间分布 下拉选项
  const [numDistributionOption, setNumDistributionOption] = useState<
    DistributeType[]
  >([]);

  const getLifeCycleOptions = useMemo(
    () => async (content: string) => {
      try {
        const { data } = await getFactorLabelSearchText({
          searchType: '2',
          content,
        });
        return data.data;
      } catch {
        return [];
      }
    },
    [],
  );

  const getEnergyFuelTypeOptions = useMemo(
    () => async (content: string) => {
      try {
        const { data } = await getFactorLabelSearchText({
          searchType: '1',
          content,
        });
        return data.data;
      } catch {
        return [];
      }
    },
    [],
  );
  const columns: (ProColumns<any, 'Paragraph'> & {
    show?: boolean;
    fixed?: 'left' | 'right' | undefined;
  })[] = [
    // {
    //   title: '排序',
    //   dataIndex: 'my',
    //   hideInSearch: true,
    //   width: 48,
    //   show: false,
    //   // fixed: 'left',
    // },
    {
      title: '排序',
      dataIndex: 'allIndex',
      hideInSearch: true,
      width: 48,
      show: true,
      fixed: 'left',
    },
    {
      dataIndex: 'name',
      title: '因子名称',
      width: 140,
      show: true,
      fixed: 'left',
    },
    {
      dataIndex: 'factorSourceId',
      title: '因子ID',
      width: 140,
      show: true,
      ellipsis: true,
    },
    {
      dataIndex: 'CO2e',
      title: '因子值',
      width: 140,
      show: true,
      ellipsis: true,
      sorter: true,
      hideInSearch: true,
    },
    {
      dataIndex: 'institution',
      title: '发布机构或出版社',
      width: 200,
      ellipsis: true,
      show: true,
    },
    {
      dataIndex: 'source',
      title: '来源文件名称',
      width: 170,
      show: true,
      ellipsis: true,
    },
    {
      dataIndex: 'specification',
      title: '规格/型号',
      width: 200,
      show: true,
      /** valueType 定义路径 src/components/ValueType/Paragraph.tsx */
      valueType: 'Paragraph',
      fieldProps: {
        ellipsis: {
          tooltip: true,
          rows: 3,
        },
        placeholder: '请输入',
      },
    },
    {
      dataIndex: 'description',
      title: '因子补充说明',
      width: 200,
      show: true,
      /** valueType 定义路径 src/components/ValueType/Paragraph.tsx */
      valueType: 'Paragraph',
      fieldProps: {
        ellipsis: {
          tooltip: true,
          rows: 3,
        },
        placeholder: '请输入',
      },
    },
    {
      dataIndex: 'cValue',
      title: '二氧化碳当量',
      hideInTable: true,
      valueType: 'digit',
      fieldProps: {
        controls: false,
        maxLength: 40,
        placeholder: '请输入',
        stringMode: true,
      },
    },
    {
      dataIndex: 'unit',
      title: '因子单位',
      width: 180,
      valueType: 'cascader',
      show: false,
      fieldProps: {
        options: factorUnitMData,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictLabel',
          children: 'enumList',
          key: 'dictValue',
        },
        expandTrigger: 'hover',
        showSearch: {
          filter: (searchVal: string, path: Dict[]) => {
            return (
              path.length !== 1 &&
              path.some(({ dictLabel }) => dictLabel.includes(searchVal))
            );
          },
        },
        // changeOnSelect: true,
        onChange: () => {
          // 因子单位（分母） 变化时重置 数值区间分布
          formRef.current?.setFieldValue('unitDistribution', undefined);
          setNumDistributionOption([]);
        },
      },
      search: {
        transform: (value: [string, string]) => {
          return {
            unit: [...(value || [])].join('/'),
          };
        },
      },
    },
    {
      dataIndex: 'sourceProject',
      title: '来源项目',
      width: 120,
      show: false,
      valueType: 'select',
      fieldProps: {
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        options: sourceProjectOption,
      },
    },
    {
      dataIndex: 'year',
      title: '发布年份',
      width: 140,
      show: true,
      valueType: 'dateYear',
      // hideInSearch: true,
      // ellipsis: true,
      sorter: true,
    },
    {
      dataIndex: 'sourceLanguageName',
      title: '名称（源语言）',
      width: 130,
      show: true,
      hideInSearch: true,
    },
    {
      dataIndex: 'applyYear',
      title: '适用年份',
      width: 120,
      show: true,
      valueType: 'dateYear',
      hideInSearch: true,
      render: (_: any, record: { applyYear: number; applyYearEnd: number }) => {
        return (
          <div>{`${record.applyYear} - ${record.applyYearEnd}` || '--'}</div>
        );
      },
      // filters: filterYears,
    },
    {
      dataIndex: 'CO2e',
      title: '二氧化碳当量',
      width: 180,
      ellipsis: true,
      show: true,
      hideInSearch: true,
    },
    {
      dataIndex: 'countries',
      title: '发布地区',
      width: 140,
      valueType: 'cascader',
      ellipsis: true,
      show: true,
      fieldProps: {
        options: countiesData,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          children: 'enumList',
          key: 'dictValue',
        },
        expandTrigger: 'hover',
        showSearch: {
          filter: (searchVal: string, path: Dict[]) => {
            return (
              path.length !== 1 &&
              path.some(({ dictLabel }) => dictLabel.includes(searchVal))
            );
          },
        },
        // changeOnSelect: true,
        // onChange: () => {
        //   // 因子单位（分母） 变化时重置 数值区间分布
        //   formRef.current?.setFieldValue('unitDistribution', undefined);
        //   setNumDistributionOption([]);
        // },
      },
      search: {
        transform: (value: [string, string]) => {
          const array = value || [];
          return {
            countries: array[array.length - 1],
          };
        },
      },
      // hideInSearch: true,
    },
    {
      dataIndex: 'status',
      title: '因子状态',
      width: 140,
      ellipsis: true,
      show: true,
      valueType: 'select',
      initialValue: '1',
      fieldProps: {
        options: [
          { value: '1', label: '启用' },
          { value: '0', label: '禁用' },
          { value: '2', label: '全部' },
        ],
      },
      filters: false,
      valueEnum: {
        1: { text: '已启用', status: 'Success' },
        0: { text: '已禁用', status: 'Error' },
      },
    },
    {
      dataIndex: 'labelType',
      title: '标签分类',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        options: labelTypeOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        onChange: (value: string) => {
          setLabelType(value);
          setTransportType(undefined);
          formRef.current?.setFieldValue('transportType', undefined);
          formRef.current?.setFieldValue('transportFuel', undefined);
          formRef.current?.setFieldValue('transportTool', undefined);
          formRef.current?.setFieldsValue({
            discardType: undefined,
            lifeCycle: undefined,
            ghgType: undefined,
            travelScene: undefined,
            energyType: undefined,
            energyFuelType: undefined,
            waterType: undefined,
          });
        },
      },
    },
    {
      dataIndex: 'CO2',
      title: '二氧化碳（CO₂）',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'CH4',
      title: '甲烷（CH₄）',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'CH4CO2e',
      title: '甲烷（CH₄）二氧化碳当量',
      width: 220,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'N2O',
      title: '氧化亚氮（N₂O）',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'N2OCO2e',
      title: '氧化亚氮（N₂O）二氧化碳当量',
      width: 240,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'otherFcValue',
      title: '其他因子数值',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'otherFcUnit',
      title: '其他因子单位',
      width: 180,
      ellipsis: true,
      show: false,
      hideInSearch: true,
    },
    {
      dataIndex: 'factorOpen',
      title: '对外公开状态',
      width: 120,
      ellipsis: true,
      show: true,
      valueType: 'select',
      hideInSearch: true,
      filters: true,
      fieldProps: {
        options: [
          { value: '1', label: '公开' },
          { value: '2', label: '未公开' },
          { value: '3', label: '待评估' },
        ],
      },
      valueEnum: {
        1: { text: '公开', status: 'Success' },
        2: { text: '未公开', status: 'Error' },
        3: { text: '待评估', status: 'Processing' },
      },
    },
    {
      dataIndex: 'updateTime',
      title: '最近更新时间',
      width: 200,
      ellipsis: true,
      show: true,
      hideInSearch: true,
    },
    {
      dataIndex: 'unitDistribution',
      title: '数值区间分布',
      valueType: 'cascader',
      colSize: 1,
      show: false,
      hideInTable: true,
      fieldProps: {
        allowClear: true,
        options: numDistributionOption,
        fieldNames: {
          label: 'unitNames',
          // value 和 label 保持一致是维持旧接口逻辑。请求后会导致 option 中没有当前选项，界面只会回显 value。
          value: 'unitNames',
          children: 'distributeValues',
        },
      },
      search: {
        transform: (value: [string, string]) => {
          return transformValueFromUnitNames(value);
        },
      },
    },
    {
      dataIndex: 'startEndPage',
      title: '起止页码',
      width: 140,
      show: false,
      hideInSearch: true,
      ellipsis: true,
    },
    {
      dataIndex: 'factorLevel',
      title: '因子级别',
      width: 140,
      show: false,
      hideInSearch: true,
      ellipsis: true,
    },
    {
      dataIndex: 'emissionLabels',
      title: '排放源类型',
      width: 140,
      show: true,
      valueType: 'select',
      hideInSearch: true,
      fieldProps: {
        options: emissionSourceTypeOptions,
      },
    },
    {
      dataIndex: 'ghgLabels',
      title: 'GHG范围',
      width: 200,
      show: true,
      valueType: 'cascader',
      hideInSearch: true,
      fieldProps: {
        options: ghgTypeOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          children: 'enumList',
        },
        multiple: true,
        showCheckedStrategy: Cascader.SHOW_CHILD,
      },
    },
    {
      dataIndex: 'lcaLabels',
      title: 'LCA阶段',
      width: 200,
      show: true,
      valueType: 'select',
      hideInSearch: true,
      fieldProps: {
        options: boundaryOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        mode: 'multiple',
      },
    },
    {
      dataIndex: 'periodEnd',
      title: '数据有效年',
      width: 140,
      show: true,
      valueType: 'dateYear',
      hideInSearch: true,
      render: (_: any, record: { applyYear: number; applyYearEnd: number }) => {
        if (record.applyYear && record.applyYearEnd) {
          return `${record.applyYear} - ${record.applyYearEnd}`;
        }
        return record.applyYear || '--';
      },
    },
    {
      dataIndex: 'actions',
      title: '操作',
      width: 160,
      fixed: 'right',
      hideInSearch: true,
      render: (_, record: { id: number; status: FactorStatus }) => {
        return (
          <>
            <Space>
              <Button
                type='link'
                onClick={() => {
                  if (checkPermissions('system:mark:addByFactor', true)) {
                    history.push(
                      `${RouteMaps.emissionsFactorEdit}?id=${record.id}`,
                    );
                  } else if (checkPermissions('system:factor:query', true)) {
                    history.push(
                      `${RouteMaps.emissionsFactorDetail}?id=${record.id}`,
                    );
                  }
                }}
              >
                详情
              </Button>
            </Space>
            <Space>
              <Permission flag='system:business:editFactorStatus'>
                <Popconfirm
                  title={`是否${FactorOperateText[record.status]}`}
                  onConfirm={async () => {
                    const { data } = await apiEditFactorStatus({
                      id: record.id,
                    });
                    VerifyUtils.ToastText(data.code as PersonKeys, data.msg);
                    tableRef.current?.reload();
                  }}
                  onCancel={() => {}}
                  okText='确定'
                  cancelText='取消'
                >
                  <Button type='link'>
                    {FactorOperateText[record.status]}
                  </Button>
                </Popconfirm>
              </Permission>
            </Space>
          </>
        );
      },
    },
    {
      dataIndex: 'lifeCycle',
      title: '生命周期阶段',
      hideInTable: true,
      hideInSetting: true,
      renderFormItem() {
        return <DropdownInput getDropdownOptions={getLifeCycleOptions} />;
      },
      hideInSearch: labelType !== '2',
    },
    {
      dataIndex: 'discardType',
      title: '废弃处置',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'select',
      fieldProps: {
        options: discardTypeList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        mode: 'multiple',
      },
      hideInSearch: labelType !== '2',
      search: {
        transform: (value: string[]) => {
          return {
            discardType: value.join(','),
          };
        },
      },
    },
    {
      dataIndex: 'ghgType',
      title: 'GHG分类',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'cascader',
      fieldProps: {
        options: ghgTypeList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
          children: 'enumList',
        },
        multiple: true,
        showCheckedStrategy: Cascader.SHOW_CHILD,
      },
      hideInSearch: labelType !== '3',
      search: {
        transform: (value: [string, string][]) => {
          return {
            ghgType: value.map(([, val]) => val).join(','),
          };
        },
      },
    },
    {
      dataIndex: 'travelScene',
      title: '场景',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'select',
      fieldProps: {
        options: travelSceneList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        mode: 'multiple',
      },
      hideInSearch: labelType !== '4',
      search: {
        transform: (value: string[]) => {
          return {
            travelScene: value.join(','),
          };
        },
      },
    },
    {
      dataIndex: 'energyType',
      title: '能耗类型',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'select',
      fieldProps: {
        options: energyTypeList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        mode: 'multiple',
      },
      hideInSearch: labelType !== '5',
      search: {
        transform: (value: string[]) => {
          return {
            energyType: value.join(','),
          };
        },
      },
    },
    {
      dataIndex: 'energyFuelType',
      title: '燃料类型',
      hideInTable: true,
      hideInSetting: true,
      hideInSearch: labelType !== '5',
      renderFormItem() {
        return <DropdownInput getDropdownOptions={getEnergyFuelTypeOptions} />;
      },
    },
    {
      dataIndex: 'waterType',
      title: '水耗类型',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'select',
      fieldProps: {
        options: waterTypeList,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        mode: 'multiple',
      },
      hideInSearch: labelType !== '6',
      search: {
        transform: (value: string[]) => {
          return {
            waterType: value.join(','),
          };
        },
      },
    },
    {
      dataIndex: 'transportType',
      title: '运输方式',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'select',
      fieldProps: {
        options: transportTypeOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        mode: 'multiple',
        onChange: (value: string[]) => {
          setTransportType(value);
          formRef.current?.setFieldValue('transportTool', undefined);
        },
      },
      search: {
        transform: (value: string[]) => {
          return {
            transportType: value.join(','),
          };
        },
      },
      hideInSearch: labelType !== '1',
    },
    {
      dataIndex: 'transportFuel',
      title: '运输燃料',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'select',
      fieldProps: {
        options: transportFuelOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        mode: 'multiple',
      },
      search: {
        transform: (value: string[]) => {
          return {
            transportFuel: value.join(','),
          };
        },
      },
      hideInSearch: labelType !== '1',
    },
    {
      dataIndex: 'transportTool',
      title: '运输工具',
      hideInTable: true,
      hideInSetting: true,
      valueType: 'select',
      fieldProps: {
        options: transportToolOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          key: 'dictValue',
        },
        mode: 'multiple',
      },
      search: {
        transform: (value: string[]) => {
          return {
            transportTool: value.join(','),
          };
        },
      },
      hideInSearch: labelType !== '1',
    },
    {
      dataIndex: 'emissionLabels',
      title: '排放源类型',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        options: emissionSourceTypeOptions,
      },
    },
    {
      dataIndex: 'ghgLabels',
      title: 'GHG范围',
      hideInTable: true,
      valueType: 'cascader',
      fieldProps: {
        options: ghgTypeOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
          children: 'enumList',
        },
        multiple: true,
        showCheckedStrategy: Cascader.SHOW_CHILD,
      },
      search: {
        transform: (value: [string, string][]) => {
          return {
            ghgLabels: value.map(([, val]) => val).join(','),
          };
        },
      },
    },
    {
      dataIndex: 'lcaLabels',
      title: 'LCA阶段',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        options: boundaryOptions,
        fieldNames: {
          label: 'dictLabel',
          value: 'dictValue',
        },
        mode: 'multiple',
      },
      search: {
        transform: (value: string[]) => {
          return {
            lcaLabels: value.join(','),
          };
        },
      },
    },
    {
      dataIndex: 'periodEnd',
      title: '数据有效年',
      hideInTable: true,
      valueType: 'dateYear',
    },
  ];

  /**
   * 操作栏重置的默认值。格式为 { [key: string]: { show: boolean, fixed: boolean }}
   * key 为 column 的 dataIndex
   */
  const columnsStateDefault = useMemo(() => {
    return keyBy(columns, 'dataIndex');
  }, []);

  const [tabsValue, setTabsValue] = useState('1');

  const onChange = (key: string) => {
    setTabsValue(key);
    formRef.current?.submit();
  };

  const items: TabsProps['items'] = [
    {
      key: '1',
      label: '全部',
    },
    {
      key: '2',
      label: '我提交的',
    },
  ];

  return (
    <div className={styles.content}>
      <ProTable
        // className={styles.factorTable}
        columns={columns}
        actionRef={tableRef}
        formRef={formRef}
        pagination={{
          defaultPageSize: 10,
        }}
        tableExtraRender={(_, data) => (
          <Tabs
            defaultActiveKey='1'
            items={items}
            activeKey={tabsValue}
            onChange={onChange}
          />
        )}
        form={{
          labelWidth: 128,
          labelAlign: 'left',
          syncToInitialValues: false,
          syncToUrl: (formValue: object) => {
            return {
              ...formValue,
              unit: undefined,
              unitDistribution: undefined,
              t1: undefined,
              t2: undefined,
              labelType: undefined,
              transportType: undefined,
              transportFuel: undefined,
              transportTool: undefined,
              discardType: undefined,
              lifeCycle: undefined,
              ghgType: undefined,
              travelScene: undefined,
              energyType: undefined,
              energyFuelType: undefined,
              waterType: undefined,
              emissionLabel: undefined,
              scope: undefined,
              boundary: undefined,
              applyYear: undefined,
            };
          },
        }}
        onReset={() => {
          setLabelType(undefined);
        }}
        search={{
          optionRender: (searchConfig, formProps, dom) => {
            return [...dom.reverse()];
          },
          span: 8,
        }}
        columnsState={{
          persistenceKey: 'NewLibrary',
          persistenceType: 'localStorage',
          defaultValue: columnsStateDefault,
        }}
        tableLayout='fixed'
        scroll={{ x: 'max-content' }}
        request={async (params, sort, filter) => {
          // 移除空值
          const filterHasValue = omitBy(filter, isNil);
          // 将值中的数组转换为字符串
          const transformFilter = mapValues(filterHasValue, value => {
            if (Array.isArray(value)) {
              return value?.join(',');
            }
            return value;
          });
          const { current = 1, pageSize = 10 } = params;
          const sortObj = {};

          const sortKey = Object.keys(sort);

          sortKey.forEach(key => {
            sortObj.sortField = key;
            sortObj.sortType = sort[key] === 'ascend' ? 'asc' : 'desc';
          });
          return apiFactorList({
            ...params,
            ...transformFilter,
            status: ['0', '1'].includes(params.status)
              ? params.status
              : undefined,
            pageNum: current,
            pageSize,
            queryType: tabsValue,
            ...sortObj,
          }).then(({ data }) => {
            // 维持原有接口的数据结构
            const distributes = transformDistribute(data);
            setNumDistributionOption(distributes || []);
            return data;
          });
        }}
      />
    </div>
  );
};

export default NewLibrary;
