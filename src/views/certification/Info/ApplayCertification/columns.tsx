import { ColumnsType } from 'antd/lib/table';
import { CERTIFYPROJECTTYPE, CERTIFYPROJECTTYPE_LABEL } from '../../const';
import { ReportResp } from '../../type';
import { changeTableColumsNoText } from '@/components/TableUtil/util';

export const columns: ColumnsType<ReportResp> = changeTableColumsNoText(
  [
    {
      title: '报告名称',
      width: 200,
      dataIndex: 'reportName',
      ellipsis: true,
    },
    {
      title: '报告类型',
      width: 136,
      dataIndex: 'type',
      render(t) {
        return CERTIFYPROJECTTYPE_LABEL[Number(t) as CERTIFYPROJECTTYPE] ?? '-';
      },
    },
    {
      title: '产品数量',
      width: 136,
      dataIndex: 'productCount',
    },
    {
      dataIndex: 'updateByName',
      title: '更新人',
      width: 136,
    },
    {
      dataIndex: 'updateTime',
      width: 196,
      title: '更新时间',
    },
  ],
  '-',
);
