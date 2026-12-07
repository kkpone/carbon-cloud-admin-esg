import { LifecycleDatabaseRouteMaps } from './routes/lifecycleDatabase/lifecycleDatabaseEnum';

/*
 * @@description: 路由变量收集
 * @Author: qifeng qifeng@carbonstop.net
 * @Date: 2022-11-04 15:17:09
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2024-06-10 18:55:21
 */
export enum RouteMaps {
  'home' = '/dashborad/intro',
  /** 碳标签 - 申请 */
  'carbonLabelApplyFor' = '/carbonLabel/applyFor',
  /** 碳标签 - 申请 - 新增 */
  'carbonLabelApplyForAdd' = '/carbonLabel/applyFor/add',
  /** 碳标签 - 申请 - 编辑 */
  'carbonLabelApplyForEdit' = '/carbonLabel/applyFor/edit',
  /** 碳标签 - 申请 - 详情 */
  'carbonLabelApplyForDetail' = '/carbonLabel/applyFor/detail',

  /** 碳标签 - 审核 */
  'carbonLabelAudit' = '/carbonLabel/audit',
  /** 碳标签 - 审核 - 详情页面 */
  'carbonLabelAuditDetail' = '/carbonLabel/audit/detail',

  // 因子
  /** 因子概览 */
  'emissionFactorHome' = '/emission-factor/index',
  /** 新增业务方 */
  'emissionFactorBusinessAdd' = '/emission-factor/business/add',
  /** 启用/禁用业务方 */
  'emissionFactorBusinessStatus' = '/emission-factor/business/changeStatus',
  /** 因子审核 */
  'emissionFactorAudit' = '/emission-factor/factorRating/detail',
  /** 因子详情 */
  'emissionFactorDetail' = '/emission-factor/factorRating/rating',
  /** 关联词补充词库 */
  'emissionFactorSearchKeywords' = '/emission-factor/search-keywords',
  /** 黑盒监控召回统计 */
  'emissionFactorSearchRecordRecalls' = '/emission-factor/search-record-recalls',
  /** 黑盒监控召回统计 明细 */
  'emissionFactorSearchRecordRecallsDetail' = '/emission-factor/search-record-recalls/detail/:id',
  /** 因子概览 */
  'factorShow' = '/emission-factor/index',
  /** 因子概览详情 */
  'factorShowDetail' = '/emission-factor/overview/detail',
  /** 产品碳足迹标签因子概览详情 */
  'carbonFootprintFactorOverview' = '/emission-factor/overview/carbonFootprint',
  /** 企业碳核算标签因子概览详情 */
  'enterpriseFactorOverview' = '/emission-factor/overview/enterprise',
  /** 差旅通勤标签因子概览详情 */
  'travelFactorOverview' = '/emission-factor/overview/travel',
  /** 能耗标签因子概览详情 */
  'energyConsumptionFactorOverview' = '/emission-factor/overview/energyConsumption',
  /** 水耗标签因子概览详情 */
  'waterConsumptionFactorOverview' = '/emission-factor/overview/waterConsumption',
  /** 类型消耗标签因子概览详情 */
  'typeConsumptionFactorOverview' = '/emission-factor/overview/typeConsumption',
  /** 白盒监控明细 */
  'factorActionCollectionDetail' = '/emission-factor/action-detail',
  /** 白盒监控明细 关键词统计 */
  'factorActionCollectionDetailSearchWord' = '/emission-factor/action-detail/search-word',
  /** 白盒监控明细 因子统计 */
  'factorActionCollectionDetailFactorStatics' = '/emission-factor/action-detail/factor-statistics',
  /** 白盒效果概览 */
  'factorActionCollectionShow' = '/emission-factor/action-show',
  'myFactors' = '/emission-factor/myemission',

  /** 项目因子 */
  'projectFactor' = '/emission-factor/projectFactor',
  /** 项目因子 - 导入项目 */
  'projectFactorImport' = '/emission-factor/projectFactor/import',
  /** 新增项目 */
  'projectFactorAdd' = '/emission-factor/projectFactor/addOrDetail',
  /** 新增项目 - 导入因子 */
  'projectFactorAddImport' = '/emission-factor/projectFactor/addOrDetail/import',
  /** 编辑项目 - 导入因子 */
  'projectFactorEditImport' = '/emission-factor/projectFactor/addOrDetail/edit/import',

