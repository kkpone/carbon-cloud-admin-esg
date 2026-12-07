/** 初审状态枚举：与后端 reviewStatus 字段对应 */
export enum AuditStatus {
  /** 待审核 */
  PENDING = 0,
  /** 初审通过 */
  PASSED = 1,
  /** 初审不通过 */
  REJECTED = 2,
}

/** 复审状态枚举：与后端 reviewStatus 字段对应 */
export enum ReviewStatus {
  /** 初审通过（待复审） */
  PENDING = 1,
  /** 复审通过 */
  PASSED = 3,
  /** 复审不通过 */
  REJECTED = 4,
}

/** 初审/复审列表分页请求参数（两个接口共用此结构） */
export interface IlcdReviewRequest {
  /** 页码 */
  pageNum: number;
  /** 每页条数 */
  pageSize: number;
  /** 提交编号 */
  submitNo?: string;
  /** 因子名称 */
  factorName?: string;
  /** 审核状态：0-待审核，1-初审通过，2-初审不通过，3-复审通过，4-复审不通过 */
  reviewStatus?: number;
  /** 提交单位 */
  submitUnit?: string;
  [property: string]: any;
}

/** 初审列表数据项（对应后端 IlcdReview） */
export interface IlcdReview {
  /** id */
  id?: number;
  /** 提交编号 */
  submitNo?: string;
  /** 提交单位 */
  submitUnit?: string;
  /** 因子 uuid */
  factorUuid?: string;
  /** 因子名称 */
  factorName?: string;
  /** 因子 id */
  factorId?: number;
  /** 地理位置 */
  geographicLocation?: string;
  /** 提交时间 */
  submitTime?: string;
  /** 审核状态：0-待审核，1-初审通过，2-初审不通过，3-复审通过，4-复审不通过 */
  reviewStatus?: number;
  /** 审核状态名称 */
  reviewStatusName?: string;
  /** 初审审核说明 */
  firstReviewRemark?: string;
  /** 初审审核人 */
  firstReviewer?: string;
  /** 初审审核时间 */
  firstReviewTime?: string;
  /** 复审审核说明 */
  secondReviewRemark?: string;
  /** 复审审核人 */
  secondReviewer?: string;
  /** 复审审核时间 */
  secondReviewTime?: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 删除标记 */
  delFlag?: number;
  /**
   * 数据是否已填写完整：列表场景 0 未填完全不可勾选、1 可勾选；审核详情中为 1 时点击审核可直接打开审核弹窗，否则先走完整性校验接口。
   */
  isComplete?: number;
  [property: string]: any;
}

/** 通用分页数据层 */
export interface IPage<T = any> {
  /** 数据列表 */
  list?: T[];
  /** 总记录数 */
  total?: number;
  /** 当前页码 */
  pageNum?: number;
  /** 每页条数 */
  pageSize?: number;
  [property: string]: any;
}

/** 通用接口响应结构 */
export interface ApiResponse<T = any> {
  /** 结果码 */
  code?: number;
  /** 返回信息 */
  msg?: string;
  data?: T;
  [property: string]: any;
}

/** 初审/复审列表分页响应类型别名（向后兼容） */
export type IlcdReviewPageResponse = ApiResponse<IPage<IlcdReview>>;

/**
 * CCDB详情（基本信息以及建模与验证）
 */
export interface CcdbFactorMaster {
  /** 数据集边界，上限100字 */
  systemBoundary?: string;
  /** 活动过程开始边界，上限200字 */
  includedActivitiesStart?: string;
  /** 活动过程结束边界，上限200字 */
  includedActivitiesEnd?: string;

