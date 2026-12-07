# 企业碳数据交互验证

日期：2026-09-23。最终范围按用户补充要求：使用 Ant Design 标准组件，仅参考原型的信息组织和交互，不复刻自定义视觉主题。

## 结论与修正

- 已撤回本轮深色企业标题区、自定义侧边导航及大幅样式覆盖，保留原有 Card、Table、Tabs、Descriptions、Select、Modal。
- 窄屏固定首列会遮挡后续数据：企业列表和指标表在小于 md 的屏幕取消固定列，保留表格内部横向滚动；390px 视口的页面宽度仍为 390px。
- 工商描述列跨度在小屏不匹配：列数和整行字段的 span 使用同一响应式值；标签宽度使用 Descriptions 自带属性，减少不必要换行。
- 交互新增：筛选结果数量、详情页签 URL 持久化、指标筛选恢复默认、报告刷新加载反馈、文本型指标历史记录文案。

## 视觉证据

- 来源：https://kkpone.github.io/carbondata-site/；详情参考：https://kkpone.github.io/carbondata-site/enterprise?from=admin
- 原型列表截图：`/private/tmp/esg-ui-evidence/source-list-desktop.png`
- 最终列表截图：`/private/tmp/esg-ui-evidence/list-final.png`
- 最终详情截图：`/private/tmp/esg-ui-evidence/detail-final.png`
- 最终窄屏列表截图：`/private/tmp/esg-ui-evidence/list-mobile-final.png`
- 桌面原型列表及实现已在同一比较输入中对照，均为 1280×900 CSS px / PNG px，DPR 1，无缩放归一化。窄屏实现为 390×844、DPR 1。
- 页面状态为列表及碳排放详情。实现预览是实际业务组件配合临时合成接口；有显著测试数据提示，不代表真实企业披露。原型包含后台外壳，组件预览不重复创建外壳，二者数据、行数不同，不声称像素级复刻。
- 字体与层级、间距与布局、色彩均有意保留项目 Ant Design 规范；没有新增品牌图片或伪造企业 Logo。文案对应已有数据能力，不新增原型里的导出、AI 或完整度百分比。上述风格差异是用户明确要求。
- 截图中的主要表头、按钮及表格文字可读，不需要另做放大的局部图。

## 验证

- 定向 TypeScript：0 条诊断；三个组件 ESLint 通过；git diff --check 通过。
- `node scripts/test-iesg.cjs`：3 项通过，覆盖数值/文本/零值、趋势期间与单位分组、匿名客户端和不透明 ID。
- 浏览器验证：搜索、行业筛选、分页、返回列表筛选恢复、空结果、错误重试入口、详情页签刷新恢复、期间切换及恢复默认、趋势弹窗、文本弹窗、报告链接属性和产品碳足迹空态。
- 预览仍可见 Ant Design 内部 rc-overflow 在卸载时的开发态状态更新警告，未观察到交互失败；未为此修改或升级依赖。
- 测试网关请求超时，真实接口联调未通过；完整后台登录及菜单外壳未在本次组件预览中验证。临时合成接口不进入产品代码。

## 交付检查

- 仅修改企业碳数据的三个 TSX 文件及局部适配样式，保留用户原有暂存内容。
- 无新增依赖、SQL、Nacos 或后端改动，无提交或推送。

final result: passed（限定为本次 Ant Design 交互与组件展示；真实接口及后台整页联调不包含在此结论内）

## 性能优化后的真库联调补充

2026-09-23 后续已启动实际新后端（仅 localhost、禁止 Nacos 注册）并只读连接测试库，实际前端组件的分页也已联调。验证 441 个 ESG 指标按 20/50 条分页、末页 1 个指标、切换每页条数与期间回到第一页、恢复默认及单项完整历史。此前的合成组件验证保留为历史记录；远程网关的间歇超时仍未确认根因。本轮完整性能与查询对照记录见后端 `carbonstop-modules/carbonstop-enterprise-data/support/iesg/PERFORMANCE.md`。

## 2026-09-23 企业详情展示优化

**范围与视觉来源**

- 项目：`new-carbon-cloud-admin`；本轮仅修改 `Detail.tsx`、`MetricsPanel.tsx` 和 `style.less`，保留既有分页、匿名请求及真实数据语义。
- 来源：https://kkpone.github.io/carbondata-site/enterprise?from=admin 。使用其企业抬头、工商信息、左侧维度导航、报告列表及分类年度表的层次。按用户要求保留 Ant Design，而非复刻其所有组件。
- 实现：http://127.0.0.1:4330/enterpriseCarbonData/detail?companyId=G7Jk3%2Fe8MNV59kYXsBt6yw%3D%3D&tab=carbon 。预览直接引用项目组件，经本地前端代理读取测试网关；未启动本地 Java 服务。
- 原型为华能示例数据，实现为测试库福耀玻璃数据，企业名称、字段长度、期间及报告数量不作像素等同判断。