  /** 编辑项目 */
  'projectFactorEdit' = '/emission-factor/projectFactor/addOrDetail/edit',
  /** 编辑项目 - 新增项目因子 */
  'projectFactorEditAddFactor' = '/emission-factor/projectFactor/addOrDetail/edit/addOrDetailFactor',
  /** 编辑项目 - 编辑项目因子 */
  'projectFactorEditEditFactor' = '/emission-factor/projectFactor/addOrDetail/edit/addOrDetailFactor/eidt',

  /** 查看项目 */
  'projectFactorDetail' = '/emission-factor/projectFactor/addOrDetail/detail',
  /** 查看项目 - 查看项目因子 */
  'projectFactorDetailFactor' = '/emission-factor/projectFactor/addOrDetail/detail/addOrDetailFactor/detail',

  /** 新增项目因子 */
  'projectFactorAddFactor' = '/emission-factor/projectFactor/addOrDetail/addOrDetailFactor',
  /** 编辑项目因子 */
  'projectFactorEditFactor' = '/emission-factor/projectFactor/addOrDetail/addOrDetailFactor/eidt',

  'OrganizationFactorRating' = '/emission-factor/factorRating',
  'myFactorsDetail' = '/emission-factor/myemission/detail',
  'myFactorsEdit' = '/emission-factor/myemission/edit',
  'myFactorsAdd' = '/emission-factor/myemission/add',
  'factorLibrary' = '/emission-factor/library',
  'factorExamine' = '/emission-factor/examine',
  /** 核算场景配置 */
  'accountList' = '/emission-factor/account-list',
  'factorExamineDo' = '/emission-factor/examine/examine',
  'factorExamineDetail' = '/emission-factor/examine/detail',
  /** 排放因子审核详情 */
  'auditDetail' = '/emission-factor/examine/auditDetail',
  /** 排放因子审核操作 */
  'auditOpreation' = '/emission-factor/examine/auditOpreation',
  /** 排放因子审核因子详情 */
  'auditDetailFactorDetail' = '/emission-factor/examine/auditDetailFactorDetail' /** 排放因子审核因子详情 */,
  /** 排放因子审核操作因子详情 */
  'auditFactorDetail' = '/emission-factor/examine/auditFactorDetail',

  /** 排放因子复核详情 */
  'reAuditDetail' = '/emission-factor/examine/reAuditDetail',
  /** 排放因子复核操作 */
  'reAuditOpreation' = '/emission-factor/examine/reAuditOpreation',
  /** 排放因子复核因子详情 */
  'reAuditDetailFactorDetail' = '/emission-factor/examine/reAuditDetailFactorDetail',
  /** 排放因子复核操作因子详情 */
  'reAuditOpreationFactorDetail' = '/emission-factor/examine/reAuditOpreationFactorDetail',

  /** 排放因子认证详情 */
  'assessDetail' = '/emission-factor/examine/assessDetail',
  /** 排放因子认证操作 */
  'assessOpreation' = '/emission-factor/examine/assessOpreation',
  /** 排放因子认证因子详情 */
  'assessDetailFactorDetail' = '/emission-factor/examine/assessDetailFactorDetail',
  /** 排放因子认证因子操作 */
  'assessOpreationFactorDetail' = '/emission-factor/examine/assessOpreationFactorDetail',

  /** 排放因子终评详情 */
  'finalAssessmentDetail' = '/emission-factor/examine/finalAssessmentDetail',
  /** 排放因子终评操作 */
  'finalAssessmentOperation' = '/emission-factor/examine/finalAssessmentOperation',
  /** 排放因子终评因子详情 */
  'finalAssessmentDetailFactorDetail' = '/emission-factor/examine/finalAssessmentDetailFactorDetail',
  /** 排放因子终评因子操作 */
  'finalAssessmentOpreationFactorDetail' = '/emission-factor/examine/finalAssessmentOpreationFactorDetail',

  /** 我的因子详情 */
  'emissionsAuditFactorDetail' = '/emission-factor/examine/emissionsAuditFactorDetail',

  /** 排放因子详情 */
  'emissionsFactorDetail' = '/emission-factor/library/emissionsFactorDetail',
  /** 排放因子修改 */
  'emissionsFactorEdit' = '/emission-factor/library/emissionsFactorEdit',

  /** 我的因子详情 */
  'mineFactorDetail' = '/emission-factor/myemission/mineFactorDetail',
  /** 我的因子修改 */
  'mineFactorEdit' = '/emission-factor/myemission/mineFactorEdit',
  /** 新增我的因子 */
  'mineFactorAdd' = '/emission-factor/myemission/mineFactorAdd',
  /** 导入因子来源 */
  'importFactor' = '/emission-factor/myemission/importFactor',

