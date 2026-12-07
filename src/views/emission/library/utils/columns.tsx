/* eslint-disable @typescript-eslint/no-unused-vars */
/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-20 15:12:39
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-23 10:07:15
 */

import { ExclamationCircleFilled } from '@ant-design/icons';
import { Button, Space, Popconfirm, Modal } from 'antd';
import { ColumnType } from 'antd/es/table';
import { compact } from 'lodash-es';
import { useMemo } from 'react';
import { RouterProps } from 'react-router-dom';

import { TableColumnWidth } from '@/components/Table/TableColumnWidth';
import { RouteMaps } from '@/router';
import { addEllipsisToColumn } from '@/utils/columns';
import Permission from '@/utils/permission';
import { Toast } from '@/utils/verifty';
import {
  FACTOR_SOURCE_STATUS,
  FACTOR_SOURCE_STATUS_LABEL,
} from '@/views/constant';

import { apiMarkSubmit } from './service';
import { apiOpenFactor } from '../../service';

export const useDictListColumn = <T extends Record<any, any>>({
  onEdit,
}: DictColumnProps<T>): ColumnType<T>[] => {
  return [
    {
      dataIndex: 'dictLabel',
      title: '分类名称',
    },
    {
      dataIndex: 'dictValue',
      title: '分类标识',
    },
    {
      dataIndex: 'dictSort',
      title: '排序',
    },
    {
      dataIndex: 'actions',
      title: '操作',
      render: (text: any, record: T) => {
        // @ts-ignore
        return (
          <TableColumnWidth width={80}>
            <Button type='link' onClick={() => onEdit?.(record)}>
              修改
            </Button>
          </TableColumnWidth>
        );
      },
    },
  ];
};
type DictColumnProps<T> = {
  onEdit?: (record: T) => void;
  syncCallbackFn?: () => void;
  updateStatus?: (record: T) => void;
  delFn?: (record: T) => void;
  history: RouterProps['history'];
  factorRatingFn?: (record: T) => void;
  certifiStatus?: (record: T) => void;
  auditType?: string;
};
interface FactorIsNewObjType {
  add: string;
  edit: string;
}
export const factorIsNewObj = {
  add: '新增因子',
  edit: '修改因子',
};
const factorStart = <T extends Record<any, any>>(): ColumnType<T>[] => {
  return [
    {
      dataIndex: 'name',
      title: '名称',
      width: 160,
      fixed: 'left',
      ellipsis: true,
    },
  ];
};

const typeColumn = {
  dataIndex: 'factorIsNew',
  title: '类型',
  width: 100,
  render: (t: keyof FactorIsNewObjType) => {
    return factorIsNewObj[t];
  },
};
const countryColumn = {
  dataIndex: 'countries',
  title: '发布国家/组织',
  width: 160,
  ellipsis: true,
};

const factorYearColumn = {
  dataIndex: 'year',
  title: '发布年份',
  width: 100,
  ellipsis: true,
};
const institutionColumn = {
  dataIndex: 'institution',
  title: '发布机构',
  width: 140,
  ellipsis: true,
};
const factorId = {
  dataIndex: 'factorSourceId',
  title: '因子ID',
  width: 140,
  ellipsis: true,
};
const factorThirdUpdate = [
  {
    dataIndex: 'specification',
    title: '规格/型号',
    width: 140,
    ellipsis: true,
  },
  {
    dataIndex: 'description',
    title: '适用场景',
    width: 140,
    ellipsis: true,
  },
  {
    dataIndex: 'cValue',
    title: '因子数值',
    width: 140,
    ellipsis: true,
  },
  {
    dataIndex: 'unit',
    title: '单位',
    width: 80,
    ellipsis: true,
  },
];
/**
 * @description 排放因子column
 */
