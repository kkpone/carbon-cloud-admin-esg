/**
 * @file 数据字典 column
 */

import { RouterProps } from 'react-router-dom';
import { Button, Space, Popconfirm } from 'antd';
import { ColumnType } from 'antd/es/table';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import Permission from '@/utils/permission';
import { RouteMaps } from '@/router';
import { apiMnumListALLByDictTypeBatch } from '@/views/emission/service';
import { Dicts } from '@/views/emission/utils/index-type';
import { BILLING_MODE } from '../goods/constant';

type DictColumnProps<T> = {
  onEdit?: (record: T) => void;
  onProduct?: (record: T, type?: string) => void;
  updateStatus?: (record: T) => void;
  onDelete?: (record: T) => void;
  onGoodsDetail?: (record: T) => void;
  onGoodsEdit?: (record: T) => void;
  onGoodsOn?: (record: T) => void;
  onEnableDisable?: (record: T) => void;
  history: RouterProps['history'];
  setDetailModalVisiable: Dispatch<SetStateAction<string | number | undefined>>;
};

export type SexObjType = {
  [key: number]: string;
};

const sexObj: SexObjType = {
  0: '保密',
  1: '男',
  2: '女',
};
const statusObj: SexObjType = {
  0: '正常',
  1: '禁用',
  2: '未激活',
};

