import { lazy } from 'react';

import { RouteMaps } from '..';

const ESGRoutes = [
  {
    path: RouteMaps.ESG,
    meta: {
      title: 'ESG',
    },
    redirect: RouteMaps.ESGFrameworkLib,
    children: [
      {
        path: RouteMaps.ESGFrameworkLib,
        meta: {
          title: 'ESG框架库',
        },
        component: lazy(() => import('@views/ESG/FrameworkLib')),
        children: [
          {
            path: RouteMaps.ESGFrameworkVersion,
            meta: {
              title: '版本管理',
            },
            component: lazy(() => import('@views/ESG/FrameworkVersion')),
          },
          {
            path: RouteMaps.ESGFrameworkIndicator,
            meta: {
              title: '框架指标',
            },
            component: lazy(() => import('@views/ESG/FrameworkIndicator')),
          },
          {
            path: RouteMaps.ESGFrameworkVersionIndicator,
            meta: {
              title: '版本指标',
            },
            component: lazy(() => import('@views/ESG/FrameworkIndicator')),
          },
        ],
      },
      {
        path: RouteMaps.ESGIndicatorLib,
        meta: {
          title: 'ESG指标库',
        },
        component: lazy(() => import('@views/ESG/IndicatorLib')),
        children: [
          {
            path: RouteMaps.ESGIndicatorAdd,
            meta: {
              title: '新增指标',
            },
            component: lazy(() => import('@views/ESG/IndicatorAdd')),
          },
          {
            path: RouteMaps.ESGIndicatorEdit,
            meta: {
              title: '编辑指标',
            },
            component: lazy(() => import('@views/ESG/IndicatorEdit')),
          },
        ],
      },
    ],
  },
];

export default ESGRoutes;
