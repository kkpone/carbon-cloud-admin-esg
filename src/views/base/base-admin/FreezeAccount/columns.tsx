/**
 * @file 冻结账户
 * @author qifeng
 */

import { Popconfirm } from 'antd';
import { ColumnsType } from 'antd/es/table';
import moment from 'dayjs';
import { MutableRefObject } from 'react';

import { frozenRelieve, frozenRelieveBoss } from '@/api/saas';
import { SearchFrozensRow } from '@/api/saas/type';
import { TableRef } from '@/components/TableUtil/types/common';
import { checkPermissions } from '@/utils';
import { Toast } from '@/utils/verifty';

/** //1临时冻结 2 永久冻结 */
export const FrozenType = {
  '1': '临时冻结',
  '2': '永久冻结',
};
/** 1 组织冻结 2 用户冻结 */
export const frozenStyle = {
  '1': '组织冻结',
  '2': '用户冻结',
};

export const columns = (
  tableRef: MutableRefObject<TableRef | undefined>,
): ColumnsType<SearchFrozensRow> => [
  // todo change dataIndex
  { dataIndex: 'index', title: '序号' },
  { dataIndex: 'companyName', title: '组织名称' },
  { dataIndex: 'companyNum', title: '组织编码' },
  {
    dataIndex: 'userName',
    title: '员工账号',
    render(v, record) {
      // eslint-disable-next-line
      // @ts-ignore
      if (record?.frozenStyle === '1') {
        return '-';
      }
      return v;
    },
  },
  {
    dataIndex: 'frozenStyle',
    title: '账号类型',
    render(v: keyof typeof frozenStyle) {
      return frozenStyle[v];
    },
  },
  {
    dataIndex: 'frozenType',
    title: '冻结类型',
    render(v: keyof typeof FrozenType) {
      return FrozenType[v] || '-';
    },
  },
  // 分钟
  {
    dataIndex: 'frozenDuration',
    title: '冻结时长',
    render(v: string, record) {
      // @ts-ignore
      if (record?.frozenType === '2') return '-';
      return `${v || 0}分钟`;
    },
  },
  {
    dataIndex: 'frozenTime',
    title: '冻结时间',
    render(v) {
      return moment(v).format('YYYY-MM-DD HH:mm:ss');
    },
  },
  {
    dataIndex: 'id',
    title: '操作',
    render(v: string) {
      return checkPermissions(
        'system:searchFrozen:frozenRelieve',
        <Popconfirm
          title='确认解冻这个账号？'
          onConfirm={() => {
            return frozenRelieve(v)
              .then(({ data }) => {
                if (data.code === 200) {
                  Toast('success', '解冻成功');
                }
              })
              .finally(() => {
                tableRef.current?.reset();
              });
          }}
        >
          {/* eslint-disable-next-line  */}
          <a href='javascript:void 0'>解冻</a>
        </Popconfirm>,
      );
    },
  },
];

export const bossColumn = (
  tableRef: MutableRefObject<TableRef | undefined>,
): ColumnsType<SearchFrozensRow> => [
  // todo change dataIndex
  { dataIndex: 'index', title: '序号' },
  { dataIndex: 'nickName', title: '员工姓名' },
  {
    dataIndex: 'userName',
    title: '员工账号',
    render(v, record) {
      // eslint-disable-next-line
      // @ts-ignore
      if (record?.frozenStyle === '1') {
        return '-';
      }
      return v;
    },
  },
  {
    dataIndex: 'reason',
    title: '冻结原因',
  },
  {
    dataIndex: 'updateTime',
    title: '冻结时间',
  },
  {
    dataIndex: 'id',
    title: '操作',
    render(v: string) {
      return checkPermissions(
        'system:searchFrozen:frozenRelieve',
        <Popconfirm
          title='确认解冻这个账号？'
          onConfirm={() => {
            return frozenRelieveBoss(v)
              .then(({ data }) => {
                if (data.code === 200) {
                  Toast('success', '解冻成功');
                }
              })
              .finally(() => {
                tableRef.current?.reset();
              });
          }}
        >
          {/* eslint-disable-next-line  */}
          <a href='javascript:void 0'>解冻</a>
        </Popconfirm>,
      );
    },
  },
];
