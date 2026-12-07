import { lazy } from 'react';
import { Routes } from '@/router/config';
import { WebsiteRouteRouteMaps } from './websiteEnum';

export const websiteRoute: Routes[] = [
  {
    path: WebsiteRouteRouteMaps.website,
    component: lazy(() => import('@/views/website/news/index')),
    meta: {
      title: '官网后台管理',
    },
    children: [
      {
        path: WebsiteRouteRouteMaps.news,
        component: lazy(() => import('@/views/website/news/index')),
        meta: {
          title: '双碳洞察',
        },
      },
      {
        path: WebsiteRouteRouteMaps.newsInfo,
        component: lazy(() => import('@/views/website/news/Info/index')),
        meta: {
          title: '双碳洞察详情',
        },
      },
      {
        path: WebsiteRouteRouteMaps.greenElectricityPolicy,
        component: lazy(() => import('@/views/website/GreenElectricityPolicy')),
        meta: {
          title: '绿电政策',
        },
        children: [
          {
            path: WebsiteRouteRouteMaps.greenElectricityPolicyAdd,
            component: lazy(
              () => import('@/views/website/GreenElectricityPolicyInfo'),
            ),
            meta: {
              title: '新增绿电政策',
            },
          },
          {
            path: WebsiteRouteRouteMaps.greenElectricityPolicyInfo,
            component: lazy(
              () => import('@/views/website/GreenElectricityPolicyInfo'),
            ),
            meta: {
              title: '绿电政策详情',
            },
          },
        ],
      },
      {
        path: WebsiteRouteRouteMaps.greenElectricityPrice,
        component: lazy(() => import('@/views/website/GreenElectricityPrice')),
        meta: {
          title: '绿电价格',
        },
      },
    ],
  },
];
