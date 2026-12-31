// Each entry is a reading outline. Keys are the library topic IDs, including the old shared URLs.
// The optional last field selects a verified exhibit from the corresponding section or a local interaction.
export const guides = {
  gri: {
    title: 'GRI 可持续发展报告标准',
    lead: '组织的活动和业务关系怎样影响经济、环境和人？以最重大的影响确定报告内容。',
    chapters: [
      [
        'gri-1',
        '通用、行业和议题标准怎样配合？',
        '符合 GRI 标准编制报告时，先遵循 GRI 1 的报告要求。行业标准帮助查漏，最终报告哪些议题取决于组织的实际和潜在影响。',
        'grimap',
      ],
      [
        'gri-2',
        '一般披露的五组信息',
        '报告组织与报告做法、活动和工作者、治理、战略及政策实践、利益相关方参与。各项覆盖的实体和期间应当说清楚。',
        'general',
      ],
      [
        'gri-3',
        '从影响确定实质性议题',
        '优先级取决于影响的重大程度。评估实际负面影响看严重程度，潜在负面影响还要考虑发生可能性。涉及潜在人权影响时，严重程度优先。',
        'material',
      ],
      [
        'gri-editions',
        '新旧披露项的衔接',
        '按报告或其他材料的发布日期核对适用文件。生物多样性、气候和能源的切换时间不同。',
        'editions',
      ],
      ['gri-index', '行业议题与披露项', '', 'gri'],
    ],
    related: [
      ['ashare', 'A 股指引与编制指南'],
      ['oecd', '负责任商业行为与尽责管理'],
    ],
  },
  sasb: {
    title: 'SASB 行业可持续会计标准',
    lead: '同一项可持续风险，对不同行业的财务影响可能不同。按业务活动查询 11 个板块、77 个行业的披露主题、指标代码和计量单位。',
    chapters: [
      [
        'sasb-overview',
        '一项指标怎样读？',
        '行业标准把主题与会计指标对应起来。以 CG-AA-250a.1 为例，代码由行业、主题和指标序号组成。技术规程解释定义、范围与计算方法，活动指标提供规模和业务背景。',
        'sasbcode',
      ],
      ['sasb-search', '查行业、议题和指标口径', '', 'sasb'],
      [
        'sasb-usage',
        '多种业务如何选行业？',
        '集团同时经营多类业务时，分别对照行业描述和实际活动。选出适用主题后，核对技术规程中的边界和单位，再判断哪些信息对投资者重要。',
        'sasbflow',
      ],
      [
        'sasb-issb',
        '与 IFRS S1 和 S2 的关系',
        '应用 IFRS S1 识别风险和机遇时，需参照 SASB 的披露主题并考虑其适用性。没有直接适用的 ISSB 准则时，对相关指标也要作适用性判断。气候信息还需对照 S2 行业实施指南。',
      ],
    ],
    related: [['ifrs', 'ISSB 准则与气候行业指南']],
  },
  ifrs: {
    title: 'ISSB 可持续披露准则',
    lead: 'IFRS S1 与 S2 配合使用，关注可能影响企业现金流、融资渠道或资本成本的可持续相关风险与机遇。',
    chapters: [
      ['ifrs-framework', 'ISSB 准则体系', '', 'issbMap'],
      [
        'ifrs-s1',
        '一般要求与报告边界',
        '报告主体与相关财务报表保持一致。评估风险和机遇时要考虑价值链中的资源和关系，解释可持续信息与财务报表之间的联系。',
        's1',
      ],
      [
        'ifrs-s2',
        '气候风险与机遇',
        '区分物理风险、转型风险和机遇，并交代影响可能出现的时间范围。下列四方面需要相互印证。',
        's2',
      ],
      ['ifrs-nature', '自然相关披露', '', 'issbNature'],
      [
        'ifrs-s2-industry',
        'S2 行业实施指南',
        'IFRS S2 要求披露行业指标。按实际业务查阅 2023 年分册，识别气候风险和机遇时参考披露主题，选择指标时参考相应的计量方法。两者都要判断适用性，无需逐项照填。',
        'ifrs',
      ],
      [
        'ifrs-basis',
        '准则、应用指南与结论基础',
        '准则正文及其组成部分规定要求。随附的实施指南帮助理解应用方式。结论基础说明理事会作出决定的理由。',
      ],
    ],
    related: [
      ['sasb', '查 SASB 行业指标'],
      ['tnfd', 'TNFD 自然相关披露建议'],
      ['tcfd', 'TCFD 四支柱'],
      ['ghg', '温室气体核算'],
    ],
  },
  ghg: {
    title: '温室气体核算体系',
    lead: '排放清单先界定哪些业务纳入集团，再把每项排放分入相应范围。同一笔排放在不同企业的清单里可能属于不同范围。',
    chapters: [
      [
        'ghg-boundary',
        '哪些业务计入集团？',
        '合并方法要在集团各层级一致使用。控制权法下，企业对具有相应控制权的业务计入全部排放。',
        'consolidation:table',
      ],
      ['ghg-scopes', '排放发生在哪里？', '区分自身排放源、消耗的外购能源和上下游其他间接排放。', 'scope'],
      [
        'ghg-scope2',
        '外购电力怎样核算？',
        '位置法反映用电地区的电网平均水平。存在符合要求的合同工具市场时，还需按市场法报告。两套结果分列，不相加。',
        'power',
      ],
      [
        'ghg-scope3',
        '价值链的 15 类排放',
        '从采购到售出产品的使用和报废，按活动归类。租赁资产是否计入范围三，取决于合并方法及是否已计入范围一或二。',
        'chain',
      ],
      ['ghg-basics', '清单的五项质量原则', '', 'principles:four_pillars'],
      [
        'ghg-report',
        '基准年和数据质量',
        '说明基准年、重算政策、所用方法和排除项。并购、剥离或方法变化显著改变可比性时，按重算政策调整历史数据。',
        'baseyear:table',
      ],
    ],
    related: [
      ['sbti', '设定减排目标'],
      ['carbonpricing', '内部碳价试算'],
    ],
  },
  sbti: {
    title: 'SBTi 企业科学碳目标',
    lead: '从基准年排放清单出发，分别核对目标覆盖多少排放、减排多少，以及在什么时间完成。',
    chapters: [
      [
        'sbti-versions',
        '目标提交与版本过渡',
        '目标验证采用哪个版本，取决于提交日期。下方覆盖率试算按 1.3.2 版的一般企业路径，行业专项要求须另行核对。',
        'dates',
      ],
      [
        'sbti-basics',
        '科学碳目标的起点',
        '以符合气候科学的减排路径设定目标。先确认组织类型与适用行业方法，再选择基准年、目标年和核算边界。',
      ],
      [
        'sbti-framework',
        '近期减排与长期净零',
        '近期目标推动当前行动，长期目标强调深度减排。达到净零时需中和残余排放，价值链外减缓行动不能抵减自身目标。',
        'four:four_pillars',
      ],
      [
        'sbti-boundary',
        '范围三是否达到近期目标门槛？',
        '按 1.3.2 版一般规则，范围一和二至少覆盖 95%。范围三占合计排放达到 40% 时，近期目标至少覆盖范围三排放的 67%。长期目标覆盖要求另行判断。',
        'coverage',
      ],
      [
        'sbti-process',
        '从清单到目标',
        '基准年要有完整且具代表性的数据，排除异常波动。核对范围、目标方法和基准年重算政策。',
        'five:process_flow',
      ],
      [
        'sbti-methods',
        '绝对量与强度',
        '绝对量目标约束排放总量，强度目标约束单位活动的排放。采用强度方法前先核对行业路径和活动量分母。',
        'reduce',
      ],
      [
        'sbti-validation',
        '验证与跟踪',
        '目标通过验证后仍需公开排放量和目标进度。边界、业务或方法发生重大变化时评估是否需要重算并重新验证。',
      ],
    ],
    related: [['ghg', '核算组织边界与排放范围']],
  },
  tcfd: {
    title: 'TCFD 气候相关财务披露建议',
    lead: '用四个问题串起 11 项建议披露。董事会监督什么，气候如何改变经营，企业怎样管理风险，又如何衡量结果？',
    chapters: [
      [
        'tcfd-basics',
        '四支柱与 11 项建议披露',
        '2017 年建议构成气候相关财务披露的基础。2021 年实施指南进一步说明如何应用。',
        'eleven:table',
      ],
      [
        'tcfd-governance',
        '治理的两个角色',
        '董事会监督风险和机遇，管理层负责评估与管理。分别交代信息如何上报、决策如何作出、进度如何监督。',
      ],
      [
        'tcfd-strategy',
        '从气候情景到财务影响',
        '分短、中、长期说明对业务和财务规划的影响，比较不同情景下的战略韧性。TCFD 建议包含一个 2°C 或更低升温情景。',
        'strategy',
      ],
      [
        'tcfd-risk',
        '接入整体风险管理',
        '说明气候风险怎样识别、评估、管理和持续监测，如何与其他风险比较优先级。',
        'identify-assess:process_flow',
      ],
      [
        'tcfd-metrics',
        '排放指标与目标',
        '解释指标与战略和风险管理的关系，披露范围一、范围二，并在适当时披露范围三。目标同时说明基准期、时间范围及进展。',
        'scope:table',
      ],
      [
        'tcfd-transition',
        '转型计划与准则承接',
        '转型计划将气候目标连接到业务变化、资金投入和监督。TCFD 已完成工作，IFRS S1 和 S2 承接了四支柱结构，应用时还需对照具体准则。',
        'elements:table',
      ],
    ],
    related: [
      ['ifrs', 'IFRS S1 与 S2 的披露要求'],
      ['tnfd', '自然相关披露'],
    ],
  },
  tnfd: {
    title: 'TNFD 自然相关财务披露建议',
    lead: '自然相关风险往往与地点有关。相同的取水量，在水源充足和长期缺水的流域，可能产生不同的影响和经营风险。',
    chapters: [
      [
        'tnfd-leap',
        'LEAP 如何识别自然相关问题？',
        'LEAP 是评估方法。四个阶段从地点开始，把依赖和影响连接到风险、机遇与管理行动。',
        'leap',
      ],
      [
        'tnfd-basics',
        '区分依赖、影响、风险和机遇',
        '依赖描述企业从自然获得的服务，影响描述企业怎样改变自然。两者都可能转化为经营风险或机遇。',
        'water',
      ],
      [
        'tnfd-governance',
        '治理与权利相关方',
        '14 项建议披露分属四支柱。治理除董事会和管理层职责外，还关注人权政策，以及与原住民、当地社区等利益相关方的互动。',
      ],
      [
        'tnfd-strategy',
        '战略与优先区位',
        '识别直接运营及上下游价值链中的优先区位，说明对业务模式、战略和财务规划的影响，以及不同情景下的韧性。',
      ],
      [
        'tnfd-risk',
        '风险与影响管理',
        '分别解释直接运营和上下游价值链的识别评估过程，再说明管理办法和与整体风险管理的衔接。',
        'identify:process_flow',
      ],
      [
        'tnfd-metrics',
        '指标与目标',
        '一组指标用于跟踪自然相关风险和机遇，另一组用于跟踪依赖与影响。结合地点、基线、时间和目标进度解释变化。',
        'nature',
      ],
    ],
    related: [['gri', 'GRI 生物多样性披露', 'gri-101']],
  },

  cdp: {
    title: 'CDP 企业问卷与评分',
    lead: '同一份答卷可以产生不同的环境议题得分。题目是否适用、所属评分层级和必备条件都会影响结果。',
    chapters: [
      [
        'cdp-questionnaire',
        '一份问卷如何分流？',
        '企业活动、规模和披露议题决定展示的问题。共用模块可以为多个议题提供信息，环境绩效问题按对应议题评分。',
        'modules:table',
      ],
      [
        'cdp-scoring',
        '从披露到领导力',
        '2026 年企业完整版按层计算得分。达到分数门槛还需满足相应的必备条件。各层百分比不能直接相加。',
        'score',
      ],
      [
        'cdp-climate',
        '气候变化',
        '治理、排放数据、核查、目标和行动分别影响相应题项。管理与领导力层还要按活动类别查权重。',
        'weight',
      ],
      [
        'cdp-water',
        '水安全',
        '从取水、耗水和排水数据追溯到流域与设施。判断风险暴露后，说明应对措施、目标以及覆盖范围。',
      ],
      [
        'cdp-forest',
        '森林',
        '逐一确认涉及的森林风险商品，说明产地追溯、认证、无毁林承诺和供应商行动。按当年方法核对商品适用范围。',
      ],
      [
        'cdp-basics',
        '如何对照年度文件',
        '问卷说明题目和跳转条件，评分方法说明得分依据，必要条件和权重文件分别约束等级与贡献。',
      ],
    ],
    related: [
      ['eudr', '零毁林法规与产品追溯'],
      ['ghg', '温室气体核算'],
    ],
  },
  sustainalytics: {
    title: 'Sustainalytics ESG 风险评级',
    lead: '这项评级衡量尚未得到管理的 ESG 风险对企业价值的影响。总分越高，剩余风险越大。以下按 2026 年 8 月方法文件 3.1 版讲解。',
    chapters: [
      [
        'sa-framework',
        '风险敞口怎样分解？',
        '总敞口中，企业有能力管理的部分由可管理风险系数确定。只有其中已经管理的部分才从敞口中扣除。',
        'risk',
      ],
      [
        'sa-reading',
        '企业总分与风险等级',
        '企业总分使用五个绝对风险区间。单个议题另有分档规则，不能套用下表。',
        'bands',
      ],
      [
        'sa-meis',
        '哪些议题进入评估？',
        '先按子行业识别重大 ESG 议题，再考虑企业自身情况。基准议题包括公司治理和利益相关方治理。系统性事件和公司特有事件也可能引入新的风险。',
        'riskparts',
      ],
      [
        'sa-exposure',
        '同一行业为何敞口不同？',
        '在完整模型中，子行业敞口提供起点，公司层面的议题调整系数反映产品结构、业务区域等差异。系数高于 1 时，该议题的公司敞口高于子行业基准。',
      ],
      [
        'sa-management',
        '管理措施与风险事件',
        '承诺、执行和实际结果共同反映管理水平。风险事件可能暴露制度没有解决的问题，并影响对管理有效性的评估。',
      ],
      [
        'sa-basics',
        '怎样比较两家企业？',
        '先比较企业整体风险水平，再分别查看敞口与管理缺口。即使管理水平接近，两家企业也可能因业务风险不同而得到不同分数。',
      ],
    ],
  },
  ecovadis: {
    title: 'EcoVadis 可持续发展评估',
    lead: '采购方可以先筛查供应商风险，再了解管理制度的执行情况。不同工具使用的数据和结果含义各有侧重。',
    chapters: [
      [
        'eco-rating',
        '可持续评级怎样看管理体系？',
        '围绕环境、劳工与人权、商业道德、可持续采购四个主题，结合公司行业、规模和经营地确定相关议题。',
        'eco',
      ],
      [
        'eco-medals',
        '奖牌看相对位置',
        '按记分卡发布时的比较群体计算百分位。还需核对主题最低分、负面事件和行业限制。',
        'medals',
      ],
      [
        'eco-badges',
        '徽章看承诺或进步',
        '承诺徽章看当前分数，快速进步徽章还要对比前一次评估。两者有各自的资格条件，不能只看总分的变化。',
      ],
      [
        'eco-carbon-rating',
        '碳评级',
        '关注排放管理体系，从温室气体清单、目标、减排行动及结果判断管理成熟度。',
      ],
      [
        'eco-carbon-risk',
        '碳风险',
        '结合当前排放强度和中期脱碳能力识别风险。相同的管理成熟度可能对应不同的排放暴露。',
      ],
      [
        'eco-iq-plus',
        'IQ Plus 风险筛查',
        '根据企业特征、行业和地区等信息对供应商群体初筛，定位需要优先调查的对象。',
      ],
      [
        'eco-vitals',
        'Vitals 基础评估',
        '通过较精简的问题了解供应商的基础做法，适合从大批供应商中识别后续需要深入核实的事项。',
      ],
    ],
  },
  guozheng: {
    title: '国证 ESG 评价方法',
    lead: '评价按主营业务设置指标和权重，反映企业在市场中的相对表现。以下采用国证指数 2026 年二季刊附录口径。',
    chapters: [
      [
        'gz-method',
        '从具体指标到 ESG 总分',
        '按权重从底层指标逐级汇总。相同主题在不同业务中的重要程度可能不同。',
        'cnlevels',
      ],
      ['gz-groups', '15 个主题覆盖哪些领域？', '', 'cntopics'],
      [
        'gz-grade',
        '十级评级与更新',
        '评级从 AAA 到 D 依次降低。国证按季度更新，遇到重大风险时还会结合类别、持续时间和敞口及时评估。',
        'cnrating',
      ],
    ],
  },
  assurance: {
    title: '可持续信息鉴证与审验',
    lead: '阅读鉴证声明时，先核对哪些信息被纳入、以什么标准评价、结论提供何种程度的保证。',
    chapters: [
      [
        'assur-basics',
        '一份报告可以只鉴证部分信息',
        '例如结论只覆盖指定年度的范围一和范围二排放，其他绩效数据和叙述性内容便不能一并视为已鉴证。',
        'assur',
      ],
      [
        'assur-types',
        '审验类型与程度分开看',
        'AA1000AS 的类型决定审验对象。中度和深度审验区分取证程度，需与类型组合判断。',
        'two-types:table',
      ],
      ['assur-aa1000', 'AA1000 的四项原则', '', 'principles:four_pillars'],
      [
        'assur-issa5000',
        'ISSA 5000 如何表达结论？',
        '适用于报告期间自 2026 年 12 月 15 日或以后开始，或报告时点在该日或之后的可持续信息鉴证业务，允许提前采用。',
        'conclusion-form:table',
      ],
      [
        'assur-mof6101',
        '财政部第 6101 号基本准则',
        '试行阶段自愿实施。承接业务前，需判断披露标准是否适当、是否能够取得所需证据，并明确鉴证对象、范围和预期使用者。',
        'level:table',
      ],
      [
        'assur-practice',
        '从委托范围到鉴证报告',
        '计划、风险评估和证据获取应当与预期保证程度相匹配。发现错报后评价其影响，并据此形成结论。',
        'process:process_flow',
      ],
    ],
    related: [['mof', '财政部企业可持续披露准则']],
  },
  esrs: {
    title: '欧盟可持续报告准则 ESRS',
    lead: 'CSRD 及其修订决定哪些企业承担报告责任，ESRS 规定可持续声明的内容与编排。以下聚焦修订后的第一套通用准则。',
    chapters: [
      [
        'esrs-architecture',
        '两项通用准则与十项专题准则',
        'ESRS 1 规定编制规则，ESRS 2 规定一般披露。其余专题按环境、社会和治理划分。',
        'esmap',
      ],
      [
        'esrs-materiality',
        '影响与财务两种重要性',
        '企业对人或环境的重大影响、可持续事项对企业的重大财务影响，任一方面达到重要性即可使事项重大。评估要考虑上下游价值链。',
        'double',
      ],
      [
        'esrs-climate',
        '气候专题怎样衔接战略和数据？',
        '从转型安排、风险和韧性，延伸到政策、行动、资源、目标和财务影响。',
        'list:table',
      ],
      [
        'esrs-revision',
        '修订与提前采用',
        '授权条例（EU）2026/1563 修订（EU）2023/2772。对 2026 年内开始的财年，符合条件的企业可以选择提前采用修订准则。',
      ],
      [
        'esrs-application',
        '财年起点决定适用文本',
        '修订版自 2027 年 1 月 1 日或以后开始的财年适用。生效日、报告涵盖期间和实际发布日期是三个不同概念。',
        'dates:table',
      ],
      [
        'esrs-basics',
        '适用范围由谁决定？',
        '识别报告主体及集团豁免时，先核对适用指令和成员国转化规定。非欧盟母公司的集团报告与欧盟子公司的报告需分别判断。',
      ],
    ],
    related: [
      ['materiality', '双重重要性评估工具'],
      ['gri', 'GRI 影响视角'],
      ['ifrs', 'ISSB 财务视角'],
    ],
  },
  csddd: {
    title: '欧盟企业可持续发展尽职调查指令',
    lead: 'CSDDD 关注企业运营、子公司及活动链中的实际和潜在人权与环境不利影响。企业是否直接适用，与作为商业伙伴被要求提供信息，要分开判断。',
    chapters: [
      [
        'csddd-scope',
        '哪些公司进入一般门槛？',
        '按（EU）2026/470 修订的第 2 条，核对普通公司单一财年的规模条件。',
        'duty',
      ],
      [
        'csddd-architecture',
        '集团和特殊安排',
        '通常需连续两个财年满足相应条件。一般规模试算未覆盖集团及特许经营、许可安排，还需核对公司形式和成员国实施规则。',
        'dutyGroups',
      ],
      [
        'csddd-chain',
        '活动链延伸到哪里？',
        '上游包括与生产产品或提供服务有关的活动。下游重点是为企业或代表企业开展的产品分销、运输及储存，并有法定排除项。',
        'dutyCheck',
      ],
      [
        'csddd-process',
        '风险导向的尽调循环',
        '按严重程度和可能性排序。监测结果和利益相关方反馈会影响下一轮识别。',
        's1:process_flow',
      ],
      [
        'csddd-response',
        '潜在影响与实际影响',
        '潜在影响重在预防及缓解。已经发生的影响应终止或尽量减轻，并结合企业对影响的参与程度判断补救责任。',
        'remedy',
      ],
      [
        'csddd-governance',
        '实施时间和持续责任',
        '成员国转化期限为 2028 年 7 月 26 日，相关措施自 2029 年 7 月 26 日适用。第 16 条公开沟通措施适用于 2030 年 1 月 1 日或以后开始的财年。',
        's1:card_grid',
      ],
    ],
    related: [['oecd', '经合组织尽责管理六步']],
  },
  eubr: {
    title: '欧盟电池法规 EUBR',
    lead: '电池类别决定哪些产品要求需要核查，经营者角色决定谁承担义务。嵌入设备或车辆的电池也要识别。',
    chapters: [
      [
        'eubr-scope',
        '电池类别与经营者角色',
        '先核对用途、重量和设计定义，再区分制造商、进口商、分销商等角色。',
        's2:table',
      ],
      [
        'eubr-passport',
        '哪些电池需要数字护照？',
        '自 2027 年 2 月 18 日起，按第 77 条核对电池护照。二维码标签与护照的范围不同。',
        'battery',
      ],
      [
        'eubr-product',
        '产品合规证据',
        '从设计限制、性能和安全要求，追溯到技术文件、合格评定和标签。每份证据应能对应具体型号。',
        's3:table',
      ],
      [
        'eubr-footprint',
        '碳足迹、再生材料与回收',
        '产品的生命周期排放、投入材料中的再生成分、报废后的回收效率分别衡量不同环节。',
        's3:table',
      ],
      [
        'eubr-due-diligence',
        '原材料供应链尽调',
        '（EU）2025/1561 将适用时间推迟至 2027 年 8 月 18 日。另核对营业额、集团关系、适用原料和豁免。',
        's2:process_flow',
      ],
      [
        'eubr-timeline',
        '分阶段适用的产品要求',
        '核对各项条文和配套法案的触发条件。投放市场的时间不能单独决定所有义务。',
        's3:table',
      ],
    ],
    related: [['csddd', '企业层面的尽调要求']],
  },
  eudr: {
    title: '欧盟零毁林法规 EUDR',
    lead: '先对照附件一的商品、产品描述和海关编码，再把具体批次追溯到生产地。仅凭原材料名称无法判断成品是否受管。',
    chapters: [
      [
        'eudr-products',
        '七类商品与相关产品',
        '牛、可可、咖啡、油棕、橡胶、大豆和木材。衍生产品是否纳入，取决于附件一列明的编码和描述。',
        's3:table',
      ],
      [
        'eudr-conditions',
        '三项条件需要同时满足',
        '零毁林看 2020 年 12 月 31 日后的土地变化。木材还涉及森林退化。合法生产和相应声明也需分别核实。',
        's1:card_grid',
      ],
      [
        'eudr-due-diligence',
        '尽职调查怎样形成判断？',
        '一般尽调需要收集信息、评估风险，并在需要时降低风险。只有达到无风险或风险可忽略的状态才可继续。',
        's1:process_flow',
      ],
      [
        'eudr-traceability',
        '从批次追溯到生产地',
        '混合批次需保留所有相关生产来源的对应关系。牛产品按规定追溯相关饲养场所。',
        's2:process_flow',
      ],
      [
        'eudr-benchmarking',
        '低风险地区可以简化什么？',
        '低风险分类不免除信息收集。出现混料、规避或不合规迹象时，须重新核对能否适用简化程序。',
        's1:card_grid',
      ],
      [
        'eudr-timeline',
        '按经营者与产品区分时间',
        '先查商品编码是否属于分期新增范围，再按经营者类型确认适用日。',
        'forestDates',
      ],
    ],
    related: [['cdp', 'CDP 森林评分', 'cdp-forest']],
  },

  cass: {
    title: '中国企业可持续发展报告指南 CASS-ESG 6.0',
    lead: '从报告章节找到议题，再把议题拆成可收集的信息。编制指南提供编写方法，上市公司的披露责任还需对照适用的交易所指引。',
    chapters: [
      [
        'cass-indicators',
        '从报告板块到具体指标',
        '前言与后记组织报告，环境、社会、治理三个板块承接主要议题。',
        'cass',
      ],
      [
        'cass-environment',
        '环境指标',
        'E1 覆盖气候变化，E2 关注污染防治和生态系统保护，E3 关注资源利用和循环经济。',
        'e2:table',
      ],
      [
        'cass-social',
        '社会指标',
        '乡村振兴、社会贡献、创新相关内容与员工、供应商和客户议题各有不同对象。',
        's3:table',
      ],
      [
        'cass-governance',
        '治理指标',
        '治理机制关注组织运行、沟通和风险管理。商业行为关注企业在经营中采用的制度及其执行。',
        'g1:card_grid',
      ],
      [
        'cass-process',
        '报告编制的八个环节',
        '指南列出从组织到总结的流程。是否参加报告评级由企业根据自身需要决定。',
        'eight:process_flow',
      ],
      [
        'cass-basics',
        '与交易所指引如何配合？',
        '按适用规则识别必须披露的事项。再根据指南把相应信息整理为政策、行动和可核对的数据，最后用索引标出披露位置。',
      ],
    ],
    related: [['ashare', '交易所指引与编制指南']],
  },
  oecd: {
    title: '经合组织负责任商业行为准则',
    lead: '围绕对人、环境和社会的实际与潜在不利影响，判断企业与影响的关系，再选择预防、减轻或补救措施。',
    chapters: [
      [
        'oecd-duediligence',
        '尽责管理的六项行动',
        '跟踪与沟通将新的问题带回识别环节，已经发生的影响还要考虑补救。',
        'six:process_flow',
      ],
      [
        'oecd-relation',
        '企业与不利影响是什么关系？',
        '企业造成或助长实际不利影响时，应提供补救或配合补救。仅通过业务关系直接关联时，重点是发挥影响力。',
        'relation',
      ],
      [
        'oecd-structure',
        '准则覆盖的十一章',
        '前三章介绍概念、一般政策和信息披露，后续章节按责任领域展开。',
        'map:table',
      ],
      [
        'oecd-revision',
        '2023 年修订',
        '气候、生物多样性、技术的使用以及供应链尽责管理得到进一步说明。企业需要考虑自身经营以外与产品和服务关联的影响。',
      ],
      [
        'oecd-ncp',
        '国家联络点怎样处理具体实例？',
        '国家联络点受理相关问题并可以提供斡旋，促进当事方沟通。程序与司法裁决有不同的作用。',
        'process:process_flow',
      ],
      [
        'oecd-linkage',
        '如何与其他框架衔接？',
        '识别出的不利影响可用于评估报告议题。披露过程、应对措施与效果时应保持影响对象和范围一致。',
        'compare:table',
      ],
      ['oecd-basics', '准则的效力', '准则是参加国政府向跨国企业提出的建议。企业还须遵循各经营地适用的法律。'],
    ],
    related: [
      ['csddd', '欧盟企业尽职调查指令'],
      ['gri', 'GRI 实质性议题', 'gri-3'],
    ],
  },
  iso26000: {
    title: 'ISO 26000 与 GB/T 36000 社会责任指南',
    lead: '组织如何在决策和日常经营中承担社会责任？以下按 GB/T 36000—2015 梳理责任原则、相关议题和组织实践。',
    chapters: [
      [
        'iso-basics',
        '从原则走到组织实践',
        '识别组织承担的责任，了解利益相关方受到的影响，再结合核心主题选择行动。',
        'iso',
      ],
      ['iso-principles', '七项原则', '原则用于检视组织的决策方式。', 'seven:card_grid'],
      [
        'iso-subjects',
        '七个核心主题',
        '组织治理决定责任如何进入决策和执行。审查其余主题时，结合实际影响判断具体议题是否相关。',
        'list:table',
      ],
      [
        'iso-stakeholders',
        '利益相关方参与',
        '先识别谁可能受到影响，再安排双向沟通，回应意见并评估是否需要调整决策。',
        'participate',
      ],
      [
        'iso-integration',
        '融入整个组织',
        '将识别出的重要问题分配到相关部门和业务流程，跟踪执行结果并据此改进。',
        'path:process_flow',
      ],
      ['iso-boundary', '认证、报告与约束力', '', 'line:card_grid'],
    ],
  },
  carbonpricing: {
    title: '碳定价机制与披露',
    lead: '履约成本来自适用的排放交易或碳税制度。企业也可自行设定内部价格，在投资决策中比较未来的碳成本。',
    chapters: [
      [
        'carbonpricing-basics',
        '排放交易与碳税',
        '两种机制都使排放产生价格信号，形成价格的方式不同。',
        'two-forms:table',
      ],
      [
        'carbonpricing-ets',
        '哪些排放会产生履约成本？',
        '先确认设施与气体覆盖范围，再核对履约排放、可用配额及抵销规则。交易价格、税率和企业内部假设需分别记录。',
      ],
      [
        'carbonpricing-internal',
        '内部碳价怎样影响项目比较？',
        '影子价格把排放差异纳入现金流敏感性分析。内部收费则可以在部门间形成实际资金流。',
        'price',
      ],
      [
        'carbonpricing-practice',
        '怎样设计内部价格？',
        '价格水平、覆盖范围、对决策的影响和随时间的变化需要一起说明。',
        'four-dimensions:table',
      ],
      [
        'carbonpricing-disclosure',
        '对外披露的两条线',
        '按 CDP 2026 年技术说明区分受监管的外部碳价与自行采用的内部碳价，说明价格单位、适用范围和实际决策用途。',
        'carbon',
      ],
      [
        'carbonpricing-linkage',
        '连接财务与气候信息',
        '比较内部碳价与预算、资产减值或情景分析中的价格假设。差异可能来自期间、地区和适用范围。',
      ],
    ],
    related: [
      ['ifrs', '气候指标与目标', 'ifrs-s2-metrics'],
      ['cdp', 'CDP 问卷与评分'],
    ],
  },
  greenfinance: {
    title: '绿色金融产品与项目认定',
    lead: '绿色项目的认定、融资产品的规则和后续信息披露是三个不同的问题。先确认资金用途与具体活动，再逐项核对。',
    chapters: [
      [
        'greenfinance-catalog',
        '什么活动符合目录？',
        '按 2025 年版目录先定位领域、大类和条目，再核对技术条件与引用标准。行业代码用于说明活动范围。',
        'catalog',
      ],
      [
        'greenfinance-transition',
        '新旧目录如何衔接？',
        '区分文件落款日 2025 年 6 月 27 日与施行日 2025 年 10 月 1 日。不同业务状态对应不同处理。',
        'cases:table',
      ],
      [
        'greenfinance-products',
        '绿色债券还需核对什么？',
        '项目符合目录后，仍要核对募集资金用途、项目遴选、资金管理和信息披露。',
        'definition:four_pillars',
      ],
      [
        'greenfinance-assessment',
        '评估认证的工作程序',
        '评估机构要核对独立性，检查活动和技术证据，并说明判断依据及结论范围。',
        'procedure:process_flow',
      ],
      [
        'greenfinance-disclosure',
        '怎样追踪资金和环境效益？',
        '存续期披露将实际资金使用与项目进展对应起来。比较环境效益时，分开列明预计值与实现值。',
        'env:four_pillars',
      ],
      [
        'greenfinance-basics',
        '绿色贷款如何落实到项目？',
        '尽职调查时核对用途和证据。发放后跟踪实际投向、技术条件变化和环境表现。',
        'greenloan:process_flow',
      ],
    ],
  },
};