**截图与对比证据**

- 桌面：CSS viewport 1440×1000，原型与实现均为 1440×1000 JPEG，无密度缩放。同一工具输出内并列核对 ESG 首屏：`/private/tmp/enterprise-detail-design-qa/reference-desktop.jpg`、`/private/tmp/enterprise-detail-design-qa/implementation-desktop.jpg`。
- 聚焦指标区：同尺寸碳排放页签，检查分类行、表头、趋势图标和数值列；`/private/tmp/enterprise-detail-design-qa/reference-metrics.jpg`、`/private/tmp/enterprise-detail-design-qa/implementation-metrics.jpg`。
- 窄屏：CSS viewport 390×844，截图 `/private/tmp/enterprise-detail-design-qa/mobile-metrics.jpg`；页面 scrollWidth 等于视口宽度，指标仅在表格内部横向滚动。测试后已恢复浏览器默认视口。

**对比与修正记录**

- 首轮 P2：工商信息新增字段导致 Descriptions 跨行 span 警告；调整为完整的 12 项网格，将证券信息保留在可展开的资料说明中，最终刷新无该警告。
- 首轮 P2：企业标签较多时挤占窄屏首屏；改为桌面六个、窄屏三个标签，其余通过“更多标签”可点击查看。
- 首轮 P2：同一维度下重复表头、筛选标签换行脱离控件；改为每维度一张表，以分类行分隔，标签与选择器成组换行。复查桌面与窄屏均通过。
- 字体：保留后台系统中文字体与 Ant Design 字号；企业名称 26px、模块标题 24px、表格正文遵循组件字号。较原型略大的正文是可读性和现有组件约束下的有意调整。
- 布局：白色信息面板、224px 桌面导航、20px 模块间距；窄屏顶部页签。数据来源和完整性提示折叠展示，可主动展开。
- 颜色：深绿色企业抬头、浅绿色活动导航和分类行、浅色表头；全部样式限定在企业详情页面。
- 资产：使用现有 Ant Design 图标，无新增位图、外部字体或虚构企业 logo。企业头像使用通用企业图标。
- 内容：仅渲染真实接口数据，不复制原型评级、智能解读、导出或未披露指标。保留缺失值、单位币种变化、报告来源回退及产品页签空状态。

**交互与静态验证**

- ESG：真实总数 441；第一页 20 个指标、末页 1 个，分类标题不计入分页数量；切换 50 条后回到第一页，实际返回 50 个指标。
- 碳排放 / ESG / 产品碳足迹页签切换及 URL 状态正常，产品碳足迹显示“暂无数据”。
- 单项趋势：取水量展示实际 2022—2025 年数值及折线；不增加缺失年份，请求仍使用单项全历史接口语义。
- 联系方式、完整性说明、证券信息和全部标签可展开；报告按真实数据展示 39 份并保留独立分页及有效外链入口。未打开全部外部附件验证其内容。
- 定向 TypeScript：0 diagnostics；定向 ESLint：无错误和警告；现有五个 IESG 测试通过；git diff --check 通过。
- 最终刷新并完成数据加载后检查控制台：无新增 error/warn。
- 未修改 Nacos、数据库、后端、依赖或已有 submodule 修改；无需新的 SQL 或接口发布。本地 19326、9236 无监听进程。
- 验证通过直接引用真实组件的前端预览完成，未重新验证整个后台登录及所有其他业务页面。

**Findings**

无剩余可复现的 P0/P1/P2 展示问题。原型与实装数据不同，以及保留 Ant Design 字号、真实查询筛选和完整性说明，属于有意差异。

final result: passed

### 后续调整：移除面包屑与复用原型图标

- 根据用户反馈删除详情面包屑，将返回列表按钮放到企业抬头，继续恢复 `returnSearch`。
- 从同一原型 DOM 原样提取五个 Tabler SVG：cloud、scale、footsteps、chevron-right、chart-bar，保存在功能目录 `icons/`；通过 CSS mask 继承当前颜色，不新增包依赖。
- 浏览器确认面包屑节点为 0、导航 SVG 资源正常显示、ESG 页签可切换、返回列表可用。
- 390×844 窄屏复查：首次返回按钮挤压名称，已调整到下一行；复查企业名称正常换行，scrollWidth 为 390，无横向页面溢出。
- 定向 TypeScript 0 diagnostics，ESLint 和 diff --check 通过；既有 API、分页代码及后端未调整。
- final result: passed

