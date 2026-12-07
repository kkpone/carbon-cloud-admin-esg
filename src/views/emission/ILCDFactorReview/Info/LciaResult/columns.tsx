import { Button, Popconfirm, Space } from 'antd';
import { compact } from 'lodash-es';
import type { ProColumns } from '@ant-design/pro-components';
import type { LciaRow } from '../../type';
import { apiDeleteILCDLciaResult } from '../../service';
import { Toast } from '@/utils/verifty';

export const tableColumns = ({
  isDetail,
  onEdit,
  onDeleteSuccess,
}: {
  isDetail?: boolean;
  onEdit: (record: LciaRow) => void;
  onDeleteSuccess?: () => void;
}): ProColumns<LciaRow>[] =>
  compact([
    {
      title: '序号',
      dataIndex: 'allIndex',
      width: 60,
      fixed: 'left',
    },
    {
      title: '影响类别',
      dataIndex: 'lciaCategory',
      ellipsis: true,
    },
    {
      title: '影响指标',
      dataIndex: 'lciaIndicator',
      ellipsis: true,
    },
    {
      title: 'LCIA结果',
      dataIndex: 'rawDataLciaResultAmount',
      ellipsis: true,
    },
    {
      title: '脱敏后LCIA结果',
      dataIndex: 'lciaResultAmount',
      ellipsis: true,
    },
    {
      title: '单位',
      dataIndex: 'unitName',
      ellipsis: true,
    },
    {
      title: '脱敏规则',
      dataIndex: 'desensitizationCoefficient',
      ellipsis: true,
      render: (_, record) =>
        record?.desensitizationCoefficient != null
          ? `${record?.desensitizationCoefficient}%`
          : '-',
    },
    {
      title: '不确定性分布类型',
      dataIndex: 'uncertaintyType',
      ellipsis: true,
    },
    {
      title: '相对标准差（95%）',
      dataIndex: 'relativeStddev95',
      ellipsis: true,
    },
    {
      title: '备注',
      dataIndex: 'generalComment',
      ellipsis: true,
    },
    !isDetail && {
      title: '操作',
      dataIndex: 'action',
      fixed: 'right' as const,
      width: 150,
      render: (_: any, record: LciaRow) => (
        <Space>
          <Button type='link' onClick={() => onEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title='确认删除该条数据？'
            onConfirm={async () => {
              const res = await apiDeleteILCDLciaResult({ id: record.id! });
              if (res?.data?.code !== 200) {
                Toast('error', res?.data?.msg || '删除失败');
                return;
              }
              onDeleteSuccess?.();
            }}
          >
            <Button type='link'>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]);