const factorColumnBase = <T extends Record<any, any>>(
  target: RouteMaps,
): ColumnType<T>[] => {
  return compact([
    ...factorStart<T>(),
    target === RouteMaps.myFactors && typeColumn,
    // facilitiesColumn,
    (target === RouteMaps.factorLibrary || target === RouteMaps.myFactors) &&
      factorId,
    ...factorThirdUpdate,
    factorYearColumn,
    target === RouteMaps.myFactors && countryColumn,
    institutionColumn,
    (target === RouteMaps.factorLibrary ||
      target === RouteMaps.factorOrganization) &&
      countryColumn,
  ]);
};
export const FactorSourceType = [
  // 来源产品-1 产品碳足迹基础版 2 再生塑料 3 碳云排放因子库 4 boss排放因子库 5 碳智汇 6 产品碳足迹2.0 7企业碳核算2.0 8 官网ccdb 9 产品碳足迹3.0 10 碳云ccdb
  { value: '1', label: '产品碳足迹基础版' },
  { value: '2', label: '再生塑料' },
  { value: '3', label: '碳云排放因子库' },
  { value: '4', label: 'boss排放因子库' },
  { value: '5', label: '碳智汇' },
  { value: '6', label: '产品碳足迹2.0' },
  { value: '7', label: '企业碳核算2.0' },
  { value: '8', label: '官网ccdb' },
  { value: '9', label: '产品碳足迹3.0' },
  { value: '10', label: '碳云ccdb' },
];
export const useDictColumn = <T extends Record<any, any>>({
  updateStatus,
  delFn,
  history,
  certifiStatus,
  auditType,
  syncCallbackFn,
}: DictColumnProps<T>): ColumnType<T>[] => {
  // 排放因子库
  if (history.location.pathname.includes(RouteMaps.factorLibrary)) {
    return [
      // ...factorColumnBase<T>(RouteMaps.factorLibrary),
      {
        dataIndex: 'name',
        title: '因子名称',
        width: 140,
      },
      {
        dataIndex: 'sourceLanguageName',
        title: '名称（源语言）',
        width: 130,
      },
      {
        dataIndex: 'applyYear',
        title: '适用年份',
        width: 120,
        sorter: true,
      },
      {
        dataIndex: 'specification',
        title: '规格/型号',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'description',
        title: '适用场景',
        width: 200,
        ellipsis: true,
        render: text => text || '-',
      },
      {
        dataIndex: 'unit',
        title: '因子单位（分母）',
        width: 180,
        render: text =>
          typeof text === 'string' ? `/${text.replace(/.*\//, '')}` : '-',
      },
      {
        dataIndex: 'CO2e',
        title: '二氧化碳当量',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'institution',
        title: '发布机构或出版社',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'source',
        title: '来源文件名称',
        width: 170,
        ellipsis: true,
      },
      {
        dataIndex: 'countries',
        title: '发布国家/组织',
        width: 140,
        ellipsis: true,
      },
      {
        dataIndex: 'CO2',
        title: '二氧化碳（CO₂）',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'CH4',
        title: '甲烷（CH₄）',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'CH4CO2e',
        title: '甲烷（CH₄）二氧化碳当量',
        width: 220,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'N2O',
        title: '氧化亚氮（N₂O）',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'N2OCO2e',
        title: '氧化亚氮（N₂O）二氧化碳当量',
        width: 240,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'otherFcValue',
        title: '其他因子数值',
        width: 180,
        render: text => text || '-',
        ellipsis: true,
      },
      {
        dataIndex: 'otherFcUnit',
        title: '其他因子单位',
        width: 180,
        render: text => text || '-',
        ellipsis: true,
      },
      {
        dataIndex: 'sourceProject',
        title: '来源项目',
        width: 120,
        render: (text: string) => text || '-',
      },
      {
        dataIndex: 'openDesc',
        title: '对外公开状态',
        width: 120,
        ellipsis: true,
        render: (text: string) => text || '-',
      },
      {
        dataIndex: 'updateTime',
        title: '最近更新时间',
        width: 200,
        ellipsis: true,
        sorter: true,
      },
      {
        dataIndex: 'factorSourceId',
        title: '因子ID',
        width: 140,
        ellipsis: true,
      },
      {
        dataIndex: 'status',
        title: '因子状态',
        width: 140,
        ellipsis: true,
        render: (text: string) => {
          return ['已禁用', '已启用'][Number(text)];
        },
      },
      {
        dataIndex: 'actions',
        title: '操作',
        width: 80,
        fixed: 'right',
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='system:business:editFactorStatus'>
                <Popconfirm
                  title={`是否${Number(record.status) === 1 ? '禁用' : '启用'}`}
                  onConfirm={() => {
                    updateStatus?.(record);
                  }}
                  onCancel={() => {}}
                  okText='确定'
                  cancelText='取消'
                >
                  <Button style={{ paddingLeft: 0 }} type='link'>
                    {Number(record.status) === 1 ? '禁用' : '启用'}
                  </Button>
                </Popconfirm>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }
  // 我的排放因子
  if (history.location.pathname.includes(RouteMaps.myFactors)) {
    return [
      // ...factorColumnBase<T>(RouteMaps.myFactors),
      {
        dataIndex: 'name',
        title: '名称',
        width: 170,
        fixed: 'left',
        render: (t: string) => t || '-',
      },
      {
        dataIndex: 'factorIsNew',
        title: '类型',
        width: 100,
        render: (t: keyof FactorIsNewObjType) => {
          return factorIsNewObj[t];
        },
      },
      {
        dataIndex: 'period',
        title: '适用年份',
        width: 140,
        render: (t: string) => t || '-',
        // sorter: true,
      },
      {
        dataIndex: 'description',
        title: '适用场景',
        width: 200,
        ellipsis: true,
        render: text => text || '-',
      },
      // {
      //   dataIndex: 'cValue',
      //   title: '因子数值',
      //   width: 140,
      //   ellipsis: true,
      //   render: (text, record) =>
      //     text ? text + (record.unit || '').replace(/\/.*/, '') : '-',
      // },
      {
        dataIndex: 'unit',
        title: '因子单位（分母）',
        width: 180,
        ellipsis: true,
        render: text =>
          typeof text === 'string' ? `/${text.replace(/.*\//, '')}` : '-',
      },
      {
        dataIndex: 'CO2e',
        title: '二氧化碳当量',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'CO2',
        title: '二氧化碳（CO₂）',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'CH4',
        title: '甲烷（CH₄）',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'CH4CO2e',
        title: '甲烷（CH₄）二氧化碳当量',
        width: 220,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'N2O',
        title: '氧化亚氮（N₂O）',
        width: 180,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'N2OCO2e',
        title: '氧化亚氮（N₂O）二氧化碳当量',
        width: 240,
        render: text => (text ? `${text}` : '-'),
        ellipsis: true,
      },
      {
        dataIndex: 'otherFcValue',
        title: '其他因子数值',
        width: 180,
        render: text => text || '-',
        ellipsis: true,
      },
      {
        dataIndex: 'otherFcUnit',
        title: '其他因子单位',
        width: 180,
        render: text => text || '-',
        ellipsis: true,
      },
      {
        dataIndex: 'institution',
        title: '发布机构或出版社',
        width: 150,
        ellipsis: true,
        render: (t: string) => t || '-',
      },
      {
        dataIndex: 'source',
        title: '来源文件名称',
        width: 120,
        ellipsis: true,
        render: (t: string) => t || '-',
      },
      {
        dataIndex: 'fauditResult',
        title: '审核状态',
        width: 100,
        render: (text: string) => {
          return { 0: '待审核', 1: '审核通过', 2: '审核不通过' }[Number(text)];
        },
      },
      {
        dataIndex: 'fauditUser',
        title: '审核人',
        width: 100,
        render: (t: string) => t || '-',
      },
      {
        dataIndex: 'sauditResult',
        title: '复核状态',
        width: 100,
        render: (text: string) => {
          return { 0: '待复核', 1: '复核通过', 2: '复核不通过' }[Number(text)];
        },
      },
      {
        dataIndex: 'sauditUser',
        title: '复核人',
        width: 120,
        ellipsis: true,
        render: (t: string) => t || '-',
      },
      {
        dataIndex: 'tauditResult',
        title: '对外公开评估状态',
        width: 150,
        ellipsis: true,
        render: (text: string) => {
          return { 0: '待评估', 1: '评估通过', 2: '评估不通过', 3: '无需评估' }[
            Number(text)
          ];
        },
      },
      {
        dataIndex: 'factorOpen',
        title: '对外公开状态',
        width: 120,
        ellipsis: true,
        render: (text: string) => {
          return { 1: '公开', 2: '不公开', 3: '公开评估中' }[Number(text)];
        },
      },
      {
        dataIndex: 'updateTime',
        title: '最近更新时间',
        width: 200,
        ellipsis: true,
        render: (t: string) => t || '-',
        sorter: true,
      },
      {
        dataIndex: 'factorSourceId',
        title: '因子ID',
        width: 170,
        ellipsis: true,
        render: (t: string) => t || '-',
      },
      {
        dataIndex: 'commitNumber',
        title: '提交编号',
        width: 180,
        ellipsis: true,
        render: (t: string) => t || '-',
      },
      {
        dataIndex: 'actions',
        title: '操作',
        width: 220,
        ellipsis: true,
        fixed: 'right',
        render: (text: any, record: { id?: string; auditStatus?: string }) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='system:mark:query'>
                <Button
                  style={{ paddingLeft: 0 }}
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.mineFactorDetail}?id=${record.id}`,
                    )
                  }
                >
                  详情
                </Button>
              </Permission>

              {(`${record?.auditStatus}`?.includes('待提交') ||
                `${record?.auditStatus}`?.includes('不通过')) && (
                <Permission flag='system:mark:edit'>
                  <Button
                    type='link'
                    onClick={() => {
                      history.push(
                        `${RouteMaps.mineFactorEdit}?id=${record.id}`,
                      );
                    }}
                  >
                    修改
                  </Button>
                </Permission>
              )}
              {(`${record?.auditStatus}`?.includes('待提交') ||
                `${record?.auditStatus}`?.includes('不通过')) && (
                <Permission flag='system:mark:edit'>
                  <Button
                    type='link'
                    onClick={() => {
                      Modal.confirm({
                        title: '确认提交该因子?',
                        icon: <ExclamationCircleFilled />,
                        // content: 'Some descriptions',
                        onOk: async () => {
                          console.log('OK');
                          if (!record.id) {
                            return;
                          }
                          await apiMarkSubmit({
                            id: record.id,
                          });
                          syncCallbackFn?.();
                        },
                        onCancel() {
                          console.log('Cancel');
                        },
                      });
                      // history.push(
                      //   `${RouteMaps.mineFactorEdit}?id=${record.id}`,
                      // );
                    }}
                  >
                    提交
                  </Button>
                </Permission>
              )}
            </Space>
          );
        },
      },
    ];
  }
  // 排放因子审核
  if (history.location.pathname.indexOf(RouteMaps.factorExamine) >= 0) {
    /** 审核colunms */
    if (auditType === 'auditList') {
      return [
        {
          dataIndex: 'commitNumber',
          title: '提交编号',
          width: 150,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'factorIsNew',
          title: '类型',
          width: 100,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'createBy',
          title: '提交人',
          width: 100,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'auditNum',
          title: '提交条数',
          width: 90,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'createTime',
          title: '提交时间',
          width: 180,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fauditResult',
          title: '审核状态',
          ellipsis: true,
          width: 100,
          render(val: number) {
            const auditStateArr = ['待审核', '审核通过', '审核不通过'];
            return auditStateArr[val];
          },
        },
        {
          dataIndex: 'fauditContent',
          title: '审核说明',
          ellipsis: true,
          width: 180,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fauditUser',
          title: '审核人',
          ellipsis: true,
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fauditTime',
          title: '审核时间',
          width: 200,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'actions',
          title: '操作',
          width: 70,
          fixed: 'right',
          render: (text: any, record: T) => {
            // @ts-ignore
            return (
              <Space>
                {record.fauditResult === '0' ? (
                  <Permission flag='system:mark:fAudit'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.auditOpreation}?id=${record.id}`,
                        );
                      }}
                    >
                      审核
                    </Button>
                  </Permission>
                ) : (
                  <Permission flag='system:mark:fInfo'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.auditDetail}?id=${record.id}`,
                        );
                      }}
                    >
                      详情
                    </Button>
                  </Permission>
                )}
              </Space>
            );
          },
        },
      ];
    }
    /** 复核colunms */
    if (auditType === 'recheckList') {
      return [
        {
          dataIndex: 'commitNumber',
          title: '提交编号',
          width: 150,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'factorIsNew',
          title: '类型',
          width: 100,
        },
        {
          dataIndex: 'createBy',
          title: '提交人',
          width: 90,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'auditNum',
          title: '提交条数',
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'createTime',
          title: '提交时间',
          width: 190,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fauditUser',
          title: '审核人',
          width: 100,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fauditTime',
          title: '审核通过时间',
          width: 190,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'sauditResult',
          title: '复核状态',
          width: 100,
          ellipsis: true,
          render: (t: number) => {
            const auditStateArr = ['待复核', '复核通过', '复核不通过'];
            return auditStateArr[t];
          },
        },
        {
          dataIndex: 'sauditContent',
          title: '复核说明',
          width: 210,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'sauditUser',
          title: '复核人',
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'sauditTime',
          title: '复核时间',
          width: 190,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'factorIsNew',
          title: '操作',
          fixed: 'right',
          width: 70,
          render: (t: string, record) => {
            return (
              <>
                {record.sauditResult === '0' ? (
                  <Permission flag='system:mark:sAudit'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.reAuditOpreation}?id=${record.id}`,
                        );
                      }}
                    >
                      复核
                    </Button>
                  </Permission>
                ) : (
                  <Permission flag='system:mark:sInfo'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.reAuditDetail}?id=${record.id}`,
                        );
                      }}
                    >
                      详情
                    </Button>
                  </Permission>
                )}
              </>
            );
          },
        },
      ];
    }
    /** 评估colunms */
    if (auditType === 'foreignList') {
      return [
        {
          dataIndex: 'commitNumber',
          title: '提交编号',
          width: 150,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'factorIsNew',
          title: '类型',
          width: 100,
        },
        {
          dataIndex: 'createBy',
          title: '提交人',
          width: 90,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'auditNum',
          title: '提交条数',
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'createTime',
          title: '提交时间',
          width: 190,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'sauditUser',
          title: '复核人',
          width: 100,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'sauditTime',
          title: '复核通过时间',
          width: 180,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'tauditResult',
          title: '评估状态',
          width: 100,
          ellipsis: true,
          render: (t: number) => {
            const auditStateArr = [
              '待评估',
              '评估通过',
              '评估不通过',
              '无需评估',
            ];
            return auditStateArr[t] || '-';
          },
        },
        {
          dataIndex: 'tauditContent',
          title: '评估说明',
          width: 200,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'tauditUser',
          title: '评估人',
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'tauditTime',
          title: '评估时间',
          width: 190,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'factorIsNew',
          title: '操作',
          fixed: 'right',
          width: 70,
          render: (t: string, record) => {
            return (
              <>
                {record.tauditResult === '0' ? (
                  <Permission flag='system:mark:tAudit'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.assessOpreation}?id=${record.id}`,
                        );
                      }}
                    >
                      评估
                    </Button>
                  </Permission>
                ) : (
                  <Permission flag='system:mark:tInfo'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.assessDetail}?id=${record.id}`,
                        );
                      }}
                    >
                      详情
                    </Button>
                  </Permission>
                )}
              </>
            );
          },
        },
      ];
    }

    if (auditType === 'finalAssessment') {
      return [
        {
          dataIndex: 'commitNumber',
          title: '提交编号',
          width: 150,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'factorIsNew',
          title: '类型',
          width: 100,
        },
        {
          dataIndex: 'createBy',
          title: '提交人',
          width: 90,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'auditNum',
          title: '提交条数',
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'createTime',
          title: '提交时间',
          width: 190,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'sauditUser',
          title: '复核人',
          width: 100,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'sauditTime',
          title: '复核通过时间',
          width: 180,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'tauditUser',
          title: '初评人',
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'tauditTime',
          title: '初评通过时间',
          width: 190,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fhAuditResult',
          title: '终评状态',
          width: 100,
          ellipsis: true,
          render: (t: number) => {
            const auditStateArr = [
              '待评估',
              '评估通过',
              '评估不通过',
              '无需评估',
            ];
            return auditStateArr[t] || '-';
          },
        },
        {
          dataIndex: 'fhAuditContent',
          title: '评估说明',
          width: 200,
          ellipsis: true,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fhAuditUser',
          title: '评估人',
          width: 100,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'fhAuditTime',
          title: '评估时间',
          width: 190,
          render: (t: string) => t || '-',
        },
        {
          dataIndex: 'factorIsNew',
          title: '操作',
          fixed: 'right',
          width: 70,
          render: (t: string, record) => {
            return (
              <>
                {record.fhAuditResult === '0' ? (
                  <Permission flag='system:mark:fhAudit'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.finalAssessmentOperation}?id=${record.id}`,
                        );
                      }}
                    >
                      评估
                    </Button>
                  </Permission>
                ) : (
                  <Permission flag='system:mark:fhInfo'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={() => {
                        history.push(
                          `${RouteMaps.finalAssessmentDetail}?id=${record.id}`,
                        );
                      }}
                    >
                      详情
                    </Button>
                  </Permission>
                )}
              </>
            );
          },
        },
      ];
    }
  }
  // 组织排放因子
  if (history.location.pathname.includes(RouteMaps.factorOrganization)) {
    return [
      ...factorColumnBase<T>(RouteMaps.factorOrganization),
      {
        dataIndex: 'sourceLevel',
        title: '来源类别',
        width: 100,
        ellipsis: true,
      },
      {
        dataIndex: 'companyName',
        title: '组织',
        width: 100,
        ellipsis: true,
      },
      {
        dataIndex: 'companyNum',
        title: '组织编码',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'createTime',
        title: '发布时间',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'actions',
        title: '操作',
        width: 200,
        fixed: 'right',
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <TableColumnWidth width={80}>
              <Permission flag='system:company:getFactorCompanyInfo'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.factorOrganizationDetail}?id=${record.id}`,
                    )
                  }
                >
                  详情
                </Button>
              </Permission>
              <Permission flag='system:mark:addFactorMarkByCopy'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.factorOrganizationCopy}?id=${record.id}&companyName=${record.companyName}&companyNum=${record.companyNum}`,
                    )
                  }
                >
                  复制
                </Button>
              </Permission>
            </TableColumnWidth>
          );
        },
      },
    ];
  }
  // 排放因子业务方
  if (history.location.pathname.includes(RouteMaps.factorBusiness)) {
    return [
      {
        dataIndex: 'businessName',
        title: '业务方名称',
        width: '120px',
        fixed: 'left',
      },
      {
        dataIndex: 'businessLabel',
        title: '业务方标识',
        width: '120px',
      },
      {
        dataIndex: 'remark',
        title: '备注',
        width: '120px',
        ellipsis: true,
      },
      {
        dataIndex: 'status',
        title: '状态',
        width: '120px',
        render: (status: string) => {
          return Number(status) === 0 ? '禁用' : '启用';
        },
      },
      {
        dataIndex: 'updateBy',
        title: '最近更新人',
        width: 140,
        ellipsis: true,
      },
      {
        dataIndex: 'updateTime',
        title: '最近更新时间',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'actions',
        title: '操作',
        fixed: 'right',
        width: '120px',
        render: (text: any, record: T) => {
          // @ts-ignore
          return (
            <Space>
              <Permission flag='system:business:BusinessStatus'>
                <Popconfirm
                  title={`是否${Number(record.status) === 1 ? '禁用' : '启用'}`}
                  onConfirm={() => {
                    updateStatus?.(record);
                  }}
                  onCancel={() => {}}
                  okText='确定'
                  cancelText='取消'
                >
                  <Button type='link'>
                    {Number(record.status) === 1 ? '禁用' : '启用'}
                  </Button>
                </Popconfirm>
              </Permission>
              <Permission flag='system:business:edit'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.businessFactorEdit}?id=${record.id}`,
                    )
                  }
                >
                  修改
                </Button>
              </Permission>
            </Space>
          );
        },
      },
    ];
  }

  // 组织因子评级
  if (history.location.pathname.includes(RouteMaps.OrganizationFactorRating)) {
    return [
      {
        dataIndex: 'factorName',
        title: '名称',
        fixed: 'left',
        width: 90,
        ellipsis: true,
      },
      {
        dataIndex: 'userName',
        title: '用户昵称',
        width: 90,
        ellipsis: true,
        render: text => {
          return text || '-';
        },
      },
      {
        dataIndex: 'phone',
        title: '手机号',
        width: 180,
        ellipsis: true,
        render: text => {
          return text || '-';
        },
      },
      {
        dataIndex: 'companyId',
        title: '组织ID',
        width: 190,
        ellipsis: true,
      },
      {
        dataIndex: 'upTime',
        title: '提交时间',
        width: 190,
        ellipsis: true,
      },
      {
        dataIndex: 'opStatus',
        title: '审核状态',
        width: 90,
        ellipsis: true,
        render: text => {
          return { 0: '待审核', 1: '审核通过', 2: '审核不通过' }[Number(text)];
        },
      },
      {
        dataIndex: 'shared',
        title: '公开',
        width: 90,
        ellipsis: true,
        render: text => {
          return { 0: '公开', 1: '不公开' }[Number(text)];
        },
      },
      {
        dataIndex: 'awardType',
        title: '奖励类型',
        width: 90,
        ellipsis: true,
        render: text => {
          return text ? { 1: '现金奖励', 2: '奖励次数' }[Number(text)] : '-';
        },
      },
      {
        dataIndex: 'awardDouble',
        title: '奖励数量',
        width: 180,
        ellipsis: true,
        // render: (text: string) => {
        //   return text || '-';
        // },
        render: (text: string, record) => {
          return Number(record.awardType) === 1
            ? text || '-'
            : record.awardNum || '-';
        },
      },
      {
        dataIndex: 'queryDegree',
        title: '剩余查询次数',
        width: 130,
        ellipsis: true,
      },
      {
        dataIndex: 'opUserName',
        title: '审核人',
        width: 90,
        ellipsis: true,
      },
      {
        dataIndex: 'opTime',
        title: '审核时间',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: 'type',
        title: '来源',
        width: 90,
        ellipsis: true,
        render: (text: string) => {
          return { 1: '碳云', 2: '小程序' }[Number(text)];
        },
      },
      {
        dataIndex: 'actions',
        title: '操作',
        fixed: 'right',
        width: 160,
        ellipsis: true,
        render: (_: any, record: T) => {
          return (
            <TableColumnWidth width={160}>
              <Permission flag='system:factorRating:add'>
                {[1, 2].every(item => item !== +record.opStatus) && (
                  <Button
                    type='link'
                    onClick={() => {
                      history.push(
                        `${RouteMaps.OrganizationFactorRating}/rating?facid=${record.id}&id=${record.factorId}&shared=${record.shared}&type=${record.type}`,
                      );
                    }}
                  >
                    审核
                  </Button>
                )}
              </Permission>
              <Permission flag='system:factorRating:query'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.OrganizationFactorRating}/detail?facid=${record.id}&id=${record.factorId}`,
                    )
                  }
                >
                  详情
                </Button>
              </Permission>
            </TableColumnWidth>
          );
        },
      },
    ];
  }
  // 证书管理
  if (history.location.pathname.includes(RouteMaps.certificatequery)) {
    return [
      {
        dataIndex: 'certificateName',
        title: '证书主体',
        fixed: 'left',
        width: 90,
        ellipsis: true,
      },
      {
        dataIndex: 'certificateNum',
        title: '证书编号',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: 'companyName',
        title: '所属组织',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: 'companyNum',
        title: '组织编码',
        width: 180,
        ellipsis: true,
      },
      {
        dataIndex: 'certificateType',
        title: '证书类型',
        width: 90,
        ellipsis: true,
        render: text => {
          return { 1: '碳中和' }[Number(text)] || '-';
        },
      },
      {
        dataIndex: 'createType',
        title: '生成方式',
        width: 90,
        ellipsis: true,
        render: text => {
          return { 1: '后台上传', 2: '自动生成' }[Number(text)] || '-';
        },
      },
      {
        dataIndex: 'status',
        title: '证书状态',
        width: 90,
        ellipsis: true,
        render: (text: string) => {
          return Number(text) === 1 ? '正常' : '冻结';
        },
      },
      {
        dataIndex: 'createTime',
        title: '生成时间',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'updateTime',
        title: '最后一次编辑时间',
        width: 200,
        ellipsis: true,
      },
      {
        dataIndex: 'actions',
        title: '操作',
        fixed: 'right',
        width: 260,
        ellipsis: true,
        render: (_: any, record: T) => {
          // @ts-ignore
          return (
            <TableColumnWidth width={240}>
              {/* <Permission flag='emission-factor-orgConfig:add'> */}

              {/* </Permission> */}
              <Permission flag='certificatequery:detail'>
                <Button
                  type='link'
                  onClick={() =>
                    history.push(
                      `${RouteMaps.certificatequery}/detail?id=${record.id}`,
                    )
                  }
                >
                  详情
                </Button>
              </Permission>
              <Permission flag='certificatequery:edit'>
                <Button
                  type='link'
                  onClick={() => {
                    history.push(
                      `${RouteMaps.certificatequery}/edit?id=${record.id}`,
                    );
                  }}
                >
                  编辑
                </Button>
              </Permission>
              <Permission flag='certificatequery:certifiStatus'>
                <Button
                  type='link'
                  onClick={() => {
                    certifiStatus?.(record);
                    // history.push(
                    //   `${RouteMaps.OrganizationFactorRating}/rating?id=${record.companyId}`,
                    // );
                  }}
                >
                  {Number(record.status) === 1 ? '冻结' : '正常'}
                </Button>
              </Permission>
              <Permission flag='certificatequery:del'>
                <Button
                  type='link'
                  onClick={() => {
                    delFn?.(record);
                  }}
                >
                  删除
                </Button>
              </Permission>
              {/* </Permission> */}
            </TableColumnWidth>
          );
        },
      },
    ];
  }

  return [];
};

