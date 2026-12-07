import { lazy } from 'react';

import type { Routes } from '../config';

const page = lazy(() => import('@views/writeOff'));
export const writeOffRoutes: Routes[] = [
  {
    path: '/writeOff',
    meta: { title: '核销运营' },
    redirect: '/writeOff/dashboard',
    children: [
      ['dashboard', '运营数据看板'],
      ['audit', '入驻商家审核'],
      ['merchants', '入驻商家档案'],
      ['products', '商品与兑换码管理'],
      ['records', '核销记录'],
      ['logs', '操作日志'],
    ].map(([key, title]) => ({
      path: `/writeOff/${key}`,
      meta: { title },
      component: page,
      children:
        key === 'products'
          ? [
              {
                path: '/writeOff/products/vouchers',
                meta: { title: '管理兑换码' },
                component: page,
              },
            ]
          : undefined,
    })),
  },
];
