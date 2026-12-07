import { FrameworkIndicatorFlatRow } from './type';

export type FrameworkSeedDefinition = {
  code: string;
  name: string;
  nameEn: string;
  category: 'REGULATORY' | 'DISCLOSURE' | 'RATING' | 'INDUSTRY' | 'INITIATIVE';
  industry: string;
  publisher: string;
  region: string;
  description: string;
  frameOrder: number;
  versions: {
    versionCode: string;
    versionName: string;
    effectiveDate: string;
    releaseNote: string;
    status: 0 | 1;
    isDefault: boolean;
    rows: FrameworkIndicatorFlatRow[];
  }[];
};

const SEED_ROWS: Record<string, FrameworkIndicatorFlatRow[]> = {
  "HKEX_C2": [
    {
      "level1": "D部分：气候相关披露",
      "level2": "（I）管治",
      "number": "D部分第19(a)段",
      "name": "气候相关治理机构监管架构、技能及获悉机制",
      "disclosureDesc": "披露负责监督气候相关风险与机遇的治理机构（董事会/可持续发展督导组）职责、技能胜任能力、获悉方式与频率，以及在战略/重大交易/风控中的考量。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释（大型股2026年起强制）",
      "indicatorCategory": "管理方法",
      "orderNum": 1
    },
    {
      "level1": "D部分：气候相关披露",
      "level2": "（II）策略",
      "number": "D部分第23段",
      "name": "先前各汇报期气候转型与应对计划的落实进展",
      "disclosureDesc": "披露先前各汇报期内按照既定气候转型计划及应对措施推进的落实进度。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释（大型股2026年起强制）",
      "indicatorCategory": "管理方法",
      "orderNum": 2
    },
    {
      "level1": "D部分：气候相关披露",
      "level2": "（III）风险管理",
      "number": "D部分第27(c)段",
      "name": "气候风险与机遇管理融入全面风险管理（ERM）程度",
      "disclosureDesc": "披露识别、评估及管理气候风险与机遇的流程如何融入企业全面风险管理（ERM）流程及融入程度。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释（大型股2026年起强制）",
      "indicatorCategory": "管理方法",
      "orderNum": 3
    },
    {
      "level1": "D部分：气候相关披露",
      "level2": "（IV）指标及目标-跨行业指标",
      "number": "D部分第33段-2",
      "name": "门店节能改造开支金额（万元）",
      "disclosureDesc": "披露报告期内用于直营门店LED节能灯具、智能灯控网关、变频空调及碳中和门店建设的节能改造支出金额（万元）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释（大型股2026年起强制）",
      "indicatorCategory": "数据绩效",
      "orderNum": 4
    },
    {
      "level1": "D部分：气候相关披露",
      "level2": "（IV）指标及目标-温室气体排放",
      "number": "D部分第29(c)段-2",
      "name": "外购绿电/绿证等市场基准范围2合约文书信息",
      "disclosureDesc": "披露用于核算市场基准范围2排放的合约文书详情（包括购电协议PPA、绿色电力交易凭证、绿证GECs类型、核发机构与对应电量及适用准则）。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "强制披露",
      "indicatorCategory": "管理方法",
      "orderNum": 5
    },
    {
      "level1": "D部分：气候相关披露",
      "level2": "（IV）指标及目标-温室气体排放",
      "number": "D部分第29(d)段-7",
      "name": "范围3类别9：下游运输和分销排放量（tCO2e）",
      "disclosureDesc": "核算并披露类别9「下游运输和分销」（含代理商库区运营等）引致的温室气体排放量（tCO2e）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释（大型股2026年起强制）",
      "indicatorCategory": "数据绩效",
      "orderNum": 6
    },
    {
      "level1": "D部分：气候相关披露",
      "level2": "（IV）指标及目标-行业指标",
      "number": "D部分第36段-1",
      "name": "开展全生命周期评价（LCA）或产品碳足迹（PCF）核算的产品数量",
      "disclosureDesc": "披露报告期内开展全生命周期评价（LCA）或产品碳足迹（PCF）核算的产品款数/数量。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "鼓励披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 7
    },
    {
      "level1": "D部分：气候相关披露",
      "level2": "（IV）指标及目标-气候相关目标",
      "number": "D部分第40段-1",
      "name": "碳信用抵销计划、依赖度及第三方认证说明",
      "disclosureDesc": "披露实现气候净零目标对碳信用抵销的计划用途、依赖程度、第三方认证机制（如Verra VCS）、减排/碳消除属性及可信度评估。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "管理方法",
      "orderNum": 8
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面A1：排放物",
      "number": "KPI A1.1-1e",
      "name": "臭氧层消耗物质（ODS）排放量（千克CFC-11当量）",
      "disclosureDesc": "披露报告期内制冷设备维护等涉及的臭氧层消耗物质（ODS）生产、进出口及排放量（千克CFC-11当量，如不涉及可填0）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 9
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面A1：排放物",
      "number": "KPI A1.6-1",
      "name": "有害及无害废弃物分类处理方法",
      "disclosureDesc": "描述有害废弃物（危废委外合规处置）与无害废弃物（分类回收、装潢垃圾分流、生活垃圾焚烧发电）的具体处理与流向管理方法。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "管理方法",
      "orderNum": 10
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面A2：资源使用",
      "number": "KPI A2.1-1a",
      "name": "组织内部综合能源总消耗量（MWh）",
      "disclosureDesc": "披露汇报期内组织内部综合能源总消耗量（兆瓦时 MWh，等于不可再生能源消耗量+可再生能源消耗量）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 11
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面A2：资源使用",
      "number": "KPI A2.3-1",
      "name": "绿电使用比例中长期目标及进展（2035年>60%、2038年100%）",
      "disclosureDesc": "披露集团运营环节绿色电力使用比例中长期目标（含集团运营及关联工厂绿电目标）的年度达成进展。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "目标",
      "orderNum": 12
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面A2：资源使用",
      "number": "KPI A2.4-3",
      "name": "用水效益与节水目标",
      "disclosureDesc": "披露集团设定的用水强度下降或关联工厂单位工时用水低于前两年均值等用水效益量化目标与进展。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "目标",
      "orderNum": 13
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面A3：环境及天然资源",
      "number": "KPI A3.1-2",
      "name": "应对环境及天然资源重大影响的已采取管理行动",
      "disclosureDesc": "描述针对已识别的环境及天然资源重大影响所采取的具体缓解、保护、生态修复及供应链管控行动。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "管理方法",
      "orderNum": 14
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B1：雇佣",
      "number": "KPI B1.1-1b",
      "name": "男性雇员人数（人）",
      "disclosureDesc": "披露报告期末在职男性雇员人数（人）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 15
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B1：雇佣",
      "number": "KPI B1.1-1j",
      "name": "非中国大陆地区雇员人数（人）",
      "disclosureDesc": "披露报告期末非中国大陆地区（港澳台及海外）雇员人数（人）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 16
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B1：雇佣",
      "number": "KPI B1.2-2c",
      "name": "按年龄组别划分的雇员总流失比率（%）",
      "disclosureDesc": "自动计算按年龄组别（18-30岁、31-50岁、51岁及以上）划分的雇员总流失比率（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 17
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B3：发展及培训",
      "number": "KPI B3.2-1",
      "name": "按性别划分的每名雇员平均受训时数（男性/女性，小时/人）",
      "disclosureDesc": "按性别（男性、女性）分别填报总培训时长并自动计算每名雇员平均受训时数（小时/人）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 18
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B2：健康与安全",
      "number": "KPI B2.2",
      "name": "报告期内员工因工伤损失工作日数（天）",
      "disclosureDesc": "披露报告期内员工因工伤损失的工作日数（天）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 19
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B5：供应链管理",
      "number": "KPI B5.1-3",
      "name": "华北地区供应商数目（家）",
      "disclosureDesc": "披露位于华北地区（北京、天津、河北、山西、内蒙古）的合作供应商数目（家）。地区划分明确定义：华东地区（江苏/浙江/上海/安徽/福建/江西/山东）、华南地区（广东/广西/海南）、华北地区（北京/天津/河北/山西/内蒙古）、中国其他大陆地区（华中/西南/西北）、港澳台地区（香港/澳门/台湾）、海外地区（中国以外国家及地区）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "数据绩效",
      "orderNum": 20
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B5：供应链管理",
      "number": "KPI B5.3-2",
      "name": "供应链潜在风险最大的Top 3劳工及EHS风险",
      "disclosureDesc": "单独列明并填报当前识别出的供应链潜在风险最大的前三项劳工权益与职业健康安全（EHS）风险（CG-AA-430b.3）。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "管理方法",
      "orderNum": 21
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B6：产品责任",
      "number": "KPI B6.1",
      "name": "因安全与健康理由须回收的产品百分比（%）",
      "disclosureDesc": "披露及计算已售或已运送产品总数中因安全与健康理由而须回收的百分比（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "负面清单",
      "orderNum": 22
    },
    {
      "level1": "C部分：「不遵守就解释」",
      "level2": "层面B8：社区投资",
      "number": "B8 一般披露-2",
      "name": "了解当地社区需要及影响评估方法",
      "disclosureDesc": "披露集团及4A级公司公益基金会调研识别当地社区及受助群体实际需求与项目影响评估的方法机制。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "不遵守就解释",
      "indicatorCategory": "管理方法",
      "orderNum": 23
    },
    {
      "level1": "B部分：强制披露规定",
      "level2": "管治架构",
      "number": "B部分第13(iii)段",
      "name": "董事会按ESG相关目标检讨进度及与业务关联说明",
      "disclosureDesc": "由董事会发出的声明，披露董事会如何按ESG相关目标检讨进度，并解释这些目标如何与发行人业务有关连。",
      "esgDimension": "G",
      "nature": "QUALITATIVE",
      "disclosureLevel": "强制披露",
      "indicatorCategory": "目标",
      "orderNum": 24
    }
  ],
  "ISSB_S1_S2": [
    {
      "level1": "IFRS S2",
      "level2": "核心内容-治理",
      "level3": "气候治理",
      "number": "S2 第5-6(a)段",
      "name": "气候相关治理机构监管架构、技能及获悉机制",
      "disclosureDesc": "披露负责监督气候相关风险与机遇的治理机构（董事会/可持续发展督导组）职责、技能胜任能力、获悉方式与频率，以及在战略/重大交易/风控中的考量。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 1
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "跨行业指标",
      "number": "S2 第29(g)段-2",
      "name": "当期高管薪酬中与气候相关绩效挂钩的百分比（%）",
      "disclosureDesc": "明确披露当期确认的高管薪酬总额中与气候相关考量挂钩的百分比。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 2
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-战略",
      "level3": "业务模式与价值链",
      "number": "S2 第13段",
      "name": "气候风险和机遇对业务模式及价值链集中暴露影响",
      "disclosureDesc": "描述气候风险和机遇对业务模式及全价值链（原料、生产、仓储物流、零售门店）的当前和预期影响，以及集中分布的区域、设施和资产类型。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 3
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-战略",
      "level3": "战略与转型计划",
      "number": "S2 第14(c)段",
      "name": "先前各汇报期气候转型与应对计划的落实进展",
      "disclosureDesc": "披露先前各汇报期内按照既定气候转型计划及应对措施推进的落实进度。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 4
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-战略",
      "level3": "财务影响",
      "number": "S2 第16(c)-(d), 17-21段-1",
      "name": "气候风险和机遇对短中长期预期财务影响的定性描述",
      "disclosureDesc": "定性描述结合应对策略后，短、中、长期预期财务状况（含投资处置计划及资金来源）、财务业绩及现金流的变化方向与业务影响逻辑。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 5
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-风险管理",
      "level3": "气候风险管理",
      "number": "S2 第24段",
      "name": "气候相关风险的识别、评估、排序及监察流程",
      "disclosureDesc": "披露气候相关风险的识别、评估、优先级排序及监察流程与政策（含输入参数、情景分析运用及较上期变化）。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 6
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "跨行业指标",
      "number": "S2 第29(b)段-1",
      "name": "易受气候转型风险影响的资产或业务活动金额（万元）",
      "disclosureDesc": "披露容易受气候相关转型风险影响的资产或业务活动金额（万元）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 7
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "跨行业指标",
      "number": "S2 第29(c)段-2",
      "name": "易受气候物理风险影响的资产或业务活动占比（%）",
      "disclosureDesc": "计算易受气候相关物理风险影响的资产或业务活动占对应总资产/总营收的百分比（%）（分子为E1.1.13-01，分母为集团总资产或总营收）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 8
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "跨行业指标",
      "number": "S2 第29(e)段-1",
      "name": "光伏建设投入金额（万元）",
      "disclosureDesc": "披露报告期内用于自建分布式光伏发电设施及配套储能的资本开支（CapEx）或投资金额（万元）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 9
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "跨行业指标",
      "number": "S2 第29(e)段-4",
      "name": "低碳供应链投入金额（万元）",
      "disclosureDesc": "披露报告期内用于供应商绿电/绿证协同、供应链ESG数字化平台、碳核查及供应商节能降碳赋能投入金额（万元）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 10
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "温室气体排放",
      "number": "S2 第29(a)(i)(1), (iv)段",
      "name": "范围1直接温室气体绝对总排放量（tCO2e）",
      "disclosureDesc": "披露汇报期内范围1直接温室气体绝对总排放量（tCO2e），并按IFRS S2要求区分合并会计集团与其他被投资方（如适用）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 11
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "温室气体排放",
      "number": "S2 第29(a)(v)段-2",
      "name": "外购绿电/绿证等市场基准范围2合约文书信息",
      "disclosureDesc": "披露用于核算市场基准范围2排放的合约文书详情（包括购电协议PPA、绿色电力交易凭证、绿证GECs类型、核发机构与对应电量及适用准则）。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 12
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "温室气体排放",
      "number": "S2 第29(a)(vi)段-2",
      "name": "范围3类别3：燃料和能源相关活动排放量（tCO2e）",
      "disclosureDesc": "核算并披露类别3「燃料和能源相关活动（未纳入范围1或范围2）」温室气体排放量（tCO2e）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 13
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "温室气体排放",
      "number": "S2 第29(a)(vi)段-5",
      "name": "范围3类别6：商务旅行排放量（tCO2e）",
      "disclosureDesc": "核算并披露类别6「员工商务旅行」（航空、铁路等差旅交通）引致的温室气体排放量（tCO2e）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 14
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "温室气体排放",
      "number": "S2 第29(a)(vi)段-8",
      "name": "范围3类别11：售出产品使用排放量（tCO2e）",
      "disclosureDesc": "核算并披露类别11「售出产品的使用」（羽绒服消费者洗护烘干等使用阶段）引致的温室气体排放量（tCO2e）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 15
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "温室气体排放",
      "number": "S2 第29(a)(ii)-(iii)段-1",
      "name": "温室气体核算标准及计量方法说明",
      "disclosureDesc": "披露温室气体盘查所依据的国际与国家核算标准（如GHG Protocol、ISO 14064-1）及组织边界（运营控制法）/计算方法。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 16
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "温室气体排放",
      "number": "S2 第29(a)(ii)-(iii)段-4",
      "name": "温室气体计量方法、输入资料或假设变更及原因说明",
      "disclosureDesc": "披露汇报期内温室气体计量方法、输入资料、排放因子或基准假设是否发生重大变更，如有变更则说明具体变动内容及原因。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "管理方法",
      "orderNum": 17
    },
    {
      "level1": "IFRS S2",
      "level2": "核心内容-指标与目标",
      "level3": "气候相关目标",
      "number": "S2 第33段-1",
      "name": "2038年运营范围净零排放目标设定详情（范围1+2绝对减排≥90%）",
      "disclosureDesc": "披露集团至2038年实现自身运营范围（范围1及范围2，覆盖95%以上）净零排放目标的指标、基准期、年均减排速率及绝对总量属性。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "核心披露",
      "indicatorCategory": "目标",
      "orderNum": 18
    }
  ],
  "GRI_STD": [
    {
      "level1": "GRI 2：通用披露（2021）",
      "level2": "管治",
      "number": "GRI 2-17",
      "name": "气候相关治理机构监管架构、技能及获悉机制",
      "disclosureDesc": "披露负责监督气候相关风险与机遇的治理机构（董事会/可持续发展督导组）职责、技能胜任能力、获悉方式与频率，以及在战略/重大交易/风控中的考量。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "管理方法",
      "orderNum": 1
    },
    {
      "level1": "GRI 300：环境议题",
      "level2": "GRI 305 排放",
      "number": "GRI 305-3 (Cat.5)",
      "name": "范围3类别5：运营中产生的废弃物排放量（tCO2e）",
      "disclosureDesc": "核算并披露类别5「运营中产生的废弃物」处置引致的温室气体排放量（tCO2e）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 2
    },
    {
      "level1": "GRI 300：环境议题",
      "level2": "GRI 305 排放",
      "number": "GRI 305-5 (物流材料)",
      "name": "绿色物流及环保材料应用减排量（tCO2e）及核算说明",
      "disclosureDesc": "披露通过新能源物流车队、智能分仓路由优化及再生/生物基低碳面料应用直接减少的温室气体排放量（tCO2e）、基准年及核算方法。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 3
    },
    {
      "level1": "GRI 300：环境议题",
      "level2": "GRI 306 废弃物",
      "number": "GRI 306-4 (有害)",
      "name": "有害废弃物回收/转移利用量（吨）",
      "disclosureDesc": "披露报告期内有害废弃物中通过合规再生、再循环或再利用转移处置的重量（吨）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 4
    },
    {
      "level1": "GRI 300：环境议题",
      "level2": "GRI 302 能源",
      "number": "GRI 302-1 (不可再生)",
      "name": "不可再生能源消耗量（MWh）",
      "disclosureDesc": "披露汇报期内组织内部不可再生能源总消耗量（兆瓦时 MWh，含汽油、柴油、天然气等直接能源及外购电力中的非可再生电力部分）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 5
    },
    {
      "level1": "GRI 300：环境议题",
      "level2": "GRI 303 水资源",
      "number": "GRI 303-5 (水压力区取水)",
      "name": "高/极高基线水压力地区取水量占总取水量百分比（%）",
      "disclosureDesc": "识别并计算位于高或极高基线水压力地区的取水量占集团总取水量的百分比（%）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 6
    },
    {
      "level1": "GRI 300：环境议题",
      "level2": "GRI 301 物料",
      "number": "GRI 301-3 (产品回收)",
      "name": "终端产品回收数量（件/吨）",
      "disclosureDesc": "披露报告期内通过旧衣回收、焕新工坊及洗护维修体系收集并重新融入价值链的终端产品数量（件/公吨）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 7
    },
    {
      "level1": "GRI 200：经济议题",
      "level2": "GRI 202 市场表现",
      "number": "GRI 202-2 (民族)",
      "name": "按民族划分的雇员人数（汉族/少数民族，人）",
      "disclosureDesc": "按民族划分披露汉族及少数民族雇员人数与少数民族高管人数（人）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 8
    },
    {
      "level1": "GRI 400：社会议题",
      "level2": "GRI 405 多元化与平等机会",
      "number": "GRI 405-2 (高管平均基本工资)",
      "name": "高管层女性对男性平均基本工资比率",
      "disclosureDesc": "按重要运营地统计并计算高管层女性对男性平均基本工资比率。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 9
    },
    {
      "level1": "GRI 200：经济议题",
      "level2": "GRI 202 市场表现",
      "number": "GRI 202-1 (男性最低工资比)",
      "name": "男性标准入职起薪与当地法定最低工资比率",
      "disclosureDesc": "自动计算重要运营地点男性标准入职起薪与当地法定最低工资之比。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 10
    },
    {
      "level1": "GRI 400：社会议题",
      "level2": "GRI 404 培训与教育",
      "number": "GRI 404-3 (非管理层)",
      "name": "非管理层定期绩效与职业发展考核覆盖率（%）",
      "disclosureDesc": "自动计算非管理层员工接受定期绩效与职业发展考核的覆盖百分比（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 11
    },
    {
      "level1": "GRI 200：经济议题",
      "level2": "GRI 201 经济绩效",
      "number": "GRI 201-1 (员工薪酬福利)",
      "name": "过去四年员工总成本（工资与福利，万元）",
      "disclosureDesc": "披露过去四个财政年度员工总成本（含工资、奖金与福利支出，万元），用于核算人力资本投资回报率（HC ROI）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 12
    },
    {
      "level1": "GRI 400：社会议题",
      "level2": "GRI 403 职业健康与安全",
      "number": "GRI 403-9 (员工LTIFR)",
      "name": "员工百万工时损失工时工伤频率（LTIFR）",
      "disclosureDesc": "披露及计算过去四年员工每百万工时损失工时工伤频率（LTIFR）（需同步收集员工损工伤事件数及员工总工时）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 13
    },
    {
      "level1": "GRI 400：社会议题",
      "level2": "GRI 410-412 安保/原住民/人权评估",
      "number": "GRI 412-1 (供应商评估比例)",
      "name": "开展人权影响评估的核心供应商比例（%）",
      "disclosureDesc": "自动计算开展人权审查或人权影响评估的核心供应商数量占核心供应商总数的比例（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 14
    },
    {
      "level1": "GRI 2：通用披露（2021）",
      "level2": "GRI 2 通用披露",
      "number": "GRI 2-6 (二级供应商)",
      "name": "二级（材料）供应商数量（家）",
      "disclosureDesc": "披露一级供应商上游的二级（材料）供应商数量（家）。层级定义：一级（直接）供应商为提供成品（如服装成衣、配件成品等）的直接供应商；二级（材料）供应商为一级供应商提供面料和辅料、包装材料及组件加工的供应商（含面料、辅料、拉链或织带等配件）；三级（原材料）供应商为原材料供应商（如羽绒、纱线、化学制剂等）；其他供应商为终端门店道具等非销售用途供应商。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 15
    },
    {
      "level1": "GRI 300：环境议题",
      "level2": "GRI 308 供应商环境评估",
      "number": "GRI 308-2 (三级环境评估)",
      "name": "完成Higg FEM或LCMP环境评估的三级供应商比例（%）",
      "disclosureDesc": "自动计算完成Higg FEM或LCMP环境评估的三级（羽绒/纱线/化学制剂等原材料）供应商数量占三级供应商总数的比例（%）（需同步收集完成评估的三级供应商家数）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 16
    },
    {
      "level1": "GRI 400：社会议题",
      "level2": "产品质量与安全（S3.1）",
      "number": "GRI 417-3",
      "name": "营销传播与广告合规违规事件数（宗）",
      "disclosureDesc": "披露报告期内发生的违反营销传播（含广告、推广及赞助）相关法规及自愿准则的事件数（宗）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "负面清单",
      "orderNum": 17
    },
    {
      "level1": "GRI 3：实质性议题（2021）",
      "level2": "实质性议题",
      "number": "GRI 3-2",
      "name": "财务价值创造维度实质性议题清单及管理指标",
      "disclosureDesc": "列出对企业财务价值创造（财务重要性）最重大的ESG议题清单、业务影响机制、管理方法与目标指标。",
      "esgDimension": "G",
      "nature": "QUALITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "管理方法",
      "orderNum": 18
    },
    {
      "level1": "GRI 400：社会议题",
      "level2": "GRI 405 多元化与平等机会",
      "number": "GRI 405-1 (董事会女性人数)",
      "name": "董事会女性董事人数（人）",
      "disclosureDesc": "填报报告期末董事会成员中女性董事人数（人）。",
      "esgDimension": "G",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "数据绩效",
      "orderNum": 19
    },
    {
      "level1": "GRI 200：经济议题",
      "level2": "GRI 205 反腐败",
      "number": "GRI 205-2 (商业伙伴数量)",
      "name": "接受反腐败政策沟通及培训的商业伙伴（供应商/加盟商）数量（家）",
      "disclosureDesc": "填报报告期内接受反腐败政策沟通及反贪污培训或签署廉洁协议的供应商、加盟商等商业伙伴数量（家）。",
      "esgDimension": "G",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "标准披露",
      "indicatorCategory": "培训",
      "orderNum": 20
    }
  ],
  "MSCI_ESG": [
    {
      "level1": "治理（G）",
      "level2": "公司治理",
      "level3": "高管薪酬 (Pay)",
      "number": "MSCI-PAY-01-1",
      "name": "高管薪酬中与气候绩效挂钩的机制说明",
      "disclosureDesc": "披露气候相关考量及减排/资源效率等KPI激励机制是否及如何纳入董事局主席、CEO、中高级管理层及工厂/部门管理层考核政策。",
      "esgDimension": "G",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "评分类别/机制": "公司治理扣分制"
      },
      "orderNum": 1
    },
    {
      "level1": "环境（E）",
      "level2": "气候变化",
      "level3": "产品碳足迹 (Product Carbon Footprint)",
      "number": "MSCI-PCF-04-2",
      "name": "范围2温室气体绝对总排放量（地域基准 Location-based，tCO2e）",
      "disclosureDesc": "披露汇报期内以地域为基准（Location-based）的范围2温室气体绝对总排放量（tCO2e），并说明合并会计集团与其他被投资方边界。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 2
    },
    {
      "level1": "环境（E）",
      "level2": "气候变化",
      "level3": "产品碳足迹 (Product Carbon Footprint)",
      "number": "MSCI-PCF-05-2",
      "name": "自建光伏及绿电/绿证采购减排量（tCO2e）及核算说明",
      "disclosureDesc": "披露通过自建分布式光伏发电、外购绿色电力及绿证交易等清洁能源举措直接减少的温室气体排放量（tCO2e）、基准年及核算方法。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 3
    },
    {
      "level1": "环境（E）",
      "level2": "气候变化",
      "level3": "产品碳足迹 (Product Carbon Footprint)",
      "number": "MSCI-PCF-06-1",
      "name": "气候目标设定审核程序及第三方验证状态（如SBTi验证）",
      "disclosureDesc": "披露气候目标的设定及审核方法、是否经过独立第三方（如SBTi）验证、对照国际气候协议审视情况及任何目标修订说明。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "目标",
      "extraAttrs": {
        "评分类别/机制": "目标得分 (Targets)"
      },
      "orderNum": 4
    },
    {
      "level1": "社会（S）",
      "level2": "产品责任",
      "level3": "化学品安全 (Chemical Safety)",
      "number": "MSCI-CS-04, MSCI-CS-06",
      "name": "成品及材料化学品危害与风险评估流程",
      "disclosureDesc": "披露针对成品及原料开展化学品健康与环境风险评估的方法与流程（覆盖有害物质识别、评估产品占收入比例、供应链协同及消费者化学认知传播举措）。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "评分类别/机制": "项目与举措得分"
      },
      "orderNum": 5
    },
    {
      "level1": "社会（S）",
      "level2": "产品责任",
      "level3": "化学品安全 (Chemical Safety)",
      "number": "MSCI-CS-08-1",
      "name": "MSCI化学品安全争议事件外部评级监测",
      "disclosureDesc": "监测MSCI ESG评级中关于产品或供应链含PFAS、禁用偶氮/芳香胺、甲醛超标或重大环境化学品事故引发的媒体/监管/诉讼争议事件扣分风险（定义依据MSCI Controversies方法论）。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "负面清单",
      "extraAttrs": {
        "评分类别/机制": "争议扣分 (Controversies)"
      },
      "orderNum": 6
    },
    {
      "level1": "环境（E）",
      "level2": "气候变化",
      "level3": "产品碳足迹 (Product Carbon Footprint)",
      "number": "MSCI-PCF-05-3",
      "name": "通过节能技改及能效提升直接减少的能源消耗量（MWh/GJ）",
      "disclosureDesc": "披露报告期内通过设备迭代、空调/照明改造及智慧能源管控等节能技改项目直接减少的能源消耗量（MWh或GJ）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 7
    },
    {
      "level1": "社会（S）",
      "level2": "人力资本",
      "level3": "供应链劳工标准 (Supply Chain Labor Standards)",
      "number": "MSCI-SCLS-07",
      "name": "自身运营及供应链生活工资承诺与测算推进方法",
      "disclosureDesc": "披露自身运营及推动供应链向工人支付生活工资（Living Wage）的公开承诺及测算推进方法。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 8
    },
    {
      "level1": "社会（S）",
      "level2": "人力资本",
      "level3": "劳工管理 (Labor Management)",
      "number": "MSCI-LM-04",
      "name": "员工满意度/敬业度调查频率",
      "disclosureDesc": "披露定期开展员工满意度/敬业度/幸福感调查的频率（年度/半年度）及调查方式与核心维度。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "评分类别/机制": "项目与举措得分"
      },
      "orderNum": 9
    },
    {
      "level1": "社会（S）",
      "level2": "人力资本",
      "level3": "劳工管理 (Labor Management)",
      "number": "MSCI-LM-06-3",
      "name": "按性别划分的每名雇员平均受训时数（男性/女性，小时/人）",
      "disclosureDesc": "按性别（男性、女性）分别填报总培训时长并自动计算每名雇员平均受训时数（小时/人）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "评分类别/机制": "项目与举措得分"
      },
      "orderNum": 10
    },
    {
      "level1": "社会（S）",
      "level2": "人力资本",
      "level3": "供应链劳工标准 (Supply Chain Labor Standards)",
      "number": "MSCI-SCLS-03",
      "name": "拣选供应商时促使多用环保产品及服务与基于劳工/ESG绩效选商机制",
      "disclosureDesc": "描述在拣选供应商时促使多用环保产品及服务的惯例（含执行与监察方法），以及将劳工/ESG评级表现作为供应商准入与订单分配依据的机制。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 11
    },
    {
      "level1": "社会（S）",
      "level2": "人力资本",
      "level3": "供应链劳工标准 (Supply Chain Labor Standards)",
      "number": "MSCI-SCLS-04-1",
      "name": "供应商劳工合规审核实施实质证据",
      "disclosureDesc": "披露对供应链开展劳工合规审核的实质性证据（审核报告数量、覆盖工厂范围、第三方证书与整改验证记录等）。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 12
    },
    {
      "level1": "社会（S）",
      "level2": "人力资本",
      "level3": "供应链劳工标准 (Supply Chain Labor Standards)",
      "number": "MSCI-SCLS-04-5",
      "name": "不预先通知突击审核占供应商总审核次数比例（%）",
      "disclosureDesc": "自动计算不预先通知突击审核次数占供应商总审核次数的比例（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 13
    },
    {
      "level1": "社会（S）",
      "level2": "人力资本",
      "level3": "供应链劳工标准 (Supply Chain Labor Standards)",
      "number": "MSCI-SCLS-02",
      "name": "供应商能力建设培训覆盖供应商比例（%）",
      "disclosureDesc": "自动计算接受能力建设培训或发展措施支持的供应商及重要供应商占比（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "培训",
      "extraAttrs": {
        "评分类别/机制": "实践得分 (Practices)"
      },
      "orderNum": 14
    },
    {
      "level1": "治理（G）",
      "level2": "公司治理",
      "level3": "董事会 (Board)",
      "number": "MSCI-BRD-04-3",
      "name": "全面风险管理（ERM）治理架构、风险偏好及评估流程",
      "disclosureDesc": "披露董事会及风险管理委员会监督架构、风险偏好设定、全面风险管理流程（敏感性/压力测试、风险文化及内部审计）。",
      "esgDimension": "G",
      "nature": "QUALITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "评分类别/机制": "公司治理扣分制"
      },
      "orderNum": 15
    },
    {
      "level1": "治理（G）",
      "level2": "公司治理",
      "level3": "董事会 (Board)",
      "number": "MSCI-BRD-03",
      "name": "董事年度会议平均出席率（%）",
      "disclosureDesc": "披露及计算全体董事在报告期内出席董事会会议的平均出席率（%）。",
      "esgDimension": "G",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "评级考察",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "评分类别/机制": "公司治理扣分制"
      },
      "orderNum": 16
    }
  ],
  "SP_CSA": [
    {
      "level1": "环境维度",
      "level2": "气候战略",
      "number": "CSA-2.6.4-1",
      "name": "气候相关治理机构监管架构、技能及获悉机制",
      "disclosureDesc": "披露负责监督气候相关风险与机遇的治理机构（董事会/可持续发展督导组）职责、技能胜任能力、获悉方式与频率，以及在战略/重大交易/风控中的考量。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "管理方法",
      "orderNum": 1
    },
    {
      "level1": "环境维度",
      "level2": "气候战略",
      "number": "CSA-2.6.7-2",
      "name": "气候风险和机遇对当期财务影响的量化金额（万元）",
      "disclosureDesc": "量化披露气候风险和机遇对当期营业收入、营业成本、资本开支、资产负债账面价值及现金流的实际财务影响金额（万元）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 2
    },
    {
      "level1": "环境维度",
      "level2": "气候战略",
      "number": "CSA-2.6.2-2",
      "name": "范围2温室气体绝对总排放量（市场基准 Market-based，tCO2e）",
      "disclosureDesc": "披露汇报期内以市场为基准（Market-based）的范围2温室气体绝对总排放量（tCO2e）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 3
    },
    {
      "level1": "环境维度",
      "level2": "气候战略",
      "number": "CSA-2.6.10-3",
      "name": "气候目标设定审核程序及第三方验证状态（如SBTi验证）",
      "disclosureDesc": "披露气候目标的设定及审核方法、是否经过独立第三方（如SBTi）验证、对照国际气候协议审视情况及任何目标修订说明。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "目标",
      "orderNum": 4
    },
    {
      "level1": "环境维度（鞋服行业专属）",
      "level2": "产品管理",
      "number": "CSA-2.8.2-1",
      "name": "成品限用物质（RSL）合规检测验证流程",
      "disclosureDesc": "披露用于验证成品及面辅料符合限用物质法规（RSL）的检测流程，包括实验室测试类型（自有实验室/第三方CNAS机构）、检测项目（pH/甲醛/偶氮/总氟等）、抽检频率与SOP。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "管理方法",
      "orderNum": 5
    },
    {
      "level1": "环境维度",
      "level2": "水资源",
      "number": "CSA-2.5.2-2",
      "name": "总排水量（万立方米）",
      "disclosureDesc": "按去向（工业园区污水管网、厂区污水处理站达标排放等）披露总排水量（万立方米）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 6
    },
    {
      "level1": "环境维度（鞋服行业专属）",
      "level2": "可持续原材料",
      "number": "CSA-2.9.2",
      "name": "优先原材料【面料】环境社会威胁因素与采购管理策略",
      "disclosureDesc": "披露优先原材料「面料」（聚酯纤维/聚酰胺等）面临的环境/社会威胁因素（石油基大宗价格波动、碳排/化学品/废水监管）、业务风险机遇及低碳再生/生物基替代策略。",
      "esgDimension": "E",
      "nature": "QUALITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "管理方法",
      "orderNum": 7
    },
    {
      "level1": "社会维度",
      "level2": "劳工实践",
      "number": "CSA-3.1.3",
      "name": "反歧视及反骚扰政策与申诉惩处机制",
      "disclosureDesc": "披露全集团范围明确禁止性骚扰及非性骚扰的反歧视反骚扰政策、保密举报升级渠道及违规惩处机制。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "管理方法",
      "orderNum": 8
    },
    {
      "level1": "社会维度",
      "level2": "人力资本管理",
      "number": "CSA-3.3.5-2",
      "name": "员工主动离职率（%，总计）",
      "disclosureDesc": "自动计算报告期内全体员工主动离职率（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 9
    },
    {
      "level1": "社会维度",
      "level2": "人力资本管理",
      "number": "CSA-3.3.6",
      "name": "按性别划分的定期绩效与职业发展考核覆盖率（男性/女性，%）",
      "disclosureDesc": "按性别（男性、女性）分别统计并自动计算接受定期绩效与职业发展考核（含目标管理/360度评价/半年度及过程考核）的员工覆盖百分比（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 10
    },
    {
      "level1": "社会维度",
      "level2": "职业健康与安全",
      "number": "CSA-3.4.2",
      "name": "职业健康安全管理体系（ISO 45001）覆盖工作者比例（%）",
      "disclosureDesc": "自动计算ISO 45001等职业健康安全管理体系覆盖的员工及非雇员工作者人数占总工作者人数的百分比（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 11
    },
    {
      "level1": "治理与经济维度",
      "level2": "供应链管理",
      "number": "CSA-1.7.5-1",
      "name": "按地理区域（中国大陆/港澳台/海外）划分的原材料供应商数目（家）",
      "disclosureDesc": "按地理区域（中国大陆、港澳台地区、海外地区；含大陆华东/华南/华北等明细）统计报告期内原材料供应商数目（家）。",
      "esgDimension": "G",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 12
    },
    {
      "level1": "治理与经济维度",
      "level2": "供应链管理",
      "number": "CSA-1.7.5-7",
      "name": "采用案头评估（Desk Assessment）的供应商数量（家）",
      "disclosureDesc": "填报报告期内通过系统证据验证方式开展案头评估的供应商及重要供应商数量（家）（去重口径）。",
      "esgDimension": "G",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 13
    },
    {
      "level1": "社会维度",
      "level2": "客户关系管理",
      "number": "CSA-3.5.3",
      "name": "客户综合满意度调查得分（%）",
      "disclosureDesc": "披露报告期及过去四年集团客户综合满意度调查得分（%）。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "数据绩效",
      "orderNum": 14
    },
    {
      "level1": "治理与经济维度",
      "level2": "实质性",
      "number": "CSA-1.3.1-2",
      "name": "双重重要性评估流程、准则及重要持份者参与过程与结果",
      "disclosureDesc": "披露识别重要ESG因素的流程与准则（双重重要性原则、频率、矩阵排序、融入ERM、第三方验证及董事会签批）及重要持份者参与过程与结果。",
      "esgDimension": "G",
      "nature": "QUALITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "管理方法",
      "orderNum": 15
    },
    {
      "level1": "治理与经济维度",
      "level2": "公司治理",
      "number": "CSA-1.2.3",
      "name": "董事会领导架构（董事长与CEO是否分设/独立主席/首席独立董事）",
      "disclosureDesc": "披露董事长是否独立、是否与CEO分设，若主席非独立是否指定独立首席董事，及是否存在领导层治理关切。",
      "esgDimension": "G",
      "nature": "QUALITATIVE",
      "disclosureLevel": "问卷填报",
      "indicatorCategory": "管理方法",
      "orderNum": 16
    }
  ],
  "SASB_CG_AA": [
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "产品化学品管理",
      "number": "CG-AA-250a.1-1",
      "name": "成品限用物质（RSL）合规检测验证流程",
      "disclosureDesc": "披露用于验证成品及面辅料符合限用物质法规（RSL）的检测流程，包括实验室测试类型（自有实验室/第三方CNAS机构）、检测项目（pH/甲醛/偶氮/总氟等）、抽检频率与SOP。",
      "esgDimension": "GENERAL",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 1
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "产品化学品管理",
      "number": "CG-AA-250a.1-2",
      "name": "《波司登化学品限用物质清单（RSL）》覆盖范围及公开情况",
      "disclosureDesc": "披露《化学品限用物质清单（RSL）》涵盖的受限化学物质类别数量、国内外法规及AFIRM标准对标口径，以及面向公众与供应商的公开渠道。",
      "esgDimension": "GENERAL",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 2
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "产品化学品管理",
      "number": "CG-AA-250a.1-3",
      "name": "供应链限用物质合规验证与不合格整改机制",
      "disclosureDesc": "披露针对一级原材料及二级供应商面辅料开展RSL合规抽检、不合格品拦截处置及要求供应商限期整改复检的闭环管理机制。",
      "esgDimension": "GENERAL",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 3
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "产品化学品管理",
      "number": "CG-AA-250a.2-1",
      "name": "成品及材料化学品危害与风险评估流程",
      "disclosureDesc": "披露针对成品及原料开展化学品健康与环境风险评估的方法与流程（覆盖有害物质识别、评估产品占收入比例、供应链协同及消费者化学认知传播举措）。",
      "esgDimension": "GENERAL",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 4
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "产品化学品管理",
      "number": "CG-AA-250a.2-2",
      "name": "绿色化学设计准则与替代评估实践",
      "disclosureDesc": "披露新产品研发设计阶段应用的绿色化学原则（如禁用C8含氟防水剂、无金属化合物膜、低化学助剂工艺、生物基及植物源材料替代）。",
      "esgDimension": "GENERAL",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 5
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "产品化学品安全与管理（E2.4）",
      "number": "CG-AA-250a.2-3",
      "name": "OEKO-TEX® STANDARD 100 化学安全认证覆盖率（%）",
      "disclosureDesc": "计算报告期内获得OEKO-TEX® STANDARD 100等生态纺织品认证的羽绒及面辅料/成品覆盖比例（%）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 6
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "产品化学品管理",
      "number": "CG-AA-250a.2-4",
      "name": "高关注化学品淘汰路线图与2030供应链有毒有害物质零排放目标",
      "disclosureDesc": "披露依据《化学品管控手册》制定的高关注化学品（如PFAS/C8、REACH SVHC、ZDHC MRSL禁用物质）淘汰路线图及2030年供应链有毒有害化学物质零排放战略目标进展。",
      "esgDimension": "GENERAL",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 7
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "原材料采购",
      "number": "CG-AA-440a.3-1",
      "name": "优先原材料【羽绒】环境社会威胁因素与采购管理策略",
      "disclosureDesc": "披露优先原材料「羽绒」面临的环境/社会威胁因素（疫病、极端天气、动物福利与合规追溯）、业务风险机遇及管理策略（优先采购RDS认证羽绒、CNAS/IDFB检测、与规模化养殖方长期合作）。",
      "esgDimension": "GENERAL",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 8
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "可持续原材料采购（E3.4）",
      "number": "CG-AA-440a.3-2",
      "name": "优先原材料【羽绒】原产地追溯覆盖率（%）",
      "disclosureDesc": "披露核心原材料「羽绒」通过GiMS及RDS溯源体系可追溯至原产地/养殖场/屠宰加工源头的采购比例（%）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 9
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "原材料采购",
      "number": "CG-AA-440a.4-1",
      "name": "优先原材料【羽绒】总采购重量（公吨）",
      "disclosureDesc": "披露报告期内成品所用优先原材料「羽绒」总采购重量（公吨，原态重量，不含包装与制造耗材）。",
      "esgDimension": "GENERAL",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 10
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "可持续原材料采购（E3.4）",
      "number": "CG-AA-440a.4-2",
      "name": "RDS责任羽绒标准认证采购量（公吨）",
      "disclosureDesc": "披露报告期内获得RDS（负责任羽绒标准）认证的羽绒采购重量（公吨）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 11
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "供应链劳工条件",
      "number": "CG-AA-430b.1-1",
      "name": "供应链环境及社会风险管理政策与公开《供应商行为准则》",
      "disclosureDesc": "披露管理供应链环境及社会风险的政策，以及涵盖童工、强迫劳动、工时薪酬、OHS、反歧视、结社自由、GHG/污染/资源/无毁林与反腐败条款的公开《供应商行为准则》。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 12
    },
    {
      "level1": "活动指标",
      "level2": "供应链规模（活动指标）",
      "number": "CG-AA-000.A-1",
      "name": "一级供应商（成衣/配件成品）数量（家）",
      "disclosureDesc": "披露与公司直接交易的一级供应商（Tier 1，成衣、配件成品制造厂）数量（家）。层级定义：一级（直接）供应商为提供成品（如服装成衣、配件成品等）的直接供应商；二级（材料）供应商为一级供应商提供面料和辅料、包装材料及组件加工的供应商（含面料、辅料、拉链或织带等配件）；三级（原材料）供应商为原材料供应商（如羽绒、纱线、化学制剂等）；其他供应商为终端门店道具等非销售用途供应商。",
      "esgDimension": "GENERAL",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 13
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "供应链治理与规模边界（S2.1）",
      "number": "CG-AA-000.A-2",
      "name": "二级（材料）供应商数量（家）",
      "disclosureDesc": "披露一级供应商上游的二级（材料）供应商数量（家）。层级定义：一级（直接）供应商为提供成品（如服装成衣、配件成品等）的直接供应商；二级（材料）供应商为一级供应商提供面料和辅料、包装材料及组件加工的供应商（含面料、辅料、拉链或织带等配件）；三级（原材料）供应商为原材料供应商（如羽绒、纱线、化学制剂等）；其他供应商为终端门店道具等非销售用途供应商。",
      "esgDimension": "S",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 14
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "供应链劳工条件",
      "number": "CG-AA-430b.3",
      "name": "供应链潜在风险最大的Top 3劳工及EHS风险",
      "disclosureDesc": "单独列明并填报当前识别出的供应链潜在风险最大的前三项劳工权益与职业健康安全（EHS）风险（CG-AA-430b.3）。",
      "esgDimension": "S",
      "nature": "QUALITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "管理方法",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 15
    },
    {
      "level1": "可持续发展披露主题与指标",
      "level2": "供应链环境影响",
      "number": "CG-AA-430a.1-1",
      "name": "符合废水排放许可或合同协议的一级供应商设施百分比（%）",
      "disclosureDesc": "自动计算一级供应商设施中符合废水排放许可证、排污合同协议或ZDHC废水指南标准的设施比例（%）；【计算公式】分子=经核验符合废水排放许可或合同协议的一级供应商涉水设施数量（家）；分母=存在工业废水排放的一级供应商设施总数（家）。",
      "esgDimension": "E",
      "nature": "QUANTITATIVE",
      "disclosureLevel": "行业指标",
      "indicatorCategory": "数据绩效",
      "extraAttrs": {
        "行业代码": "CG-AA"
      },
      "orderNum": 16
    }
  ]
};

