/**
 * @file 数据字典 column
 */
import { Button, Space } from 'antd';
import { ColumnType } from 'antd/es/table';
import { RouterProps, useHistory } from 'react-router-dom';
import { Dicts } from '@/views/emission/utils/index-type';
import Permission from '@/utils/permission';

export const OrderFromArr = [
  {
    value: '0',
    label: '手动添加',
  },
  {
    value: '1',
    label: '系统订单',
  },
];
export const statusArr = [
  {
    value: '0',
    label: '支付中',
  },
  {
    value: '1',
    label: ' 已完成',
  },
  {
    value: '2',
    label: '未完成',
  },
];
export const proofFlagArr = [
  {
    value: '0',
    label: '否',
  },
  {
    value: '1',
    label: '是',
  },
];
export const testFlag = [
  {
    value: '0',
    label: '真实',
  },
  {
    value: '1',
    label: '测试',
  },
];
export const payWayArr = [
  {
    value: '0',
    label: '线下汇款',
  },
  {
    value: '1',
    label: '微信支付',
  },
];
const changeType = ['手动入库', '手动出库', '销售出库'];
export const useDictListColumn = <T extends Record<any, any>>({
  putWay,
  inputStorage,
  outStorage,
  relevanceOrder,
  indexColumn,
}: DictColumnProps<T>): ColumnType<T>[] => {
  const history = useHistory();
  if (history.location.pathname.indexOf('record') >= 0) {
    return [
      ...indexColumn,
      {
        dataIndex: 'orderId',
        title: '订单编号',
        width: 120,
      },
      {
        dataIndex: 'thirdCode',
        title: '业务数据ID',
        width: 120,
      },
      {
        dataIndex: 'goodsName',
        title: '购买商品名称',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'companyName',
        title: '组织名称',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'payMoney',
        title: '支付金额（元）',
        width: 140,
        ellipsis: true,
      },
      {
        dataIndex: 'buyAmount',
        title: '购买数量（吨）',
        width: 140,
        ellipsis: true,
      },
      {
        dataIndex: 'channel',
        title: '渠道来源',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return text;
        },
      },
      {
        dataIndex: 'payWay',
        title: '支付方式',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return text;
        },
      },
      {
        dataIndex: 'orderFrom',
        title: '订单来源',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return Number(text) === 0 ? '手动添加' : '系统订单';
        },
      },
      {
        dataIndex: 'status',
        title: '订单状态',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return statusArr.filter(item => item.value === text)[0]?.label;
        },
      },
      {
        dataIndex: 'proofFlag',
        title: '关联凭证',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return proofFlagArr.filter(item => item.value === text)[0]?.label;
        },
      },
      {
        dataIndex: 'proofCode',
        title: '凭证号',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return text;
        },
      },
      {
        dataIndex: 'testFlag',
        title: '测试数据',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return testFlag.filter(item => item.value === text)[0]?.label;
        },
      },
      {
        dataIndex: 'createTime',
        title: '创建时间',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: 'updateTime',
        title: '更新时间',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: 'status',
        fixed: 'right',
        title: '操作',
        width: 200,
        render: (status: string, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='neutral:orders:info'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(`/carbonNeutral/record/show?id=${record.id}`);
                  }}
                >
                  查看
                </Button>
              </Permission>
              <Permission flag='neutral:orders:edit'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(`/carbonNeutral/record/edit?id=${record.id}`);
                  }}
                >
                  编辑
                </Button>
              </Permission>
              {/* {Number(status) === 0 && (
                <Button type='link' onClick={() => comfirePay?.(record)}>
                  支付确认
                </Button>
              )} */}
            </Space>
          );
        },
      },
    ];
  }
  if (history.location.pathname.indexOf('goods') >= 0) {
    return [
      ...indexColumn,
      {
        dataIndex: 'goodsName',
        title: '商品名称',
        ellipsis: true,
        width: 200,
      },
      {
        dataIndex: 'type',
        title: '商品类型',
        width: 100,
        ellipsis: true,
      },
      {
        dataIndex: 'price',
        title: '商品单价（元）',
        width: 160,
        ellipsis: true,
      },
      {
        dataIndex: 'amount',
        title: '商品库存（吨）',
        width: 160,
        ellipsis: true,
        render: (text: string) => {
          return Number(text) > 0 ? Number(text) : 0;
        },
      },
      {
        dataIndex: 'realAmount',
        title: '可用库存（吨）',
        width: 160,
        ellipsis: true,
        render: (text: string) => {
          return Number(text) > 0 ? Number(text) : 0;
        },
      },
      {
        dataIndex: 'saleAmount',
        title: '已售卖数据量（吨）',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'status',
        title: '状态',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return Number(text) ? '上架' : '未上架';
        },
      },
      {
        dataIndex: 'channel',
        title: '应用渠道',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text || '--'}</span>;
        },
      },
      {
        dataIndex: 'showFlag',
        title: '是否展示',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text === '1' ? '是' : '否'}</span>;
        },
      },

      {
        dataIndex: 'storage',
        title: '库存管理',
        width: 180,
        ellipsis: true,
        render: (text: string, record: T) => {
          return (
            <Space>
              <Permission flag='neutral:goods:inStock'>
                <Button type='link' onClick={() => inputStorage?.(record)}>
                  入库
                </Button>
              </Permission>
              <Permission flag='neutral:goods:outStock'>
                <Button type='link' onClick={() => outStorage?.(record)}>
                  出库
                </Button>
              </Permission>
            </Space>
          );
        },
      },
      {
        dataIndex: 'status',
        fixed: 'right',
        title: '操作',
        width: 200,
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='neutral:goods:info'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(
                      `/carbonNeutral/goods/show?goodsId=${record.goodsId}`,
                    );
                  }}
                >
                  详情
                </Button>
              </Permission>
              <Permission flag='neutral:goods:edit'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(
                      `/carbonNeutral/goods/edit?goodsId=${record.goodsId}`,
                    );
                  }}
                >
                  编辑
                </Button>
              </Permission>
              <Permission flag='neutral:goods:updateStatus'>
                <Button
                  style={{ color: '#1C94ED' }}
                  type='link'
                  onClick={() => putWay?.(record)}
                >
                  {Number(text) ? '下架' : '上架'}
                </Button>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }
  if (history.location.pathname.indexOf('inventoryHistory') >= 0) {
    return [
      ...indexColumn,
      {
        dataIndex: 'goodsName',
        title: '商品名称',
        ellipsis: true,
        width: 200,
        render: (text: string) => {
          return <span>{text || '-'}</span>;
        },
      },
      {
        dataIndex: 'changeType',
        title: '变更类型',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return (
            <span>{Number(text) ? changeType[Number(text) - 1] : '--'}</span>
          );
        },
      },
      {
        dataIndex: 'changeCount',
        title: '变更数量（吨）',
        width: 160,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text || '-'}</span>;
        },
      },
      {
        dataIndex: 'costPrice',
        title: '成本价（元/吨）',
        width: 160,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text || '-'}</span>;
        },
      },
      {
        dataIndex: 'orderId',
        title: '订单号',
        width: 120,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text || '-'}</span>;
        },
      },
      {
        dataIndex: 'remark',
        title: '备注',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text || '-'}</span>;
        },
      },
      {
        dataIndex: 'createBy',
        title: '操作者',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text || '-'}</span>;
        },
      },
      {
        dataIndex: 'createTime',
        title: '操作时间',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return <span>{text || '-'}</span>;
        },
      },
    ];
  }
  if (history.location.pathname.indexOf('writeoffVoucher') >= 0) {
    return [
      ...indexColumn,
      {
        dataIndex: 'proofName',
        fixed: 'left',
        title: '凭证名称',
        ellipsis: true,
        width: 200,
      },
      {
        dataIndex: 'proofCode',
        title: '凭证单号',
        width: 100,
        ellipsis: true,
      },
      {
        dataIndex: 'type',
        title: '注销类型',
        width: 160,
        ellipsis: true,
      },
      {
        dataIndex: 'price',
        title: '注销单价（元/吨）',
        width: 160,
        ellipsis: true,
        render: (text: string) => {
          return Number(text) > 0 ? Number(text) : 0;
        },
      },
      {
        dataIndex: 'amount',
        title: '注销数量（吨）',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'money',
        title: '注销总价（元）',
        width: 100,
        ellipsis: true,
      },
      {
        dataIndex: 'orderCount',
        title: '关联订单数',
        width: 100,
        ellipsis: true,
        render: (text: string, record) => {
          return (
            <Button type='link' onClick={() => relevanceOrder?.(record)}>
              {text}
            </Button>
          );
        },
      },
      {
        dataIndex: 'operator',
        title: '经办人',
        width: 100,
        ellipsis: true,
        render: (text: string) => {
          return text || '--';
        },
      },
      {
        dataIndex: 'opre',
        fixed: 'right',
        title: '操作',
        width: 200,
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='neutral:proof:info'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(
                      `/carbonNeutral/writeoffVoucher/detail?id=${record.id}`,
                    );
                  }}
                >
                  查看
                </Button>
              </Permission>
              <Permission flag='neutral:proof:edit'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(
                      `/carbonNeutral/writeoffVoucher/edit?id=${record.id}`,
                    );
                  }}
                >
                  编辑
                </Button>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }
  return [];
};
type DictColumnProps<T> = {
  onEdit?: (record: T) => void;
  updateStatus?: (record: T) => void;
  comfirePay?: (record: T) => void;
  delFn?: (record: T) => void;
  putWay?: (record: T) => void;
  inputStorage?: (record: T) => void;
  outStorage?: (record: T) => void;
  relevanceOrder?: (record: T) => void;
  history: RouterProps['history'];
  CarbonNeutralChannel?: Dicts[];
  indexColumn: any[];
};
