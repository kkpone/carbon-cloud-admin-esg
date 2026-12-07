import { ColumnsType } from 'antd/es/table';
import { ProjectFactorListData } from './type';
import TextWidthOverflow from '@/views/components/byWidth';

/**
 * 排放源库 - 表格的表头
 */
export const projectFactorTableCol = (): ColumnsType<ProjectFactorListData> => [
  {
    title: '序号',
    width: 70,
    fixed: 'left',
    dataIndex: 'index',
  },
  {
    title: '项目名称',
    width: 250,
    fixed: 'left',
    dataIndex: 'name',
    render: (val: string) => {
      if (val) {
        return <TextWidthOverflow value={val} width={230} />;
      }
      return '-';
    },
  },
  {
    title: '核算周期',
    width: 200,
    dataIndex: 'periodDesc',
  },
  {
    title: '项目负责人',
    width: 200,
    dataIndex: 'duty',
    render: (val: string) => {
      if (val) {
        return <TextWidthOverflow value={val} width={200} />;
      }
      return '-';
    },
  },
  {
    title: '因子数',
    width: 100,
    dataIndex: 'factorCount',
  },
  {
    title: '更新人',
    width: 100,
    dataIndex: 'updateBy',
  },
  {
    title: '最近更新时间',
    width: 200,
    dataIndex: 'updateTime',
  },
];