## 2026-09-23 新增数据概览

- 原型：https://kkpone.github.io/carbondata-site/admin 。实现路由 `/enterpriseCarbonData/overview`；保留 Ant Design 组件与现有后台外壳，不新增面包屑或字段管理页面。
- 本地预览：http://127.0.0.1:4331/enterpriseCarbonData/overview?days=7 。概览使用新 Java 查询生成的测试 MySQL 快照；列表和详情连接测试网关。快照与预览代理仅位于临时目录，不进入产品代码；本地 Java 服务保持关闭。

**视觉证据与对照**

- 桌面 1280×720：`/private/tmp/enterprise-overview-qa/reference.jpg`、`/private/tmp/enterprise-overview-qa/implementation.jpg`；同一工具输出内对照原型与实现首屏。
- 下半页聚焦行业结构：`/private/tmp/enterprise-overview-qa/reference-industry.jpg`、`/private/tmp/enterprise-overview-qa/implementation-industry.jpg`，同尺寸、同一工具输出核对。
- 窄屏 390×844：`/private/tmp/enterprise-overview-qa/mobile.jpg`；统计卡片纵向排列，scrollWidth=390，表格内部滚动。检查后恢复默认视口。
- 字体：复用后台系统字体及 Ant Design 字号，正文较原型更大；局部标题和辅助说明保持清晰层级。
- 布局：三张统计卡片、企业/报告分组柱状图、行业分布、最近五家企业依次排列；20px 间距、白色卡片与浅底色。组件预览未包含后台侧栏，生产页面复用现有后台外壳，不重复复制原型侧栏。
- 颜色：企业绿色、报告紫色、采集完成浅黄色；图表绿/紫系列与统计卡片保持一致。行业进度按真实企业占比计算，不照搬原型长度。
- 资产：复用已有 Ant Design 图标与图表库，无外部字体、位图或新增依赖。
- 内容：真实统计替代示例数；无质量评级和完整度百分比字段，因此显示“详情采集完成”及真实完成标记，明确其不代表全部披露。

**交互与验证**

- 7/30/90 天参数可用，浏览器验证切换 30 天、返回 7 天；URL 保存统计范围。
- 行业默认前六项，可展开全部 102 组；点击“电力生产”进入精确筛选后的企业列表，返回九家真实企业。
- 最近企业进入详情后可“返回概览”，恢复此前 30 天范围；列表亦有概览入口。
- 定向 TypeScript 0 diagnostics、ESLint 通过；既有前端五项测试、新增后端四项测试通过。新 XML/Service/Controller 连接真实 MySQL，只读匿名 MockMvc 请求 HTTP 200。
- 浏览器概览单独加载未发现运行错误；快速离开既有详情时曾出现 Ant Design rc-overflow 的卸载状态更新开发警告，未影响导航。保留为 P3，不为此升级或修改共享依赖。
- 未执行 DDL、修改远程 Nacos 或远程动态菜单。上线需发布新后端、追加精确白名单 `/enterprisedata/esg/overview`、发布前端并配置概览菜单；远程新接口/CORS及完整后台登录外壳未在本次预览中验收。

无剩余 P0/P1/P2 展示问题。统计含义、真实数据长度、Ant Design 字体及组件预览不带侧栏属于有意差异。

final result: passed（本地实现、真库查询和组件交互范围；不代表远程发布完成）


## 2026-09-23 按原型差异建议调整

- 维度/分类导航使用后端新增选项与参数，保留按指标分页及口径/期间；不对当前页做伪筛选。技术编码折叠，重复路径仅清理显示。
- 企业抬头使用简称头像、渐变背景；工商字段顺序对齐，压缩间距，资本保留原始精度加千分位，状态标签避免重复。侧栏补“数据维度”。
- 报告表收敛五列，标题打开报告，年度在日期提示中保留；刷新、分页和来源回退仍可用。
- 概览卡片补淡色装饰、行业名称左对齐、最近企业头像与证券代码副标题、日期展示及完整时间提示；不新增质量评级或同比。
- 现有预览可观察到工商字段、格式化金额、重复标签、导航标题和五列表头更新。新分类界面及最终响应式截图未完成：浏览器自动审批拒绝访问4332预览，正在等待用户明确授权；未通过其他浏览器或绕过限制。
- 定向TypeScript 0 diagnostics、ESLint无错误警告，前端6项测试与后端18项测试通过。真库只读生成52组分类响应；E95/S179/G167，概览多证券关联通过。没有启动Java HTTP服务、修改DDL或远程Nacos。
- 4332仅为前端预览，分类/概览使用新查询真库快照，资料/报告/趋势连接测试网关；未录制的筛选组合会明确报错，不伪造成功。
- 发布先后端后前端，旧后端未返回选项时不显示分类导航；本轮无新增接口路径/白名单。