  /**
   * 数据集的使用和访问限制条件
   */
  accessRestrictions?: string;
  /**
   * 因子是否启用: 0 禁用 1 启用
   */
  activeStatus?: string;
  /**
   * 年度产量或供应量-数据集所代表的物品或过程在该区域的年产量/供需量（用于判断数据的代表性）。
   */
  annualSupplyOrProductionVolume?: string;
  /**
   * Boss里的适用年份起止时间
   */
  applyYear?: string;
  /**
   * Boss里的适用年份结束时间
   */
  applyYearEnd?: string;
  /**
   * Boss里的地区
   */
  area?: string;
  /**
   * 审核时间
   */
  auditTime?: Date;
  /**
   * 暂时保留这个字段。因子库的管理流程明确后，再调整本字段。
   */
  auditUser?: string;
  /**
   * Boss系统ID
   */
  bossId?: number;
  /**
   * 产品边界：字典 使用生命周期阶段
   */
  boundary?: string;
  /**
   * Boss里的行业
   */
  business?: string;
  /**
   * 分类, 逗号分隔的多值(需要看下是作为三级分类还是1-3级存在一起)
   */
  classification?: string;
  /**
   * 二氧化碳当量单位
   */
  co2eUnit?: string;
  /**
   * 冗余存储最常用的二氧化碳当量。将原有的数量+单位拆分成了4个，提供最大的自由度。需要评估是否有必要。也可以选择在因子入库的时候统一换算。
   */
  co2eValue?: string;
  /**
   * 数据集委托方的联系信息ID
   */
  commissionerContactId?: string;
  /**
   * 各环境主题的流项覆盖度
   */
  completenessFlowsPerTopic?: string;
  /**
   * 其他问题领域的覆盖说明
   */
  completenessOtherFields?: string;
  /**
   * 产品模型的流项完整性
   */
  completenessProductModel?: string;
  /**
   * 合规信息
   */
  complianceInfo?: string;
  /**
   * 原始数据集来源（如果为格式转换所得）
   */
  convertedFrom?: string;
  /**
   * Boss里的发布国家/组织
   */
  countries?: string;
  /**
   * 这条数据库记录的创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 这条数据库记录的创建时间
   */
  createTime?: Date;
  cvalue?: string;
  /**
   * 数据库名称
   */
  databaseName?: string;
  /**
   * 来源数据库uuid
   */
  databaseUuid?: string;
  /**
   * 数据采集时间-数据是在哪一段时间采集的（注意不是出版时间），用于判断数据的新鲜度和有效性。
   */
  dataCollectionPeriod?: string;
  /**
   * 数据截断与完整性原则-说明生命周期清单是否有系统性排除项，比如不含基础设施、忽略冷却水、忽略辅料等。
   */
  dataCutoffNCompletenessPrinciples?: string;
  /**
   * 数据录入人员或组织的联系信息ID
   */
  dataEntryContactId?: string;
  /**
   * 数据录入人员或组织的联系信息ID
   */
  dataEntryContactIdName?: string;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 数据处理方法报告-引用具体的数据处理方法报告，说明上述所有“原则类字段”的详细来源。可引用报告、数据库方法学文档等。
   */
  dataHandlingReport?: string;
  /**
   * 数据处理方法报告-引用具体的数据处理方法报告，说明上述所有“原则类字段”的详细来源。可引用报告、数据库方法学文档等。
   */
  dataHandlingReportName?: string;
  /**
   * 数据选取与整合原则
   */
  dataSelectionNCombinationPrinciples?: string;
  /**
   * 数据集使用的ILCD格式及扩展命名空间
   */
  datasetFormat?: string;
  /**
   * 数据集分片key
   */
  datasetSharding?: string;
  /**
   * 数据集的版本号（主版本号.次版本号.内部编号）
   */
  datasetVersion?: string;
  /**
   *
   * 数据处理引用的文件-本字段用于记录构建本数据集时实际使用的数据来源，包括原始调查、文献、操作记录、数据库、问卷、现场监测等。对于参数化数据集，还应包括数学模型中使用的相关数据来源。对于复用其他数据库的数据，也应明确说明原始来源以保障透明性。
   */
  dataSourcesUsed?: string;
  /**
   *
   * 数据处理引用的文件-本字段用于记录构建本数据集时实际使用的数据来源，包括原始调查、文献、操作记录、数据库、问卷、现场监测等。对于参数化数据集，还应包括数学模型中使用的相关数据来源。对于复用其他数据库的数据，也应明确说明原始来源以保障透明性。
   */
  dataSourcesUsedName?: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceType?: number;
  /**
   * 数据处理与外推原则
   */
  dataTreatmentNExtrapolationsPrinciples?: string;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 因子删除状态: 0 可用 1 删除
   */
  delFlag?: string;
  /**
   * Boss里的场景描述
   */
  description?: string;
  /**
   * 地理信息详细描述
   */
  descriptionOfRestrictions?: string;
  /**
   * 数据截断与完整性偏离说明-若在该数据集中偏离了上述排除/完整性原则，应在此说明；否则填“none”。
   */
  deviationsFromCutoffNCompletenessPrinciples?: string;
  /**
   * 生命周期清单建模方法路径的偏离说明与补充解释
   */
  deviationsFromLciMethodApproaches?: string;
  /**
   * 生命周期清单方法原则的偏离说明
   */
  deviationsFromLciMethodPrinciple?: string;
  /**
   * 对建模常数的偏离与解释
   */
  deviationsFromModellingConstants?: string;
  /**
   * 数据选取与整合偏离说明-若实际建模中没有遵循原定选择或组合原则，如数据临时用其他来源替代，应在这里说明。否则填“none”。
   */
  deviationsFromSelectionNCombinationPrinciples?: string;
  /**
   * 数据处理与外推偏离说明-若有数据跨地区使用、外推方式变化，应在此解释，如“原始数据为法国，现用于德国”，否则填“none”。
   */
  deviationsFromTreatmentNExtrapolationPrinciples?: string;
  /**
   * 来源文献类型
   */
  documentType?: string;
  /**
   * 卷（期）或版次
   */
  edition?: string;
  /**
   * 电子文献的载体类型
   */
  edocumentType?: string;
  /**
   * Boss里的排放因子名称 英文
   */
  englishName?: string;
  /**
   * 具有该数据集专属访问权限的组织或人员联系信息
   */
  exclusiveAccessContactId?: string;
  /**
   * 具有该数据集专属访问权限的组织或人员联系信息
   */
  exclusiveAccessContactIdName?: string;
  /**
   * 官网的行业下分类
   */
  factorClassify?: string;
  /**
   * 官网对因子有一套单独的行业分类，包括是否加密，要留资才能看。
   */
  factorIndustry?: string;
  /**
   * 因子输入输出
   */
  factorInputOutputList?: CcdbFactorInputOutput[];
  /**
   * LCIA结果
   */
  factorLciaResultList?: IlcdLciaResultResp[];
  /**
   * Boss里的因子级别
   */
  factorLevel?: string;
  /**
   * Boss里的记录因子ID
   */
  factorMarkId?: number;
  /**
   * 因子名称(关联产品)
   */
  factorName?: string;
  /**
   * 因子名称-拼接
   */
  factorNameMany?: string;
  /**
   * 换个名字：1 公开 2 自研
   */
  factorOpen?: string;
  /**
   * Boss里的因子类型 1 普通因子 2 Ecoinvent因子
   */
  factorPattern?: string;
  /**
   * 咨询因子ID
   */
  factorSourceId?: string;
  /**
   * 咨询因子ID-原始值
   */
  factorSourceIdInit?: string;
  /**
   * 因子类型-字典 1 数值类 2 公式类
   */
  factorType?: string;
  /**
   * 一级分类（简体中文）
   */
  firstClassify?: string;
  /**
   * Boss里的选择公式
   */
  formula?: string;
  /**
   *
   * 定量技术说明-用技术术语进一步定量说明该产品、服务或过程的信息，例如：单位产品中的有效成分含量、能量含量等（如适用）。多个信息使用逗号分隔。（注：非定性相关的流属性，如CAS编号、同义词、化学式等，仅在“流数据集（Flow
   * data set）”中记录。）
   */
  functionalUnitFlowProperties?: string;
  /**
   * 因子气体数据
   */
  gasDetailList?: CcdbFactorGasDetail[];
  /**
   * 备注
   */
  generalComment?: string;
  /**
   * 是否存在版权（是/否）
   */
  hasCopyright?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 子数据集标识
   */
  identifierOfSubDataset?: string;
  /**
   * Boss中的记录 标注因子 识别因子 excel中
   */
  idRemark?: string;
  /**
   * 发布机构(全称)
   */
  institution?: string;
  /**
   * 发布机构(简称)
   */
  institutionShort?: string;
  /**
   * 数据集建模的预期应用场景
   */
  intendedApplications?: string;
  /**
   * Boss中的是否加密 0 否 1是
   */
  isEncryption?: string;
  /**
   * Boss中的是否在行业下展示 0 否 1是
   */
  isShow?: string;
  /**
   * Boss中的项目标签
   */
  itemId?: string;
  /**
   * Boss里的关键字
   */
  keywords?: string;
  /**
   * ccdb查询关键词
   */
  keywordsCcdb?: string;
  /**
   * Boss里的标签
   */
  labelFactor?: string;
  /**
   * 数据集上次修订日期
   */
  lastRevisionDate?: string;
  /**
   * 数据集最后保存时间
   */
  lastSavedAt?: string;
  latitude?: string;
  /**
   * 生命周期评估方法报告
   */
  lcaMethodologyReport?: string;
  /**
   * 生命周期清单建模方法的具体技术路径
   */
  lciMethodApproaches?: string;
  /**
   * 生命周期清单（LCI）方法原则-暂时先按照ILCD的 Attributional Consequential Consequential with attributional
   * components Not applicable Other
   */
  lciMethodPrinciple?: string;
  /**
   * 数据集的许可协议类型
   */
  licenseType?: string;
  /**
   * 地理位置
   */
  location?: string;
  longitude?: string;
  /**
   * 主要责任者
   */
  mainPerson?: string;
  /**
   * 混合类型位置类型说明-多值字段，多个标签之间用逗号分开
   */
  mixNLocationTypes?: string;
  /**
   * 数据模型描述
   */
  modelDescription?: string;
  /**
   * 数据集建模人员或机构的联系信息ID
   */
  modelerContactId?: string;
  /**
   * 建模常数-简要标明并说明在生命周期清单（LCI）建模中采用的常数值，不包括分配或替代相关的参数。 例如： 回收率的系统性设定； 使用高位或低位热值（gross/net
   * calorific value）； 默认的运输距离、燃料成分比例等。
   */
  modellingConstants?: string;
  /**
   * Boss系统里的名称
   */
  name?: string;
  /**
   * Boss中的排放因子名称英文
   */
  nameEn?: string;
  /**
   * Boss中的name去除标点符号
   */
  names?: string;
  /**
   * 原数据库的uuid
   */
  oriUuid?: string;
  /**
   * Boss系统里的别名(多个别名用中文分号间隔)
   */
  otherName?: string;
  /**
   * 数据集拥有者的联系信息
   */
  ownerContactId?: string;
  /**
   * 数据集拥有者的联系信息
   */
  ownerContactIdName?: string;
  /**
   * 市场覆盖比例
   */
  percentageSupplyOrProductionCovered?: string;
  /**
   * 数据集的永久唯一资源标识符（URI）
   */
  permanentUri?: string;
  /**
   * Boss中的排放因子名称 拼音
   */
  pinyin?: string;
  /**
   * 被本版本取代的数据集版本
   */
  previousDatasetVersion?: string;
  /**
   * 过程名称
   */
  processName?: string;
  /**
   * 数据集所代表产品的生产方是否官方批准及其联系信息
   */
  producerApprovalContactId?: string;
  /**
   * 产品单位
   */
  productUnit?: string;
  /**
   * 产品数量
   */
  productValue?: string;
  /**
   * 当前数据集建模所属的项目名称
   */
  projectName?: string;
  /**
   * 数据集的发布状态及工作流阶段
   */
  publicationStatus?: string;
  /**
   * 出版地
   */
  publish?: string;
  /**
   * 发布日期 2021-01-02
   */
  publishDate?: string;
  /**
   * 参考流名称（合并后的多值）==产品名称
   */
  referenceFlowName?: string;
  /**
   * 参考流ID
   */
  referenceFlowUuid?: string;
  /**
   * 参考流ID名称
   */
  referenceFlowUuidName?: string;
  /**
   * 补充数据集
   */
  referenceToComplementingProcess?: string;
  /**
   * 参考文献
   */
  referenceToExternalDocumentation?: string;
  /**
   * 包含的子数据集
   */
  referenceToIncludedProcesses?: string;
  /**
   * 数据集的flow的图标
   */
  referenceToTechnologyFlowDiagrammOrPicture?: string;
  /**
   * 数据集图标
   */
  referenceToTechnologyPictogramme?: string;
  /**
   * 注册机构的联系信息
   */
  registrationContactId?: string;
  /**
   * 注册机构的联系信息
   */
  registrationContactIdName?: string;
  /**
   * 数据集的唯一注册编号
   */
  registrationNumber?: string;
  /**
   * Boss里的备注
   */
  remake?: string;
  /**
   * 如果为原样再发布，记录原始数据集来源
   */
  republishedFrom?: string;
  /**
   * 评审信息
   */
  reviewInfo?: string;
  /**
   * 采样方法-说明采样方式，例如是否为定点采样、统计抽样、人工测量等，并指出是否存在不同采样方式混用的问题。
   */
  samplingProcedure?: string;
  /**
   * 适用范围：下拉多选
   */
  scope?: string;
  /**
   * 二级分类（简体中文）
   */
  secondClassify?: string;
  /**
   * 来源文件名称
   */
  source?: string;
  /**
   * 因子（过程）的来源库-如果这个因子是从某个外部数据库中收录进来的，记录是哪个因子库。外键到“外部因子库”表。
   */
  sourceDatabase?: string;
  /**
   * Boss里的来源id
   */
  sourceId?: number;
  /**
   * Boss系统里的源语言-字典1中文 2英语 3法语 4德语
   */
  sourceLanguage?: string;
  /**
   * Boss系统里的源语言名称
   */
  sourceLanguageName?: string;
  /**
   * Boss里的来源级别-国家、国际、地方
   */
  sourceLevel?: string;
  /**
   * Boss中的来源项目
   */
  sourceProject?: string;
  /**
   * 来源文件地址
   */
  sourceUrl?: string;
  /**
   * Boss里的规格/型号
   */
  specification?: string;
  /**
   * 起止页码
   */
  startEndPage?: string;
  /**
   * Boss里的状态
   */
  status?: string;
  /**
   * 地理子单元
   */
  sublocation?: string;
  /**
   * 支持的LCIA方法
   */
  supportedLciaMethods?: string;
  /**
   * 支持的LCIA方法
   */
  supportedLciaMethodsName?: string;
  /**
   * 别名
   */
  synonyms?: string;
  /**
   * 用途描述
   */
  technologicalApplicability?: string;
  /**
   * 技术代表性描述
   */
  technologyDescription?: string;
  /**
   * 时间代表性描述
   */
  timeRepresentativenessDescription?: string;
  /**
   *
   * 技术说明-以技术术语对该产品、服务或过程进行说明的信息：包括接受的处理方式、所符合的标准、产品质量、使用信息、生产路径名称、原料名称、是否为初级/次级产品等内容。各项信息使用逗号分隔。
   */
  treatmentStandardsRoutes?: string;
  /**
   * 因子（过程）类型 数据集类型。 粗糙的分为： L - LCA因子 NL - 非LCA因子
   */
  typeOfDataset?: string;
  /**
   * LCA数据集类型-暂时先按照ILCD的 Unit process, single operation Unit process, black box LCI result
   * Partly terminated system Avoided product system
   */
  typeOfLcaDataset?: string;
  /**
   * 不确定性调整说明
   */
  uncertaintyAdjustments?: string;
  /**
   * Boss里的单位
   */
  unit?: string;
  /**
   * 单位名称
   */
  unitName?: string;
  /**
   * 单位uuid
   */
  unitUuid?: string;
  /**
   * Boss里的不确定性描述
   */
  unsureDescription?: string;
  /**
   * 这条数据库记录的修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 这条数据库记录的更新时间
   */
  updateTime?: Date;
  /**
   * 网址/文献
   */
  url?: string;
  /**
   * 数据使用建议
   */
  useAdviceForDataset?: string;
  /**
   * UUID唯一标识
   */
  uuid?: string;
  /**
   * 有效期起始年
   */
  validStartYear?: string;
  /**
   * 有效期终止年
   */
  validUntilYear?: string;
  /**
   * 变量参数集合
   */
  variableParameter?: string;
  /**
   * Boss里的发布年份
   */
  year?: string;
  /**
   * 脱敏系数（百分比数值，展示时自行拼接 %）
   */
  desensitizationCoefficient?: number;
  [property: string]: any;
}

