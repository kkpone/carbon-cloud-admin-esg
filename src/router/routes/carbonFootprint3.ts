import { lazy } from 'react';
import { Routes } from '../config';
import { RouteMaps } from '..';

export const carbonFootprin3Route: Routes[] = [
  {
    path: '/carbonFootprint3',
    meta: {
      title: '碳足迹',
    },
    redirect: RouteMaps.carbonFootprintSystem,
    children: [
      {
        path: RouteMaps.carbonFootprintSystem,
        component: lazy(() => import('@views/carbonFootprint3/systemModel')),
        meta: {
          title: '系统模型',
        },
        children: [
          {
            path: RouteMaps.carbonFootprintSystemAdd,
            component: lazy(
              () => import('@views/carbonFootprint3/systemModel/detail'),
            ),
            meta: {
              title: '系统模型新增',
            },
          },
          {
            path: RouteMaps.carbonFootprintSystemDetail,
            component: lazy(
              () => import('@views/carbonFootprint3/systemModel/detail'),
            ),
            meta: {
              title: '系统模型详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.carbonFootprintOrganization,
        component: lazy(
          () => import('@views/carbonFootprint3/organizationModel'),
        ),
        meta: {
          title: '组织模型',
        },
        children: [
          {
            path: RouteMaps.carbonFootprintOrganizationCopy,
            component: lazy(
              () =>
                import('@views/carbonFootprint3/organizationModel/CopyModel'),
            ),
            meta: {
              title: '复制模型',
            },
          },
        ],
      },
      {
        path: RouteMaps.carbonFootprintEmissionLib,
        component: lazy(() => import('@views/carbonFootprint3/emissionLib')),
        meta: {
          title: '排放源库',
        },
      },
      {
        path: RouteMaps.carbonFootprintProcessLib,
        component: lazy(() => import('@views/carbonFootprint3/processLib')),
        meta: {
          title: '过程库',
        },

        children: [
          {
            path: RouteMaps.carbonFootprintProcessLibDetail,
            component: lazy(
              () => import('@views/carbonFootprint3/processLib/AddOrDetail'),
            ),
            meta: {
              title: '过程库详情',
            },
          },
        ],
      },
    ],
  },
];