final result: pending browser verification（代码、定向测试和只读真库验证完成）


## 2026-09-23 详情分区与胶囊分类筛选

本节替代上一节 pending browser verification 状态；用户已明确授权打开 4332，本轮未绕过浏览器审批。

- 视觉来源：用户提供的三张详情/分类截图，及 https://kkpone.github.io/carbondata-site/enterprise?from=admin 的 ESG 能源选中状态。
- 原型截图：`/private/tmp/iesg-detail-qa/reference-esg.png`。
- 实现截图：`/private/tmp/iesg-detail-qa/implementation-esg.png`；窄窗口碳排放：`/private/tmp/iesg-detail-qa/implementation-carbon.png`。
- 主要对照为 1280×720 的两张浏览器截图，同一工具调用同时返回，以环境绩效模块为聚焦区域。均为 1 倍输出，无额外密度缩放。源示例华能与实现真库福耀数据不同，数量、指标名称、行数不作像素一致性比较。
- 完整页面结构通过浏览器核对：工商信息 → 数据维度 → ESG 报告 → 环境 → 社会 → 治理；碳排放直接显示指标卡片。原型导出、智能解读和虚构评级继续不纳入本期。

**检查与修复**

- P1：此前全局指标分页使社会/治理不一定出现在首屏指标页。改为 E/S/G 独立查询、独立分页，分类按钮放在各自卡片中；默认能源/人力资源/股权与股东（缺失时使用下一实际分类）。
- P2：独立筛选条挤占内容。口径/期间移入对应卡片的 Ant Design Popover；分类是卡片内胶囊按钮。
- P2：加载时表头消失且表格骤缩。保留选项和年份表头、加载占位高度；隐藏旧记录与加载期间空数据文案。修复后重新捕获 ESG 对比截图，后续水资源切换正常。
- 字体/排版：保留后台系统字体和 Ant Design 正文字号，模块标题、维度标识、辅助计数保持层级；相较原型 1280 截图正文更大，属现有组件约束。
- 间距/布局：白色卡片、胶囊导航、固定指标/单位列、横向年度列；分类和分页局限当前区块。当前较窄窗口已检查顶部横向维度导航与表格内部滚动。
- 颜色：淡绿色表头和斑马纹、绿色激活分类、蓝色趋势图标、橙色碳排放分类标题。
- 图标/资产：继续使用原型已提取图标和 Ant Design 图标，无新增位图、外部字体或依赖。
- 文案/数据：报告五列；长文本按钮为“查看”；指标总数来自接口，未复制示例结构化字段数量。真库部分 valueText 自身就是“查看”，无正文时保留原始文本，不创建虚假链接。

**交互与验证**

- 能源分类 23 个指标：第一页 20 个（86 条期间记录），第二页 3 个（8 条期间记录），通过真实 Java/XML 只读查询补齐两页快照后浏览器验证。
- 在能源第二页选择水资源，回到第一页，共 9 个指标；社会与治理的选择/分页不受影响。恢复默认返回能源。
- 口径/期间筛选弹层显示真实选项，历史弹窗从测试网关加载余热发电量 2022—2025 记录。
- TypeScript 0 diagnostics、定向 ESLint 通过、现有 6 项前端测试通过、git diff --check 通过。
- 控制台无新功能运行异常；存在既有 Ant Design destroyOnClose 弃用与 rc-overflow 卸载开发警告（P3），不为此改共享依赖。
- 预览分类使用真库查询快照，资料/报告/趋势连接测试网关。未录制的口径/期间组合、完整后台登录外壳和远程新版分类 API 尚未做浏览器联调，不以本地验证代替发布验收。
- 后端、数据库结构、Nacos 均未修改。本次前端需要已有 dimension/category 查询版本先发布；旧版本缺少维度元数据时保留单表兼容展示。

本轮既定展示/分类范围无剩余 P0/P1/P2；未验证项如上。

final result: passed
