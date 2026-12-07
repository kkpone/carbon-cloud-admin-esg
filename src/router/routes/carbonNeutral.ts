/*
 * @@description:碳中和管理
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-22 18:14:08
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-11-22 18:15:12
 */
import { lazy } from 'react';

export const carbonNeutralRoutes = [
  {
    path: '/carbonNeutral',
    meta: {
      title: '碳中和管理',
    },
    children: [
      {
        path: '/carbonNeutral/goods',
        component: lazy(() => import('@/views/carbonNeutral/list')),
        meta: {
          title: '碳中和商品管理',
        },
        children: [
          {
            path: '/carbonNeutral/goods/add',
            component: lazy(() => import('@/views/carbonNeutral/addOrEdit')),
            meta: {
              title: '碳中和商品添加',
            },
          },
          {
            path: '/carbonNeutral/goods/edit',
            component: lazy(() => import('@/views/carbonNeutral/addOrEdit')),
            meta: {
              title: '碳中和商品编辑',
            },
          },
          {
            path: '/carbonNeutral/goods/show',
            component: lazy(() => import('@/views/carbonNeutral/addOrEdit')),
            meta: {
              title: '碳中和商品查看',
            },
          },
        ],
      },
      {
        path: '/carbonNeutral/record',
        component: lazy(() => import('@/views/carbonNeutral/list')),
        meta: {
          title: '碳中和记录管理',
        },
        children: [
          {
            path: '/carbonNeutral/record/add',
            component: lazy(() => import('@/views/carbonNeutral/addOrEdit')),
            meta: {
              title: '碳中和记录添加',
            },
          },
          {
            path: '/carbonNeutral/record/edit',
            component: lazy(() => import('@/views/carbonNeutral/addOrEdit')),
            meta: {
              title: '碳中和记录编辑',
            },
          },
          {
            path: '/carbonNeutral/record/show',
            component: lazy(() => import('@/views/carbonNeutral/addOrEdit')),
            meta: {
              title: '碳中和记录查看',
            },
          },
        ],
      },
      {
        path: '/carbonNeutral/inventoryHistory',
        component: lazy(() => import('@/views/carbonNeutral/list')),
        meta: {
          title: '库存记录',
        },
      },
      {
        path: '/carbonNeutral/writeoffVoucher',
        component: lazy(() => import('@/views/carbonNeutral/list')),
        meta: {
          title: '注销凭证管理',
        },
        children: [
          {
            path: '/carbonNeutral/writeoffVoucher/add',
            component: lazy(
              () => import('@/views/carbonNeutral/writeoffAddOrEdit'),
            ),
            meta: {
              title: '注销凭证管理添加',
            },
          },
          {
            path: '/carbonNeutral/writeoffVoucher/edit',
            component: lazy(
              () => import('@/views/carbonNeutral/writeoffAddOrEdit'),
            ),
            meta: {
              title: '注销凭证管理编辑',
            },
          },
          {
            path: '/carbonNeutral/writeoffVoucher/detail',
            component: lazy(
              () => import('@/views/carbonNeutral/writeoffAddOrEdit'),
            ),
            meta: {
              title: '注销凭证管理查看',
            },
          },
        ],
      },
    ],
  },
];