export type EmissionSourceColumnProps<T> = {
  onEdit?: (v: T) => void;
  onShow?: (v: T) => void;
  onToggleStatus?: (v: T) => void;
  onAddVersion?: (v: T) => void;
  isShowAction?: boolean;
};
/**
 * @description 因子来源表头
 */
export const useEmissionSourceColumn = <T,>({
  onEdit,
  onShow,
  onToggleStatus,
  isShowAction = true,
  onAddVersion,
}: EmissionSourceColumnProps<T>): ColumnType<T>[] =>
  useMemo(() => {
    return addEllipsisToColumn(
      compact([
        {
          title: '发布机构或出版者（全称）',
          dataIndex: 'parentName',
          width: 200,
        },
        {
          title: '数据版本名称',
          dataIndex: 'institution',
          width: 180,
          render: (text: string, record: any) => {
            // 对于子节点，优先使用 source 字段作为数据版本名称
            // 对于父节点，可能没有这个字段
            return text || record.source || '-';
          },
        },
        {
          title: '来源文件名称',
          dataIndex: 'source',
          width: 180,
          render: (text: string) => text || '-',
        },
        {
          title: '数据有效年（开始）',
          dataIndex: 'applyYear',
          width: 120,
          render: (text: string) => text || '-',
        },
        {
          title: '数据有效年（截止）',
          dataIndex: 'applyYearEnd',
          width: 120,
          render: (text: string) => text || '-',
        },

        {
          title: '因子数量',
          dataIndex: 'factorCounts',
          width: 100,
          render: (text: number) =>
            text !== undefined && text !== null ? String(text) : '-',
        },
        {
          title: '数据类型',
          dataIndex: 'dataType',
          width: 120,
          render: (text: string | null, record: any) => {
            // 优先显示 dataTypeLable，如果没有则显示 dataType
            return record.dataTypeLable || text || '-';
          },
          // filters: [],
        },
        {
          title: '来源级别',
          dataIndex: 'sourceLevellable',
          width: 120,
          // filters: [],
        },
        {
          title: '发布年份',
          dataIndex: 'year',
          width: 120,
          render: (text: string) =>
            isNaN(new Date(text).getTime()) ? '-' : text,
          sorter: true,
          // filters: [],
        },
        {
          title: '发布机构地区',
          dataIndex: 'countriesLable',
          width: 140,
          // sorter: true,
          // filters: [],
        },
        {
          title: '来源ID',
          dataIndex: 'sourceId',
          width: 120,
          render: (text: string, record: any) => {
            // 优先显示 sourceId，如果没有则显示 sourceIdNumber
            return text || record.sourceIdNumber || '-';
          },
        },
        {
          title: '更新人',
          dataIndex: 'updateBy',
          width: 100,
        },
        {
          title: '更新时间',
          dataIndex: 'updateTime',
          width: 180,
          sorter: true,
        },
        {
          title: '状态',
          dataIndex: 'enableStatus',
          width: 100,
          render: (enableStatus: 0 | 1 | null) =>
            enableStatus !== null && enableStatus !== undefined
              ? FACTOR_SOURCE_STATUS_LABEL[enableStatus] || '-'
              : '-',
        },
        isShowAction && {
          title: '操作',
          fixed: 'right',
          dataIndex: 'actions',
          width: 180,
          render: (t: any, record: T) => {
            const { isParent } = record as { isParent: boolean };
            return (
              <Space>
                {isParent ? (
                  <Permission flag='system:source:add'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={e => {
                        e.stopPropagation();
                        onAddVersion?.(record);
                      }}
                    >
                      新增数据版本
                    </Button>
                  </Permission>
                ) : (
                  <Permission flag='system:source:enableStatus'>
                    <Button
                      style={{ paddingLeft: 0 }}
                      type='link'
                      onClick={e => {
                        e.stopPropagation();
                        onToggleStatus?.(record);
                      }}
                    >
                      {(record as { enableStatus: number | null })
                        .enableStatus == FACTOR_SOURCE_STATUS.ENABLED
                        ? '禁用'
                        : '启用'}
                    </Button>
                  </Permission>
                )}
              </Space>
            );
          },
        },
      ]),
    );
  }, [onToggleStatus, onAddVersion, isShowAction]);
