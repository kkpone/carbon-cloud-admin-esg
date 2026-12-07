import { ColumnsType } from 'antd/es/table';
import { AccountProduct } from './type';
import TextWidthOverflow from '@/views/components/byWidth';
import {
  ACCOUNT_STATUS_LABEL,
  FOOTPRINT_ACCOUNT_TYPE_STATUS_LABEL,
  getEvaluationScopeName,
} from '../constant';

/**
 * 系统模型
 */
export const orgModelTableCol = (): ColumnsType<AccountProduct> => [
  {
    title: '产品名称',
    width: 200,
    fixed: 'left',
    dataIndex: 'productName',
    render: (val: string) => <TextWidthOverflow value={val} width={160} />,
  },
  {
    title: '规格型号',
    width: 150,
    dataIndex: 'specification',
    render: (val: string) => <TextWidthOverflow value={val} width={110} />,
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
    title: '组织名称',
    width: 200,
    dataIndex: 'companyName',
    render: val => <TextWidthOverflow value={val} width={180} />,
  },
  {
    title: '组织编码',
    width: 200,
    dataIndex: 'companyNum',
    render: val => <TextWidthOverflow value={val} width={180} />,
  },
  {
    title: '核算状态',
    width: 120,
    dataIndex: 'accountStatus',
    render: val => (
      <TextWidthOverflow value={ACCOUNT_STATUS_LABEL[val]} width={180} />
    ),
  },
  {
    title: '是否进入CCDB',
    width: 130,
    dataIndex: 'ccdbFlag',
    render: (val: number | undefined) =>
      val === 1 ? '是' : val === 0 ? '否' : '-',
  },
  {
    title: '更新时间',
    width: 200,
    dataIndex: 'updateTime',
  },
];
