/*
 * @@description: 因子路由
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-18 17:16:41
 * @LastEditors: 李星辰 xingchen@carbonstop.net
 * @LastEditTime: 2023-02-21 18:16:32
 */
import { lazy } from 'react';

import { RouteMaps } from '..';
import { Routes } from '../config';

/** 因子路由 */
export const factorRoute: Routes[] = [
  {
    path: '/emission-factor',
    meta: {
      title: '排放因子',
    },
    children: [
      {
        path: RouteMaps.emissionFactorSearchKeywords,
        component: lazy(() => import('@views/emission/SearchKeyworlds')),
        meta: {
          title: '关联词补充词库',
        },
      },
      {
        path: RouteMaps.emissionFactorSearchRecordRecalls,
        component: lazy(() => import('@views/emission/SearchRecordRecalls')),
        meta: {
          title: '黑盒监控统计',
        },
        children: [
          {
            path: RouteMaps.emissionFactorSearchRecordRecallsDetail,
            component: lazy(
              () => import('@views/emission/SearchRecordRecalls/Detail'),
            ),
            meta: {
              title: '黑盒监控统计明细',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorActionCollectionShow,
        component: lazy(
          () => import('@views/emission/FactorActionCollectionShow'),
        ),
        meta: {
          title: '白盒效果概览',
        },
      },
      {
        path: RouteMaps.factorActionCollectionDetail,
        component: lazy(
          () => import('@views/emission/FactorActionCollectionDetail'),
        ),
        meta: {
          title: '白盒监控明细',
        },
        children: [
          {
            path: RouteMaps.factorActionCollectionDetailSearchWord,
            component: lazy(
              () =>
                import(
                  '@views/emission/FactorActionCollectionDetail/FactorSearchWords'
                ),
            ),
            meta: {
              title: '搜索词统计',
            },
          },
          {
            path: RouteMaps.factorActionCollectionDetailFactorStatics,
            component: lazy(
              () =>
                import(
                  '@views/emission/FactorActionCollectionDetail/FactorStatics'
                ),
            ),
            meta: {
              title: '因子统计',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorShow,
        component: lazy(() => import('@views/emission/index')),
        meta: {
          title: '因子概览',
        },
        children: [
          {
            path: RouteMaps.factorShowDetail,
            component: lazy(
              () => import('@/views/emission/overview/detail/index'),
            ),
            meta: {
              title: '因子概览详情',
            },
          },
          {
            path: RouteMaps.carbonFootprintFactorOverview,
            component: lazy(
              () => import('@/views/emission/overview/carbonFootprint'),
            ),
            meta: {
              title: '产品碳足迹详情',
            },
          },
          {
            path: RouteMaps.enterpriseFactorOverview,
            component: lazy(
              () => import('@/views/emission/overview/enterprise'),
            ),
            meta: {
              title: '企业碳核算详情',
            },
          },
          {
            path: RouteMaps.travelFactorOverview,
            component: lazy(() => import('@/views/emission/overview/travel')),
            meta: {
              title: '差旅通勤详情',
            },
          },
          {
            path: RouteMaps.energyConsumptionFactorOverview,
            component: lazy(
              () => import('@/views/emission/overview/energyConsumption'),
            ),
            meta: {
              title: '能耗详情',
            },
          },
          {
            path: RouteMaps.waterConsumptionFactorOverview,
            component: lazy(
              () => import('@/views/emission/overview/waterConsumption'),
            ),
            meta: {
              title: '水耗详情',
            },
          },
          {
            path: RouteMaps.typeConsumptionFactorOverview,
            component: lazy(
              () => import('@/views/emission/overview/typeConsumption'),
            ),
            meta: {
              title: '排放源类型详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorSource,
        component: lazy(() => import('@views/emission/source')),
        meta: {
          title: '因子来源管理',
        },
        children: [
          {
            path: RouteMaps.importSource,
            component: lazy(() => import('@views/emission/source/import')),
            meta: {
              title: '导入来源',
            },
          },
          {
            path: RouteMaps.addFactorSource,
            component: lazy(() => import('@views/emission/source/show')),
            meta: {
              title: '新增因子来源',
            },
          },
          {
            path: RouteMaps.showFactorSource,
            component: lazy(() => import('@views/emission/source/show')),
            meta: {
              title: '因子来源',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorLibrary,
        component: lazy(() => import('@views/emission/library/newLibrary')),
        meta: {
          title: '排放因子库',
        },
        children: [
          {
            path: RouteMaps.emissionsFactorDetail,
            component: lazy(
              () =>
                import(
                  '@views/emission/EmissionMineFactorDetail/LibraryFactorDetail'
                ),
            ),
            meta: {
              title: '排放因子详情',
            },
          },
          {
            path: RouteMaps.emissionsFactorEdit,
            component: lazy(
              () =>
                import(
                  '@views/emission/EmissionMineFactorDetail/LibraryFactorDetail'
                ),
            ),
            meta: {
              title: '排放因子详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.accountList,
        component: lazy(() => import('@views/emission/accountList')),
        meta: {
          title: '核算场景配置',
        },
      },
      {
        path: RouteMaps.projectFactor,
        component: lazy(() => import('@views/emission/ProjectFactor')),
        meta: {
          title: '项目因子库',
        },
        children: [
          {
            path: RouteMaps.projectFactorImport,
            component: lazy(
              () =>
                import('@/views/emission/ProjectFactor/importProject/import'),
            ),
            meta: {
              title: '导入项目',
            },
          },
          {
            path: RouteMaps.projectFactorAdd,
            component: lazy(
              () => import('@/views/emission/ProjectFactor/AddOrDetail'),
            ),
            meta: {
              title: '新增项目',
            },
            children: [
              {
                path: RouteMaps.projectFactorAddFactor,
                component: lazy(
                  () => import('@/views/emission/ProjectFactor/AddFactor'),
                ),
                meta: {
                  title: '新增因子',
                },
              },
              {
                path: RouteMaps.projectFactorEditFactor,
                component: lazy(
                  () => import('@/views/emission/ProjectFactor/AddFactor'),
                ),
                meta: {
                  title: '编辑因子',
                },
              },
              {
                path: RouteMaps.projectFactorAddImport,
                component: lazy(
                  () =>
                    import(
                      '@/views/emission/ProjectFactor/importFactor/import'
                    ),
                ),
                meta: {
                  title: '导入因子',
                },
              },
              //
            ],
          },
          {
            path: RouteMaps.projectFactorEdit,
            component: lazy(
              () => import('@/views/emission/ProjectFactor/AddOrDetail'),
            ),
            meta: {
              title: '编辑项目',
            },
            children: [
              {
                path: RouteMaps.projectFactorEditAddFactor,
                component: lazy(
                  () => import('@/views/emission/ProjectFactor/AddFactor'),
                ),
                meta: {
                  title: '新增因子',
                },
              },
              {
                path: RouteMaps.projectFactorEditEditFactor,
                component: lazy(
                  () => import('@/views/emission/ProjectFactor/AddFactor'),
                ),
                meta: {
                  title: '编辑因子',
                },
              },
              {
                path: RouteMaps.projectFactorEditImport,
                component: lazy(
                  () =>
                    import(
                      '@/views/emission/ProjectFactor/importFactor/import'
                    ),
                ),
                meta: {
                  title: '导入因子',
                },
              },
            ],
          },
          {
            path: RouteMaps.projectFactorDetail,
            component: lazy(
              () => import('@/views/emission/ProjectFactor/AddOrDetail'),
            ),
            meta: {
              title: '查看项目',
            },
            children: [
              {
                path: RouteMaps.projectFactorDetailFactor,
                component: lazy(
                  () => import('@/views/emission/ProjectFactor/AddFactor'),
                ),
                meta: {
                  title: '查看因子',
                },
              },
            ],
          },
        ],
      },
      {
        path: RouteMaps.myFactors,
        component: lazy(() => import('@views/emission/library')),
        meta: {
          title: '我的排放因子',
        },
        children: [
          // {
          //   path: RouteMaps.myFactorsAdd,
          //   component: lazy(() => import('@views/emission/library/Show/index')),
          //   meta: {
          //     title: '新增因子',
          //   },
          // },
          // {
          //   path: RouteMaps.myFactorsDetail,
          //   component: lazy(() => import('@views/emission/library/Show/index')),
          //   meta: {
          //     title: '我的排放因子详情',
          //   },
          // },
          // {
          //   path: RouteMaps.myFactorsEdit,
          //   component: lazy(() => import('@views/emission/library/Show/index')),
          //   meta: {
          //     title: '修改我的排放因子',
          //   },
          // },

          {
            path: RouteMaps.mineFactorAdd,
            component: lazy(
              () => import('@views/emission/EmissionMineFactorDetail/index'),
            ),
            meta: {
              title: '新增因子',
            },
          },

          {
            path: RouteMaps.mineFactorDetail,
            component: lazy(
              () => import('@views/emission/EmissionMineFactorDetail/index'),
            ),
            meta: {
              title: '我的排放因子详情',
            },
          },
          {
            path: RouteMaps.mineFactorEdit,
            component: lazy(
              () => import('@views/emission/EmissionMineFactorDetail/index'),
            ),
            meta: {
              title: '修改我的排放因子',
            },
          },
          {
            path: RouteMaps.emissionsAuditFactorDetail,
            component: lazy(
              () => import('@views/emission/EmissionMineFactorDetail/index'),
            ),
            meta: {
              title: '排放因子详情',
            },
          },
          {
            path: RouteMaps.importFactor,
            component: lazy(
              () => import('@views/emission/EmissionMineFactorDetail/import'),
            ),
            meta: {
              title: '导入因子',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorExamine,
        component: lazy(() => import('@views/emission/library')),
        meta: {
          title: '排放因子审核',
        },
        children: [
          {
            path: RouteMaps.factorExamineDo,
            component: lazy(() => import('@views/emission/library/Show/index')),
            meta: {
              title: '审核排放因子',
            },
          },
          {
            path: RouteMaps.factorExamineDetail,
            component: lazy(() => import('@views/emission/library/Show/index')),
            meta: {
              title: '排放因子审核详情',
            },
          },
          {
            path: RouteMaps.auditDetail,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '审核详情',
            },
            children: [
              {
                path: RouteMaps.auditDetailFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.auditOpreation,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '审核操作',
            },
            children: [
              {
                path: RouteMaps.auditFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.reAuditDetail,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '复核详情',
            },
            children: [
              {
                path: RouteMaps.reAuditDetailFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.reAuditOpreation,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '复核操作',
            },
            children: [
              {
                path: RouteMaps.reAuditOpreationFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.assessDetail,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '评估详情',
            },
            children: [
              {
                path: RouteMaps.assessDetailFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.assessOpreation,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '评估操作',
            },
            children: [
              {
                path: RouteMaps.assessOpreationFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.finalAssessmentDetail,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '终评详情',
            },
            children: [
              {
                path: RouteMaps.finalAssessmentDetailFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.finalAssessmentOperation,
            component: lazy(
              () => import('@views/emission/FactorAuditDetail/index'),
            ),
            meta: {
              title: '终评操作',
            },
            children: [
              {
                path: RouteMaps.finalAssessmentOpreationFactorDetail,
                component: lazy(
                  () =>
                    import('@views/emission/EmissionMineFactorDetail/index'),
                ),
                meta: {
                  title: '因子详情',
                },
              },
            ],
          },
          {
            path: RouteMaps.aditEmissionFactorDetail,
            component: lazy(
              () => import('@views/emission/EmissionMineFactorDetail/index'),
            ),
            meta: {
              title: '排放因子详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorOrganization,
        component: lazy(() => import('@views/emission/library')),
        meta: {
          title: '组织排放因子',
        },
        children: [
          {
            path: RouteMaps.factorOrganizationDetail,
            component: lazy(() => import('@views/emission/library/Show/index')),
            meta: {
              title: '组织排放因子详情',
            },
          },
          {
            path: RouteMaps.factorOrganizationCopy,
            component: lazy(
              () => import('@views/emission/CopyCompanyFactor/index'),
            ),
            meta: {
              title: '复制排放因子',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorOrgConfig,
        component: lazy(
          () => import('@/views/emission/OrganizationFactorConf'),
        ),
        meta: {
          title: '组织因子配置',
        },
        children: [
          {
            path: RouteMaps.organizationFactorSortConf,
            component: lazy(
              () => import('@views/emission/OrganizationFactorConf/SortConf'),
            ),
            meta: {
              title: '排序配置',
            },
          },
          {
            path: RouteMaps.factorProducts,
            // component: lazy(() => import('@views/emission/library')),
            component: lazy(
              () => import('@views/emission/OrganizationFactorConf/Products'),
            ),
            meta: {
              title: '产品列表',
            },
            children: [
              {
                path: RouteMaps.factorProductsAdd,
                component: lazy(
                  () => import('@views/emission/library/businessDetail'),
                ),
                meta: {
                  title: '新增产品配置',
                },
              },
              {
                path: RouteMaps.factorProductsEdit,
                component: lazy(
                  () => import('@views/emission/library/businessDetail'),
                ),
                meta: {
                  title: '修改产品配置',
                },
              },
              {
                path: RouteMaps.factorProductsDetail,
                component: lazy(
                  () => import('@views/emission/library/businessDetail'),
                ),
                meta: {
                  title: '产品配置详情',
                },
              },
            ],
          },
        ],
      },
      {
        path: RouteMaps.factorSearchHistory,
        component: lazy(() => import('@views/emission/SearchRecord')),
        meta: {
          title: '排放因子搜索记录',
        },
        children: [
          {
            path: RouteMaps.factorSearchStatistics,
            component: lazy(
              () => import('@views/emission/SearchRecordStatics'),
            ),
            meta: {
              title: '搜索统计',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorSearchHistoryNew,
        component: lazy(() => import('@views/emission/SearchRecordNew')),
        meta: {
          title: '排放因子搜索埋点记录',
        },
        children: [
          {
            path: RouteMaps.factorSearchHistoryDetail,
            component: lazy(() => import('@views/emission/SearchRecordDetail')),
            meta: {
              title: '搜索详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.SearchRelateWord,
        component: lazy(() => import('@views/emission/SearchRelatedWord')),
        meta: {
          title: '搜索词关联',
        },
      },
      {
        path: RouteMaps.factorUseHistory,
        component: lazy(() => import('@views/emission/factorUseHistory')),
        meta: {
          title: '排放因子使用记录',
        },
        children: [
          {
            path: RouteMaps.factorUseStatistics,
            component: lazy(() => import('@views/emission/FactorUseStatics')),
            meta: {
              title: '使用统计',
            },
          },
        ],
      },
      {
        path: RouteMaps.factorBusiness,
        component: lazy(() => import('@views/emission/library')),
        meta: {
          title: '排放因子业务方',
        },
        children: [
          {
            path: RouteMaps.emissionFactorBusinessAdd,
            component: lazy(
              () => import('@views/emission/library/businessDetail/index'),
            ),
            meta: {
              title: '新增业务方',
            },
          },
          {
            path: RouteMaps.businessFactorEdit,
            component: lazy(
              () => import('@views/emission/library/businessDetail/index'),
            ),
            meta: {
              title: '修改业务方',
            },
          },
          {
            path: RouteMaps.emissionFactorBusinessStatus,
            component: lazy(() => import('@views/Dict')),
            meta: {
              title: '启用/禁用业务方',
            },
          },
        ],
      },
      {
        path: RouteMaps.OrganizationFactorRating,
        component: lazy(() => import('@views/emission/library')),
        meta: {
          title: '组织因子审核',
        },
        children: [
          {
            path: RouteMaps.emissionFactorAudit,
            component: lazy(
              () => import('@views/emission/library/Show/rating'),
            ),
            meta: {
              title: '因子审核',
            },
          },
          {
            path: RouteMaps.emissionFactorDetail,
            component: lazy(
              () => import('@views/emission/library/Show/rating'),
            ),
            meta: {
              title: '因子详情',
            },
          },
        ],
      },
      {
        path: RouteMaps.ilcdFactorReview,
        component: lazy(() => import('@views/emission/ILCDFactorReview')),
        meta: {
          title: 'ILCD因子审核',
        },
        children: [
          {
            path: RouteMaps.ilcdFactorReviewDetail,
            component: lazy(
              () => import('@/views/emission/ILCDFactorReview/Info'),
            ),
            meta: {
              title: '因子详情',
            },
          },
        ],
      },
    ],
  },
];