/**
 * CcdbFactorInputOutput，CcdbFactorInputOutput
 */
export interface CcdbFactorInputOutput {
  /**
   * 分配信息
   */
  allocationInfo?: string;
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 数据库UUID
   */
  databaseUuid?: string;
  /**
   * 数值获取方式
   */
  dataDerivationTypeStatus?: string;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 组内流水号, 大于等于 0 的正整数
   */
  datasetInternalId: string;
  /**
   * 数据处理引用的文件
   */
  dataSourcesUsed?: string;
  /**
   * 数据处理引用的文件
   */
  dataSourcesUsedName?: string;
  /**
   * 数据来源类型
   */
  dataSourceType?: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceTypePath?: number;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 删除状态 0 可用 1 删除
   */
  delFlag?: number;
  /**
   * 输入/输出标识, Input或者Output
   */
  exchangeDirection: string;
  /**
   * 输入/输出标识, Input或者Output
   */
  exchangeDirection_name?: string;
  flowMaster?: CcdbFlowMaster;
  /**
   * 流名称
   */
  flowNameCur?: string;
  /**
   * 功能类型
   */
  functionType?: string;
  /**
   * 备注
   */
  generalComment?: string;
  /**
   * id
   */
  id?: number;
  /**
   * id
   */
  idStr?: string;
  /**
   * 地点
   */
  location?: string;
  /**
   * 最大值
   */
  maximumAmount?: string;
  /**
   * 数量
   */
  meanAmount: string;
  /**
   * 最小值
   */
  minimumAmount?: string;
  /**
   * 输入输出所属的过程的UUID
   */
  processUuid?: string;
  /**
   * 参考流属性, 0否,1是 (否 : 0； 是 : 1)
   */
  referenceFlow?: number;
  /**
   * 参考流 uuid
   */
  referenceToFlow: string;
  /**
   * 参考流名称
   */
  referenceToFlowName?: string;
  /**
   * 数学模型变量引用
   */
  referenceToVariable?: string;
  /**
   * 相对标准差（95%）
   */
  relativeStddev95?: string;
  /**
   * 计算结果
   */
  resultingAmount?: string;
  /**
   * 不确定性分布类型
   */
  uncertaintyDistributionType?: string;
  /**
   * 单位ID
   */
  unitId?: string;
  /**
   * 单位名称
   */
  unitName?: string;
  /**
   * 单位uuid
   */
  unitUuid?: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: Date;
  /**
   * 0:upr, 1:lci (UPR : 0； LCI : 1)
   */
  uprOrLci?: number;
  [property: string]: any;
}

