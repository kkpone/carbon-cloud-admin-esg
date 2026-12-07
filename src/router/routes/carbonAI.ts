import { lazy } from 'react';
import { Routes } from '../config';
import { RouteMaps } from '..';

export const carbonAIRoute: Routes[] = [
  {
    path: '/carbonAI',
    meta: {
      title: 'carbonAI',
    },
    redirect: RouteMaps.carbonAIStatistics,
    children: [
      {
        path: RouteMaps.carbonAIStatistics,
        component: lazy(() => import('@views/carbonAI/Statistics')),
        meta: {
          title: '问答统计',
        },
      },
    ],
  },
];
