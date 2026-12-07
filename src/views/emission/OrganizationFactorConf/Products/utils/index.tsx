/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-28 17:11:38
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 18:28:12
 */
import { Button, Popconfirm, Space } from 'antd';
import { RouterProps } from 'react-router-dom';
import { RouteMaps } from '@/router';

export // 详细可见 form-render 的使用 https://xrender.fun/form-render/advanced/form-methods
const factorSearchRecordSchema = {
  type: 'object',
  properties: {},
};

/** 排放因子搜索记录 */
export const factorSearchHistoryColumns = <T extends { id: string }>({
  history,
  delFn,
}: {
  history: RouterProps['history'];
  delFn?: (record: T) => any;
}) => [
  {
    dataIndex: 'productName',
    title: '产品名称',
    fixed: 'left',
    copyable: true,
  },
  {
    dataIndex: 'productId',
    title: '产品标识',
    copyable: true,
  },
  {
    dataIndex: 'labelIds',
    copyable: true,
    title: '开通标签',
  },
  {
    dataIndex: 'updateBy',
    title: '最近更新人',
  },
  {
    dataIndex: 'updateTime',
    title: '最近更新时间',
  },

  {
    dataIndex: 'actions',
    title: '操作',
    fixed: 'right',
    render: (_: any, record: T) => {
      return (
        <Space>
          <Button
            type='link'
            onClick={async () =>
              history.push(`${RouteMaps.factorProductsDetail}?id=${record.id}`)
            }
          >
            详情
          </Button>
          <Button
            type='link'
            onClick={async () =>
              history.push(`${RouteMaps.factorProductsEdit}?id=${record.id}`)
            }
          >
            修改
          </Button>
          <Popconfirm
            title='是否删除'
            onConfirm={() => {
              delFn?.(record);
            }}
            onCancel={() => {}}
            okText='确定'
            cancelText='取消'
          >
            <Button type='link'>删除</Button>
          </Popconfirm>
        </Space>
      );
    },
  },
];
