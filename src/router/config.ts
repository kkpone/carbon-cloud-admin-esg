/*
 * @@description:系统路由
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-04 15:17:09
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2024-09-18 14:31:22
 */

import { ComponentType, lazy } from 'react';

import { RouteMaps } from '.';
import ESGRoutes from './routes/ESG';
import { carbonAIRoute } from './routes/carbonAI';
import { writeOffRoutes } from './routes/writeOff';
import { carbonAgentRoute } from './routes/carbonAgent';
import { carbonFootprin3Route } from './routes/carbonFootprint3';
import { carbonLabelRoute } from './routes/carbonLabel';
import { carbonNeutralRoutes } from './routes/carbonNeutral';
import { carbonZeroSystemRoutes } from './routes/carbonZeroSystem';
import { enterpriseCarbonAccount2 } from './routes/enterpriseCarbonAccount2';
import { enterpriseCarbonDataRoutes } from './routes/enterpriseCarbonData';
import { factorRoute } from './routes/factor';
import {
  lifecycleDatabaseInfoRoute,
  lifecycleDatabaseRoute,
} from './routes/lifecycleDatabase/lifecycleDatabase';
import { saasRoute } from './routes/saas-base';
import { websiteRoute } from './routes/website/website';

export interface RouteBase {
  // 路由路径
  path: string;
  // 路由组件
  component?: ComponentType<any>;
  // 302 跳转
  redirect?: string;
  // 路由信息
  meta: RouteMeta;
  menuType?: string;
  // 是否校验权限, false 为不校验, 不存在该属性或者为true 为校验, 子路由会继承父路由的 auth 属性
  auth?: boolean;
  title?: string | undefined;
}

export interface RouteMeta {
  title: string;
}

export interface Routes extends RouteBase {
  children?: Routes[];
}

/**
 * routes 第一级路由负责最外层的路由渲染，比如 userLayout 和 Layout 的区分
 * 所有系统内部存在的页面路由都要在此地申明引入，而菜单栏的控制是支持异步请求控制的
 */