/**
 * CcdbFlowMaster，CcdbFlowMaster
 */
export interface CcdbFlowMaster {
  /**
   * CAS编号
   */
  casNumber?: string;
  /**
   * 分类信息
   */
  classification?: string;
  /**
   * 合规信息
   */
  complianceInfo?: string;
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 数据库名称
   */
  databaseName?: string;
  /**
   * 主数据UUID
   */
  databaseUuid?: string;
  /**
   * 数据录入人员或组织的联系信息ID
   */
  dataEntryContactId?: string;
  /**
   * 数据录入人员或组织的联系信息ID
   */
  dataEntryContactIdName?: string;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 数据集使用的ILCD格式及扩展命名空间
   */
  datasetFormat?: string;
  /**
   * 数据集的版本号（主版本号.次版本号.内部编号）
   */
  datasetVersion?: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceType?: number;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 流名称
   */
  flowName?: string;
  /**
   * 流属性实例列表
   */
  flowPropertiesList?: CcdbFlowMasterProperties[];
  /**
   * 备注
   */
  generalComment?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 数据集最后保存时间
   */
  lastSavedAt?: string;
  /**
   * 地理位置
   */
  locationOfSupply?: string;
  /**
   * 混合类型位置类型说明
   */
  mixNLocationTypes?: string;
  /**
   * 数据集拥有者的联系信息
   */
  ownerContactId?: string;
  /**
   * 数据集拥有者的联系信息
   */
  ownerContactIdName?: string;
  /**
   * 数据集的永久唯一资源标识符（URI）
   */
  permanentUri?: string;
  /**
   * 被本版本取代的数据集版本
   */
  previousDatasetVersion?: string;
  /**
   * 定量技术特征
   */
  quantitativeFlowProperties?: string;
  /**
   * 参考流属性
   */
  referenceToReferenceFlowProperty?: string;
  /**
   * 参考流属性
   */
  referenceToReferenceFlowPropertyName?: string;
  /**
   * 技术说明参考文档
   */
  referenceToTechnicalSpecification?: string;
  /**
   * 技术说明参考文档
   */
  referenceToTechnicalSpecificationName?: string;
  /**
   * 化学式
   */
  sumFormula?: string;
  /**
   * 别名
   */
  synonyms?: string;
  /**
   * 预期用途说明
   */
  technologicalApplicability?: string;
  /**
   * 技术说明
   */
  treatmentStandardsRoutes?: string;
  /**
   * 流类型
   */
  typeOfFlow?: string;
  /**
   * 流类型
   */
  typeOfFlowName?: string;
  /**
   * 单位ID
   */
  unitId?: string;
  /**
   * 单位名称
   */
  unitName?: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: Date;
  /**
   * UUID唯一标识
   */
  uuid?: string;
  [property: string]: any;
}

