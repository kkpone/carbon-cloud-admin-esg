import I18N from '@src/lang/I18N';
import { lazy } from 'react';

import { RouteMaps } from '..';
import { Routes } from '../config';

export const carbonAgentRoute: Routes[] = [
  {
    path: '/carbonAgent',
    meta: {
      title: '碳云 AI agent',
    },
    redirect: RouteMaps.carbonAgentExpertReview,
    children: [
      {
        path: '/carbonAgent/competition',
        component: lazy(() => import('@views/carbonAgent/Competition')),
        meta: { title: I18N.carbonCompetition.title },
      },
      {
        path: '/carbonAgent/ccdbUpdateNotice',
        component: lazy(() => import('@views/carbonAgent/CcdbUpdateNotice')),
        meta: { title: '因子更新通知' },
      },
      {
        path: RouteMaps.carbonAgentExpertReview,
        component: lazy(() => import('@views/carbonAgent/ExpertReview')),
        meta: {
          title: '产品碳专家复核',
        },
      },
      {
        path: RouteMaps.carbonAgentEnterpriseExpertReview,
        component: lazy(
          () => import('@views/carbonAgent/EnterpriseExpertReview'),
        ),
        meta: {
          title: '企业碳专家复核',
        },
      },
      {
        path: RouteMaps.carbonAgentFeedback,
        component: lazy(() => import('@views/carbonAgent/FeedbackStatistics')),
        meta: {
          title: 'Agent反馈统计',
        },
      },
      {
        path: RouteMaps.carbonAgentIssueFeedback,
        component: lazy(() => import('@views/carbonAgent/IssueFeedback')),
        meta: {
          title: '问题反馈管理',
        },
      },
      {
        path: RouteMaps.carbonAgentCertificateReview,
        component: lazy(() => import('@views/carbonAgent/CertificateReview')),
        meta: {
          title: '证书审核',
        },
      },
      {
        path: RouteMaps.carbonAgentChannel,
        component: lazy(() => import('@views/carbonAgent/AgentChannel')),
        meta: {
          title: '三方渠道',
        },
      },
      {
        path: RouteMaps.carbonAgentCcdbAccess,
        component: lazy(() => import('@views/carbonAgent/CcdbAccess')),
        meta: {
          title: 'CCDB 接入治理',
        },
      },
      {
        path: RouteMaps.carbonAgentInvite,
        component: lazy(() => import('@views/carbonAgent/AgentInvite')),
        meta: {
          title: '好友邀请数据',
        },
      },
      {
        path: RouteMaps.carbonAgentChannelAllDashboard,
        component: lazy(
          () =>
            import('@views/carbonAgent/AgentChannel/Dashboard/AllDashboard'),
        ),
        meta: {
          title: '全渠道数据看板',
        },
      },
      {
        path: RouteMaps.carbonAgentChannelDashboard,
        component: lazy(
          () => import('@views/carbonAgent/AgentChannel/Dashboard'),
        ),
        meta: {
          title: '渠道数据看板',
        },
      },
      {
        path: RouteMaps.carbonAgentExpertReviewDetail,
        component: lazy(() => import('@views/carbonAgent/ExpertReview/Detail')),
        meta: {
          title: '复核任务详情',
        },
      },
      {
        path: RouteMaps.carbonAgentEnterpriseExpertReviewDetail,
        component: lazy(
          () => import('@views/carbonAgent/EnterpriseExpertReview/Detail'),
        ),
        meta: {
          title: '企业碳复核任务详情',
        },
      },
      {
        path: RouteMaps.carbonAgentIssueFeedbackDetail,
        component: lazy(
          () => import('@views/carbonAgent/IssueFeedback/Detail'),
        ),
        meta: {
          title: '反馈详情',
        },
      },
      {
        path: RouteMaps.carbonAgentCertificateReviewDetail,
        component: lazy(
          () => import('@views/carbonAgent/CertificateReview/Detail'),
        ),
        meta: {
          title: '证书审核详情',
        },
      },
    ],
  },
];