  /** 排放因子详情 */
  'aditEmissionFactorDetail' = '/emission-factor/aditEmissionFactorDetail',
  /** 导入因子来源 */
  'importSource' = '/emission-factor/source/importSource',

  // EmissionMineFactorDetail
  'factorOrganization' = '/emission-factor/organization',
  'factorOrganizationCopy' = '/emission-factor/organization/copy',
  'factorOrganizationDetail' = '/emission-factor/organization/detail',
  'factorBusiness' = '/emission-factor/business',
  'factorOrgConfig' = '/emission-factor/orgConfig',
  'factorSource' = '/emission-factor/source',
  'addFactorSource' = '/emission-factor/source/:id',
  'showFactorSource' = '/emission-factor/source/show/:id',
  'factorLibraryEdit' = '/emission-factor/library/edit',
  'factorLibraryDetail' = '/emission-factor/library/detail',
  'businessFactorEdit' = '/emission-factor/business/edit',
  /** 组织因子配置 - 配置管理 */
  'factorProducts' = '/emission-factor/orgConfig/product-list',
  'factorProductsAdd' = '/emission-factor/orgConfig/product-list/add',
  'factorProductsEdit' = '/emission-factor/orgConfig/product-list/edit',
  'factorProductsDetail' = '/emission-factor/orgConfig/product-list/detail',
  /** 排序配置 */
  'organizationFactorSortConf' = '/emission-factor/orgConfig/sort-conf',
  // 搜索记录
  'factorSearchHistory' = '/emission-factor/searchHistory',
  // 搜索记录
  'factorSearchHistoryNew' = '/emission-factor/searchHistoryNew',
  // 搜索记录详情
  'factorSearchHistoryDetail' = '/emission-factor/searchHistoryNew/detail',
  // 搜索记录
  'SearchRelateWord' = '/emission-factor/SearchRelateWord',
  // 搜索统计
  'factorSearchStatistics' = '/emission-factor/search-statistics',
  // 使用记录
  'factorUseHistory' = '/emission-factor/useHistory',
  // 使用统计
  'factorUseStatistics' = '/emission-factor/use-statistics',

  /** ILCD因子审核 */
  'ilcdFactorReview' = '/emission-factor/ilcd-review',
  /** ILCD因子审核 - 因子详情 */
  'ilcdFactorReviewDetail' = '/emission-factor/ilcd-review/detail',

  // 订单
  'orderExam' = '/basic-admin/orders/exam',
  'orders' = '/basic-admin/orders',
  'ordersDetail' = '/basic-admin/orders/detail',
  'ordersEdit' = '/basic-admin/orders/edit',
  /** Agent 数据统计 */
  'agentStatistics' = '/basic-admin/agent-statistics',
  /** 开票管理 */
  'invoiceManagement' = '/basic-admin/invoiceManagement',
  'invoiceManagementDetail' = '/basic-admin/invoiceManagement/detail/:id',
  // 商品
  'goodsAdd' = '/basic-admin/goods/add',
  'goodsDetail' = '/basic-admin/goods/detail',
  // 服务
  'serviceStart' = '/basic-admin/orga/openService',
  // 商品
  'productDetail' = '/basic-admin/product/detail',
  'productEdit' = '/basic-admin/product/edit',
  // 子产品管理
  'childProductManage' = '/basic-admin/product/:parentProductId',
  // 新增子产品
  'childProductAdd' = '/basic-admin/product/:parentProductId/childProductAdd',
  // 子产品详情
  'childProductInfo' = '/basic-admin/product/:parentProductId/childProductInfo/:childProductId',
  // 编辑子产品
  'childProductEdit' = '/basic-admin/product/:parentProductId/childProductEdit/:childProductId',
  // 组织
  'organizations' = '/basic-admin/orga',
  'organizationDetail' = '/basic-admin/orga/detail',
  // 通知公告
  'notificationAnnouncement' = '/basic-admin/notification',
  // 新增通知公告
  'notificationAdd' = '/basic-admin/notification/add',
  'notificationDetail' = '/basic-admin/notification/detail',
  'notificationEdit' = '/basic-admin/notification/edit',
  /** 基础产品配置 */
  'saasBasicProduct' = '/basic-admin/free-product',
  /** SaaS 多语言配置 */
  'saasLanguage' = '/basic-admin/saas-language',
  'saasLanguageAdd' = '/basic-admin/saas-language/add',
  'saasLanguageEdit' = '/basic-admin/saas-language/edit/:id',
  'saasLanguageShow' = '/basic-admin/saas-language/show/:id',
  // 线索
  'threadDetail' = '/threadManage/threadDetail',
  // 角色详情
  'roleDetail' = '/basic-admin/pre-role/detail',
  // 用户
  'users' = '/basic-admin/user',