/**
 * CcdbFlowMasterProperties，CcdbFlowMasterProperties
 */
export interface CcdbFlowMasterProperties {
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 主数据库UUID
   */
  databaseUuid?: string;
  /**
   * 流属性获取方式
   */
  dataDerivationTypeStatus?: string;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 组内流水号，大于等于0的正整数
   */
  datasetInternalId: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceType?: number;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 所属流
   */
  flowName?: string;
  /**
   * 流属性名称(列表使用)
   */
  flowPropertyName?: string;
  /**
   * 流属性UUID
   */
  flowPropertyUuid?: string;
  /**
   * 流属性所属的流的UUID
   */
  flowUuid?: string;
  /**
   * 公式
   */
  formula?: string;
  /**
   * 备注
   */
  generalComment?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 最大值
   */
  maximumValue?: string;
  /**
   * 流属性的值
   */
  meanValue: string;
  /**
   * 最小值
   */
  minimumValue?: string;
  /**
   * 参考流属性, 0否,1是 (否 : 0； 是 : 1)
   */
  referenceFlow?: number;
  /**
   * 参考流属性-流属性的uuid
   */
  referenceToFlowProperty: string;
  /**
   * 流属性名称(详情)
   */
  referenceToFlowPropertyName?: string;
  /**
   * 相对标准差（95%）
   */
  relativeStddev95?: string;
  /**
   * 不确定性分布类型
   */
  uncertaintyDistributionType?: string;
  /**
   * 单位
   */
  unitName?: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: Date;
  [property: string]: any;
}

