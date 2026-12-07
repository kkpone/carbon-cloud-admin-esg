/*
 * @Author: 张明尧
 * @Date: 2022-10-19 16:48:04
 */
import { ColumnsType } from 'antd/es/table';
import { FromItemProps } from '@/components/FormUtil/type';
import { formItemInitType } from '@/components/FormUtil/util';
import { InvoiceManagementList } from './type';

/**
 * 表格的表头
 * @returns
 */
export const invoiceManagementListColumns =
  (): ColumnsType<InvoiceManagementList> => {
    return [
      {
        title: '序号',
        dataIndex: 'index',
      },
      {
        title: '申请时间',
        dataIndex: 'createTime',
      },
      {
        title: '开票金额',
        dataIndex: 'money',
      },
      {
        title: '组织名称',
        dataIndex: 'companyName',
      },
      {
        title: '组织编号',
        dataIndex: 'companyNum',
      },
      {
        title: '申请人',
        dataIndex: 'createBy',
      },
      {
        title: '开票状态',
        dataIndex: 'status',
        render: (val: number) => {
          return (
            <div>
              {val === 1 ? (
                <div
                  style={{
                    color: '#09C199',
                  }}
                  className='columsUserStatus'
                >
                  已开票
                </div>
              ) : (
                <div
                  style={{
                    color: '#F8A231',
                  }}
                  className='columsUserStatus'
                >
                  未开票
                </div>
              )}
            </div>
          );
        },
      },
      {
        title: '更新人',
        dataIndex: 'updateBy',
      },
      {
        title: '更新时间',
        dataIndex: 'updateTime',
      },
    ];
  };
/**
 * 开票管理的列表
 */
export const invoiceManagementSearch: FromItemProps<any>[] = [
  formItemInitType('input', '组织编号', 'companyNum', false),
  {
    ...formItemInitType('select', '开票状态', 'status', false),
    props: {
      style: { width: 200 },
      options: [
        {
          label: '待开票',
          value: 0,
        },
        {
          label: '已开票',
          value: 1,
        },
      ],
    },
  },
  {
    label: '申请日期',
    name: 'applyForTime',
    type: 'dateRange',
    placeholder: '请输入',
    rules: false,
  },
];