export const documents = {
  gri: [
    ['GRI 通用、行业和议题标准', 'https://www.globalreporting.org/standards/'],
    ['GRI 414 供应商社会评估', 'https://www.globalreporting.org/pdf.ashx?id=16197&page=1'],
    [
      'GRI 305 与 102 的衔接',
      'https://www.globalreporting.org/publications/documents/english/gri-305-emissions-2016/',
    ],
  ],
  sasb: [
    ['SASB 行业标准下载', 'https://sasb.ifrs.org/standards/download/'],
    ['行业重要性查询', 'https://sasb.ifrs.org/standards/materiality-finder/'],
  ],
  ifrs: [
    ['IFRS S1 · 第 54 至 58 段', 'https://www.ifrs.org/content/dam/ifrs/publications/html-standards-issb/english/2023/issued/issbs1.html'],
    ['IFRS S2 · 第 12、32 段', 'https://www.ifrs.org/content/dam/ifrs/publications/html-standards-issb/english/2023/issued/issbs2.html'],
    ['行业指南的使用方法', 'https://www.ifrs.org/content/dam/ifrs/supporting-implementation/issb-standards/issb-industry-based-guidance-applying-issb-standards.pdf'],
    ['IFRS S2 行业实施指南 · 2023', 'https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards-issb/english/2023/issued/part-b/ifrs-s2-ibg.pdf.'],
    ['自然相关披露 · 项目进度', 'https://www.ifrs.org/projects/work-plan/biodiversity-ecosystems-and-ecosystem-services/ed-cl-nature-related-disclosures/'],
    ['自然相关披露 · 征求意见稿（中文）', 'https://www.ifrs.org/content/dam/ifrs/project/nature-related-disclosures/zh-issb-ed-2026-1-ps-nature-related-disclosures.pdf'],
    ['自然相关披露 · 随附指南与示例（中文）', 'https://www.ifrs.org/content/dam/ifrs/project/nature-related-disclosures/zh-issb-ie-2026-1-ps-nature-related-disclosures.pdf'],
    ['自然相关披露 · 结论基础（中文）', 'https://www.ifrs.org/content/dam/ifrs/project/nature-related-disclosures/zh-issb-bc-2026-1-ps-nature-related-disclosures.pdf'],
    ['自然相关披露 · 随附指南（英文）', 'https://www.ifrs.org/content/dam/ifrs/project/nature-related-disclosures/issb-ie-2026-1-ps-nature-related-disclosures.pdf'],
    ['自然相关披露 · 征求意见稿（英文）', 'https://www.ifrs.org/content/dam/ifrs/project/nature-related-disclosures/issb-ed-2026-1-ps-nature-related-disclosures.pdf'],
    [
      'IFRS S1、S2 及随附文件',
      'https://www.ifrs.org/issued-standards/ifrs-sustainability-standards-navigator/',
    ],
  ],
  ghg: [
    ['企业核算与报告标准', 'https://ghgprotocol.org/corporate-standard'],
    ['范围二指南', 'https://ghgprotocol.org/scope-2-guidance'],
    [
      '范围三标准 · 第五章',
      'https://ghgprotocol.org/sites/default/files/standards/Corporate-Value-Chain-Accounting-Reporing-Standard_041613_2.pdf#page=33',
    ],
  ],
  sbti: [
    ['企业净零标准与过渡安排', 'https://sciencebasedtargets.org/corporate-net-zero'],
    ['企业净零标准 1.3.2 · 版本记录', 'https://files.sciencebasedtargets.org/production/files/Net-Zero-Standard.pdf#page=4'],
    [
      '企业净零标准 2.0 常见问题',
      'https://files.sciencebasedtargets.org/production/files/Corporate-Net-Zero-Standard-V2-FAQs.pdf',
    ],
  ],
  tcfd: [
    [
      '气候相关财务披露建议',
      'https://www.fsb.org/2017/06/recommendations-of-the-task-force-on-climate-related-financial-disclosures-2/',
    ],
    ['TCFD 与 ISSB 的衔接', 'https://www.ifrs.org/sustainability/tcfd/'],
  ],
  tnfd: [
    [
      '自然相关财务披露建议',
      'https://tnfd.global/wp-content/uploads/2023/08/Recommendations-of-the-Taskforce-on-Nature-related-Financial-Disclosures.pdf',
    ],
    [
      'LEAP 方法与配套指南',
      'https://tnfd.global/wp-content/uploads/2023/08/Guidance_on_the_identification_and_assessment_of_nature-related-issues_The_TNFD_LEAP_approach_v1.pdf',
    ],
  ],
  cdp: [['CDP 企业问卷与评分文件 · 2026', 'https://www.cdp.net/en/disclose/question-bank']],
  sustainalytics: [
    [
      'ESG 风险评级与方法文件',
      'https://www.sustainalytics.com/investor-solutions/esg-research/esg-risk-ratings',
    ],
  ],
  ecovadis: [
    ['可持续评级方法', 'https://ecovadis.com/platform/methodology/'],
    ['奖牌和徽章', 'https://ecovadis.com/suppliers/ecovadis-medals-and-badges/'],
  ],
  guozheng: [
    [
      '国证指数 2026 年二季刊 · 附件第 10 至 11 页',
      'https://www.cnindex.com.cn/zh_information/research_reports/2025y_2000/202608/P020261101005179909612.pdf#page=11',
    ],
  ],
  assurance: [
    ['AA1000 系列', 'https://www.accountability.org/standards/'],
    [
      'ISSA 5000 的采用与实施',
      'https://www.iaasb.org/consultations-projects/issa-5000-adoption-and-implementation',
    ],
    ['财政部第 6101 号基本准则', 'https://kjs.mof.gov.cn/zhengcefabu/202601/t20260127_3982643.htm'],
  ],
  esrs: [
    [
      '修订授权条例（EU）2026/1563',
      'https://publications.europa.eu/resource/cellar/7c16cdc5-b556-11f1-81de-01aa75ed71a1.0006.01/DOC_1',
    ],
    [
      '报告范围修订指令',
      'https://publications.europa.eu/resource/cellar/2f337274-12b4-11f1-8870-01aa75ed71a1.0006.01/DOC_1',
    ],
  ],
  csddd: [
    [
      '企业尽调指令',
      'https://publications.europa.eu/resource/cellar/a416fd73-3a66-11ef-a1cb-01aa75ed71a1.0006.01/DOC_1',
    ],
    [
      '2026 年修订指令 · 第 4 条',
      'https://publications.europa.eu/resource/cellar/2f337274-12b4-11f1-8870-01aa75ed71a1.0006.01/DOC_1',
    ],
  ],
  eudr: [
    [
      '零毁林法规',
      'https://publications.europa.eu/resource/cellar/d80446fe-0660-11ee-b12e-01aa75ed71a1.0006.01/DOC_1',
    ],
    [
      '2025 年修订条例',
      'https://publications.europa.eu/resource/cellar/ce5c480c-dfa4-11f0-8439-01aa75ed71a1.0006.01/DOC_1',
    ],
    [
      '附件一产品范围修订（EU）2026/2102',
      'https://publications.europa.eu/resource/cellar/42f36e5a-b230-11f1-b9e5-01aa75ed71a1.0006.01/DOC_1',
    ],
  ],
  eubr: [
    [
      '电池法规',
      'https://publications.europa.eu/resource/cellar/d0065c31-2ce3-11ee-95a2-01aa75ed71a1.0006.01/DOC_1',
    ],
    [
      '供应链尽调修订',
      'https://publications.europa.eu/resource/cellar/fe1163e4-6cdd-11f0-bf4e-01aa75ed71a1.0006.01/DOC_1',
    ],
  ],
  cass: [['中国企业可持续发展报告指南 · 发布机构', 'https://www.crg6.net']],
  oecd: [
    [
      '经合组织准则 · 2023 年版',
      'https://www.oecd.org/content/dam/oecd/en/publications/reports/2023/06/oecd-guidelines-for-multinational-enterprises-on-responsible-business-conduct_a0b49990/81f92357-en.pdf',
    ],
  ],
  iso26000: [
    [
      '国家标准 GB/T 36000—2015',
      'https://openstd.samr.gov.cn/bzgk/gb/newGbInfo?hcno=83344903824DCAB8C107D5350077EE2E',
    ],
  ],
  carbonpricing: [
    ['CDP 企业问卷与技术说明', 'https://www.cdp.net/en/disclose/question-bank'],
    [
      '世界银行《碳定价现状与趋势》',
      'https://www.worldbank.org/en/publication/state-and-trends-of-carbon-pricing',
    ],
  ],
  greenfinance: [
    ['绿色金融支持项目目录', 'https://www.gov.cn/lianbo/bumen/202507/P020250715355775055443.pdf'],
    ['新旧目录衔接', 'https://www.nafmii.org.cn/ggtz/tz/202509/t20250930_323580.html'],
    ['中国绿色债券原则', 'https://www.nafmii.org.cn/ztbd/lszqbzwyh/tzgg/202208/P020220823662801433599.pdf'],
    ['评估认证', 'https://www.nafmii.org.cn/ggtz/gg/202603/t20260309_324913.html'],
    ['存续期披露', 'https://www.nafmii.org.cn/ztbd/lszqbzwyh/tzgg/202311/t20231129_316418.html'],
  ],
};