/**
 * IlcdLciaResultResp，IlcdLciaResultResp
 */
export interface IlcdLciaResultResp {
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 数据集UUID
   */
  datasetUuid?: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceType?: number;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 删除状态 0 可用 1 删除
   */
  delFlag?: number;
  /**
   * 备注
   */
  generalComment?: string;
  /**
   * id
   */
  id?: number;
  /**
   * LCIA类别
   */
  lciaCategory?: string;
  /**
   * LCIA指标
   */
  lciaIndicator?: string;
  /**
   * LCIA方法的UUID
   */
  lciaMethod?: string;
  /**
   * LCIA方法的描述
   */
  lciaMethodDesc?: string;
  /**
   * LCIA方法学名称
   */
  lciaMethodName?: string;
  /**
   * LCIA的值
   */
  lciaResultAmount?: string;
  /**
   * 方法下结果
   */
  lciaResultList?: IlcdLciaResultResp[];
  /**
   * LCIA结果UUID
   */
  lciaResultUuid?: string;
  /**
   * 所属的过程的UUID
   */
  processUuid?: string;
  /**
   * 相对标准差（95%）
   */
  relativeStddev95?: string;
  /**
   * 不确定性分布类型
   */
  uncertaintyType?: string;
  /**
   * LCIA指标单位
   */
  unitName?: string;
  /**
   * LCIA指标单位uuid
   */
  unitUuid?: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: Date;
  [property: string]: any;
}

/**
 * CcdbFactorGasDetail，CcdbFactorGasDetail
 */
export interface CcdbFactorGasDetail {
  /**
   * 活动状态 0 无效 1 有效 (暂停使用 : 0； 使用中 : 1)
   */
  activeStatus?: number;
  /**
   * 气体自动计算的值
   */
  calValue?: string;
  /**
   * 气体自动计算的值单位分子
   */
  calValueUnit?: string;
  /**
   * 二氧化碳当量单位分子
   */
  co2eFactorUnit?: string;
  /**
   * 二氧化碳当量单位分母
   */
  co2eFactorUnitm?: string;
  /**
   * 二氧化碳当量
   */
  co2eValue?: string;
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 主数据库UUID
   */
  databaseUuid?: string;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceType?: number;
  /**
   * 数据类型 1 数值类 2 公式类 (数值类 : 1； 公式类 : 2)
   */
  dataType?: number;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 排放因子ID
   */
  factorId?: number;
  /**
   * 因子单位-分子
   */
  factorUnit?: string;
  /**
   * 因子单位-分母
   */
  factorUnitm?: string;
  /**
   * 因子UUID
   */
  factorUuid?: string;
  /**
   * 因子数值
   */
  factorValue?: string;
  /**
   * 温室气体名称-氢氟烷、全氟碳水合物需要字典
   */
  ghgName?: string;
  /**
   * 温室气体类型
   */
  ghgType?: string;
  /**
   * 气体类型标签-温室气体类型ID
   */
  ghgTypeId?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 前端使用
   */
  type?: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: Date;
  [property: string]: any;
}

/** LCIA 结果行数据（含前端序号） */
export type LciaRow = IlcdLciaResultResp & { allIndex?: number };

/** UPR 数据列表请求参数 */
export interface IlcdUprRequest {
  /** 数据库uuid */
  datasetUuid: string;
  /** 输入输出类型。0 Input；1 Output */
  exchangeDirectionType: number;
  /** 因子id */
  factorId: number;
  /** 页码 */
  pageNum: number;
  /** 每页条数 */
  pageSize: number;
  [property: string]: any;
}

/** UPR 数据列表响应数据项 */
export interface IlcdUprResp {
  /** 分配信息 */
  allocationInfo?: string;
  /** 分类信息 */
  classification?: string;
  /** 创建人 */
  createBy?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 数值获取方式 */
  dataDerivationTypeStatus?: string;
  /** 组内流水号 */
  datasetInternalId?: string;
  /** 数据处理引用的文件 */
  dataSourcesUsed?: string;
  /** 脱敏系数（百分比数值） */
  desensitizationCoefficient?: number;
  /** 数据来源类型 */
  dataSourceType?: string;
  /** 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4) */
  dataSourceTypePath?: number;
  /** 删除状态 0 可用 1 删除 */
  delFlag?: number;
  /** 输入/输出标识, Input或者Output */
  exchangeDirection?: string;
  /** 流名称 */
  flowName?: string;
  /** 流名称（当前） */
  flowNameCur?: string;
  /** 单位 */
  flowUnitName?: string;
  /** 功能类型 */
  functionType?: string;
  /** 备注 */
  generalComment?: string;
  /** id */
  id?: string;
  /** 地点 */
  location?: string;
  /** 最大值 */
  maximumAmount?: string;
  /** 数量 */
  meanAmount?: string;
  /** 最小值 */
  minimumAmount?: string;
  /** 输入输出所属的过程的UUID */
  processUuid?: string;
  /** 参考流属性, 0否,1是 (否 : 0； 是 : 1) */
  referenceFlow?: number;
  /** 参考流 */
  referenceToFlow?: string;
  /** 数学模型变量引用 */
  referenceToVariable?: string;
  /** 相对标准差（95%） */
  relativeStddev95?: string;
  /** 计算结果 */
  resultingAmount?: string;
  /** 流类型 */
  typeOfFlow?: string;
  /** 不确定性分布类型 */
  uncertaintyDistributionType?: string;
  /** 单位 */
  unitName?: string;
  /** 单位uuid */
  unitUuid?: string;
  /** 修改人 */
  updateBy?: number;
  /** 更新时间 */
  updateTime?: Date;
  [property: string]: any;
}