export const FRAMEWORK_SEED_LIST: FrameworkSeedDefinition[] = [
  {
    code: 'HKEX_C2',
    name: '港交所《环境、社会及管治报告守则》（附录C2）',
    nameEn: 'HKEX ESG Reporting Code (Appendix C2)',
    category: 'REGULATORY',
    industry: 'ALL',
    publisher: '香港联合交易所',
    region: '中国香港',
    description:
      '涵盖B部分强制披露规定、C部分不遵守就解释条文及D部分气候相关披露要求，支持2025年生效版及历史版本并存管理。',
    frameOrder: 1,
    versions: [
      {
        versionCode: '2025版',
        versionName: '2025年1月1日生效版（含D部分气候披露）',
        effectiveDate: '2025-01-01',
        releaseNote: '新增D部分气候相关披露要求，全面对标IFRS S2框架。',
        status: 1,
        isDefault: true,
        rows: SEED_ROWS.HKEX_C2 || [],
      },
      {
        versionCode: '2024版',
        versionName: '历史基线版本（B/C部分）',
        effectiveDate: '2024-01-01',
        releaseNote: '包含B部分强制披露及C部分不遵守就解释条文，不含D部分气候专项。',
        status: 0,
        isDefault: false,
        rows: (SEED_ROWS.HKEX_C2 || []).filter(
          row => !row.level1.includes('D部分'),
        ),
      },
      {
        versionCode: '2026草案',
        versionName: '大型股强制气候披露过渡草案',
        effectiveDate: '2026-01-01',
        releaseNote: '未开启版本，用于准备2026年恒生综合大型股指数成份股强制气候披露更新。',
        status: 0,
        isDefault: false,
        rows: (SEED_ROWS.HKEX_C2 || []).map(row => ({
          ...row,
          disclosureLevel: row.level1.includes('D部分')
            ? '强制披露'
            : row.disclosureLevel,
        })),
      },
    ],
  },
  {
    code: 'ISSB_S1_S2',
    name: 'ISSB 国际财务报告可持续披露准则（IFRS S1 & S2）',
    nameEn: 'IFRS Sustainability Disclosure Standards (S1 & S2)',
    category: 'DISCLOSURE',
    industry: 'ALL',
    publisher: '国际可持续准则理事会（ISSB）',
    region: '全球通用',
    description:
      '包含可持续相关财务信息一般要求（IFRS S1）与气候相关披露（IFRS S2）四大核心支柱。',
    frameOrder: 2,
    versions: [
      {
        versionCode: '2023发布版',
        versionName: 'IFRS S1 & S2 正式发布版',
        effectiveDate: '2024-01-01',
        releaseNote: 'ISSB 正式生效基准版本，覆盖治理、战略、风险管理、指标与目标。',
        status: 1,
        isDefault: true,
        rows: SEED_ROWS.ISSB_S1_S2 || [],
      },
    ],
  },
  {
    code: 'GRI_STD',
    name: 'GRI 可持续发展报告标准',
    nameEn: 'GRI Standards (2021 + GRI 101 2024)',
    category: 'DISCLOSURE',
    industry: 'ALL',
    publisher: '全球报告倡议组织（GRI）',
    region: '全球通用',
    description:
      '覆盖GRI 2通用披露、GRI 3实质性议题、200/300/400专题标准及GRI 101生物多样性（2024）。',
    frameOrder: 3,
    versions: [
      {
        versionCode: '2024综合版',
        versionName: 'GRI 2021通用标准 + GRI 101生物多样性2024',
        effectiveDate: '2024-01-01',
        releaseNote: '整合GRI 101生物多样性新标准与既有经济/环境/社会专题披露项。',
        status: 1,
        isDefault: true,
        rows: SEED_ROWS.GRI_STD || [],
      },
      {
        versionCode: '2021基线版',
        versionName: 'GRI Standards 2021',
        effectiveDate: '2023-01-01',
        releaseNote: 'GRI 2021 通用披露及200/300/400专题基准版。',
        status: 1,
        isDefault: false,
        rows: (SEED_ROWS.GRI_STD || []).filter(
          row => !row.level1.includes('GRI 101'),
        ),
      },
    ],
  },
  {
    code: 'MSCI_ESG',
    name: 'MSCI ESG 评级考察指标库（纺织服装）',
    nameEn: 'MSCI ESG Rating Key Issues (Textiles & Apparel)',
    category: 'RATING',
    industry: '4',
    publisher: 'MSCI',
    region: '全球通用',
    description:
      '面向纺织服装行业的核心考察议题分解，包含公司治理扣分制、实践得分与绩效得分要点。',
    frameOrder: 4,
    versions: [
      {
        versionCode: '2025版',
        versionName: '纺织服装行业10大核心议题版',
        effectiveDate: '2025-01-01',
        releaseNote: '覆盖气候变化、化学品安全、供应链劳工、公司治理等核心考察指标。',
        status: 1,
        isDefault: true,
        rows: SEED_ROWS.MSCI_ESG || [],
      },
    ],
  },
  {
    code: 'SP_CSA',
    name: '标普全球企业可持续发展评估（S&P Global CSA）',
    nameEn: 'S&P Global Corporate Sustainability Assessment',
    category: 'RATING',
    industry: '4',
    publisher: 'S&P Global',
    region: '全球通用',
    description:
      '标普CSA问卷核心题项与评分要求分解，涵盖治理与经济、环境、社会三大评估维度。',
    frameOrder: 5,
    versions: [
      {
        versionCode: '2026版',
        versionName: 'S&P Global CSA 2026 问卷版',
        effectiveDate: '2026-01-01',
        releaseNote: '同步2026年度CSA问卷题项与行业专属议题评分口径。',
        status: 1,
        isDefault: true,
        rows: SEED_ROWS.SP_CSA || [],
      },
    ],
  },
  {
    code: 'SASB_CG_AA',
    name: 'SASB 服装、配饰和鞋类行业标准（CG-AA）',
    nameEn: 'SASB Apparel, Accessories & Footwear Standard',
    category: 'INDUSTRY',
    industry: '4',
    publisher: 'ISSB / SASB',
    region: '全球通用',
    description:
      'SASB 消费品板块服装、配饰和鞋类（CG-AA）行业披露主题、技术协议及活动指标。',
    frameOrder: 6,
    versions: [
      {
        versionCode: '2023-12版',
        versionName: 'ISSB 国际化修订版（CG-AA）',
        effectiveDate: '2023-12-01',
        releaseNote: '对标IFRS S1行业指引的SASB CG-AA指标分解。',
        status: 1,
        isDefault: true,
        rows: SEED_ROWS.SASB_CG_AA || [],
      },
    ],
  },
];
