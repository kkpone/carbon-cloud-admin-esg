/**
 * 碳足迹标签路由
 */
import { lazy } from 'react';
import { Routes } from '../config';
import { RouteMaps } from '..';

export const carbonLabelRoute: Routes[] = [
  {
    path: '/carbonLabel',
    meta: {
      title: '碳标签',
    },
    redirect: RouteMaps.carbonLabelApplyFor,
    children: [
      {
        path: RouteMaps.carbonLabelApplyFor,
        component: lazy(() => import('@views/emission/CarbonLabel/ApplyFor')),
        meta: {
          title: '碳标签申请',
        },
        children: [
          {
            path: RouteMaps.carbonLabelApplyForAdd,
            component: lazy(
              () => import('@views/emission/CarbonLabel/ApplyFor/EditOrDetail'),
            ),
            meta: {
              title: '新增申请',
            },
          },
          {
            path: RouteMaps.carbonLabelApplyForEdit,
            component: lazy(
              () => import('@views/emission/CarbonLabel/ApplyFor/EditOrDetail'),
            ),
            meta: {
              title: '编辑申请',
            },
          },
          {
            path: RouteMaps.carbonLabelApplyForDetail,
            component: lazy(
              () => import('@views/emission/CarbonLabel/ApplyFor/EditOrDetail'),
            ),
            meta: {
              title: '申请详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.carbonLabelAudit,
        component: lazy(() => import('@views/emission/CarbonLabel/Audit')),
        meta: {
          title: '碳标签审核',
        },
        children: [
          {
            path: RouteMaps.carbonLabelAuditDetail,
            component: lazy(
              () => import('@views/emission/CarbonLabel/Audit/detail'),
            ),
            meta: {
              title: '审核详情',
            },
          },
        ],
      },
    ],
  },
];