/** LCIA 结果列表请求参数 */
export interface IlcdLciaRequest {
  /** 数据库的uuid */
  databaseLibraryUuid?: string;
  /** 因子的oriUuid */
  datasetUuid?: string;
  /** 因子的id */
  factorId: number;
  /** 页码 */
  pageNum: number;
  /** 每页条数 */
  pageSize: number;
  [property: string]: any;
}

/**
 * CcdbLciaMethodMaster，CcdbLciaMethodMaster
 */
export interface CcdbLciaMethodMaster {
  /**
   * 数据集的使用和访问限制条件
   */
  accessRestrictions?: string;
  /**
   * 保护领域
   */
  areaOfProtection?: string;
  /**
   * LCIA方法下的特征化因子
   */
  ccdbLciaMethodCfList?: CcdbLciaMethodCf[];
  /**
   * 分类, 逗号分隔的多值
   */
  classification?: string;
  /**
   * 数据集委托方的联系信息ID
   */
  commissionerContactId?: string;
  /**
   * 数据集委托方的联系信息ID
   */
  commissionerContactIdName?: string;
  /**
   * 影响覆盖完整性估计
   */
  completenessImpactCoverage?: string;
  /**
   * 合规信息
   */
  complianceInfo?: string;
  /**
   * 机制描述
   */
  consideredMechanisms?: string;
  /**
   * 原始数据集来源（如果为格式转换所得）
   */
  convertedFrom?: string;
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 主数据名称
   */
  databaseName?: string;
  /**
   * 主数据UUID
   */
  databaseUuid?: string;
  /**
   * 数据录入人员或组织的联系信息ID
   */
  dataEntryContactId?: string;
  /**
   * 数据录入人员或组织的联系信息ID
   */
  dataEntryContactIdName?: string;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 数据集使用的ILCD格式及扩展命名空间
   */
  datasetFormat?: string;
  /**
   * 数据集的版本号（主版本号.次版本号.内部编号）
   */
  datasetVersion?: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceType?: number;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 删除状态 0 可用 1 删除
   */
  delFlag?: number;
  /**
   * 偏离 LCIA 方法原则的说明
   */
  deviationsFromPrinciple?: string;
  /**
   * 影响时间范围
   */
  duration?: string;
  /**
   * 备注
   */
  generalComment?: string;
  /**
   * 是否存在版权（是/否）
   */
  hasCopyright?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 影响类别
   */
  impactCategory?: string;
  /**
   * 影响指标
   */
  impactIndicator?: string;
  /**
   * 数据集建模的预期应用场景
   */
  intendedApplications?: string;
  /**
   * 涵盖物质数量
   */
  inventoryItems?: string;
  /**
   * 数据集上次修订日期
   */
  lastRevisionDate?: string;
  /**
   * 数据集最后保存时间
   */
  lastSavedAt?: string;
  /**
   * LCIA方法名称
   */
  lciaMethodName?: string;
  /**
   * LCIA 方法原则
   */
  lciaMethodPrinciple?: string;
  /**
   * 地理信息
   */
  locationInfo?: string;
  /**
   * 方法学
   */
  methodology?: string;
  /**
   * 模型描述
   */
  modelDescription?: string;
  /**
   * 数据集建模人员或机构的联系信息ID
   */
  modelerContactId?: string;
  /**
   * 数据集建模人员或机构的联系信息ID
   */
  modelerContactIdName?: string;
  /**
   * 模型名称
   */
  modelName?: string;
  /**
   * 归一化描述
   */
  normalisationDescription?: string;
  /**
   * 是否包含归一化
   */
  normalisationInd?: string;
  /**
   * 数据集拥有者的联系信息
   */
  ownerContactId?: string;
  /**
   * 数据集拥有者的联系信息
   */
  ownerContactIdName?: string;
  /**
   * 数据集的永久唯一资源标识符（URI）
   */
  permanentUri?: string;
  /**
   * 被本版本取代的数据集版本
   */
  previousDatasetVersion?: string;
  /**
   * 当前数据集建模所属的项目名称
   */
  projectName?: string;
  /**
   * 数据集的发布状态及工作流阶段
   */
  publicationStatus?: string;
  /**
   * 推荐级别
   */
  recommendationLevel?: string;
  /**
   * 推荐级别定义
   */
  recommendationMeaning?: string;
  /**
   * 参考流属性
   */
  referenceQuantity?: string;
  /**
   * 参考流属性
   */
  referenceQuantityName?: string;
  /**
   * 推荐机构联系人
   */
  referenceToEntity?: string;
  /**
   * 推荐机构联系人
   */
  referenceToEntityName?: string;
  /**
   * 参考文档
   */
  referenceToExternalDoc?: string;
  /**
   * 所含 LCIA 方法数据集
   */
  referenceToIncludedMethods?: string;
  /**
   * 所含 LCIA 方法数据集
   */
  referenceToIncludedMethodsName?: string;
  /**
   * 已使用的归一化数据集
   */
  referenceToIncludedNormalisationDataset?: string;
  /**
   * 已使用的归一化数据集
   */
  referenceToIncludedNormalisationDatasetName?: string;
  /**
   * 已使用的加权数据集
   */
  referenceToIncludedWeightingDataset?: string;
  /**
   * 已使用的加权数据集
   */
  referenceToIncludedWeightingDatasetName?: string;
  /**
   * 图示源数据集
   */
  referenceToMethodologyFlowChart?: string;
  /**
   * 图示源数据集
   */
  referenceToMethodologyFlowChartName?: string;
  /**
   * 特征化模型来源数据集
   */
  referenceToModelSource?: string;
  /**
   * 特征化模型来源数据集
   */
  referenceToModelSourceName?: string;
  /**
   * 可用归一化数据集
   */
  referenceToUsableNormalisationDataset?: string;
  /**
   * 可用归一化数据集
   */
  referenceToUsableNormalisationDatasetName?: string;
  /**
   * 可用加权数据集
   */
  referenceToUsableWeightingDataset?: string;
  /**
   * 可用加权数据集
   */
  referenceToUsableWeightingDatasetName?: string;
  /**
   * 参考年份
   */
  referenceYear?: string;
  /**
   * 如果为原样再发布，记录原始数据集来源
   */
  republishedFrom?: string;
  /**
   * 审阅信息
   */
  reviewInfo?: string;
  /**
   * 资料来源数据集
   */
  sourceDataset?: string;
  /**
   * 资料来源数据集
   */
  sourceDatasetName?: string;
  /**
   * 时间代表性描述
   */
  timeRepresentativenessDescription?: string;
  /**
   * 数据集类型
   */
  typeOfDataset?: string;
  /**
   * 单位名称
   */
  unitName?: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: Date;
  /**
   * 方法学建议
   */
  useAdviceForDataset?: string;
  /**
   * UUID唯一标识
   */
  uuid?: string;
  /**
   * 加权描述
   */
  weightingDescription?: string;
  /**
   * 是否包含加权步骤
   */
  weightingInd?: string;
  [property: string]: any;
}

