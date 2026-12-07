import { ColumnsType } from 'antd/es/table';
import TextWidthOverflow from '@/views/components/byWidth';
import { SystemModelListData } from './type';
import {
  FOOTPRINT_ACCOUNT_TYPE_STATUS_LABEL,
  FootprintAccountStatusType,
  getEvaluationScopeName,
} from '../constant';
import { FromItemProps } from '@/components/FormUtil/type';
import {
  formItemInitInput,
  formItemInitType,
} from '@/components/FormUtil/util';
import { Dicts } from '@/hooks/useFieldUnitDictSource';

/**
 * 系统模型
 */
export const systemModelTableCol = (): ColumnsType<SystemModelListData> => [
  {
    title: '模型名称',
    width: 200,
    fixed: 'left',
    dataIndex: 'modelName',
    render: (val: string) => <TextWidthOverflow value={val} width={160} />,
  },
  {
    title: '功能单位',
    width: 180,
    dataIndex: 'accountName',
    render: (val: string) => <TextWidthOverflow value={val} width={160} />,
  },
  {
    title: '核算类型',
    width: 120,
    dataIndex: 'type',
    render: val => FOOTPRINT_ACCOUNT_TYPE_STATUS_LABEL[val],
  },
  {
    title: '单位排放量',
    width: 240,
    dataIndex: 'accountPerEmission',
    render: (val, item) => (
      <TextWidthOverflow
        value={`${item?.factor}${item?.factorUnit}`}
        width={180}
      />
    ),
  },
  {
    title: '系统边界',
    width: 200,
    dataIndex: 'scopeValue',
    render: (val: string, item) => {
      if (item.scope === 0) return '半生命周期';
      if (item.scope === 1) return '全生命周期';
      const arr = val.split(',');
      if (arr) {
        const getName = arr.map(res => getEvaluationScopeName(Number(res)));
        return getName.length > 1 ? (
          <TextWidthOverflow value={getName.join(',')} width={180} />
        ) : (
          getName[0]
        );
      }
      return arr[val] || '未知';
    },
  },
  {
    title: '行业',
    width: 200,
    dataIndex: 'industryNames',
    render: val => <TextWidthOverflow value={val} width={180} />,
  },
  {
    title: '简介',
    width: 200,
    dataIndex: 'intro',
    render: val => <TextWidthOverflow value={val} width={180} />,
  },
  {
    title: '开通组织',
    width: 200,
    dataIndex: 'companyNames',
    render: val => <TextWidthOverflow value={val} width={180} />,
  },
  {
    title: '状态',
    width: 120,
    dataIndex: 'state',
    render: (val: number) => {
      if (val === 0) return <span style={{ color: '#ed5555' }}>禁用</span>;
      return <span style={{ color: '#0cbf9f' }}>启用</span>;
    },
  },
  {
    title: '最近更新人',
    width: 120,
    dataIndex: 'updateByName',
  },
  {
    title: '更新时间',
    width: 200,
    dataIndex: 'updateTime',
  },
];

/**
 * 系统模型 - 列表搜索
 */
export const systemModelSearchForm = (
  unitArr: Dicts[],
): FromItemProps<any>[] => {
  const data: FromItemProps<any>[] = [
    {
      ...formItemInitInput('', 'modelName', false),
      props: {
        placeholder: '模型名称',
      },
    },
    {
      ...formItemInitType('cascader', '', 'industry', false),
      placeholder: '行业',
      props: {
        options: unitArr,
        fieldNames: {
          label: 'dictLabel',
          value: 'value',
        },
      },
    },
    {
      ...formItemInitType('select', '', 'type', true),
      props: {
        placeholder: '模型类型',
        options: [
          {
            label: '快速模型',
            value: FootprintAccountStatusType.QUICK,
          },
          {
            label: '过程模型',
            value: FootprintAccountStatusType.PROCESS,
          },
        ],
      },
    },
    {
      ...formItemInitType('select', '', 'state', true),
      props: {
        placeholder: '状态',
        options: [
          {
            label: '启用',
            value: 1,
          },
          {
            label: '禁用',
            value: 0,
          },
        ],
      },
    },
  ];
  return data.map(item => {
    const back = item;
    back.props = {
      style: { width: '200px' },
      ...back.props,
    };
    return back;
  });
};