const proStatusObj: SexObjType = {
  0: '启用',
  1: '禁用',
};
const authStatusObj: SexObjType = {
  0: '否',
  1: '是',
};
/** 0 付费订单 2试用订单 1测试订单 3其他 */
export const orderType: SexObjType = {
  0: '付费订单',
  1: '测试订单',
  2: '试用订单',
  3: '其它',
};
const auditStateObj: SexObjType = {
  0: '待审核',
  1: '通过',
  2: '未通过',
};
const payStatusObj: SexObjType = {
  0: '待支付',
  1: '已完成',
};
type OrganizationDicts = {
  organizationIndustry: Dicts[];
  organizationScale: Dicts[];
};
export const useDictColumn = <T extends Record<any, any>>({
  onEdit,
  history,
  onDelete,
  onProduct,
  onGoodsDetail,
  onGoodsEdit,
  onGoodsOn,
  onEnableDisable,
  updateStatus,
  setDetailModalVisiable,
}: DictColumnProps<T>): ColumnType<T>[] => {
  const [dicts, setDicts] = useState<OrganizationDicts>();
  useEffect(() => {
    apiMnumListALLByDictTypeBatch({
      dictTypes: 'organizationIndustry,organizationScale',
    }).then(({ data }) => {
      setDicts(data?.data as OrganizationDicts);
    });
  }, []);
  // 用户管理
  if (history.location.pathname.includes(RouteMaps.users)) {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        render: (t: string, record: T, index) => index + 1,
      },
      {
        dataIndex: 'userName',
        title: '碳云账号',
      },
      {
        dataIndex: 'nickName',
        title: '昵称',
      },
      {
        dataIndex: 'sex',
        title: '性别',
        render: (t: keyof SexObjType) => {
          return sexObj[t];
        },
      },
      {
        dataIndex: 'count',
        title: '组织个数',
        render(t, record) {
          return (
            <Button
              type='link'
              onClick={() => {
                setDetailModalVisiable(record.userId);
              }}
            >
              {t}
            </Button>
          );
        },
      },
      {
        dataIndex: 'status',
        title: '状态',
        render: (t: keyof SexObjType) => {
          return statusObj[t];
        },
      },
      {
        dataIndex: 'createTime',
        title: '注册时间',
      },
    ];
  }
  // 组织管理
  if (history.location.pathname.includes(RouteMaps.organizations)) {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        width: 70,
        fixed: 'left',
        render: (t: string, record: T, index) => index + 1,
      },
      {
        dataIndex: 'companyName',
        title: '组织名称',
        width: 160,
        fixed: 'left',
        ellipsis: true,
      },
      {
        dataIndex: 'companyNum',
        title: '组织编号',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: 'industry',
        title: '所属行业',
        width: 90,
        ellipsis: true,
        render: (t: number | string) => {
          return dicts?.organizationIndustry?.find(d => +d.dictValue === +t)
            ?.dictLabel;
        },
      },
      {
        dataIndex: 'scale',
        title: '组织规模',
        width: 90,
        ellipsis: true,
        render: (t: number | string) => {
          return dicts?.organizationScale?.find(d => +d.dictValue === +t)
            ?.dictLabel;
        },
      },
      {
        dataIndex: 'linkmanPhone',
        title: '联系人手机',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'linkmanName',
        title: '联系人姓名',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'masterName',
        title: '负责人账号',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'counts',
        title: '员工数量',
        width: 100,
        ellipsis: true,
        render(t, record) {
          return (
            <Button
              type='link'
              onClick={() => {
                setDetailModalVisiable(record.companyId);
              }}
            >
              {t}
            </Button>
          );
        },
      },
      {
        dataIndex: 'status',
        title: '状态',
        width: 80,
        ellipsis: true,
        render: (t: keyof SexObjType) => {
          return proStatusObj[t];
        },
      },
      {
        dataIndex: 'createTime',
        title: '创建时间',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'actions',
        title: '操作',
        fixed: 'right',
        width: 260,
        ellipsis: true,
        render: (text: string, record: T) => {
          return (
            <Space>
              <Permission flag='saas:company:info'>
                <Button
                  type='link'
                  onClick={() =>
                    window.open(
                      `${RouteMaps.organizationDetail}?id=${record.companyId}`,
                      '_blank',
                      'noreferrer',
                    )
                  }
                >
                  详情
                </Button>
              </Permission>
              <Permission flag='saas:company:disable'>
                <Popconfirm
                  title={
                    <div style={{ width: 200 }}>
                      <span>{`确认${
                        record?.status === 0 ? '禁用' : '启用'
                      }该组织：`}</span>
                      <span
                        style={{
                          whiteSpace: 'normal',
                          wordBreak: 'break-all',
                          wordWrap: 'break-word',
                        }}
                      >{`${record?.companyName} ？`}</span>
                    </div>
                  }
                  onConfirm={() => {
                    onEnableDisable?.(record);
                  }}
                >
                  <Button type='link'>{`${
                    record?.status === 0 ? '禁用' : '启用'
                  }`}</Button>
                </Popconfirm>
              </Permission>

              <Permission flag='saas:company:order'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.serviceStart}?id=${record?.companyNum}`,
                    )
                  }
                >
                  开通服务
                </Button>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }
  // 预置角色管理
  if (history.location.pathname.indexOf('basic-admin/pre-role') >= 0) {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        render: (t: string, record: T, index) => index + 1,
      },
      {
        dataIndex: 'roleName',
        title: '角色名称',
      },
      {
        dataIndex: 'roleInfo',
        title: '描述',
      },
      {
        dataIndex: 'roleId',
        title: '角色ID',
      },
      {
        dataIndex: 'updateTime',
        title: '更新时间',
      },
      {
        dataIndex: 'actions',
        title: '操作',
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='saas:role:info'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(`${RouteMaps.roleDetail}?id=${record.id}`)
                  }
                >
                  详情
                </Button>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }
  // 产品管理
  if (history.location.pathname.indexOf('basic-admin/product') >= 0) {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        width: 80,
        fixed: 'left',
        render: (t: string, record: T, index) => index + 1,
      },
      {
        dataIndex: 'productName',
        title: '产品名称',
        width: 160,
        fixed: 'left',
        ellipsis: true,
      },
      {
        dataIndex: 'productId',
        title: '产品ID',
        width: 160,
        ellipsis: true,
      },
      {
        dataIndex: 'productInfo',
        title: '产品简介',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'auth',
        title: '是否上线',
        width: 120,
        ellipsis: true,
        render: (t: keyof SexObjType) => {
          return authStatusObj[t];
        },
      },
      {
        dataIndex: 'status',
        title: '状态',
        width: 120,
        ellipsis: true,
        render: (t: keyof SexObjType) => {
          return proStatusObj[t];
        },
      },
      {
        dataIndex: 'updateBy',
        title: '更新人',
        width: 120,
        ellipsis: true,
      },
      {
        dataIndex: 'updateTime',
        title: '更新时间',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: '__childProduct__',
        title: '子产品管理',
        fixed: 'right',
        width: 120,
        render: (_, { productId }) => {
          return (
            <Button
              type='link'
              onClick={() =>
                history.push(
                  RouteMaps.childProductManage.replace(
                    ':parentProductId',
                    productId,
                  ),
                )
              }
            >
              子产品管理
            </Button>
          );
        },
      },
      {
        dataIndex: 'actions',
        title: '操作',
        fixed: 'right',
        width: 220,
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='saas:product:info'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(`${RouteMaps.productDetail}?id=${record.id}`);
                  }}
                >
                  详情
                </Button>
              </Permission>
              <Permission flag='saas:product:edit'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(`${RouteMaps.productEdit}?id=${record.id}`);
                  }}
                >
                  编辑
                </Button>
              </Permission>
              <Permission flag='saas:product:status'>
                <Popconfirm
                  title={`是否${Number(record.status) === 0 ? '禁用' : '启用'}`}
                  onConfirm={() => {
                    updateStatus?.(record);
                  }}
                  onCancel={() => {}}
                  okText='确定'
                  cancelText='取消'
                >
                  <Button type='link'>
                    {Number(record.status) === 0 ? '禁用' : '启用'}
                  </Button>
                </Popconfirm>
              </Permission>
              {/* <Button type='link' onClick={() => onEdit?.(record)}>
                禁用
              </Button> */}
            </Space>
          );
        },
      },
    ];
  }
  // 导航管理
  if (history.location.pathname.indexOf('basic-admin/nav') >= 0) {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        render: (t: string, record: T, index) => index + 1,
      },
      {
        dataIndex: 'guideName',
        title: '导航名称',
      },
      {
        dataIndex: 'guideLabel',
        title: '导航标识',
      },
      {
        dataIndex: 'orderNum',
        title: '排序',
        render: (t: string, recode: T) => {
          return <span>{recode.orderNum || '--'}</span>;
        },
      },
      {
        dataIndex: 'isFloat',
        title: '是否有悬浮框',
        render: (t: string, recode: T) => {
          return <span>{recode.isFloat ? '是' : '否'}</span>;
        },
      },
      {
        // dataIndex: 'dict_data_value',
        title: '产品列表',
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='saas:guideCategory:list'>
                <Button
                  type='link'
                  onClick={() => onProduct?.(record, 'class')}
                >
                  产品分类
                </Button>
              </Permission>
              <Permission flag='saas:guideProduct:list'>
                <Button type='link' onClick={() => onProduct?.(record, 'list')}>
                  产品列表
                </Button>
              </Permission>
            </Space>
          );
        },
      },
      {
        dataIndex: 'updateBy',
        title: '更新人',
        render: (t: string, recode: T) => {
          return <span>{recode.updateBy || '--'}</span>;
        },
      },
      {
        dataIndex: 'updateTime',
        title: '更新时间',
        render: (t: string, recode: T) => {
          return <span>{recode.updateTime || '--'}</span>;
        },
      },
      {
        dataIndex: 'actions',
        title: '操作',
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='saas:guide:edit'>
                <Button type='link' onClick={() => onEdit?.(record)}>
                  编辑
                </Button>
              </Permission>
              <Permission flag='saas:guide:del'>
                <Button type='link' danger onClick={() => onDelete?.(record)}>
                  删除
                </Button>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }
  // 商品管理
  if (history.location.pathname.indexOf('basic-admin/goods') >= 0) {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        width: 70,
        fixed: 'left',
        render: (t: string, record: T, index) => index + 1,
      },
      {
        dataIndex: 'goodsName',
        title: '商品名称',
        fixed: 'left',
        ellipsis: true,
        width: 200,
      },
      {
        dataIndex: 'goodsId',
        title: '商品编码',
        ellipsis: true,
        width: 100,
      },
      {
        dataIndex: 'goodsAttribute',
        ellipsis: true,
        title: '商品属性',
        width: 150,
      },
      {
        dataIndex: 'type',
        title: '商品类型',
        ellipsis: true,
        width: 100,
      },
      {
        dataIndex: 'mode',
        title: '计费模式',
        ellipsis: true,
        render: mode =>
          Number(mode) === BILLING_MODE.TIME ? '按时间收费' : '按数量收费',
        width: 120,
      },
      {
        dataIndex: 'status',
        title: '状态',
        width: 90,
        render: (text: any, record: T) => {
          // @ts-ignore
          return <span>{record.status === '0' ? '启用' : '禁用'}</span>;
        },
      },
      {
        dataIndex: 'updateBy',
        title: '更新人',
        ellipsis: true,
        width: 100,
      },
      {
        dataIndex: 'updateTime',
        title: '更新时间',
        ellipsis: true,
        width: 150,
      },
      {
        dataIndex: 'actions',
        width: 230,
        title: '操作',
        fixed: 'right',
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='saas:goods:info'>
                <Button type='link' onClick={() => onGoodsDetail?.(record)}>
                  详情
                </Button>
              </Permission>

              <Permission flag='saas:goods:edit'>
                <Button type='link' onClick={() => onGoodsEdit?.(record)}>
                  编辑
                </Button>
              </Permission>
              <Permission flag='saas:goods:status'>
                <Button
                  type='link'
                  danger={record?.status === '0'}
                  onClick={() => onGoodsOn?.(record)}
                >
                  {record?.status === '1' ? '启用' : '禁用'}
                </Button>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }
  // 订单管理
  if (history.location.pathname.indexOf('basic-admin/orders') >= 0) {
    return [
      {
        dataIndex: 'index',
        title: '序号',
        width: 70,
        fixed: 'left',
        render: (t: string, record: T, index) => index + 1,
      },
      {
        dataIndex: 'orderId',
        title: '订单号',
        width: '120px',
        fixed: 'left',
        ellipsis: true,
      },
      {
        dataIndex: 'companyName',
        title: '组织名称',
        width: '120px',
      },
      {
        dataIndex: 'companyNum',
        title: '组织编号',
        width: '120px',
        ellipsis: true,
      },
      {
        dataIndex: 'origin',
        title: '订单渠道',
        width: '120px',
        ellipsis: true,
      },
      {
        dataIndex: 'testFlag',
        title: '订单类型',
        width: '120px',
        ellipsis: true,

        render: (t: keyof SexObjType) => {
          return orderType[t];
        },
      },
      {
        dataIndex: 'status',
        title: '订单状态',
        width: '120px',
        render: (t: keyof SexObjType) => {
          return payStatusObj[t];
        },
      },
      {
        dataIndex: 'totalMoney',
        title: '商品总价（元）',
        width: '140px',
        ellipsis: true,
      },
      {
        dataIndex: 'recieveMoney',
        title: '应收金额（元）',
        width: '140px',
        ellipsis: true,
      },
      {
        dataIndex: 'realMoney',
        title: '实收金额（元）',
        width: '140px',
        ellipsis: true,
      },
      {
        dataIndex: 'cutMoney',
        title: '优惠金额（元）',
        width: '140px',
        ellipsis: true,
      },
      {
        dataIndex: 'remark',
        title: '订单备注',
        width: '120px',
      },
      {
        dataIndex: 'createBy',
        title: '创建人',
        width: '120px',
      },
      {
        dataIndex: 'createTime',
        title: '创建时间',
        width: '120px',
        ellipsis: true,
      },
      {
        dataIndex: 'payTime',
        title: '支付时间',
        width: '120px',
        ellipsis: true,
      },
      {
        dataIndex: 'auditTime',
        title: '审核时间',
        width: '120px',
        ellipsis: true,
      },
      {
        dataIndex: 'auditState',
        title: '审核状态',
        width: '120px',
        render: (t: keyof SexObjType) => {
          return auditStateObj[t];
        },
      },
      {
        dataIndex: 'actions',
        title: '操作',
        fixed: 'right',
        width: '220px',
        render: (text: any, record: T) => {
          return (
            <Space>
              <Permission flag='saas:orders:info'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.ordersDetail}?id=${record.orderId}`,
                    )
                  }
                >
                  详情
                </Button>
              </Permission>
              {Number(record.auditState) === 0 && (
                <Permission flag='saas:orders:audit'>
                  <Button
                    type='link'
                    onClick={() => {
                      history.push(
                        `${RouteMaps.orderExam}?id=${record.orderId}`,
                      );
                    }}
                  >
                    审核
                  </Button>
                </Permission>
              )}
              {Number(record.auditState) === 2 && (
                <Permission flag='saas:orders:edit'>
                  <Button
                    type='link'
                    onClick={() =>
                      history.push(
                        `${RouteMaps.ordersEdit}?id=${record.orderId}`,
                      )
                    }
                  >
                    编辑
                  </Button>
                </Permission>
              )}
            </Space>
          );
        },
      },
    ];
  }
  // 订单管理
  return [];
};
