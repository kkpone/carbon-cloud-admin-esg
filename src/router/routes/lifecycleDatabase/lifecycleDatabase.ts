/*
 * @@description:
 */
import { lazy } from 'react';

import { Routes } from '@/router/config';

import { LifecycleDatabaseRouteMaps } from './lifecycleDatabaseEnum';

export const lifecycleDatabaseRoute: Routes[] = [
  {
    path: LifecycleDatabaseRouteMaps.lifecycleDatabase,
    meta: {
      title: '生命周期数据库',
    },
    component: lazy(() => import('@views/lifecycleDatabase/index')),
  },
];

export const lifecycleDatabaseInfoRoute: Routes[] = [
  {
    path: LifecycleDatabaseRouteMaps.lifecycleDatabaseMenuIndex,
    component: lazy(
      () => import('@/views/lifecycleDatabase/lifecycleDatabaseInfo/index'),
    ),
    meta: {
      title: '生命周期数据库菜单',
    },
    children: [
      {
        path: LifecycleDatabaseRouteMaps.lifecycleDatabaseDataSet,
        component: lazy(
          () =>
            import(
              '@/views/lifecycleDatabase/lifecycleDatabaseInfo/LifeCycleDataBaseTable/index'
            ),
        ),
        meta: {
          title: '生命周期数据库不同数据集列表',
        },
        children: [
          {
            path: LifecycleDatabaseRouteMaps.lifecycleDatabaseResult,
            component: lazy(
              () =>
                import(
                  '@/views/lifecycleDatabase/lifecycleDatabaseInfo/LifeCycleDataBaseTable/DataBaseMenuTabResultInfo/index'
                ),
            ),
            meta: {
              title: '生命周期数据库结果',
            },
          },
        ],
      },

      {
        path: LifecycleDatabaseRouteMaps.lifecycleDatabaseDataSetImport,
        component: lazy(
          () =>
            import(
              '@/views/lifecycleDatabase/lifecycleDatabaseInfo/ImportLifeCycleDB/index'
            ),
        ),
        meta: {
          title: '生命周期数据库不同数据集导入',
        },
      },
      {
        path: LifecycleDatabaseRouteMaps.lifecycleDatabaseDownloadRecord,
        component: lazy(
          () =>
            import(
              '@/views/lifecycleDatabase/lifecycleDatabaseInfo/DownloadRecord/index'
            ),
        ),
        meta: {
          title: '生命周期数据库下载管理',
        },
      },
    ],
  },
];
