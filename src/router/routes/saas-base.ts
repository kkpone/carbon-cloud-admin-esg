/*
 * @@description:
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 17:20:02
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-11-18 17:40:08
 */

import { lazy } from 'react';
import { RouteMaps } from '..';

export const saasRoute = [
  {
    path: '/basic-admin',
    meta: {
      title: '碳云基础管理',
    },
    children: [
      {
        path: RouteMaps.feedBack,
        component: lazy(() => import('@/views/base/FeedBack/index')),
        meta: {
          title: '意见反馈',
        },
        children: [
          {
            path: RouteMaps.feedBackDetail,
            component: lazy(
              () => import('@/views/base/FeedBack/FeedBackDetail'),
            ),
            meta: {
              title: '反馈详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.abnormalQueryAction,
        component: lazy(
          () => import('@/views/base/base-admin/AbnormalQueryActions'),
        ),
        meta: {
          title: '异常查询行为',
        },
      },
      {
        path: RouteMaps.freezeAccount,
        component: lazy(() => import('@/views/base/base-admin/FreezeAccount')),
        meta: {
          title: '冻结账号管理',
        },
      },
      {
        path: RouteMaps.users,
        component: lazy(() => import('@/views/base/base-admin/index')),
        meta: {
          title: '用户管理',
        },
      },
      {
        path: RouteMaps.lowerCarbonPackageList,
        component: lazy(
          () => import('@/views/base/lowerCarbonPackage/indexList'),
        ),
        meta: {
          title: '低碳咨讯库',
        },
        children: [
          {
            path: RouteMaps.lowerCarbonPackageList,
            meta: {
              title: '新增讯库',
            },
            component: lazy(
              () => import('@views/base/lowerCarbonPackage/indexList'),
            ),
          },
          {
            path: RouteMaps.lowerCarbonPackageAdd,
            meta: {
              title: '新增讯库',
            },
            component: lazy(
              () => import('@views/base/lowerCarbonPackage/lowerAddEdit'),
            ),
          },
          {
            path: RouteMaps.lowerCarbonPackageEdit,
            meta: {
              title: '编辑资讯库',
            },
            component: lazy(
              () => import('@views/base/lowerCarbonPackage/lowerAddEdit'),
            ),
          },
          {
            path: RouteMaps.lowerCarbonPackageDetail,
            meta: {
              title: '咨讯详情',
            },
            component: lazy(
              () => import('@views/base/lowerCarbonPackage/lowerAddEdit'),
            ),
          },
        ],
      },
      {
        path: RouteMaps.consultSourceList,
        component: lazy(
          () => import('@/views/base/lowerCarbonPackage/indexList'),
        ),
        meta: {
          title: '咨讯来源',
        },
        children: [
          {
            path: RouteMaps.consultSourceReprint,
            meta: {
              title: '转载咨讯',
            },
            component: lazy(
              () =>
                import('@views/base/lowerCarbonPackage/consultSourceAddEdit'),
            ),
          },
          {
            path: RouteMaps.consultSourceDetail,
            meta: {
              title: '咨讯来源详情',
            },
            component: lazy(
              () =>
                import('@views/base/lowerCarbonPackage/consultSourceAddEdit'),
            ),
          },
        ],
      },
      {
        path: RouteMaps.carbonPricePackageList,
        component: lazy(
          () => import('@/views/base/carbonPricePackage/indexList'),
        ),
        meta: {
          title: '碳价库',
        },
        children: [
          {
            path: RouteMaps.carbonPricePackageAdd,
            meta: {
              title: '新增碳价库',
            },
            component: lazy(
              () => import('@views/base/carbonPricePackage/formPage'),
            ),
          },
          {
            path: RouteMaps.carbonPricePackageEdit,
            meta: {
              title: '编辑碳价库',
            },
            component: lazy(
              () => import('@views/base/carbonPricePackage/formPage'),
            ),
          },
        ],
      },
      {
        path: '/basic-admin/loginLog',
        meta: {
          title: '登录日志',
        },
        component: lazy(() => import('@views/base/base-admin/loginLog')),
      },
      {
        path: RouteMaps.organizations,
        component: lazy(() => import('@/views/base/base-admin/index')),
        meta: {
          title: '组织管理',
        },
        children: [
          {
            path: RouteMaps.organizationDetail,
            component: lazy(
              () => import('@/views/base/base-admin/orga-detail/orgDetail'),
            ),
            meta: {
              title: '组织详情',
            },
          },
          {
            path: RouteMaps.serviceStart,
            component: lazy(
              () => import('@views/base/base-admin/order/addEdit'),
            ),
            meta: {
              title: '开通服务',
            },
          },
        ],
      },
      {
        path: '/basic-admin/pre-role',
        component: lazy(() => import('@/views/base/base-admin/index')),
        meta: {
          title: '预置角色管理',
        },
        children: [
          {
            path: RouteMaps.roleDetail,
            component: lazy(
              () => import('@/views/base/base-admin/orga-detail/index'),
            ),
            meta: {
              title: '角色详情',
            },
          },
        ],
      },
      {
        path: '/basic-admin/power',
        component: lazy(() => import('@views/base/routeAuth')),
        meta: {
          title: '权限管理',
        },
      },
      {
        path: '/basic-admin/product',
        component: lazy(() => import('@/views/base/base-admin/index')),
        meta: {
          title: '产品管理',
        },
        children: [
          {
            path: RouteMaps.productDetail,
            component: lazy(
              () => import('@/views/base/base-admin/orga-detail/index'),
            ),
            meta: {
              title: '产品详情',
            },
          },
          {
            path: '/basic-admin/product/add',
            component: lazy(
              () => import('@/views/base/base-admin/orga-detail/index'),
            ),
            meta: {
              title: '新增产品',
            },
          },
          {
            path: RouteMaps.productEdit,
            component: lazy(
              () => import('@/views/base/base-admin/orga-detail/index'),
            ),
            meta: {
              title: '编辑产品',
            },
          },
          {
            path: RouteMaps.childProductManage,
            component: lazy(
              () => import('@/views/base/base-admin/ChildProductManage'),
            ),
            meta: {
              title: '子产品管理',
            },
            children: [
              {
                path: RouteMaps.childProductAdd,
                component: lazy(
                  () => import('@/views/base/base-admin/ChildProductAdd'),
                ),
                meta: {
                  title: '新增子产品',
                },
              },
              {
                path: RouteMaps.childProductInfo,
                component: lazy(
                  () => import('@/views/base/base-admin/ChildProductInfo'),
                ),
                meta: {
                  title: '子产品详情',
                },
              },
              {
                path: RouteMaps.childProductEdit,
                component: lazy(
                  () => import('@/views/base/base-admin/ChildProductEdit'),
                ),
                meta: {
                  title: '编辑子产品',
                },
              },
            ],
          },
        ],
      },
      {
        path: '/basic-admin/nav',
        component: lazy(() => import('@/views/base/base-admin/index')),
        meta: {
          title: '导航管理',
        },
        children: [
          {
            path: '/basic-admin/nav/detail',
            component: lazy(() => import('@views/base/index')),
            meta: {
              title: '导航详情',
            },
          },
          {
            path: '/basic-admin/nav/add',
            component: lazy(() => import('@views/base/index')),
            meta: {
              title: '新增导航',
            },
          },
          {
            path: '/basic-admin/nav/edit',
            component: lazy(() => import('@views/base/index')),
            meta: {
              title: '编辑导航',
            },
          },
          {
            path: '/basic-admin/nav/product-class',
            component: lazy(
              () => import('@/views/base/base-admin/product/index'),
            ),
            meta: {
              title: '产品分类',
            },
            children: [
              {
                path: '/basic-admin/nav/product-class/edit',
                component: lazy(() => import('@views/base/index')),
                meta: {
                  title: '编辑分类',
                },
              },
              {
                path: '/basic-admin/nav/product-class/add',
                component: lazy(
                  () => import('@views/base/base-admin/product/add'),
                ),
                meta: {
                  title: '新增分类',
                },
              },
              {
                path: '/basic-admin/nav/product-class/del',
                component: lazy(() => import('@views/base/index')),
                meta: {
                  title: '删除分类',
                },
              },
            ],
          },
          {
            path: '/basic-admin/nav/product-list',
            component: lazy(
              () => import('@/views/base/base-admin/product/index'),
            ),
            meta: {
              title: '产品列表',
            },
            children: [
              {
                path: '/basic-admin/nav/product/edit',
                component: lazy(
                  () => import('@views/base/base-admin/product/add'),
                ),
                meta: {
                  title: '编辑产品',
                },
              },
              {
                path: '/basic-admin/nav/product/add',
                component: lazy(
                  () => import('@views/base/base-admin/product/add'),
                ),
                meta: {
                  title: '新增产品',
                },
              },
              {
                path: '/basic-admin/nav/product/del',
                component: lazy(() => import('@views/base/index')),
                meta: {
                  title: '删除产品',
                },
              },
            ],
          },
        ],
      },
      {
        path: '/basic-admin/goods',
        component: lazy(() => import('@/views/base/base-admin/index')),
        meta: {
          title: '商品管理',
        },
        children: [
          {
            path: RouteMaps.goodsDetail,
            component: lazy(
              () => import('@views/base/base-admin/goods/detail'),
            ),
            meta: {
              title: '商品详情',
            },
          },
          {
            path: RouteMaps.goodsAdd,
            component: lazy(
              () => import('@views/base/base-admin/goods/addEdit'),
            ),
            meta: {
              title: '新增商品',
            },
          },
          {
            path: '/basic-admin/goods/edit',
            component: lazy(
              () => import('@views/base/base-admin/goods/addEdit'),
            ),
            meta: {
              title: '编辑商品',
            },
          },
        ],
      },
      {
        path: RouteMaps.orders,
        component: lazy(() => import('@/views/base/base-admin/index')),
        meta: {
          title: '订单管理',
        },
        children: [
          {
            path: RouteMaps.ordersDetail,
            component: lazy(
              () => import('@views/base/base-admin/order/addEdit'),
            ),

            meta: {
              title: '订单详情',
            },
          },
          {
            path: RouteMaps.orderExam,
            component: lazy(
              () => import('@views/base/base-admin/order/addEdit'),
            ),

            meta: {
              title: '订单审核',
            },
          },
          {
            path: '/basic-admin/orders/add',
            component: lazy(
              () => import('@views/base/base-admin/order/addEdit'),
            ),
            meta: {
              title: '新增订单',
            },
          },
          {
            path: '/basic-admin/orders/edit',
            component: lazy(
              () => import('@views/base/base-admin/order/addEdit'),
            ),
            meta: {
              title: '编辑订单',
            },
          },
        ],
      },
      {
        path: RouteMaps.agentStatistics,
        component: lazy(() => import('@/views/base/AgentStatistics/index')),
        meta: {
          title: 'Agent数据统计',
        },
      },
      {
        path: RouteMaps.invoiceManagement,
        component: lazy(
          () => import('@/views/base/base-admin/invoiceManagement'),
        ),
        meta: {
          title: '开票管理',
        },
        children: [
          {
            path: RouteMaps.invoiceManagementDetail,
            component: lazy(
              () => import('@/views/base/base-admin/invoiceManagement/detail'),
            ),
            meta: {
              title: '开票详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.notificationAnnouncement,
        component: lazy(() => import('@/views/base/base-admin/notification')),
        meta: {
          title: '通知公告',
        },
        children: [
          {
            path: RouteMaps.notificationAdd,
            component: lazy(
              () =>
                import('@/views/base/base-admin/notification/addNotification'),
            ),
            meta: {
              title: '新增公告',
            },
          },
          {
            path: RouteMaps.notificationDetail,
            component: lazy(
              () =>
                import('@/views/base/base-admin/notification/addNotification'),
            ),
            meta: {
              title: '公告详情',
            },
          },
          {
            path: RouteMaps.notificationEdit,
            component: lazy(
              () =>
                import('@/views/base/base-admin/notification/addNotification'),
            ),
            meta: {
              title: '编辑公告',
            },
          },
        ],
      },
      {
        path: RouteMaps.saasBasicProduct,
        component: lazy(() => import('@src/views/base/FreeProduct')),
        meta: {
          title: '基础产品配置',
        },
      },
      {
        path: RouteMaps.saasLanguage,
        component: lazy(() => import('@src/views/base/LanguageManage')),
        meta: {
          title: '多语言配置',
        },
        children: [
          {
            path: RouteMaps.saasLanguageAdd,
            component: lazy(
              () => import('@src/views/base/LanguageManage/Details'),
            ),
            meta: {
              title: '新增多语言字段',
            },
          },
          {
            path: RouteMaps.saasLanguageEdit,
            component: lazy(
              () => import('@src/views/base/LanguageManage/Details'),
            ),
            meta: {
              title: '编辑多语言字段',
            },
          },
          {
            path: RouteMaps.saasLanguageShow,
            component: lazy(
              () => import('@src/views/base/LanguageManage/Details'),
            ),
            meta: {
              title: '多语言字段详情',
            },
          },
        ],
      },
    ],
  },
];
