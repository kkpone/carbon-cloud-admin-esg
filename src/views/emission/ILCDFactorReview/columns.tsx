import { Button, Space } from 'antd';
import { ColumnsType } from 'antd/es/table';

import { AuditStatus, ReviewStatus, IlcdReview } from './type';
import Permission from '@/utils/permission';

interface AuditActions {
  onDetail: (record: IlcdReview) => void;
  onAudit: (record: IlcdReview) => void;
}

interface ReviewActions {
  onDetail: (record: IlcdReview) => void;
  onReview: (record: IlcdReview) => void;
}

/** 初审列配置 */
export const auditColumns = (
  actions: AuditActions,
): ColumnsType<IlcdReview> => [
  {
    title: '序号',
    width: 60,
    dataIndex: 'index',
  },
  {
    title: '提交编号',
    dataIndex: 'submitNo',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '提交单位',
    dataIndex: 'submitUnitName',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '因子名称',
    dataIndex: 'factorName',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '地理位置',
    dataIndex: 'geographicLocation',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '提交时间',
    dataIndex: 'submitTime',
    width: 180,
    render: (val: string) => val ?? '-',
  },
  {
    title: '审核状态',
    dataIndex: 'reviewStatusName',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '审核说明',
    dataIndex: 'firstReviewRemark',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '审核人',
    dataIndex: 'firstReviewer',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '审核时间',
    dataIndex: 'firstReviewTime',
    width: 180,
    render: (val: string) => val ?? '-',
  },
  {
    title: '操作',
    key: 'action',
    fixed: 'right' as const,
    width: 150,
    render: (_: unknown, record: IlcdReview) => (
      <Space size={0}>
        <Permission flag='emission:ILCDFactor:fInfo'>
          <Button type='link' onClick={() => actions.onDetail(record)}>
            详情
          </Button>
        </Permission>
        {record.reviewStatus === AuditStatus.PENDING && (
          <Permission flag='emission:ILCDFactor:fAudit'>
            <Button type='link' onClick={() => actions.onAudit(record)}>
              审核
            </Button>
          </Permission>
        )}
      </Space>
    ),
  },
];

/** 复审列配置 */
export const reviewColumns = (
  actions: ReviewActions,
): ColumnsType<IlcdReview> => [
  {
    title: '序号',
    width: 60,
    dataIndex: 'index',
  },
  {
    title: '提交编号',
    dataIndex: 'submitNo',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '提交单位',
    dataIndex: 'submitUnitName',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '因子名称',
    dataIndex: 'factorName',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '地理位置',
    dataIndex: 'geographicLocation',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '提交时间',
    dataIndex: 'submitTime',
    width: 180,
    render: (val: string) => val ?? '-',
  },
  {
    title: '复审状态',
    dataIndex: 'reviewStatusName',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '复审说明',
    dataIndex: 'secondReviewRemark',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '初审人',
    dataIndex: 'firstReviewer',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '初审通过时间',
    dataIndex: 'firstReviewTime',
    width: 180,
    render: (val: string) => val ?? '-',
  },
  {
    title: '复审人',
    dataIndex: 'secondReviewer',
    ellipsis: true,
    render: (val: string) => val ?? '-',
  },
  {
    title: '复审时间',
    dataIndex: 'secondReviewTime',
    width: 180,
    render: (val: string) => val ?? '-',
  },
  {
    title: '操作',
    key: 'action',
    fixed: 'right' as const,
    width: 150,
    render: (_: unknown, record: IlcdReview) => (
      <Space size={0}>
        <Permission flag='emission:ILCDFactor:sInfo'>
          <Button type='link' onClick={() => actions.onDetail(record)}>
            详情
          </Button>
        </Permission>
        {record.reviewStatus === ReviewStatus.PENDING && (
          <Permission flag='emission:ILCDFactor:sAudit'>
            <Button type='link' onClick={() => actions.onReview(record)}>
              复审
            </Button>
          </Permission>
        )}
      </Space>
    ),
  },
];