export const menuRoutes: Routes[] = [
  {
    path: '/dashborad',
    meta: {
      title: '首页',
    },
    redirect: RouteMaps.home,
    children: [
      {
        path: RouteMaps.home,
        component: lazy(() => import('../views/dashborad/intro')),
        meta: {
          title: '',
        },
      },
      {
        path: '/auth/person',
        component: lazy(() => import('../views/person/index')),
        meta: {
          title: '个人中心',
        },
      },
    ],
  },
  {
    path: '/ppt/Home',
    component: lazy(() => import('../views/IntelligentPPT/Home/index')),
    meta: {
      title: '方案搜索',
    },
  },
  {
    path: '/ppt/Collect',
    component: lazy(() => import('../views/IntelligentPPT/MyCollect/index')),
    meta: {
      title: '',
    },
  },
  {
    path: '/ppt/Upload',
    component: lazy(() => import('../views/IntelligentPPT/MyUpload/index')),
    meta: {
      title: '',
    },
  },
  {
    path: '/ppt/ApplicationAudit',
    component: lazy(
      () => import('../views/IntelligentPPT/ApplicationAudit/index'),
    ),
    meta: {
      title: '审核上传方案',
    },
  },
  {
    path: '/ppt/DownloadAudit',
    component: lazy(
      () => import('../views/IntelligentPPT/DownloadAudit/index'),
    ),
    meta: {
      title: '审核下载申请',
    },
  },
  {
    path: '/ppt/MyDownloadApplication',
    component: lazy(
      () => import('../views/IntelligentPPT/MyDownloadApplication/index'),
    ),
    meta: {
      title: '我的下载申请',
    },
  },
  // 线索管理
  {
    path: '/threadManage',
    meta: {
      title: '线索管理',
    },
    redirect: '/threadManage/threadList',
    children: [
      {
        path: '/threadManage/threadList',
        component: lazy(() => import('../views/threadManage/index')),
        meta: {
          title: '全部线索',
        },
      },
      {
        path: '/threadManage/addThread',
        component: lazy(() => import('../views/threadManage/add')),
        meta: {
          title: '新增线索',
        },
      },
      {
        path: RouteMaps.threadDetail,
        component: lazy(() => import('../views/threadManage/deatil')),
        meta: {
          title: '线索详情',
        },
      },
    ],
  },
  // 以下菜单为系统权限管理
  {
    path: '/auth',
    meta: {
      title: '系统设置',
    },
    redirect: '/auth/menu',
    children: [
      {
        path: '/auth/user',
        meta: {
          title: '账号管理',
        },
        component: lazy(() => import('../views/auth/user/index')),
      },
      {
        path: '/auth/role',
        meta: {
          title: '角色设置',
        },
        component: lazy(() => import('../views/auth/role')),
      },
      {
        path: '/auth/route',
        meta: {
          title: '菜单权限',
        },
        component: lazy(() => import('../views/auth/routeAuth')),
      },
      // {
      //   path: '/auth/menu',
      //   meta: {
      //     title: '菜单管理',
      //   },
      //   component: lazy(() => import('../views/auth/menu')),
      // },

      {
        path: '/auth/history',
        meta: {
          title: '操作日志',
        },
        component: lazy(() => import('../views/auth/history')),
      },
    ],
  },
  ...factorRoute,
  ...carbonLabelRoute,
  ...carbonAgentRoute,
  ...writeOffRoutes,
  ...carbonAIRoute,
  ...carbonFootprin3Route,
  ...lifecycleDatabaseRoute,
  ...ESGRoutes,
  {
    path: RouteMaps.certificatequery,
    auth: false,
    component: lazy(() => import('@views/emission/library')),
    meta: {
      title: '证书查询',
    },
    children: [
      {
        path: `${RouteMaps.certificatequery}/detail`,
        auth: false,
        component: lazy(() => import('@views/certificatequery/addOrEdit')),
        meta: {
          title: '证书详情',
        },
      },
      {
        path: `${RouteMaps.certificatequery}/edit`,
        auth: false,
        component: lazy(() => import('@views/certificatequery/addOrEdit')),
        meta: {
          title: '证书编辑',
        },
      },
      {
        path: `${RouteMaps.certificatequery}/add`,
        auth: false,
        component: lazy(() => import('@views/certificatequery/addOrEdit')),
        meta: {
          title: '证书新增',
        },
      },
    ],
  },
  ...carbonNeutralRoutes,
  ...saasRoute,
  {
    path: '/product',
    meta: {
      title: '产品碳足迹',
    },
    redirect: '/product/index',
    children: [
      {
        path: '/product/index',
        component: lazy(() => import('../views/product/index')),
        meta: {
          title: '模型数据管理',
        },
      },
      {
        path: '/product/ProcessFlowConfiguration',
        component: lazy(() => import('../views/product/views/Configuration')),
        meta: {
          title: '工艺流程配置',
        },
        children: [
          {
            path: '/product/index/ProcessFlowConfiguration/Edit',
            component: lazy(() => import('../views/product/views/EditLca')),
            meta: {
              title: '编辑LCA数据',
            },
            children: [
              {
                path: '/product/index/ProcessFlowConfiguration/Edit/addlist',
                component: lazy(
                  () =>
                    import(
                      '../views/product/views/lcaEdit/AddEdit/ConfigTable'
                    ),
                ),
                meta: {
                  title: '新建数据',
                },
              },
            ],
          },
        ],
      },
      {
        path: '/product/index/addModel',
        component: lazy(() => import('../views/product/views/AddorEdit')),
        meta: {
          title: '新建模型',
        },
        children: [
          {
            path: '/product/index/ProcessFlowConfiguration/Edit',
            component: lazy(() => import('../views/product/views/EditLca')),
            meta: {
              title: '',
            },
            children: [
              {
                path: '/product/index/ProcessFlowConfiguration/Edit/addlist',
                component: lazy(
                  () =>
                    import(
                      '../views/product/views/lcaEdit/AddEdit/ConfigTable'
                    ),
                ),
                meta: {
                  title: '',
                },
              },
              {
                path: '/product/index/ProcessFlowConfiguration/Edit/Editlist',
                component: lazy(
                  () =>
                    import(
                      '../views/product/views/lcaEdit/AddEdit/ConfigTable'
                    ),
                ),
                meta: {
                  title: '编辑数据',
                },
              },
            ],
          },
        ],
      },
      {
        path: '/product/index/editModel',
        component: lazy(() => import('../views/product/views/AddorEdit')),
        meta: {
          title: '编辑模型',
        },
      },
    ],
  },

  {
    path: '/basic-datas',
    meta: {
      title: '基础中台',
    },
    children: [
      {
        path: RouteMaps.dicts,
        component: lazy(() => import('@views/newDict/index')),
        meta: {
          title: '数据字典',
        },
        children: [
          {
            path: RouteMaps.dictsTypes,
            component: lazy(() => import('@views/newDict/list')),
            meta: {
              title: '字典分类',
            },
          },
          {
            path: RouteMaps.dictsEnums,
            component: lazy(() => import('@views/newDict/menuLIst')),
            meta: {
              title: '枚举值列表',
            },
          },
        ],
      },
      {
        path: RouteMaps.units,
        component: lazy(() => import('@views/Units')),
        meta: {
          title: '单位换算',
        },
      },
    ],
  },
  {
    path: '/industry',
    meta: {
      title: '企业碳核算（行业版）',
    },
    children: [
      {
        path: '/industry/emission-source-dicts',
        component: lazy(() => import('@views/industry/EmissionSourceDict')),
        meta: {
          title: '排放源数据字典配置',
        },
      },
      {
        path: '/industry/datas-modeling',
        component: lazy(() => import('@views/industry/DatasModaling')),
        meta: {
          title: '行业数据建模',
        },
      },
    ],
  },
  {
    path: '/investigation',
    meta: {
      title: '重庆征信',
    },
    redirect: '/investigation/',
    children: [
      {
        path: '/investigation/',
        meta: {
          title: '重庆征信',
        },
      },
    ],
  },
  {
    path: '/greenMeeting',
    meta: {
      title: '绿色会议',
    },
    redirect: '/greenMeeting/adjustModel',
    children: [
      {
        path: '/greenMeeting/adjustModel',
        component: lazy(() => import('@views/greenMeeting/adjustModel')),
        meta: {
          title: '核算模型',
        },
      },
      {
        path: '/greenMeeting/detailModel',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/editModel'),
        ),
        meta: {
          title: '核算模型详情',
        },
      },
      {
        path: '/greenMeeting/addModel',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/editModel'),
        ),
        meta: {
          title: '新增核算模型',
        },
      },
      {
        path: '/greenMeeting/copyModel',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/editModel'),
        ),
        meta: {
          title: '复制核算模型',
        },
      },
      {
        path: '/greenMeeting/editModel',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/editModel'),
        ),
        meta: {
          title: '编辑核算模型',
        },
      },
      {
        path: '/greenMeeting/classify',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/classify'),
        ),
        meta: {
          title: '分类管理',
        },
      },
      {
        path: '/greenMeeting/letOutOringin',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/letOutOringin'),
        ),
        meta: {
          title: '排放源管理',
        },
      },
      {
        path: '/greenMeeting/addOringin',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/addEditOringin'),
        ),
        meta: {
          title: '新增排放源',
        },
      },
      {
        path: '/greenMeeting/editOringin',
        component: lazy(
          () => import('@views/greenMeeting/adjustModel/addEditOringin'),
        ),
        meta: {
          title: '编辑排放源',
        },
      },
    ],
  },
  {
    path: '/Personalcarbonfootprint',
    meta: {
      title: '个人碳足迹',
    },
    redirect: '/Personalcarbonfootprint/',
    children: [
      {
        path: '/Personalcarbonfootprint/questionnaire',
        component: lazy(
          () => import('@views/PersonalCarbonFootprint/tableIndex'),
        ),
        meta: {
          title: '问卷管理',
        },
        children: [
          {
            path: '/Personalcarbonfootprint/questionnaire/add',
            component: lazy(
              () => import('@views/PersonalCarbonFootprint/questionnaire'),
            ),
            meta: {
              title: '新增问卷',
            },
          },
          {
            path: '/Personalcarbonfootprint/questionnaire/edit',
            component: lazy(
              () => import('@views/PersonalCarbonFootprint/questionnaire'),
            ),
            meta: {
              title: '编辑问卷',
            },
          },
        ],
      },
      {
        path: '/Personalcarbonfootprint/subject',
        component: lazy(
          () => import('@views/PersonalCarbonFootprint/tableIndex'),
        ),
        meta: {
          title: '题目管理',
        },
        children: [
          {
            path: '/Personalcarbonfootprint/subject/add',
            component: lazy(
              () => import('@views/PersonalCarbonFootprint/subject'),
            ),
            meta: {
              title: '新增题目',
            },
          },
          {
            path: '/Personalcarbonfootprint/subject/edit',
            component: lazy(
              () => import('@views/PersonalCarbonFootprint/subject'),
            ),
            meta: {
              title: '编辑题目',
            },
          },
        ],
      },
    ],
  },
  {
    path: '/authentication',
    meta: {
      title: '认证服务项目管理',
    },
    redirect: '/authentication/',
    children: [
      {
        path: '/authentication/index',
        component: lazy(() => import('@views/authentication/index')),
        meta: {
          title: '认证服务项目管理',
        },
        children: [
          {
            path: '/authentication/index/detail',
            component: lazy(() => import('@views/authentication/detail')),
            meta: {
              title: '详情',
            },
          },
          {
            path: '/authentication/index/Audit',
            component: lazy(() => import('@views/authentication/detail')),
            meta: {
              title: '审核',
            },
          },
        ],
      },
      {
        path: '/authentication/carbonPrintfootCertification',
        component: lazy(() => import('@views/certification/index')),
        meta: {
          title: '产品碳足迹核查项目',
        },
        children: [
          {
            path: '/authentication/carbonPrintfootCertification/detail',
            component: lazy(() => import('@views/certification/Info/index')),
            meta: {
              title: '详情',
            },
          },
        ],
      },
    ],
  },
  {
    path: '/greenSupplier',
    component: lazy(() => import('@/views/greenSupplier/index')),
    meta: {
      title: '绿色供应商管理',
    },
  },
  {
    path: '/carbonAccount',
    meta: {
      title: '碳账户',
    },
    redirect: RouteMaps.carbonAccountSceneManagement,
    children: [
      {
        path: RouteMaps.carbonAccountSceneManagement,
        component: lazy(
          () => import('@views/carbonAccount/sceneManagement/index'),
        ),
        meta: {
          title: '场景管理',
        },
      },
      {
        path: RouteMaps.carbonAccountSceneManagementDetail,
        component: lazy(
          () => import('@views/carbonAccount/sceneManagement/editDetail'),
        ),
        meta: {
          title: '场景管理详情',
        },
      },
      {
        path: RouteMaps.carbonAccountSceneManagementEdit,
        component: lazy(
          () => import('@views/carbonAccount/sceneManagement/editDetail'),
        ),
        meta: {
          title: '编辑场景管理',
        },
      },
    ],
  },
  ...carbonZeroSystemRoutes,
  // 企业碳核算2.0
  ...enterpriseCarbonAccount2,
  ...enterpriseCarbonDataRoutes,
  ...websiteRoute,
];

