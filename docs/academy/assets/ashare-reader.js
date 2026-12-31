// Shared entrance and URL parameters come from the community's site script.
const version = new URL(import.meta.url).search;
function resource(path) {
  return new URL(path + version, import.meta.url).href;
}
async function read(path, kind = 'json') {
  const response = await fetch(resource(path), { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error('Failed to load ' + path);
  return response[kind]();
}
function prepareStyle() {
  return new Promise((resolve, reject) => {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = resource('./ashare-reader.css');
    sheet.media = 'not all';
    sheet.onload = () => resolve(sheet);
    sheet.onerror = reject;
    document.head.append(sheet);
  });
}

// Keep the source tables as the authority. Restore paragraph breaks only
// when a cell still contains the same text as the verified document.
function indexGuides(entries, paragraphs) {
  const guides = {};
  for (const item of entries) {
    if (item.kind === 'formula') continue;
    const id = item.id.slice(-5);
    const guide = { title: item.label, doc: item.sourceTitle };
    if (['07-04', '07-07'].includes(id)) guide.redrawn = true;
    else if (item.kind === 'image') {
      const path = item.images[0].src;
      if (!/^assets\/ashare-guides\/sse-guide-cn-\d+\/[a-f0-9]+\.png$/.test(path))
        throw new Error('Unexpected guide figure');
      guide.image = resource('../' + path);
      if (id === '07-14') guide.title = '重要性议题评估结果示例';
    } else {
      guide.rows = item.rows.map((row, i) =>
        row.map(({ text, colspan, rowspan }, j) => {
          text = text.trim().replace(/([a-zA-Z]|\d) +(?=[\u4e00-\u9fff])/g, '$1');
          const original = paragraphs[[id, i, j].join('/')];
          if (original && text.replace(/\s/g, '') === original.replace(/\s/g, '')) text = original;
          return { text, colspan, rowspan };
        }),
      );
    }
    guides[id] = guide;
  }
  return guides;
}

export async function renderReader({ page, params, href }) {
  const [html, style, source, index, assets] = await Promise.all([
    read('./ashare-reader.html', 'text'),
    prepareStyle(),
    read('./ashare-sources.json'),
    read('./reader-ashare.json'),
    read('../data/ashare-guide-assets.json'),
  ]);
  const topics = index.topics.filter((t) => t.range).map((t) => ({ ...t, id: t.id.replace(/^ashare-/, '') }));
  const D = { ...source, topics, guide: indexGuides(assets, source.paragraphs) };
  if (!D.urls.every((url) => /^https:\/\/www\.(sse\.com|szse|bse)\.cn\//.test(url)) || topics.length !== 21)
    throw new Error('A 股指引来源或议题缺失');
  const requested = page === 'topic' ? (params.get('id') || '').replace(/^ashare-/, '') : '';
  const aliases = {
    flow: 'general',
    coverage: 'general',
    lookup: 'framework',
    appendix: 'process',
    terms: 'process',
    method: 'guide',
    governance: 'guide/0/07-15',
  };
  for (const link of document.querySelectorAll('link[rel="stylesheet"]:not([data-reader])'))
    if (link !== style) link.disabled = true;
  style.media = 'all';
  document.title = 'A 股可持续发展报告指引与编制指南 · Halo ESG 社区';
  document.body.dataset.page = 'ashare-reader';
  document.body.innerHTML = html;
  document.querySelector('.brand').href = href('community.html');
  document.querySelector('#academyLink').href = href('index.html');
  const $ = (s) => document.querySelector(s),
    main = $('#main'),
    sheet = $('#sheet'),
    panel = $('#panel');
  const esc = (s) =>
    String(s)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const topic = Object.fromEntries(D.topics.map((t) => [t.id, t]));
  const common = {
    general: '适用范围与时间',
    materiality: '议题重要性分析',
    framework: '四要素披露框架',
    process: '报告编制与发布',
  };
  const names = { ...Object.fromEntries(D.topics.map((t) => [t.id, t.name])), ...common };
  const special = ['climate', 'pollution', 'energy', 'water'];
  const docNames = ['总体要求与披露框架', '应对气候变化', '污染物排放', '能源利用', '水资源利用'];
  const abbr = ['上交所', '深交所', '北交所'],
    codes = ['SSE', 'SZSE', 'BSE'];
  const link = (id, text = names[id], cls = '') => `<a href="#${id}" class="${cls}">${text}</a>`;
  const article = (n) =>
    `<button class="ref" aria-label="查阅第${n}条原文" data-law="${n}">第${n}条</button>`;
  const official = (i, title) =>
    `<a target="_blank" rel="noopener noreferrer" href="${D.urls[i]}">${title}</a>`;
  const table = (heads, rows) =>
    `<div class="sheetTable"><table><thead><tr>${heads.map((t) => '<th scope="col">' + t + '</th>').join('')}</tr></thead><tbody>${rows.map((row) => '<tr>' + row.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`;
  const flow = (steps) =>
    `<div class="flow">${steps.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>`;
  const levels = (a, b, c, d) =>
    `<div class="level"><div><h3>${a}</h3><p>${b}</p></div><div><h3>${c}</h3><p>${d}</p></div></div>`;
  const four = [
    [
      '治理',
      '负责监督和执行的机构、人员与能力，信息如何上报，谁监督目标进展。' + article(12),
      '能源管理由谁负责，能耗数据向谁汇报。',
    ],
    [
      '战略',
      '识别不同时间范围的影响、风险和机遇，说明战略决策、资源配置和财务影响。' + article(13) + article(16),
      '能源供应中断或价格波动如何影响生产和成本，如何安排改造投入。',
    ],
    [
      '影响、风险和机遇管理',
      '识别和评估的方法、排序标准、监测方式，如何纳入日常管理及期内调整。' + article(18),
      '如何识别能源供应风险，按影响大小和发生可能性排序并跟踪。',
    ],
    [
      '指标与目标',
      '目标和指标的设定依据、期末总体完成情况及报告期内的进展。' + article(19),
      '用总能耗、单位产量能耗等指标记录节能目标和进展。',
    ],
  ];
  const matrix = () =>
    table(
      ['重要性结论', '指引列出的 21 项议题', '企业自行识别的其他议题'],
      [
        [
          '具有财务重要性<br><small>含两者均重要</small>',
          '四要素及具体议题条款。',
          '四要素及第 14 条第三款的重大影响和应对措施。',
        ],
        ['仅有影响重要性', '适用具体议题条款。', '按第 14 条第三款说明重大影响与应对措施。'],
        ['两者均不重要', '可不披露该议题，按第 7 条充分说明原因。', '无需披露。'],
      ],
    );
  const content = {
    energy: () => [
      '总能耗反映用了多少能源，能耗强度反映每单位产出消耗多少能源。报告还需说明清洁能源使用情况、节能目标与措施。' +
        article(35),
      [
        [
          '综合能耗怎么算',
          `<div class="eq"><span>单项能源用量</span><b>×</b><span>折标煤系数</span><b>=</b><span>折标煤量</span></div>` +
            table(
              ['能源类别', '原始数据', '核算口径'],
              [
                ['直接能源', '原煤、天然气、汽油、柴油等', '分别保留实物量、计量单位和对应折算系数。'],
                ['间接能源', '购入电力、蒸汽、热水等', '按能源品种分别折算为吨标准煤。'],
                [
                  '合计调整',
                  '内部损耗、加工转换产出',
                  '计入储存、转换和分配损耗，扣除加工转换产出的能源，避免重复计量。',
                ],
              ],
            ) +
            '<p>例如，企业利用余热发电，计算综合能耗时应扣除余热发电量，余热发电系统自身的能耗仍要计入。</p>',
        ],
        [
          '总量、强度与清洁能源占比',
          table(
            ['指标', '计算口径', '应保留的信息'],
            [
              ['总能耗', '各类能源统一折标后按核算范围汇总。', '能源品种、结构及总量，单位为吨标准煤。'],
              ['能耗强度', '总能耗除以同期产量或营业收入等。', '分母与单位，跨期变化时交代原因。'],
              [
                '清洁能源占比',
                '清洁能源消耗量除以能源消费总量。',
                '清洁能源种类、总量及比例，分子分母采用同一计量口径。',
              ],
            ],
          ),
        ],
        [
          '节能目标与措施',
          '<p>列出目标、指标、单位、基准值和报告期进展。对照节能设备、余热余压利用等措施说明成效，列明能源使用中的具体困难。</p>',
        ],
        [
          '如何写入报告',
          '<p>能源利用具有财务重要性时，除第 35 条具体信息外，还要结合四要素披露。</p>' +
            table(
              ['四要素', '对应的能源信息'],
              four.map((r) => [r[0], r[2]]),
            ),
        ],
      ],
    ],
    climate: () => [
      '气候变化既会影响企业的经营和财务表现，企业的生产活动也可能加剧气候变化。指引在四要素基础上，对气候适应性、转型与排放核算提出专项要求。' +
        article(21),
      [
        [
          '气候风险如何影响经营',
          table(
            ['类型', '业务环节', '可能的财务影响'],
            [
              ['物理风险', '台风、洪水损坏资产或中断运输。', '产能下降、收入减少，保险费可能增加。'],
              ['转型风险', '排放配额价格上涨、合规要求提高。', '合规支出增加，现有资产可能减值。'],
              ['气候相关机遇', '优化运输和生产方式，提高资源效率。', '降低运营成本，或因产能提升增加收入。'],
            ],
          ),
        ],
        [
          '气候适应性与转型计划',
          levels(
            '适应性评估',
            '应披露对战略和商业模式的影响、应对方法、重大不确定性和不同时间范围内的调整能力。鼓励有条件的企业采用情景分析。' +
              article(22),
            '转型计划',
            '说明战略、商业模式和资源配置的调整，列出计划所依据的假设、实施资源和进展。' + article(23),
          ),
        ],
        [
          '子公司的排放计入多少？',
          '<p>组织边界取决于所用的合并方法。下图为气候指南表 9 的两个独立示例，每条的全长代表相应子公司的排放总量。</p><div class="bars"><div><div>股权比例法<small>持股 70%</small></div><div class="track"><b style="width:70%">70%</b></div></div><div><div>财务控制权法<small>持股 55% 且有财务控制权</small></div><div class="track"><b style="width:100%">100%</b></div></div></div><p>采用财务控制权法时，纳入具有财务控制权的业务的全部排放。企业还需说明合并口径、依据、假设及变化的影响。' +
            article(26) +
            '</p>',
          'boundary',
        ],
        [
          '排放量与减排量',
          table(
            ['排放范围', '边界', '第 24 条'],
            [
              ['范围 1', '拥有或控制的排放源产生的直接排放。', '应披露'],
              ['范围 2', '自用的外购电力、蒸汽、供热或制冷产生的间接排放。', '应披露'],
              ['范围 3', '价值链其他间接排放，涵盖上游和下游。', '鼓励有条件的企业披露'],
            ],
          ) +
            '<p>总量以公吨二氧化碳当量表示。涉及碳信用额度或排放权交易时还需披露相应信息。鼓励按设施、地区或来源类型细分。' +
            article(24) +
            article(25) +
            '</p><p>减排措施直接减少的排放量需按排放范围分类列示，说明目标、投入和成效。披露减碳新技术、新产品或新服务时，具体说明研发进展、认证、产能及订单等情况。' +
            article(27) +
            article(28) +
            '</p>',
        ],
      ],
    ],
    water: () => [
      '第 36 条要求披露总耗水量与使用强度、节水目标及措施、回收利用情况，以及实际存在的用水困难。' +
        article(36),
      [
        [
          '取水量和耗水量如何区分',
          '<div class="eq"><span>取水量</span><b>−</b><span>排水量</span><b>=</b><span>耗水量</span></div>' +
            table(
              ['水量', '水资源指南的一般核算口径'],
              [
                ['取水量', '统计期内从各水源或途径获取的水量。'],
                ['排水量', '处理合格后排回地表水、地下水、海水或第三方的水量。'],
                ['耗水量', '消耗或损失而无法回归地表水体或地下含水层的水量。'],
              ],
            ) +
            '<p>排水量没有实测数据或难以获得、统计成本较高时，可结合实际核算并披露总取水量。应明确标注统计口径。</p>',
        ],
        [
          '场址与流域风险',
          flow([
            ['定位业务环节', '列明用水环节及经营地。'],
            ['识别流域风险', '考虑所在流域的水资源压力和物理风险。'],
            ['评估经营影响', '分析对连续生产、成本和收入的潜在影响。'],
          ]),
        ],
        [
          '节水与回收利用',
          '<p>用吨统计总耗水量，以同期产量等数据计算强度。说明节水目标、行动及回用措施，可用重复利用水占总用水量的比例等指标说明成效。</p>',
        ],
      ],
    ],
    pollution: () => [
      '企业或重要控股子公司列入环境信息依法披露企业名单时，应披露以下信息。其他披露主体鼓励参照。' +
        article(30),
      [
        [
          '排污信息如何对照',
          table(
            ['项目', '披露内容'],
            [
              ['污染物与来源', '主要污染物、特征污染物和国际环境公约规定的受控物质。'],
              ['实际与核定', '分别列示排放总量、核定排放总量、超标情况和环保绩效等级（如有）。'],
              ['处理设施', '处理技术、设施运行和成效，如排放强度或浓度降幅。'],
            ],
          ),
        ],
        [
          '减排、影响与合规',
          '<p>列示主要污染物减排目标及措施，说明对员工和周边居民的影响、重大处罚或刑事责任，以及监测方案和风险管理是否存在重大缺陷。</p>',
        ],
      ],
      ['env-compliance', 'waste', 'water'],
    ],
    sme: () => [
      '期末应付账款余额和已公示的逾期未付款项分别适用两款规定。两种情形均满足时，都需披露。' + article(46),
      [
        [
          '期末应付账款达到什么条件？',
          table(
            ['交易所', '期末应付账款余额（含应付票据）'],
            [
              [
                '上交所、深交所',
                '余额<strong>超过 300 亿元</strong>，或占总资产的比重<strong>超过 50%</strong>。',
              ],
              ['北交所', '占总资产的比重<strong>超过 50%</strong>。'],
            ],
          ) + '<p>达到相应条件时，应披露报告期末逾期未支付款项的金额和拟采取的解决方案。</p>',
        ],
        [
          '已经公示逾期款项的情形',
          '<p>披露主体或其控股子公司通过国家企业信用信息公示系统公示逾期尚未支付中小企业款项信息时，三所均要求披露下列内容。</p>' +
            table(
              ['事项', '披露内容'],
              [
                ['金额与账期', '逾期尚未支付中小企业款项的金额、对中小企业供应商的账期设置。'],
                ['原因与争议', '逾期原因、是否涉及诉讼或仲裁。'],
                ['解决方案', '披露针对相关款项的解决方案。'],
              ],
            ) +
            '<p class="subnote">未达到第一款门槛时，仍需独立核对第二款。其他披露主体鼓励参照两款规定披露。</p>',
        ],
      ],
    ],
    'due-diligence': () => [
      '可持续发展尽职调查关注企业活动和业务关系中已经发生或可能发生的负面影响，以及企业如何识别和应对这些影响或风险。第 52 条鼓励结合实际情况披露。' +
        article(52),
      [
        [
          '一项调查需要说明什么',
          table(
            ['内容', '对应问题'],
            [
              ['负责机构或人员', '谁负责尽职调查？'],
              ['调查范围', '涉及哪些业务活动、经营场所及业务关系？'],
              ['识别程序', '如何发现负面影响或风险，依据哪些资料作出判断？'],
              ['实际应对', '针对发现的问题采取了哪些行动？'],
            ],
          ),
        ],
        [
          '与重要性分析的关系',
          '<p>通用指南中的“建立议题清单”提出，可结合尽职调查、风险管理等内部流程识别重要议题。调查发现涉及受影响群体时，可以结合利益相关方意见进一步评估影响的程度、范围与可能性。</p>',
        ],
      ],
    ],
  };
  const extra = {
    waste: [
      '有害与无害废弃物',
      '分别列明产生量、密度、处理方法和实际处置情况。密度按营收、产量或设施计算时，需要写明分母。',
    ],
    'product-safety': [
      '售后、召回与投诉',
      '说明售后服务与召回制度如何执行，列明投诉受理渠道、流程和处理情况。鼓励金融、医疗、电力、通讯、公用事业等行业披露服务可获得性。',
    ],
    employee: [
      '期末与期间口径',
      '期末人数按性别、年龄等列示。工资、社保缴纳、职业安全事故、培训投入和覆盖率等则按整个报告期统计。',
    ],
    innovation: [
      '创新战略与投入',
      '涉及投入金额时，同时披露资金筹措安排和保障措施。还可结合技术应用说明对经济、社会、环境及利益相关方的影响。',
    ],
    circular: ['循环利用成效', '将废弃物循环利用量、可再生资源消耗量及占相应资源消耗总量的比例与目标对照。'],
    stakeholder: [
      '意见与重要性分析',
      '第 9 条鼓励通过访谈、座谈或问卷征求意见。第 53 条要求披露沟通制度、渠道及执行情况，包含对意见的反馈。',
    ],
    social: ['投入与产出', '说明公益活动对社会的实际效果，以及对企业品牌和业务开展的影响。'],
  };
  function simple(id) {
    const t = topic[id],
      s = [];
    if (id === 'data-security')
      s.push([
        '数据安全与隐私保护',
        table(
          ['事项', '常态管理', '发生事件时'],
          [
            [
              '数据安全',
              '制度运行、保护措施及获得的认证。',
              '说明事件情况、影响和相关金额，列明应对措施和进展。',
            ],
            ['客户隐私', '客户隐私保护制度的建设与执行。', '单独披露泄露事件、影响、相关金额及处置进展。'],
          ],
        ),
      ]);
    else if (id === 'env-compliance')
      s.push(
        [
          '环境风险与事件处置',
          flow([
            ['预防与准备', '风险评估、防范措施和应急预案。'],
            ['事件发生', '日期、地点、持续时间与事件等级。'],
            ['处理与整改', '处理结果、公众和公司受到的影响及整改措施。'],
          ]),
        ],
        [
          '处罚与责任',
          '<p>因环境事件受到重大行政处罚或被追究刑事责任的，还需说明违规情形、处罚原因与金额、对生产经营的影响及整改情况。</p>',
        ],
      );
    else if (['rural', 'social', 'supply-chain'].includes(id))
      s.push(['行动与成效', flow(t.points.map((p, i) => [esc(p), esc(t.details[i])]))]);
    else
      s.push([
        '披露要点',
        table(
          ['事项', '具体内容'],
          t.points.map((p, i) => [esc(p), esc(t.details[i])]),
        ),
      ]);
    if (extra[id] && id !== 'waste') s.push([extra[id][0], '<p>' + extra[id][1] + '</p>']);
    return [esc(t.lead) + article(t.range), s];
  }
  const guideIDs = (idx) => Object.keys(D.guide).filter((k) => parseInt(k, 10) === idx + 7);
  const guideTitle = (k) => esc(D.guide[k].title.replace(/[:：]\s*/, '　').replace('表1 ', '表1　'));
  const guideRow = (k) =>
    `<button data-guide="${k}" class="rowlink"><span>${guideTitle(k)}</span><small>${routeFor[k] ? '看正文' : D.guide[k].image ? '看原图' : '看原表'}</small></button>`;
  function show(title, html, search = false) {
    $('#panelTitle').textContent = title;
    panel.innerHTML = html;
    sheet.classList.toggle('searching', search);
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
  }
  function law(n, code = 'SSE') {
    const mapped = code === 'BSE' && n > 60 ? n - 1 : n;
    const val = D.raw[code][mapped],
      en = D.en[code]?.[mapped];
    const tabs = codes
      .map((c, i) =>
        (c !== 'BSE' || n !== 60) && D.raw[c][c === 'BSE' && n > 60 ? n - 1 : n]
          ? `<button data-law="${n}" data-code="${c}" aria-pressed="${c === code}">${abbr[i]}</button>`
          : '',
      )
      .join('');
    show(
      '可持续发展报告指引 · 第 ' + mapped + ' 条',
      `<div class="tools">${tabs}${en ? '<button class="switchEn" aria-pressed="false">英文原文</button>' : ''}</div>
 <div class="original" tabindex="0">${esc(val)}</div>${en ? '<div class="english" lang="en">' + esc(en).replace(/\n{3,}/g, '\n\n') + '</div>' : ''}
 <div class="refer">${official(codes.indexOf(code), abbr[codes.indexOf(code)] + '指引原件')} ${AcademyReading.law(code, mapped)}</div>`,
    );
  }
  const trim = (s) => s.replace(/\s+/g, '').toLowerCase();
  const matches = (s, q) => trim(s).includes(q);
  const numbers = '零一二三四五六七八九';
  function cn(i) {
    return i < 10
      ? numbers[i]
      : (i >= 20 ? numbers[Math.floor(i / 10)] : '') + '十' + (i % 10 ? numbers[i % 10] : '');
  }

  const G = (key) => D.guide[key].rows.map((row) => row.map((c) => esc(c.text)));
  const label = (n) => '<span class="origin">通用指南 · ' + n + '</span>';
  const terms = D.raw.SSE[59]
    .split('\n')
    .filter((t) => /^（.*?）[^：]+：/.test(t))
    .map((t) => {
      const [k, ...v] = t.replace(/^（.*?）/, '').split('：');
      return [k, v.join('：')];
    });
  const gloss = (n, name = terms[n - 1][0]) =>
    `<button class="word" data-term="${n}" aria-label="${name}，查阅释义">${name}</button>`;
  const routeFor = {
    '07-01': 'topics',
    '07-02': 'disclosure',
    '07-04': 'materiality',
    '07-07': 'rating',
    '07-08': 'rating',
    '07-09': 'rating',
    '07-11': 'threshold',
    '07-12': 'threshold',
    '07-13': 'threshold',
  };
  function guideText(k) {
    const g = D.guide[k];
    if (k === '07-15')
      return `<div class="orgChart">
  <div class="orgRoles">${['董事会直接领导', '授权现有专门委员会', '下设 ESG 专门委员会'].map((t, i) => '<div><strong>' + t + '</strong><span>' + ['董事会', '董事会委托战略委员会、战略与 ESG 委员会或多个委员会', '董事会下设 ESG 委员会'][i] + '</span></div>').join('')}</div>
  <div class="orgBase"><p><b>管理层</b>ESG 管理委员会</p><p><b>执行层</b>ESG 执行小组与负责议题的职能部门</p></div>
  </div>`;
    if (g.redrawn) return '';
    if (g.image)
      return `<div class="figurePane"><img alt="${esc(g.title)}" src="${esc(g.image)}" loading="lazy"></div>`;
    if (g.rows.length === 1)
      return (
        '<div class="outlineDoc">' +
        g.rows[0][0].text
          .split('\n')
          .map((line) =>
            /^[一二三四五六七八九十]+、/.test(line)
              ? '<h4>' + esc(line) + '</h4>'
              : '<p>' + esc(line) + '</p>',
          )
          .join('') +
        '</div>'
      );
    return `<div class="sheetTable originalTable"><table>${g.rows
      .map(
        (r, i) =>
          '<tr>' +
          r
            .map((c) => {
              const tag = i || ['07-05', '07-06'].includes(k) ? 'td' : 'th';
              return `<${tag} colspan="${Number(c.colspan) || 1}" rowspan="${Number(c.rowspan) || 1}">${esc(c.text)}</${tag}>`;
            })
            .join('') +
          '</tr>',
      )
      .join('')}</table></div>`;
  }

  const steps = [
    [
      '了解业务背景',
      '经营活动、外部环境与相关方',
      '查看业务计划和经营地点，梳理上下游关系、外部环境与受影响群体。',
      '哪些人或环境会受到影响？',
      '查看经营地点、产品和服务，结合监管政策、同业研究和利益相关方意见，识别受影响的群体和区域。',
    ],
    [
      '建立议题清单',
      '指引 21 项及企业特色议题',
      '对照交易所清单，通过尽职调查、同业分析补充行业及价值链议题。',
      '哪些议题可能被遗漏？',
      '结合行业特点、商业模式和价值链，利用尽职调查、风险管理和同业分析补充议题，逐项识别影响、风险和机遇。',
    ],
    [
      '影响重要性',
      '对经济、社会和环境的影响',
      '评估企业对经济、社会和环境的实际与潜在影响。',
      '影响的规模和范围有多大？',
      '识别正面或负面、实际或潜在影响。负面影响还看补救难度，潜在影响还看发生可能性。结合受影响群体和专家意见判断。',
    ],
    [
      '财务重要性',
      '风险和机遇对企业的影响',
      '评估风险和机遇如何影响收入、成本及现金流。',
      '水资源短缺会怎样影响利润？',
      '水的供应量或价格变化可能影响生产成本、产品定价和利润。评估时同时考虑财务影响程度、发生可能性和长期累积效应。',
    ],
    [
      '汇总与披露',
      '分析过程、方法及结论',
      '整合两个维度的结论，按具体议题披露，保留判断依据。',
      '报告中如何说明评估结果？',
      '汇总两个维度的分析过程、方法和结果，对照议题来源确定披露内容。对指引内两个维度都不重要的议题，充分说明原因。',
    ],
  ];
  function diagram() {
    const node = (i) =>
      `<button data-node="${i}" aria-pressed="${i === 2}" aria-controls="walkInfo" class="node n${i}"><b>${steps[i][0]}</b><span>${i === 2 ? '对经济、社会<wbr>和环境的影响' : steps[i][1]}</span></button>`;
    return `<div class="chart" data-active="2"><div class="map">
 ${node(0)}<svg class="wire line1" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100H100"/></svg>${node(1)}
 <svg class="wire fork" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path class="up" d="M0 100 H18 C62 100 38 45 84 45 H100"/><path class="down" d="M0 100 H18 C62 100 38 155 84 155 H100"/></svg>
 ${node(2)}${node(3)}
 <svg class="wire join" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path class="up" d="M0 45 H16 C62 45 38 100 82 100 H100"/><path class="down" d="M0 155 H16 C62 155 38 100 82 100 H100"/></svg>${node(4)}
 <svg aria-hidden="true" class="mobilePath line1" viewBox="0 0 100 24" preserveAspectRatio="none"><path d="M50 0V24"/></svg>
 <svg aria-hidden="true" class="mobilePath fork" viewBox="0 0 100 24" preserveAspectRatio="none"><path class="up" d="M50 0V4 Q50 12 46 12H28 Q24 12 24 20V24"/><path class="down" d="M50 0V4 Q50 12 54 12H72 Q76 12 76 20V24"/></svg>
 <svg aria-hidden="true" class="mobilePath join" viewBox="0 0 100 24" preserveAspectRatio="none"><path class="up" d="M24 0V4 Q24 12 28 12H46 Q50 12 50 20V24"/><path class="down" d="M76 0V4 Q76 12 72 12H54 Q50 12 50 20V24"/></svg></div>
 <div class="walk" id="walkInfo" aria-live="polite">${walk(2)}</div></div>`;
  }
  const walk = (i) => `<strong>${steps[i][3]}</strong><div>${steps[i][4]}</div>`;
  function factorChart() {
    const rows = G('07-09'),
      notes = ['影响的严重或有益程度', '受影响人数或区域', '抵消或弥补伤害的难度', '潜在影响发生的概率'];
    return `<div class="influence" id="rating"><div class="subHeading"><h3>影响重要性怎么评估？</h3>${label('示例 2、表 6、7')}</div>
 <div class="steps4" aria-label="影响重要性评估流程"><span>确定因素和分值</span><span>调研或专家评分</span><span>设定判断阈值</span><span>比较得分与阈值</span></div>
 <div class="choiceBar"><div class="switches" role="group" aria-label="影响性质"><button data-kind="neg" aria-pressed="true">负面影响</button><button data-kind="pos" aria-pressed="false">正面影响</button></div>
 <div class="switches" role="group" aria-label="发生状态"><button data-when="actual" aria-pressed="false">已发生</button><button data-when="potential" aria-pressed="true">可能发生</button></div>
 <span id="useFactors" aria-live="polite"></span></div>
 <div class="factors">${[0, 1, 2, 3].map((i) => `<div data-factor="${i}"><div class="dots"></div><b>${rows[0][i * 2]}</b><small>${notes[i]}</small></div>`).join('')}</div>
 <div class="scoreArea"><h4>负面影响打分示例</h4><div class="scoreGrid" role="table" aria-label="负面影响评分示例"><div class="scoreRow headRow"><b>分值</b><span>规模</span><span>范围</span><span>不可补救性</span><span>可能性</span></div>
 ${rows
   .slice(1)
   .map(
     (r, i) =>
       `<div class="scoreRow"><b><span>${r[1]}</span><i style="--score:${i * 20}%"></i></b>${[0, 2, 4, 6].map((j) => `<span>${r[j]}</span>`).join('')}</div>`,
   )
   .join('')}</div></div>
 <p class="caption">各因素分别打分。结合${gloss(22)}调研和专家意见确定阈值，再将议题评分与阈值比较，排出优先顺序。</p></div>`;
  }
  function thresholds() {
    const formats = [
      ['定性判断', '中等', '表 9'],
      ['影响金额', '500 万元', '表 10'],
      ['占净利润比例', '5%', '表 11'],
    ];
    const scales = ['07-11', '07-12', '07-13']
      .map((key, i) => {
        const data = G(key).slice(1);
        return `<div class="scale s${i}"><div class="scaleLabel"><strong>${formats[i][0]}</strong><small>${formats[i][2]}</small></div>
  <div class="buckets">${data
    .map(
      (r) =>
        `<div class="bucket ${r.at(-1) === '是' ? 'met' : 'below'}"><span>${r
          .at(-2)
          .replace(/净利润的/g, '')
          .replace('＞', '&gt;')
          .replace(/ /g, '')
          .replace(/-/g, '～')}</span><small>${r.at(-1) === '是' ? '重要' : '不重要'}</small></div>`,
    )
    .join('')}</div><div class="cut"><small>示例阈值</small><b>${formats[i][1]}</b></div></div>`;
      })
      .join('');
    return `<div class="financial" id="threshold"><div class="subHeading"><h3>财务重要性怎样判断？</h3>${label('表 9 至表 11')}</div>
 <p>综合考虑财务影响程度和发生可能性。难以估算金额时，可定性判断影响程度。能够量化时，可用金额或占某项财务指标的比例衡量。</p>
 <div class="scales">${scales}</div><p class="caption">每行代表一种判断方法。金额单位为万元，描边标出下方试算值所在的区间。</p>
 <div class="experiment"><div class="subHeading"><h4>同一笔影响，两种口径</h4><button id="resetDemo">恢复示例</button></div>
 <div class="demo"><div class="controls">
 ${[
   ['amt', '预计影响金额', 0, 2000, 600, 10],
   ['profit', '净利润', 1000, 40000, 20000, 100],
 ]
   .map(
     ([id, title, min, max, v, step]) =>
       `<div class="sliding"><label for="${id}">${title}<output for="${id}" id="out${id}"></output></label><input id="${id}" type="range" value="${v}" step="${step}" min="${min}" max="${max}"></div>`,
   )
   .join('')}
 </div><div class="comparison" aria-live="polite"></div></div>
 <div class="demoNote" aria-live="polite"><b id="explain"></b>试算采用假设数据，达到示例阈值即计为重要。</div></div></div>`;
  }
  function updateFactors() {
    const neg = $('[data-kind=neg]').getAttribute('aria-pressed') === 'true',
      pot = $('[data-when=potential]').getAttribute('aria-pressed') === 'true';
    $('.scoreArea h4').textContent = neg ? '负面影响打分示例' : '指南表 7 仅列出负面影响的评分示例';
    document.querySelectorAll('[data-factor]').forEach((el, i) => {
      const active = i < 2 || (i === 2 ? neg : pot);
      el.classList.toggle('omitted', !active);
      el.querySelector('.dots').textContent = active ? '纳入评估' : '不适用';
    });
    $('.scoreGrid').classList.toggle('actual', neg && !pot);
    $('#useFactors').textContent = '适用 ' + (2 + Number(neg) + Number(pot)) + ' 项因素';
  }
  const nf = (v) => v.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  function calculate() {
    const v = +$('#amt').value,
      p = +$('#profit').value;
    for (const input of [$('#amt'), $('#profit')]) {
      const val = nf(+input.value) + ' 万元';
      $('#out' + input.id).textContent = val;
      input.setAttribute('aria-valuetext', val);
      input.style.setProperty('--pct', (100 * (input.value - input.min)) / (input.max - input.min) + '%');
    }
    const ratio = (v * 100) / p;
    $('#explain').textContent =
      '净利润为 ' +
      nf(p) +
      ' 万元时，5% 对应 ' +
      nf(p * 0.05) +
      ' 万元。' +
      (v >= 500 && ratio < 5
        ? '这笔影响仅达到金额阈值。'
        : v < 500 && ratio >= 5
          ? '这笔影响仅达到占比阈值。'
          : v >= 500
            ? '两种阈值都已达到。'
            : '两种阈值都未达到。') +
      '　';
    for (const [idx, bounds, x] of [
      [1, [100, 500, 1000, 5000], v],
      [2, [1, 5, 10, 15], ratio],
    ]) {
      const index = x > bounds[3] ? 4 : x >= bounds[2] ? 3 : x >= bounds[1] ? 2 : x >= bounds[0] ? 1 : 0;
      document
        .querySelectorAll('.s' + idx + ' .bucket')
        .forEach((el, i) => el.classList.toggle('chosen', i === index));
    }
    $('.comparison').innerHTML = [
      [v, 500, ' 万元', '按金额'],
      [ratio, 5, '%', '按净利润占比'],
    ]
      .map(([val, cut, u, name], i) => {
        const hit = i ? v * 100 >= 5 * p : val >= cut;
        let num = i && val < 5 && Number(val.toFixed(2)) === 5 ? '不足 5' : nf(val);
        const text = i
          ? nf(v) +
            ' ÷ ' +
            nf(p) +
            (Math.abs(Number(val.toFixed(2)) - val) < 1e-8 ? ' = ' : ' ≈ ') +
            num +
            '%'
          : num + u + ' ' + (val === cut ? '=' : hit ? '≥' : '<') + ' ' + cut + u;
        return `<div class="trackset ${hit ? 'reach' : ''}"><div><span>${name}</span><b>${hit ? '达到阈值' : '未达阈值'}</b></div><div class="meter"><span style="width:${Math.min((val / cut) * 50, 100)}%"></span></div><div class="math"><span>${text}</span><small>阈值 ${cut}${u}</small></div></div>`;
      })
      .join('');
  }

  const sourceMenu = () => `<section id="sources" class="chapter"><div class="heading"><h2>官方文件</h2></div>
 <div class="sourceGrid">${[
   [
     '上海证券交易所',
     [
       [0, '第 14 号指引'],
       [3, '主板第 4 号编制指南'],
       [4, '科创板第 13 号编制指南'],
     ],
   ],
   [
     '深圳证券交易所',
     [
       [1, '第 17 号指引'],
       [5, '主板与创业板第 3 号编制指南'],
     ],
   ],
   [
     '北京证券交易所',
     [
       [2, '第 11 号指引（2025 年修订）'],
       [6, '可持续发展报告编制指南'],
       [7, '2026 年修订通知及附件'],
     ],
   ],
 ]
   .map(([name, ls]) => `<div><h3>${name}</h3>${ls.map(([i, n]) => official(i, n)).join('')}</div>`)
   .join('')}</div></section>`;
  function scope() {
    return `<section class="chapter" id="general"><div class="heading"><h2>哪些公司需要披露？${article(3)}</h2><div>报告主体和报告期间与年报一致${article(4)}</div></div>
 <div class="scope-grid"><div><h3>上交所</h3><p>上证 180、科创 50 指数样本公司，以及境内外同时上市的公司应当披露。</p></div>
 <div><h3>深交所</h3><p>深证 100、创业板指数样本公司，以及境内外同时上市的公司应当披露。</p></div>
 <div><h3>北交所</h3><p>上市公司可自愿披露。报告涉及指引规范的内容时，须符合相应要求。</p></div></div>
 <p class="caption">指数样本公司须在整个报告期内持续纳入相关指数。沪深两所鼓励其他上市公司自愿披露，涉及指引规范的内容也须符合相应要求。</p></section>`;
  }
  function method() {
    return `<section class="chapter" id="materiality"><div class="heading"><h2>议题重要性分析流程${article(5)}</h2>${label('示例 1')}</div>
 <p class="context">从业务活动和${gloss(19)}中识别议题。对每个议题，既要看企业给外界带来什么影响，也要看企业自身面临哪些财务风险和机遇。</p>
 ${diagram()}
 <div id="assessment" class="division"><h2>评估方法和阈值</h2><p>以下分值与阈值取自编制指南示例，企业应结合实际情况确定。</p></div>${factorChart()}${thresholds()}
 <div id="disclosure" class="division"><div class="subHeading"><h3>评估结果如何影响披露？${article(11)}</h3>${label('表 2')}</div>${matrix()}<p class="caption">法律法规强制要求披露的信息不适用第 7 条豁免。具体条款中的适用条件和鼓励事项仍需核对。${article(7)}${article(14)}</p></div></section>`;
  }
  function framework() {
    return `<section class="chapter" id="framework"><div class="heading"><h2>四要素披露框架${article(11)}</h2>${label('表 22 · 能源利用')}</div>
 <p class="context">具有财务重要性的议题，需把四要素和具体条文放在一起说明。以${link('energy', '能源利用', 'inlineLink')}为例，能耗总量和节能目标只回答了其中一部分。</p>
 ${table(['要素', '披露内容', '能源利用示例'], four)}
 <div class="notes">${levels('整合披露治理信息', '已经建立整体性治理结构和内部制度时，可以整合披露相关治理信息。第五章中的尽职调查等议题仍有各自的要求。' + article(12), '当期和未来财务影响', '披露对当期的财务影响，以及下一年度是否有重大影响。鼓励披露' + gloss(13) + '的财务影响。符合条文列明的情形而无法量化时，需说明定性影响、原因和后续披露计划。' + article(16))}</div>
 </section>`;
  }
  const more = {
    climate: `<p>${gloss(8, '物理风险')}与${gloss(10, '转型风险')}的成因不同。评估${gloss(12)}时，可用${gloss(6)}检验不同假设下的结果。</p>`,
    energy: `<div class="sampleTable"><h4>能源统计表的填报口径<small>能源利用指南 · 表 5</small></h4>${guideText('10-07')}</div>`,
    water: `<p>比如，取水量超过当地水源的自然补给能力，可能加剧供水压力。评估时应关注流域状况及企业的经营地点。</p>`,
    pollution: `<p>识别核算范围时先区分污染物类型和排放口，集中核对实际排放量和核定排放量。</p>`,
  };
  const names9 = [
    [21, 28, '应对气候变化'],
    [30, 33, '污染防治与生态系统保护'],
    [35, 37, '资源利用与循环经济'],
    [39, 40, '乡村振兴与社会贡献'],
    [42, 43, '创新驱动与科技伦理'],
    [45, 48, '供应商与客户'],
    [50, 50, '员工'],
    [52, 53, '可持续发展相关治理机制'],
    [55, 56, '商业行为'],
  ];
  const topicTitle = (t) => names9.find(([a, b]) => parseInt(t.range) >= a && parseInt(t.range) <= b)[2];
  function renderTopics() {
    return `<section class="chapter" id="topics"><div class="heading"><h2>21 项披露议题</h2><div>环境 8 项　社会 9 项　治理 4 项</div></div>
 <div class="browser"><div id="focusTopic"></div>
 <aside class="choose" aria-label="议题索引">${[
   ['环境', 0, 8],
   ['社会', 8, 17],
   ['可持续发展相关治理', 17, 21],
 ]
   .map(
     ([title, i, j]) =>
       `<div class="cat"><h3>${title}</h3>${D.topics
         .slice(i, j)
         .map(
           (t) =>
             `<button data-pick="${t.id}" aria-controls="focusTopic">${esc(t.name)}<small>${esc(t.range)} 条</small></button>`,
         )
         .join('')}</div>`,
   )
   .join('')}</aside>
 <label class="mobilePicker">切换议题<select id="picker">${[
   ['环境', 0, 8],
   ['社会', 8, 17],
   ['治理', 17, 21],
 ]
   .map(
     ([n, i, j]) =>
       `<optgroup label="${n}">${D.topics
         .slice(i, j)
         .map((t) => `<option value="${t.id}">${esc(t.name)} · ${esc(t.range)} 条</option>`)
         .join('')}</optgroup>`,
   )
   .join('')}</select></label></div></section>`;
  }

  function pick(id, move = false) {
    if (!Object.hasOwn(topic, id)) return;
    const t = topic[id],
      [lead, ss] = content[id] ? content[id]() : simple(id);
    document.title = t.name + ' · A 股可持续发展报告指引';
    const tag = t.name === topicTitle(t) ? t.section : topicTitle(t);
    const bodies = ss
      .map(
        ([heading, body, subid], i) =>
          `<section id="${id}/${subid || 's' + i}"><h4>${heading}</h4>${body}${id === 'climate' && i === 0 ? more.climate : ''}${id === 'energy' && i === 0 ? more.energy : ''}${id === 'water' && i === 1 ? more.water : ''}${id === 'pollution' && i === 0 ? more.pollution : ''}</section>`,
      )
      .join('');
    $('#focusTopic').innerHTML =
      `<div class="chosenHeading"><h3 id="topicName">${esc(t.name)}</h3><span>${esc(tag)}</span></div>
 <p class="context">${lead}</p>${bodies}
 ${special.includes(id) ? `<div class="inlineTopicRef"><a href="#guide/${special.indexOf(id) + 1}" class="inlineLink">${esc(t.name)}专题图表</a></div>` : ''}`;
    for (const b of document.querySelectorAll('[data-pick]'))
      b.setAttribute('aria-pressed', b.dataset.pick === id);
    $('#picker').value = id;
    if (move) {
      const nav = $('.choose'),
        b = $('[data-pick="' + id + '"]');
      if (b.offsetTop < nav.scrollTop || b.offsetTop + b.offsetHeight > nav.scrollTop + nav.clientHeight)
        nav.scrollTop = b.offsetTop - nav.clientHeight * 0.4;
    }
  }
  function report() {
    return `<section class="chapter" id="process"><div class="heading"><h2>报告编制与发布</h2>${label('表 20 至表 29')}</div>
 ${flow([
   ['分工与数据收集', '确定填报单位、负责人、指标来源、计量口径和审核频率。'],
   ['核验与编制', '检查口径一致性，按重要议题组织章节，阐明定性要点和定量依据。'],
   ['董事会审议', '报告经董事会审议通过后披露，披露时间不得早于年度报告。'],
   ['披露报告', '在会计年度结束后 4 个月内披露。' + article(4)],
 ])}
 ${table(
   ['事项', '适用要求'],
   [
     [
       '指标与估算',
       '采集、测量或计算方法变化时，需追溯调整并解释，无法调整时说明原因。估算或预测须以合理假设为基础并提示风险。' +
         article(6) +
         article(8),
     ],
     [
       '索引及鉴证',
       '鼓励使用索引。引用已披露信息须确保完整且便于阅读。聘请第三方鉴证或审验时，披露机构独立性、资质、关系和报告等。' +
         article(57) +
         article(58),
     ],
     [
       '首个适用期',
       '可不披露同比变化。难以量化的指标可定性披露并说明原因，已量化披露过的除外。沪深应当披露的公司须在 2026 年 4 月 30 日前发布 2025 年度可持续发展报告。' +
         article(63),
     ],
     ['社会责任报告衔接', '沪深按指引披露可持续发展报告后，无需再披露社会责任报告。' + article(60)],
   ],
 )}
 </section>`;
  }
  function library() {
    return `<section class="chapter" id="guide"><div class="heading"><h2>编制指南图表</h2><div>上交所主板 · 2026 年 1 月修订</div></div>
 <div class="selectRow"><label>指南<select id="guideSelect">${docNames.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select></label>
 <label>图表<select id="assetSelect"></select></label></div><div id="assetView"></div></section>`;
  }
  function setDoc(doc, key) {
    const keys = guideIDs(doc);
    $('#guideSelect').value = doc;
    $('#assetSelect').innerHTML = keys.map((k) => `<option value="${k}">${guideTitle(k)}</option>`).join('');
    showAsset(keys.includes(key) ? key : doc === 0 ? '07-25' : keys[0]);
  }
  function showAsset(k) {
    $('#assetSelect').value = k;
    const g = D.guide[k];
    if (!g) return;
    if (g.redrawn) {
      selectAsset(k);
      return;
    }
    $('#assetView').innerHTML = guideText(k);
    $('#assetSelect').dataset.displayed = k;
  }
  function mount() {
    main.innerHTML = `<div id="home" class="banner"><div class="wrap"><h1>A 股可持续发展报告指引</h1><p>沪深北三所披露要求与编制指南</p></div></div>
 <div class="wrap article">${scope()}${method()}${framework()}${renderTopics()}${report()}${library()}${sourceMenu()}</div><div id="tip" role="tooltip" hidden></div>`;
    for (const [i, row] of [...document.querySelectorAll('.scoreRow')].entries()) {
      row.setAttribute('role', 'row');
      for (const [j, c] of [...row.children].entries())
        c.setAttribute('role', i ? (j ? 'cell' : 'rowheader') : 'columnheader');
    }
    pick(Object.hasOwn(topic, requested) ? requested : 'climate');
    document.title = 'A 股可持续发展报告指引与编制指南 · Halo ESG 社区';
    setDoc(0);
    updateFactors();
    calculate();
  }

  const ranges = {
    general: [1, 2, 3, 4, 6, 7, 8, 9, 10, 60, 61, 62, 63],
    materiality: [5, 11, 14],
    framework: [11, 12, 13, 14, 15, 16, 17, 18, 19],
    process: [4, 57, 58, 59],
  };
  function results(input) {
    const q = trim(input),
      target = $('#hits');
    if (!q) {
      target.innerHTML =
        '<h3>常用内容</h3>' +
        ['materiality', 'framework', 'climate', 'energy', 'sme']
          .map((id) =>
            link(
              id,
              '<span>' +
                names[id] +
                '</span><small>' +
                (topic[id] ? '第 ' + topic[id].range + ' 条' : '通用规则') +
                '</small>',
              'rowlink',
            ),
          )
          .join('');
      return;
    }
    const n = Array.from({ length: 63 }, (_, i) => i + 1).find((i) =>
      [String(i), '第' + i + '条', i + '条', '第' + cn(i) + '条', '第' + i, cn(i) + '条'].includes(q),
    );
    let list = [],
      rules = [],
      guides = [];
    const exact = q.match(/^(上交所|深交所|北交所)第?([0-9一二三四五六七八九十]+)条?$/);
    if (exact) {
      const code = codes[abbr.indexOf(exact[1])],
        i = Array.from({ length: 63 }, (_, j) => j + 1).find(
          (j) => String(j) === exact[2] || cn(j) === exact[2],
        );
      const text = D.raw[code]?.[i];
      if (text)
        rules.push(
          `<button data-law="${code === 'BSE' && i > 59 ? i + 1 : i}" data-code="${code}" class="rowlink"><span>${exact[1]}第 ${i} 条　<span class="sample">${esc(text.slice(0, 33))}</span></span><small>查原文</small></button>`,
        );
    }
    if (!n)
      for (const [term, definition] of terms)
        if (matches(term, q))
          list.push(
            '<div class="termHit"><strong>' + esc(term) + ' · 第 59 条</strong>' + esc(definition) + '</div>',
          );
    for (const [id, name] of Object.entries(names)) {
      const t = topic[id],
        ids = t ? (id === 'climate' ? [20, 21, 22, 23, 24, 25, 26, 27, 28] : [+t.range]) : ranges[id];
      const keyword =
        {
          general: '时间披露公司范围',
          materiality: '双重重要性评估问卷阈值负面影响打分评估方法定量定性',
          framework: '治理战略影响风险和机遇管理指标与目标财务影响',
          process: '指标索引鉴证审核附则术语释义',
          climate: '子公司控股情景分析碳排放核算范围1范围2范围3',
          energy: '折标煤能源统计能耗',
          sme: '逾期应付账款300亿元',
          water: '用水总耗水量',
        }[id] || '';
      if (n ? ids?.includes(n) : matches([name, keyword, t?.lead, t?.details?.join('')].join(''), q))
        list.push(
          link(
            id,
            `<span>${name}</span><small>${t ? '第 ' + t.range + ' 条' : '通用规则'}</small>`,
            'rowlink',
          ),
        );
    }
    for (let i = 1; i <= 63; i++) {
      const val = D.raw.SSE[i];
      if (!(n ? n === i : matches(val, q))) continue;
      let j = Math.max(0, val.indexOf(q) - 10);
      rules.push(
        `<button data-law="${i}" class="rowlink"><span>第 ${i} 条　<span class="sample">${j ? '…' : ''}${esc(val.slice(j, j + 33))}${val.length > j + 33 ? '…' : ''}</span></span><small>查原文</small></button>`,
      );
    }
    for (const [k, g] of Object.entries(D.guide))
      if (!n && matches(g.title + ' ' + g.doc, q)) guides.push(guideRow(k));
    let html = [
      ['知识点', list],
      ['编制指南', guides],
      ['指引条文', rules],
    ]
      .map(([title, data]) =>
        data.length ? '<h3>' + title + ' · ' + data.length + '</h3>' + data.join('') : '',
      )
      .join('');
    target.innerHTML = html || '<p>没有匹配的内容，试试议题名称或条号。</p>';
  }
  function find() {
    show(
      '搜索',
      `<div class="qbox"><input type="search" aria-label="搜索内容" placeholder="输入议题、术语、条号或图表名称" autocomplete="off"></div><div class="hits" id="hits" aria-live="polite"></div>`,
      true,
    );
    const q = $('#panel input');
    q.focus();
    results('');
    q.oninput = () => {
      results(q.value);
      sheet.scrollTop = 0;
    };
    q.onkeydown = (e) => {
      if (!e.isComposing && e.key === 'Enter') $('#hits .rowlink')?.click();
    };
  }
  sheet.addEventListener('close', () => {
    if (!sheet.open) panel.replaceChildren();
  });
  $('#search').onclick = find;
  $('#close').onclick = () => sheet.close();
  sheet.onclick = (e) => {
    if (e.target === sheet) {
      let r = sheet.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        sheet.close();
    }
  };
  document.addEventListener('keydown', (e) => {
    if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && !sheet.open) {
      e.preventDefault();
      find();
    }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button,a');
    if (!b || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    if (b.dataset.law) {
      const code = b.dataset.code;
      law(+b.dataset.law, code || 'SSE');
      if (code) $('#panel .tools [data-code="' + code + '"]').focus({ preventScroll: true });
    }
    if (b.dataset.guide) {
      const key = b.dataset.guide;
      sheet.close();
      selectAsset(key);
    }
    if (b.classList.contains('switchEn')) {
      const on = $('.english').classList.toggle('reveal');
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? '收起英文' : '英文原文';
    }
    if (b.classList.contains('skip')) {
      e.preventDefault();
      main.focus();
      return;
    }
    if (b.hasAttribute('data-node')) {
      activateNode(b);
    }
    for (let key of ['kind', 'when']) {
      if (b.hasAttribute('data-' + key)) {
        for (const el of document.querySelectorAll('[data-' + key + ']'))
          el.setAttribute('aria-pressed', el === b);
        updateFactors();
      }
    }
    if (b.id === 'resetDemo') {
      $('#amt').value = 600;
      $('#profit').value = 20000;
      calculate();
    }
    if (b.dataset.pick) {
      pick(b.dataset.pick);
      history.replaceState(null, '', '#' + b.dataset.pick);
      const y = $('#topics').getBoundingClientRect().top;
      if (y < 15 || y > 150) goto('topics');
    }
    if (b.tagName === 'A' && b.getAttribute('href')?.startsWith('#')) {
      if (sheet.open) sheet.close();
      if (b.hash === location.hash) {
        e.preventDefault();
        route();
      }
    }
  });
  function activateNode(b) {
    const i = Number(b.dataset.node);
    if ($('.chart').dataset.active === String(i)) return;
    $('.chart').dataset.active = i;
    for (const el of document.querySelectorAll('.node')) el.setAttribute('aria-pressed', el === b);
    $('#walkInfo').innerHTML = walk(i);
  }
  function goto(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ block: 'start' });
  }
  function selectAsset(key) {
    const target = routeFor[key] || 'guide/' + (parseInt(key) - 7) + '/' + key;
    if (location.hash === '#' + target) route();
    else location.hash = target;
  }
  function route() {
    let hash = (location.hash.slice(1) || requested).replace(/^ashare-/, '');
    if (
      hash === 'guide' &&
      !params.has('detail') &&
      page === 'topic' &&
      !location.hash.startsWith('#guide/')
    ) {
      if (requested === 'materiality') hash = 'materiality';
      else if (special.includes(requested)) hash = 'guide/' + (special.indexOf(requested) + 1);
      else if (requested === 'governance') hash = 'governance';
    }
    if (Object.hasOwn(aliases, hash)) hash = aliases[hash];
    const [id, sub, k] = hash.split('/');
    if (!id || id === 'home') {
      document.title = 'A 股可持续发展报告指引与编制指南 · Halo ESG 社区';
      window.scrollTo(0, 0);
      return;
    }
    if (id === 'guide') {
      const doc = /^[0-4]$/.test(sub) ? Number(sub) : 0;
      if (k && Object.hasOwn(D.guide, k) && D.guide[k].redrawn) {
        goto(routeFor[k]);
        return;
      }
      if (sub) setDoc(doc, k);
      goto('guide');
      return;
    }
    if (Object.hasOwn(topic, id)) {
      pick(id, true);
      goto(sub && document.getElementById(hash) ? hash : 'topics');
      return;
    }
    const target = id === 'materiality' && sub === 'disclosure' ? 'disclosure' : id;
    goto(target);
  }
  let lastTip = null;
  function pop(el) {
    if (!el) return;
    lastTip = el;
    const [name, text] = terms[+el.dataset.term - 1],
      tip = $('#tip');
    tip.innerHTML = `<strong>${esc(name)}　<small>第 59 条</small></strong><p>${esc(text)}</p>`;
    tip.hidden = false;
    el.setAttribute('aria-describedby', 'tip');
    const r = el.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = Math.max(10, r.bottom + h + 15 < innerHeight ? r.bottom + 7 : r.top - h - 7) + 'px';
  }
  function hideTip() {
    if (lastTip) {
      lastTip.removeAttribute('aria-describedby');
      $('#tip').hidden = true;
      lastTip = null;
    }
  }
  function nav() {
    const links = [...document.querySelectorAll('nav a')];
    let current = links.filter((l) => $(l.hash).getBoundingClientRect().top <= 130).at(-1);
    if (!current && scrollY > 25) current = links[0];
    if ($('#guide').getBoundingClientRect().top < 140) current = null;
    for (const l of links) {
      if (l === current) l.setAttribute('aria-current', 'location');
      else l.removeAttribute('aria-current');
    }
  }
  mount();
  for (const b of document.querySelectorAll('.node')) {
    b.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') activateNode(b);
    };
    b.onfocus = () => activateNode(b);
  }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse' && e.target.closest('[data-term]')) pop(e.target.closest('[data-term]'));
  });
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'mouse' && e.target.closest('[data-term]')) hideTip();
  });
  document.addEventListener('focusin', (e) => {
    if (e.target.matches('[data-term]')) pop(e.target);
    else hideTip();
  });
  document.addEventListener('click', (e) => {
    if (e.target.matches('[data-term]')) pop(e.target);
    else hideTip();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideTip();
  });
  $('#picker').onchange = (e) => {
    pick(e.target.value);
    history.replaceState(null, '', '#' + e.target.value);
  };
  $('#assetSelect').onchange = (e) => {
    const key = e.target.value;
    if (D.guide[key].redrawn) {
      e.target.value = e.target.dataset.displayed;
      selectAsset(key);
      return;
    }
    showAsset(key);
    history.replaceState(null, '', '#guide/' + $('#guideSelect').value + '/' + key);
  };
  $('#guideSelect').onchange = (e) => {
    setDoc(Number(e.target.value));
    history.replaceState(null, '', '#guide/' + e.target.value);
  };
  for (const input of document.querySelectorAll('.sliding input')) input.oninput = calculate;
  addEventListener('hashchange', route);
  addEventListener(
    'scroll',
    () => {
      nav();
      hideTip();
    },
    { passive: true },
  );
  history.scrollRestoration = 'manual';
  route();
  nav();
}
