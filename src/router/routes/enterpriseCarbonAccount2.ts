/*
 * @@description:企业碳核算2.0
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-22 18:16:51
 * @LastEditors: qifeng qifeng@carbonstop.net
 * @LastEditTime: 2022-11-22 18:17:22
 */
import { lazy } from 'react';

import { RouteMaps } from '..';

export const enterpriseCarbonAccount2 = [
  {
    path: RouteMaps.enterpriseCarbonAccount,
    meta: {
      title: '企业碳核算',
    },
    redirect: RouteMaps.accountModelist,
    children: [
      {
        path: RouteMaps.accountModelist,
        meta: {
          title: '核算模型列表',
        },
        component: lazy(
          () => import('@views/enterpriseCarbonAccount2/indexList'),
        ),
        children: [
          {
            path: RouteMaps.enterpriseCarbonAccountAddAccountMode,
            meta: {
              title: '新增核算模型',
            },
            component: lazy(
              () =>
                import('@views/enterpriseCarbonAccount2/accountMode/formPage'),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonAccountEditAccountMode,
            meta: {
              title: '编辑核算模型',
            },
            component: lazy(
              () =>
                import('@views/enterpriseCarbonAccount2/accountMode/formPage'),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonAccountCopyAccountMode,
            meta: {
              title: '复制核算模型',
            },
            component: lazy(
              () =>
                import('@views/enterpriseCarbonAccount2/accountMode/formPage'),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonAccountAccountModeDetail,
            meta: {
              title: '核算模型详情',
            },
            component: lazy(
              () =>
                import(
                  '@views/enterpriseCarbonAccount2/accountMode/modeDetail'
                ),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonAccountAccountEmissionManage,
            meta: {
              title: '排放源分类',
            },
            component: lazy(
              () =>
                import('@views/enterpriseCarbonAccount2/emissionManage/index'),
            ),
            children: [
              {
                path: RouteMaps.enterpriseCarbonAccountAccountSelectEmission,
                meta: {
                  title: '选择排放源',
                },
                component: lazy(
                  () =>
                    import(
                      '@views/enterpriseCarbonAccount2/emissionManage/selectEmission'
                    ),
                ),
              },
              {
                path: RouteMaps.enterpriseCarbonAccountAccountEmissionDetial,
                meta: {
                  title: '排放源详情',
                },
                component: lazy(
                  () =>
                    import(
                      '@views/enterpriseCarbonAccount2/emissionManage/emissionFormPage'
                    ),
                ),
              },
            ],
          },
        ],
      },
      {
        path: RouteMaps.emiisionDicList,
        meta: {
          title: '排放源列表',
        },
        component: lazy(
          () => import('@views/enterpriseCarbonAccount2/indexList'),
        ),
        children: [
          {
            path: RouteMaps.enterpriseCarbonDicAddEmiision,
            meta: {
              title: '新增排放源',
            },
            component: lazy(
              () =>
                import(
                  '@views/enterpriseCarbonAccount2/emissionManage/emissionFormPage'
                ),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonDicEditEmiision,
            meta: {
              title: '编辑排放源',
            },
            component: lazy(
              () =>
                import(
                  '@views/enterpriseCarbonAccount2/emissionManage/emissionFormPage'
                ),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonDicCopyEmiision,
            meta: {
              title: '复制排放源',
            },
            component: lazy(
              () =>
                import(
                  '@views/enterpriseCarbonAccount2/emissionManage/emissionFormPage'
                ),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonDicEmiisionDetail,
            meta: {
              title: '排放源详情',
            },
            component: lazy(
              () =>
                import(
                  '@views/enterpriseCarbonAccount2/emissionManage/emissionFormPage'
                ),
            ),
          },
          {
            path: RouteMaps.enterpriseCarbonDicSelectFactor,
            meta: {
              title: '选择因子',
            },
            component: lazy(
              () =>
                import(
                  '@views/enterpriseCarbonAccount2/emissionManage/selectFactor'
                ),
            ),
          },
        ],
      },
      {
        path: RouteMaps.AIReport,
        component: lazy(() => import('@views/AIReport/AIReport')),
        meta: {
          title: 'AI报告',
        },
        children: [
          {
            path: RouteMaps.AIReportTemplate,
            component: lazy(() => import('@views/AIReport/AIReportTemplate')),
            meta: {
              title: '问卷设置',
            },
          },
        ],
      },
      {
        path: RouteMaps.reductionMeasuresLib,
        component: lazy(
          () => import('@views/enterpriseCarbonAccount2/reductionMeasuresLib'),
        ),
        meta: {
          title: '减排措施库',
        },
      },
      {
        path: RouteMaps.cbam,
        auth: false,
        meta: {
          title: 'CBAM',
        },
        component: lazy(() => import('@views/CBAM/Parameter')),
      },
    ],
  },
];
