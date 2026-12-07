import { ColumnsType } from 'antd/lib/table';
import { EmissionSoureLibraryTableData } from './type';
import TextWidthOverflow from '@/views/components/byWidth';
import { ALL_EMISSION_LABEL } from '../constant';

/**
 * 排放源库 - 表格的表头
 */
export const EmissionSoureLibTableCol =
  (): ColumnsType<EmissionSoureLibraryTableData> => [
    {
      title: '序号',
      width: 70,
      fixed: 'left',
      dataIndex: 'index',
    },
    {
      title: '排放源名称',
      width: 200,
      fixed: 'left',
      dataIndex: 'name',
      render: (val: string) => {
        if (val) {
          return <TextWidthOverflow value={val} width={180} />;
        }
        return '-';
      },
    },
    {
      title: '类型',
      width: 200,
      dataIndex: 'type',
      render: (VAL: number) => ALL_EMISSION_LABEL[VAL],
    },
    {
      title: '单位',
      width: 100,
      dataIndex: 'unitStr',
      render: (val: string) => <TextWidthOverflow width={90} value={val} />,
    },
    {
      title: '备注',
      width: 200,
      dataIndex: 'remark',
      render: (val: string) => <TextWidthOverflow width={190} value={val} />,
    },
    {
      title: '更新人',
      width: 120,
      dataIndex: 'updateByName',
      render: (val: string) => <TextWidthOverflow width={100} value={val} />,
    },
    {
      title: '更新时间',
      width: 200,
      dataIndex: 'updateTime',
    },
  ];