const routes: Routes[] = [
  /** 飞书工作智能小助手-黑客松-第一组 */
  {
    path: '/feishu/callback',
    component: lazy(() => import('@views/feishu/index')),
    auth: false,
    meta: {
      title: '飞书工作智能小助手',
    },
  },
  {
    path: RouteMaps.carbonAgentChannelPublicDashboard,
    component: lazy(
      () => import('@views/carbonAgent/AgentChannel/Dashboard/PublicDashboard'),
    ),
    auth: false,
    meta: {
      title: '渠道数据看板',
    },
  },
  // 登录、注册、
  {
    path: '/system',
    component: lazy(() => import('../layout/UserLayout')),
    meta: {
      title: '系统路由',
    },
    redirect: '/system/login',
    children: [
      {
        path: '/system/login',
        component: lazy(() => import('../views/system/login')),
        meta: {
          title: '碳阻迹运营平台',
        },
      },
      {
        path: '/system/register',
        component: lazy(() => import('../views/system/register')),
        meta: {
          title: '注册',
        },
      },
      {
        path: '/system/register-result/:id',
        auth: false,
        component: lazy(() => import('../views/system/registerResult')),
        meta: {
          title: '注册结果',
        },
      },
      {
        path: '/system/recovery-pwd',
        auth: false,
        component: lazy(() => import('../views/system/recoveryPwd')),
        meta: {
          title: '重置密码',
        },
      },
    ],
  },
  ...lifecycleDatabaseInfoRoute,
  {
    path: '/',
    component: lazy(() => import('../layout/index')),
    meta: {
      title: '系统',
    },
    redirect: RouteMaps.home,
    children: [
      ...menuRoutes,
      {
        path: '/auth/role/addRole',
        meta: {
          title: '新增角色',
        },
        component: lazy(() => import('../views/auth/role/AddOrEdit')),
      },
      {
        path: '/auth/role/editRole',
        meta: {
          title: '编辑角色',
        },
        component: lazy(() => import('../views/auth/role/AddOrEdit')),
      },
      {
        path: '/auth/role/roleDetail/:id?',
        meta: {
          title: '详情',
        },
        component: lazy(() => import('../views/auth/role/detail')),
      },
      {
        path: '/auth/user/addUser',
        meta: {
          title: '新增账号',
        },
        component: lazy(() => import('../views/auth/user/AddOrEdit')),
      },
      {
        path: '/auth/user/editUser',
        meta: {
          title: '编辑账号',
        },
        component: lazy(() => import('../views/auth/user/AddOrEdit')),
      },
      {
        path: '/auth/user/checkUser',
        meta: {
          title: '查看账号',
        },
        component: lazy(() => import('../views/auth/user/AddOrEdit')),
      },
      {
        path: '/basic-datas/dict/:id?',
        component: lazy(() => import('@views/Dict/Show')),
        meta: {
          title: '详情',
        },
      },
      {
        path: '/industry/emission-source-dicts/emission-source/:id?',
        component: lazy(
          () => import('@views/industry/EmissionSourceDict/EmissionSource'),
        ),
        meta: {
          title: '新增排放源',
        },
      },
      {
        path: '/error',
        meta: {
          title: '错误页面',
        },
        redirect: '/error/404',
        children: [
          {
            path: '/error/404',
            auth: false,
            component: lazy(() => import('../views/error/404')),
            meta: {
              title: '页面不存在',
            },
          },
          {
            path: '/error/403',
            auth: false,
            component: lazy(() => import('../views/error/403')),
            meta: {
              title: '暂无权限',
            },
          },
        ],
      },
      {
        path: '/*',
        meta: {
          title: '错误页面',
        },
        redirect: '/error/404',
      },
    ],
  },
];

export default routes;
