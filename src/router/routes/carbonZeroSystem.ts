/*
 * @@description:零碳系统管理
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-22 18:20:17
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-11-22 18:42:37
 */
import { lazy } from 'react';
import { Routes } from '../config';

/** 零碳系统管理  */
export const carbonZeroSystemRoutes: Routes[] = [
  {
    path: '/WinSystemSettings',
    meta: {
      title: '零碳系统管理',
    },
    redirect: '/WinSystemSettings/',
    children: [
      {
        path: '/authentication/user',
        component: lazy(() => import('@views/WinSystemSettings/index')),
        meta: {
          title: '用户管理',
        },
        children: [
          {
            path: '/authentication/user/add',
            component: lazy(() => import('@views/WinSystemSettings/addUser')),
            meta: {
              title: '新增用户',
            },
          },
          {
            path: '/authentication/user/edit',
            component: lazy(() => import('@views/WinSystemSettings/addUser')),
            meta: {
              title: '编辑用户',
            },
          },
          {
            path: '/authentication/user/detail',
            component: lazy(() => import('@views/WinSystemSettings/addUser')),
            meta: {
              title: '用户详情',
            },
          },
        ],
      },
      {
        path: '/authentication/role',
        component: lazy(() => import('@views/WinSystemSettings/index')),
        meta: {
          title: '角色设置',
        },
        children: [
          {
            path: '/authentication/role/add',
            component: lazy(() => import('@views/WinSystemSettings/addrole')),
            meta: {
              title: '新增角色',
            },
          },
          {
            path: '/authentication/role/edit',
            component: lazy(() => import('@views/WinSystemSettings/addrole')),
            meta: {
              title: '编辑角色',
            },
          },
          {
            path: '/authentication/role/detail',
            component: lazy(() => import('@views/WinSystemSettings/addrole')),
            meta: {
              title: '角色详情',
            },
          },
        ],
      },
      {
        path: '/authentication/organization',
        component: lazy(() => import('@views/WinSystemSettings/index')),
        meta: {
          title: '组织管理',
        },
        children: [
          {
            path: '/authentication/organization/add',
            component: lazy(
              () => import('@views/WinSystemSettings/addorganization'),
            ),
            meta: {
              title: '新增组织',
            },
          },
          {
            path: '/authentication/organization/edit',
            component: lazy(
              () => import('@views/WinSystemSettings/addorganization'),
            ),
            meta: {
              title: '编辑组织',
            },
          },
        ],
      },
      {
        path: '/authentication/operation',
        component: lazy(() => import('@views/WinSystemSettings/index')),
        meta: {
          title: '操作日志',
        },
      },
      {
        path: '/authentication/Permissions',
        component: lazy(() => import('@views/WinSystemSettings/Permissions')),
        meta: {
          title: '权限管理',
        },
      },
    ],
  },
];