  // 低碳咨询库
  // 低碳咨询库列表
  'lowerCarbonPackageList' = '/basic-admin/lowerCarbonPackage/lowerCarbonPackageList',
  // 低碳咨询库新增
  'lowerCarbonPackageAdd' = '/basic-admin/lowerCarbonPackage/lowerCarbonPackageAdd',
  // 低碳咨询库详情
  'lowerCarbonPackageDetail' = '/basic-admin/lowerCarbonPackage/lowerCarbonPackageDetail',
  // 低碳咨询库编辑
  'lowerCarbonPackageEdit' = '/basic-admin/lowerCarbonPackage/lowerCarbonPackageEdit',

  // 咨询来源
  'consultSourceList' = '/basic-admin/consultSource/consultSourceList',
  // 咨询来源转载
  'consultSourceReprint' = '/basic-admin/consultSource/consultSourceReprint',
  // 咨询来源详情
  'consultSourceDetail' = '/basic-admin/consultSource/consultSourceDetail',

  // 碳价库
  'carbonPricePackageList' = '/basic-admin/carbonPricePackage/carbonPricePackageList',
  // 新增碳价库
  'carbonPricePackageAdd' = '/basic-admin/carbonPricePackage/carbonPricePackageAdd',
  // 编辑碳价库
  'carbonPricePackageEdit' = '/basic-admin/carbonPricePackage/carbonPricePackageEdit',

  // 单位换算
  'units' = '/units',
  // 字典
  'dicts' = '/basic-datas/dict',
  'dictsTypes' = '/basic-datas/dict/types',
  'dictsEnums' = '/basic-datas/dict/enums',
  // saas
  'certificatequery' = '/certificatequery',
  'feedBack' = '/basic-admin/feedBack',
  'feedBackDetail' = '/basic-admin/feedBack/show',
  /** 异常查询行为 */
  'abnormalQueryAction' = '/basic-admin/abnormal-querys',
  /** 冻结账户管理 */
  'freezeAccount' = '/basic-admin/freeze-account',
  // 碳账户 --- 场景管理
  'carbonAccountSceneManagement' = '/carbonAccount/sceneManagement',
  'carbonAccountSceneManagementEdit' = '/carbonAccount/sceneManagement/edit',
  'carbonAccountSceneManagementDetail' = '/carbonAccount/sceneManagement/detail',
  // 企业碳核算2.0
  'enterpriseCarbonAccount' = '/enterpriseCarbonAccount',
  // 企业碳核算2=>核算模型列表
  'accountModelist' = '/accountModelist',
  // 企业碳核算2=>核算模型列表=>新增核算模型
  'enterpriseCarbonAccountAddAccountMode' = '/accountModelist/addAccountMode',
  // 企业碳核算2=>核算模型列表=>编辑核算模型
  'enterpriseCarbonAccountEditAccountMode' = '/accountModelist/editAccountMode',
  // 企业碳核算2=>核算模型列表=>复制核算模型
  'enterpriseCarbonAccountCopyAccountMode' = '/accountModelist/copyAccountMode',
  // 企业碳核算2=>核算模型列表=>核算模型详情
  'enterpriseCarbonAccountAccountModeDetail' = '/accountModelist/accountModeDetail',
  // 企业碳核算2=>核算模型列表=>排放源管理
  'enterpriseCarbonAccountAccountEmissionManage' = '/accountModelist/accountEmissionManage',
  // 企业碳核算2=>核算模型列表=>选择排放源
  'enterpriseCarbonAccountAccountSelectEmission' = '/accountModelist/selectAccountEmission',
  // 企业碳核算2=>核算模型列表=>排放源详情
  'enterpriseCarbonAccountAccountEmissionDetial' = '/accountModelist/modelEmissionDetail',

