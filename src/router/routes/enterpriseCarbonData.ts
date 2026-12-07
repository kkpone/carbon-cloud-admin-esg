import { lazy } from 'react';

import type { Routes } from '../config';

export const enterpriseCarbonDataRoutes: Routes[] = [
  {
    path: '/enterpriseCarbonData',
    redirect: '/enterpriseCarbonData/overview',
    meta: { title: '企业碳数据' },
    children: [
      {
        path: '/enterpriseCarbonData/overview',
        component: lazy(() => import('@views/enterpriseCarbonData/Overview')),
        meta: { title: '数据概览' },
      },
      {
        path: '/enterpriseCarbonData/list',
        component: lazy(() => import('@views/enterpriseCarbonData/List')),
        meta: { title: '企业列表' },
        children: [
          {
            path: '/enterpriseCarbonData/detail',
            component: lazy(() => import('@views/enterpriseCarbonData/Detail')),
            meta: { title: '企业碳数据详情' },
          },
        ],
      },
    ],
  },
];
