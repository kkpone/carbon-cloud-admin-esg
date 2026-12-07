/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-12-28 17:11:38
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2023-01-05 18:51:13
 */

import { RouterProps } from 'react-router-dom';
import { compact } from 'lodash-es';
import { RouteMaps } from '@/router';
import { TableRenderSearchProps } from '@/views/Units/utils/type';
import { TableActions } from '@/components/Table/TableActions';
import { checkPermissions } from '@/utils';

export // 详细可见 form-render 的使用 https://xrender.fun/form-render/advanced/form-methods
const factorSearchRecordSchema: TableRenderSearchProps['schema'] = {
  type: 'object',
  properties: {
    companyName: {
      title: '组织名称',
      type: 'string',
      placeholder: '请填写',
      labelWidth: 'auto',
      width: '30%',
    },
    companyNum: {
      title: '组织编码',
      type: 'string',
      placeholder: '请填写',
      width: '30%',
    },
    companyPhone: {
      title: '组织负责人编号',
      type: 'string',
      placeholder: '请填写',
      width: '30%',
    },
  },
};

/** 排放因子搜索记录 */
export const factorSearchHistoryColumns = <T extends { companyId: string }>(
  history: RouterProps['history'],
) => [
  {
    dataIndex: 'companyName',
    title: '组织名称',
    fixed: 'left',

    copyable: true,
  },
  {
    dataIndex: 'companyNum',
    title: '组织编码',

    copyable: true,
  },
  {
    dataIndex: 'companyPhone',
    title: '组织负责人账号',
  },
  {
    dataIndex: 'actions',
    title: '操作',
    fixed: 'right',

    render: (_: any, record: T) => {
      return (
        <TableActions
          menus={compact([
            checkPermissions('emission-factor-orgConfig:add', {
              label: '因子配置',
              key: '因子配置',
              onClick: async () => {
                history.push(
                  `${RouteMaps.factorProducts}?id=${record.companyId}`,
                );
              },
            }),
            {
              label: '排序配置',
              key: '排序配置',
              onClick: async () => {
                history.push(
                  `${RouteMaps.organizationFactorSortConf}?id=${record.companyId}`,
                );
              },
            },
          ])}
        />
      );
    },
  },
];
