/**
 * @file utils
 */

import { useMemo } from 'react';
import { RouteMaps } from '@/router';

type UseFormItems = {
  isEdit: boolean;
};
export const useFormItems = ({ isEdit }: UseFormItems) => {
  const { pathname } = window.location;
  const isDetail = () => pathname.includes('detail');

  const isDetailID = (): boolean =>
    ['detail', 'edit'].some(item => pathname.indexOf(item) >= 0);

  return useMemo(() => {
    switch (true) {
      case pathname.includes(RouteMaps.roleDetail):
        return [
          {
            name: '角色名称：',
            type: 'disabledinput',
            title: 'roleName',
            placeholder: isEdit ? '' : '',
            disabled: true,
            require: isEdit
              ? [
                  { required: true, message: '角色名称不能为空' },
                  { max: 100, message: '最多可输入100个字符' },
                ]
              : [],
          },

          {
            name: '角色ID',
            type: 'disabledinput',
            title: 'roleId',
            disabled: true,
            placeholder: isEdit ? '' : '',
            require: [{ required: true, message: '角色ID不能为空' }],
          },
          {
            name: '角色描述',
            type: 'disabledinput',
            title: 'roleInfo',
            placeholder: isEdit ? '' : '',
            disabled: true,
            require: isEdit
              ? [
                  { required: true, message: '角色描述不能为空' },
                  { max: 100, message: '最多可输入100个字符' },
                ]
              : [],
          },
          {
            name: '权限：',
            type: 'tree',
            class: 'oneRow2',
            disabled: true,
            title: 'companyName',
            placeholder: isEdit ? '请选择' : '',
            require: isEdit ? [{ required: true, message: '请选择权限' }] : [],
          },
        ];

      case pathname.includes('/basic-admin/product'):
        return [
          {
            name: '产品名称',
            type: 'input',
            title: 'productName',
            placeholder: !isDetail() ? '请填写' : '',
            disabled: isDetail(),
            require: !isDetail()
              ? [
                  { required: true, message: '产品名称不能为空' },
                  { max: 50, message: '最多可输入50个字符' },
                ]
              : [],
          },

          {
            name: '产品ID',
            type: 'input',
            title: 'productId',
            disabled: isDetailID(),
            placeholder: !isDetail() ? '请填写' : '',
            require: [
              { required: true, message: '产品ID不能为空' },
              { max: 50, message: '最多可输入50个字符' },
              {
                pattern: /^[^\u4e00-\u9fa5]+$/,
                message: '不可包含中文',
              },
            ],
          },
          {
            name: '是否上线',
            type: 'select',
            title: 'auth',
            placeholder: !isDetail() ? '请选择' : '',
            disabled: isDetail(),
            select_list: [
              { id: '0', name: '否' },
              { id: '1', name: '是' },
            ],
            require: !isDetail()
              ? [{ required: true, message: '请选择是否上线' }]
              : [],
          },
          {
            name: '产品状态',
            type: 'select',
            title: 'status',
            placeholder: !isDetail() ? '请选择' : '',
            disabled: isDetail(),
            select_list: [
              { id: '0', name: '启用' },
              { id: '1', name: '禁用' },
            ],
            require: !isDetail()
              ? [{ required: true, message: '请选择产品状态' }]
              : [],
          },
          {
            name: '产品介绍页',
            type: 'oneTextarea',
            title: 'productMsg',
            class: 'oneRow',
            placeholder: !isDetail() ? '请填写产品介绍页' : '',
            disabled: isDetail(),
            require: !isDetail()
              ? [
                  { required: true, message: '请填写产品介绍页' },
                  { max: 500, message: '最多可输入500个字符' },
                ]
              : [],
          },
          {
            name: '产品简介',
            type: 'oneTextarea',
            title: 'productInfo',
            class: 'oneRow1',
            placeholder: !isDetail() ? '请填写产品简介' : '',
            disabled: isDetail(),
            require: !isDetail()
              ? [
                  { required: true, message: '请填写产品简介' },
                  { max: 500, message: '最多可输入500个字符' },
                ]
              : [],
          },
          {
            name: '权限：',
            type: 'tree',
            class: 'oneRow2',
            title: 'permissionIds',
            disabled: isDetail(),
            placeholder: !isDetail() ? '请输入' : '',
            require: [],
          },
        ];
      default:
        return [];
    }
  }, [pathname, isEdit]);
};