/**
 * CcdbLciaMethodCf，CcdbLciaMethodCf
 */
export interface CcdbLciaMethodCf {
  /**
   * 创建人
   */
  createBy?: number;
  /**
   * 创建人名称
   */
  createByName?: string;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 数据库名称
   */
  databaseName?: string;
  /**
   * 主数据UUID
   */
  databaseUuid?: string;
  /**
   * 数值获取方式
   */
  dataDerivationTypeStatus?: string;
  /**
   * 数据录入UUID
   */
  dataEntryUuid?: string;
  /**
   * 数据来源类型 0:导入 1:录入, 2: 其他 (导入 : 0； 录入 : 1； 其他 : 2； ecoinvent映射 : 3； ILCD映射 : 4)
   */
  dataSourceType?: number;
  /**
   * 数据有效, 0有效, 1:无效, 2:未生效 (有效 : 0； 无效 : 1； 未生效 : 2)
   */
  dataValidStatus?: number;
  /**
   * 标记删除。0 未删除 1 已删除
   */
  deleted?: boolean;
  /**
   * 删除状态 0 可用 1 删除
   */
  delFlag?: number;
  /**
   * 降级推荐级别
   */
  deviatingRecommendationLevel?: string;
  /**
   * 交换方向
   */
  exchangeDirection?: string;
  /**
   * 交换方向
   */
  exchangeDirection_name?: string;
  /**
   * 流名称
   */
  flowName?: string;
  /**
   * 备注
   */
  generalComment?: string;
  /**
   * id
   */
  id?: number;
  /**
   * LCIA方法名称
   */
  lciaMethodName?: string;
  /**
   * LCIA方法的UUID唯一标识
   */
  lciaMethodUuid?: string;
  /**
   * 交换发生地点
   */
  locationOfExchange?: string;
  /**
   * 特征化因子最大值
   */
  maximumValue?: string;
  /**
   * 特征化因子值
   */
  meanValue?: string;
  /**
   * 特征化因子最小值
   */
  minimumValue?: string;
  /**
   * 参考的流数据集
   */
  referenceFlow?: string;
  /**
   * 参考的流数据集
   */
  referenceFlowName?: string;
  /**
   * 相对标准差（95%）
   */
  relativeStddev95?: string;
  /**
   * 数据源引用 UUID
   */
  sourceReferences?: string;
  /**
   * 不确定性类型
   */
  uncertaintyDistributionType?: string;
  /**
   * 单位名称
   */
  unitName?: string;
  /**
   * 修改人
   */
  updateBy?: number;
  /**
   * 更新人名称
   */
  updateByName?: string;
  /**
   * 更新时间
   */
  updateTime?: Date;
  [property: string]: any;
}

/** 下拉枚举响应（name + value） */
export interface IlcdSelectResp {
  name?: string;
  value?: string;
  [property: string]: any;
}

/** 选择流的请求参数 */
export interface FlowSelectReq {
  /**
   * 分类
   */
  classification?: string;
  /**
   * 因子的id
   */
  factorId: number;
  /**
   * 流名称
   */
  likeFlowName?: string;
  /**
   * 页码
   */
  pageNum: number;
  /**
   * 每页条数
   */
  pageSize: number;
  /**
   * 流类型
   */
  typeOfFlow?: string;
  [property: string]: any;
}