  // 企业碳核算2=>排放源字典列表
  'emiisionDicList' = '/emiisionDicList',
  // 企业碳核算2=>排放源字典列表=>新增排放源
  'enterpriseCarbonDicAddEmiision' = '/enterpriseCarbonAccount/dicAddEmission',
  // 企业碳核算2=>排放源字典列表=>编辑排放源
  'enterpriseCarbonDicEditEmiision' = '/enterpriseCarbonAccount/dicEditEmission',
  // 企业碳核算2=>排放源字典列表=>复制排放源
  'enterpriseCarbonDicCopyEmiision' = '/enterpriseCarbonAccount/dicCopyEmission',
  // 企业碳核算2=>排放源字典列表=>排放源详情
  'enterpriseCarbonDicEmiisionDetail' = '/enterpriseCarbonAccount/dicEmissionDetail',
  // 企业碳核算2=>排放源字典列表=>选择因子
  'enterpriseCarbonDicSelectFactor' = '/enterpriseCarbonAccount/dicSelectFactor',
  'cbam' = '/cbam',
  'carbonAgentExpertReview' = '/carbonAgent/expertReview',
  'carbonAgentEnterpriseExpertReview' = '/carbonAgent/enterpriseExpertReview',
  'carbonAgentFeedback' = '/carbonAgent/feedback',
  'carbonAgentIssueFeedback' = '/carbonAgent/issueFeedback',
  'carbonAgentCertificateReview' = '/carbonAgent/certificateReview',
  'carbonAgentCertificateReviewDetail' = '/carbonAgent/certificateReview/detail/:applicationId',
  'carbonAgentChannel' = '/carbonAgent/channel',
  'carbonAgentCcdbAccess' = '/carbonAgent/ccdbAccess',
  'carbonAgentInvite' = '/carbonAgent/invite',
  'carbonAgentChannelAllDashboard' = '/carbonAgent/channel/dashboard/all',
  'carbonAgentChannelDashboard' = '/carbonAgent/channel/dashboard/:channelId',
  'carbonAgentChannelPublicDashboard' = '/channel-dashboard/share/:accessToken',
  'carbonAgentExpertReviewDetail' = '/carbonAgent/expertReview/detail/:reviewId',
  'carbonAgentEnterpriseExpertReviewDetail' = '/carbonAgent/enterpriseExpertReview/detail/:reviewId',
  'carbonAgentIssueFeedbackDetail' = '/carbonAgent/issueFeedback/detail/:feedbackNo',
  'carbonAIStatistics' = '/carbonAI/statistics',
  'AIReport' = '/AIReport',
  'AIReportTemplate' = '/AIReport/:id',
  'reductionMeasuresLib' = '/reductionMeasuresLib',
  // 产品碳足迹
  /** 系统模型 */
  'carbonFootprintSystem' = '/carbonFootprint3/systemModel',
  /** 系统模型 - 新增 */
  'carbonFootprintSystemAdd' = '/carbonFootprint3/systemModel/add',
  /** 系统模型 - 详情 */
  'carbonFootprintSystemDetail' = '/carbonFootprint3/systemModel/detail',

  // 组织模型
  'carbonFootprintOrganization' = '/carbonFootprint3/organizationModel',
  // 组织模型 - 复制模型
  'carbonFootprintOrganizationCopy' = '/carbonFootprint3/organizationModel/copy',

  // 排放源库
  'carbonFootprintEmissionLib' = '/carbonFootprint3/emissionLib',
  // 过程库
  'carbonFootprintProcessLib' = '/carbonFootprint3/processLib',
  // 过程库
  'carbonFootprintProcessLibDetail' = '/carbonFootprint3/processLib/detail',

  'ESG' = '/ESG',
  'ESGFrameworkLib' = '/ESG/frameworkLib',
  'ESGFrameworkVersion' = '/ESG/framework/:id/versions',
  'ESGFrameworkIndicator' = '/ESG/framework/indicator/:id',
  'ESGFrameworkVersionIndicator' = '/ESG/framework/:id/version/:versionId/indicators',
  'ESGIndicatorLib' = '/ESG/indicatorLib',
  'ESGIndicatorAdd' = '/ESG/indicator/add',
  'ESGIndicatorEdit' = '/ESG/indicator/:id',

  // 辉哥大脑 PPT 相关
  'pptHome' = '/ppt/Home',
  'pptCollect' = '/ppt/Collect',
  'pptUpload' = '/ppt/Upload',
  'pptApplicationAudit' = '/ppt/ApplicationAudit',
  'pptDownloadAudit' = '/ppt/DownloadAudit',
  'pptMyDownloadApplication' = '/ppt/MyDownloadApplication',
}

export const virtualLinkTransform = (
  virtualLink: RouteMaps | LifecycleDatabaseRouteMaps,
  replaces: string[],
  news: (string | number | undefined)[],
) => {
  let res: string = virtualLink;
  replaces.forEach((key, index) => {
    // @ts-ignore
    res = res.replace(key, news[index] ?? '');
  });

  // 移除链接末尾多余的 /
  while (res.endsWith('/')) {
    res = res.slice(0, -1);
  }

  return res;
};