// Reading focus for each item in the Chinese GRI index, in the same order as the source disclosure items.
export const griFocus = {
  1: '先区分“符合”和“参照”两种报告方式，再核对适用的报告要求、内容索引和使用声明。',
  2: '把报告范围与组织结构对齐。员工和其他工作者分开统计，并交代治理机构如何监督影响管理。',
  3: '说明如何识别和评价影响、哪些议题最重大，再逐项交代管理措施、成效和利益相关方的反馈。',
  11: '沿油气勘探、开采、运输和退役过程，检查逸散排放、泄漏和社区影响。',
  12: '从煤炭开采到闭矿，兼顾矿工安全、环境修复和转型对就业及当地社区的影响。',
  13: '沿种植、养殖或捕捞环节，检查土地和资源使用、生物多样性、食品安全及劳动条件。',
  14: '结合矿区位置和矿山生命周期，检查尾矿、用水、社区权利与闭矿修复等影响。',
  101: '用地点串联影响来源与生态变化，说明优先关注哪些场址和供应链环节，以及采取了哪些措施。',
  102: '把转型、适应和公正转型与目标进展对应起来。排放、移除与碳信用分项列示。',
  103: '先划分组织内外的用能边界，再看自发能源、能源强度和节能措施带来的消耗变化。',
  201: '从直接创造和分配的经济价值出发，分别查看气候财务影响、退休福利义务和政府资助。',
  202: '按重要运营地比较标准起薪与当地最低工资，并查看高管中来自当地社区的比例。',
  203: '基础设施投入体现做了什么。评价间接经济影响，还要说明当地就业、收入或服务可及性如何变化。',
  204: '先界定何为当地供应商及重要运营地，再按采购支出计算当地供应商的占比。',
  205: '把运营点的风险评估、政策传达与培训、已确认的腐败事件及处理行动分开说明。',
  206: '核对报告期内涉及反竞争行为的待决及已结诉讼，并记录已结诉讼的主要结果。',
  207: '把税务政策、内部控制和利益相关方沟通，与各税收辖区的业务及税款数据对应起来。',
  301: '区分投入的原生与循环利用物料，再追踪售出产品及包装材料的回收情况。',
  302: '组织内外能耗分别核算。比较能源强度时，注明纳入的能源种类、边界和分母。',
  303: '区分取水、排水和耗水，单独关注缺水地区，以及排水质量对受纳水体的影响。',
  304: '查阅历史报告时，对照敏感区域附近的运营点、重大影响、栖息地和受威胁物种。',
  305: '区分三个范围的温室气体排放，并另行核对消耗臭氧层物质、氮氧化物等空气污染物。',
  306: '追踪废弃物怎样产生、多少进入回收等资源化环节、多少进入处置，分清有害与非有害废弃物。',
  308: '新供应商筛选反映准入环节。还要查已识别的重大负面环境影响和后续整改。',
  401: '分别看新进及离职、全职员工福利和育儿假后的返岗及留任情况。',
  402: '发生重大运营变化时，员工及其代表能提前多久获知？核对集体协议中的通知和协商安排。',
  403: '区分管理体系覆盖人数与工伤、职业健康结果。比较发生率时核对工作者范围和工时基数。',
  404: '将培训时长、技能提升及转岗支持与绩效和职业发展评估覆盖率分开看。',
  405: '比较治理机构和员工构成，再按员工类别和重要运营地查看男女基本工资及薪酬比。',
  406: '从已识别的歧视事件追踪调查、整改计划及实施结果。',
  407: '识别结社自由和集体谈判权可能受到侵犯的运营点及供应商，并说明保障措施。',
  408: '同时检查童工风险与未成年工从事危险工作的风险，识别涉及的地区和供应商。',
  409: '定位存在强迫或强制劳动重大风险的运营点及供应商，并跟进消除风险的措施。',
  410: '关注安保人员接受人权政策和程序培训的比例，以及外包安保组织是否适用相同要求。',
  411: '按事件跟进涉及原住民权利的侵害、审查、纠正行动与处理进度。',
  413: '分别查看社区参与和影响评价的覆盖情况，以及实际或潜在重大负面影响发生在哪里。',
  414: '除新供应商的社会标准筛选外，跟进已识别的重大负面社会影响、改进安排和终止合作情况。',
  415: '区分直接和间接政治捐助，按国家和受益方核对现金与实物捐助的价值。',
  416: '区分重要产品和服务类别接受健康安全评估的比例，以及报告期内的违规事件。',
  417: '将产品信息和标签要求、标签违规事件及营销传播违规事件分开核对。',
  418: '区分经证实的客户隐私投诉，以及客户数据泄漏、失窃或遗失事件。',
};
