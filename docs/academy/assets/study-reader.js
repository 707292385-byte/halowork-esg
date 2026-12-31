const $ = (s) => document.querySelector(s);
const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const release = new URL(import.meta.url).search;
const asset = (file) => new URL('./' + file + release, import.meta.url).href;
async function read(path) {
  const r = await fetch(asset(path), { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw Error(path);
  return r.json();
}
const styles = () =>
  new Promise((resolve, reject) => {
    const sheet = document.createElement('link');
    sheet.href = asset('study-reader.css');
    sheet.rel = 'stylesheet';
    sheet.media = 'not all';
    sheet.onload = () => resolve(sheet);
    sheet.onerror = reject;
    document.head.append(sheet);
  });
let library;
const naturePdf = (example) => library.find(([, url]) =>
  url.includes(example ? '/zh-issb-ie-' : '/zh-issb-ed-'))[1];

// Match the edition and excerpt, not the order of the cards on the page.
const studySources = [
  [/^绿标委发〔2025〕2号·注 1$/, 1, '#:~:text=' + encodeURIComponent('发布日为2025年6月27日')],
  [/^AA1000AP 2018$/, 'https://cdn.prod.website-files.com/66c88eda3115d0e65f9857df/66eb73374fb316602bf388c4_AA1000-AccountAbility-Principles-2018-Chinese.pdf',
    (_, text) => ({ Inclusivity: 17, Materiality: 20, Responsiveness: 23, Impact: 26 })[text]],
  [/^CDP 技术说明 Carbon Pricing/, 'https://cdn.cdp.net/cdp-production/cms/guidance_docs/pdfs/000/001/567/original/CDP-technical-note-carbon-pricing.pdf', 4, 'a monetary value'],
  [/^SBTi · 企业净零标准$/, 0, (_, text) => '#:~:text=' + encodeURIComponent(text.replace(/\.$/, ''))],
  // These six extracts also appear verbatim in the November 2026 edition.
  [/^SBTi《企业净零标准》/, 'https://files.sciencebasedtargets.org/production/files/Net-Zero-Standard.pdf',
    (_, text) => {
      if (text.startsWith('When scope 3 emissions')) return 24;
      if (text.startsWith('the SBTi recommends following the five steps')) return 21;
      if (/^(These are 5-10|These targets show|Measures companies take|Mitigation action)/.test(text)) return 14;
    }],
  [/^《TCFD 建议最终报告》C/, 'https://www.fsb.org/uploads/P290617-5.pdf', 21, 'four thematic areas'],
  [/^《TCFD 建议最终报告》表 4/, 'https://www.fsb.org/uploads/P290617-5.pdf', 29],
  [/^IFRS S1 · 准则名称/, 0, '#IFRS-S1_1'],
  [/^IFRS S2 · 准则名称/, 1, '#IFRS-S2_1'],
  [/^IFRS S1 · 报告主体/, 0, '#IFRS-S1_20'],
  [/^IFRS S2 · 治理/, 1, '#IFRS-S2_5'],
  [/^IFRS S2 · 第 (5|8|24|27) 段/, 1, (m) => '#IFRS-S2_' + m[1]],
  [/^ISSB 行业指南应用材料 · 第 ([89]) 页/, 2, (m) => +m[1]],
  [/^TNFD 建议 · 第 (55|56|69) 页/, 0, (m) => +m[1]],
  [/^国证指数 2026 年二季刊/, 0, 11],
  [/^GRI 1 · 第 1\.1 节/, 'https://www.globalreporting.org/pdf.ashx?id=16167', 4],
  [/^GRI 3 · 第 1 节/, 'https://www.globalreporting.org/pdf.ashx?id=16169', 7],
  [/ESG Risk Ratings 3\.1 · 第 (10|30) 页/, 'https://mstar-sustops-cdn-mainwebsite-s3.s3.amazonaws.com/docs/default-source/transparency-documents/methodology-disclosures/esg-risk-ratings/morningstar_sustainalytics_esg_risk_ratings_-methodology_3-1_14-08-2026.pdf?sfvrsn=241d4e52_1', (m) => +m[1]],
  [/^（EU）2026\/470 · 第 4 条修订/, 1, 27, '5 000 employees'],
  [/^（EU）2026\/470 · 修订后指令第 8 条/, 1, 30],
  [/^（EU）2026\/470 · 第 4 条$/, 1, 34, '26 July 2029'],
  [/2026\/1563》 ESRS 1 第 2 段/, 0, 6],
  [/2026\/1563》 第 [23] 条/, 0, 3],
  [/2023\/1542, Article 77/, 0, 72, 'Battery passport'],
  [/2023\/1542 consolidated, Article 48/, 1, 2, '18 August 2027'],
  [/2023\/1115, Article 10/, 0, 20, 'Risk assessment'],
  [/^《经合组织跨国企业.*实施程序/, 0, 60],
  [/^《经合组织跨国企业.*第二章/, 0, 14, 'Obeying domestic laws'],
  [/^《中国绿色债券原则》一/, 2, 2],
  [/^GHG Protocol · 范围三标准/, 2, 33],
  [/^《企业核算与报告标准（修订版）》/, 'https://ghgprotocol.org/sites/default/files/2022-12/Chinese_small.pdf',
    (_, text) => /^(透明性|数据应当)/.test(text) ? 13 : /^企业报告时/.test(text) ? 21 : /^(一个机构|为了编制|温室气体信息)/.test(text) ? 12 : undefined],
  [/^ISSA 5000, Effective Date/, 'https://ifacweb.blob.core.windows.net/publicfiles/2025-01/IAASB-International-Standard-on-Sustainability-Assurance-ISSA-5000.pdf', 10],
  [/^财政部 6101 号 第(.+)条/, 2, (_, text) => '#:~:text=' + encodeURIComponent(text.slice(0, 21))],
  [/^《绿色信贷指引》第/, 'https://jrj.sh.gov.cn/ztfl-dfjrjg/20220922/85503249535a42fc93959efd6e75e304.html',
    (_, text) => '#:~:text=' + encodeURIComponent(text.slice(0, 18))],
];
function studyLink({ source, text, page }) {
  if (page && (source.includes('英文分册合订本') || source.startsWith('IFRS S2 · '))) {
    const metric = source.match(/^([A-Z]{2}-[A-Z]{2}-[\w.]+) ·/)?.[1];
    return AcademyReading.link(ibg, page, source, metric);
  }
  for (const [pattern, doc, position, search] of studySources) {
    const match = pattern.exec(source);
    if (!match) continue;
    const url = typeof doc === 'number' ? library[doc]?.[1] : doc;
    const at = typeof position === 'function' ? position(match, text) : position;
    if (!url || !at) break;
    if (source.startsWith('SBTi《')) source = 'SBTi《企业净零标准》V1.3.2';
    if (typeof at === 'string') return AcademyReading.link(url.split('#')[0] + at, null, source);
    return AcademyReading.link(url, at, source, search);
  }
  return '';
}

function note(q) {
  if (!q?.text) return '';
  return studyLink(q) || `<button class="note" type="button" data-text="${esc(q.text)}" data-source="${esc(q.source)}" aria-controls="tip" aria-expanded="false" aria-label="核对原文">原文</button>`;
}
function bindNotes() {
  const tip = $('#tip');
  let held, timer;
  function hide() {
    clearTimeout(timer);
    held?.setAttribute('aria-expanded', 'false');
    held = null;
    tip.hidden = true;
  }
  function show(e) {
    const b = e.target.closest('button.note');
    if (!b) return;
    hide();
    held = b;
    b.setAttribute('aria-expanded', 'true');
    tip.innerHTML = `<p>${esc(b.dataset.text)}</p><small>${esc(b.dataset.source)}</small>`;
    tip.hidden = false;
    place(b);
  }
  function place(b) {
    const r = b.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return hide();
    tip.style.left = Math.max(10, Math.min(r.left - 68, innerWidth - tip.offsetWidth - 12)) + 'px';
    tip.style.top =
      Math.max(
        8,
        r.bottom + tip.offsetHeight + 12 > innerHeight ? r.top - tip.offsetHeight - 7 : r.bottom + 7,
      ) + 'px';
  }
  for (const ev of ['mouseover', 'click', 'focusin']) document.addEventListener(ev, show);
  for (const ev of ['mouseout', 'focusout'])
    document.addEventListener(ev, (e) => {
      if (e.target.closest('.note,#tip')) timer = setTimeout(hide, 250);
    });
  tip.onmouseenter = () => clearTimeout(timer);
  tip.onmouseleave = hide;
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.note,#tip')) hide();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
  for (const ev of ['resize', 'scroll'])
    window.addEventListener(
      ev,
      () => {
        if (held) place(held);
      },
      { passive: true },
    );
}
const table = (rows, caption = '') =>
  `<div class="matrix"><table>${caption ? ' <caption>' + esc(caption) + '</caption>' : ''}<thead><tr>${rows[0].map((x) => '<th scope="col">' + esc(x) + '</th>').join('')}</tr></thead><tbody>${rows
    .slice(1)
    .map(
      (row) =>
        '<tr>' +
        row
          .map((v, i) =>
            i ? `<td data-key="${esc(rows[0][i])}">${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`,
          )
          .join('') +
        '</tr>',
    )
    .join('')}</tbody></table></div>`;
function diagram(kind, items) {
  const n = items.length,
    cols = n <= 4 ? n : n % 3 === 0 ? 3 : n % 4 === 0 ? 4 : n === 5 ? 5 : 1;
  return `<ol class="map ${kind}" style="--cols:${cols}">${items.map(([title, content, q], j) => `<li>${kind === 'path' ? '<span>' + (j + 1) + '</span>' : ''}<div><strong>${esc(title)}</strong><p>${esc(content)}${note(q)}</p></div></li>`).join('')}</ol>`;
}
const flow = (items) => diagram('path', items),
  group = (items) => diagram('group', items);
function bars(rows) {
  return `<div class="bars">${rows.map(([label, value, end]) => `<div><span>${esc(label)}</span><i><b style="width:${value}%"></b></i><strong>${esc(end)}</strong></div>`).join('')}</div>`;
}
const ribbon = (items) =>
  `<ol class="ribbon" style="--count:${items.length}">${items.map(([a, b], i) => `<li style="--depth:${(i + 1) / items.length}"><b>${esc(a)}</b>${b ? '<span>' + esc(b) + '</span>' : ''}</li>`).join('')}</ol>`;
const lab = (title, fields) =>
  `<form class="lab"><div class="cap"><strong>${esc(title)}</strong><button type="reset">恢复示例</button></div><div class="variables">${fields.map(([key, label, v, options]) => `<label>${esc(label)}${options ? `<select name="${key}">${options.map(([k, text]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select>` : `<input name="${key}" type="number" required min="0" max="${key === 'percent' || key === 'share' ? 100 : 1e12}" step="any" inputmode="decimal" value="${v}">`}</label>`).join('')}</div><output aria-live="polite"></output></form>`;
const fig = {
  dutyGroups: () =>
    table([
      ['适用路径', '欧盟境内设立', '欧盟境外设立'],
      ['最终母公司', '集团合并计算员工人数和全球净营业额', '集团合并计算欧盟境内净营业额'],
      [
        '特许经营或许可',
        '特许权使用费超过 7,500 万欧元，全球净营业额超过 2.75 亿欧元',
        '欧盟境内特许权使用费超过 7,500 万欧元，欧盟境内净营业额超过 2.75 亿欧元',
      ],
      ['核对财年', '年度财务报表已获或应获批准的最近财年', '上一财年的前一个财年'],
    ]) +
    '<p>特许经营或许可路径还要求在欧盟与独立第三方订立协议，约定共同标识、共同经营理念和统一经营方法。</p>',
  dutyCheck: () =>
    flow([
      ['初步筛查', '用合理可得的信息检查自身、子公司及活动链中的直接与间接商业伙伴。'],
      ['深入评估', '聚焦最可能发生且最严重的影响。可能性或严重性相同时，可优先评估涉及直接伙伴的领域。'],
      [
        '按需取证',
        '只有必要时才向伙伴索取资料。对员工不足 5,000 人的伙伴，还要确认无法通过其他合理途径取得。',
        {
          text: 'only when the information cannot reasonably be obtained by other means',
          source: '（EU）2026/470 · 修订后指令第 8 条',
        },
      ],
    ]),
  remedy: () =>
    table([
      ['影响状态', '行动重点', '可采取的措施'],
      ['尚未发生', '预防，无法充分预防时缓解', '调整采购条件、制定预防行动计划、提供培训或支持'],
      ['已经发生', '终止，无法立即终止时尽量降低影响程度', '制定纠正行动计划，评估实际影响及补救责任'],
      [
        '措施仍不足',
        '评估进一步行动与暂停关系的后果',
        '结合影响严重程度、改进预期和暂停本身的影响，按法定条件决定',
      ],
    ]),
  dates: () =>
    flow([
      [
        '2027 年 2 月 1 日前',
        '使用 1.3 系列。',
        {
          text: 'Version 1.3 is the applicable Standard for target setting before February 1, 2027.',
          source: 'SBTi · 企业净零标准',
        },
      ],
      [
        '过渡期',
        '2027 年 2 月 1 日至 2028 年 1 月 31 日，1.3 系列与 2.0 版均可选。',
        { text: 'Choose either Version 1.3 or Version 2.', source: 'SBTi · 企业净零标准' },
      ],
      ['2028 年 2 月 1 日起', '新提交的目标采用 2.0 版。'],
    ]),
  nature: () =>
    table(
      [
        ['指标编号', '衡量对象', '披露内容举例'],
        ['C1.0', '空间足迹', '组织管理或控制的面积、受干扰及修复面积'],
        ['C7.0 与 C7.1', '转型风险与物理风险', '易受风险影响的资产、负债、收入及费用的金额与比例'],
        ['C7.2', '负面影响', '重大罚款、处罚和诉讼事项及金额'],
        ['C7.3 与 C7.4', '自然相关机遇', '投入的资本、融资或投资，以及对自然有积极影响的产品和服务收入'],
      ],
      '全球核心披露指标选例 · TNFD 建议第 83、88 页',
    ),
  carbon: () =>
    table([
      ['披露对象', '需说明的信息'],
      ['外部碳定价', '适用的排放交易或碳税制度、受监管设施、覆盖排放和履约安排'],
      ['内部碳定价', '采用目的、价格水平和币种、覆盖范围、应用场景以及对决策的影响'],
    ]),

  grimap: () =>
    group([
      ['通用标准', 'GRI 1 确定报告要求，GRI 2 介绍组织，GRI 3 解释议题选择和管理。'],
      ['行业标准', '结合组织所在行业，检查可能重大的影响及行业特定披露。'],
      ['议题标准', '用与实际影响有关的披露项说明具体表现。'],
    ]),
  general: () =>
    ribbon([
      ['组织与报告', '2-1 至 2-5'],
      ['活动与人员', '2-6 至 2-8'],
      ['治理', '2-9 至 2-21'],
      ['战略与实践', '2-22 至 2-28'],
      ['参与', '2-29 至 2-30'],
    ]),
  material: () =>
    flow([
      ['了解背景', '活动、业务关系和利益相关方'],
      ['识别影响', '实际或潜在、正面或负面'],
      ['评估程度', '根据影响性质选择判断因素'],
      ['确定优先级', '列出最重大的影响及相应议题'],
    ]),
  editions: () =>
    table([
      ['发布日期', '原有披露', '对应标准'],
      ['2026 年起', 'GRI 304 生物多样性', 'GRI 101 生物多样性'],
      ['2027 年起', 'GRI 302 能源', 'GRI 103 能源'],
      ['2027 年起', 'GRI 201-2 气候相关财务影响', 'GRI 102 气候变化'],
      ['2027 年起', 'GRI 305 要求 1.2、305-1 至 305-5', 'GRI 102 气候变化。305-6 与 305-7 另行保留。'],
    ]),
  sasbcode: () =>
    `<div class="segments"><b>CG-AA<small>服装、配饰与鞋类</small></b><b>250a<small>产品中化学品管理</small></b><b>1<small>该主题的第一个指标</small></b></div>`,
  sasbflow: () =>
    flow([
      ['识别业务', '列出主要产品和服务'],
      ['匹配行业', '逐项比较行业描述'],
      ['选取主题', '判断风险与机遇'],
      ['核对指标', '统一边界、单位与期间'],
    ]),
  s1: () =>
    group([
      ['谁使用', '现有及潜在投资者、贷款人和其他债权人'],
      ['判断什么', '信息遗漏、错报或模糊处理能否影响资源提供决策'],
      ['如何衔接', '报告主体、报告期间和财务报表之间的关联信息'],
    ]),
  s2: () =>
    climateTabs([
      ['ifrs-s2-governance', '治理'],
      ['ifrs-s2-strategy', '战略与韧性'],
      ['ifrs-s2-riskmgmt', '风险管理'],
      ['ifrs-s2-metrics', '指标和目标'],
    ]),
  issbNature: natureGuide,
  strategy: () =>
    flow([
      ['风险与机遇', '在何时、何地出现'],
      ['业务影响', '哪些资产和业务受影响'],
      ['财务影响', '当期影响与预期变化'],
      ['战略韧性', '情景变化下的调整能力'],
    ]),
  climate: () =>
    group([
      ['排放与敞口', '排放量、易受风险影响的资产与相关业务'],
      ['资源与机遇', '气候机遇相关活动、资金投向和投入规模'],
      ['内部激励', '内部碳价在决策中的使用、薪酬与气候目标的联系'],
    ]),
  scope: () =>
    group([
      ['范围一 · 直接', '自有或控制的锅炉、车辆燃料燃烧及生产过程排放。'],
      ['范围二 · 外购能源', '企业消耗的外购电力、蒸汽、热力和冷量在生产端产生的排放。'],
      ['范围三 · 价值链', '其余间接排放，例如采购原材料、商务差旅和售出产品使用。'],
    ]),
  power: () =>
    lab('教学试算 · 外购电力排放量', [
      ['amount', '用电量（MWh）', 1000],
      ['factor', '假设因子（kg CO₂e/kWh）', 0.52],
    ]),
  chain: () =>
    table([
      ['环节', '类别', '典型活动'],
      ['上游', '1 至 4', '采购商品和服务、资本品、燃料与能源相关活动、上游运输和分销'],
      ['上游', '5 至 8', '运营废弃物、商务差旅、员工通勤、上游租赁资产'],
      ['下游', '9 至 12', '下游运输和分销、售出产品的加工、使用和报废处理'],
      ['下游', '13 至 15', '下游租赁资产、特许经营、投资'],
    ]),
  coverage: () =>
    lab('教学试算 · 范围三占比', [
      ['direct', '范围一与二合计（吨 CO₂e）', 600],
      ['chain', '范围三（吨 CO₂e）', 400],
    ]),
  reduce: () =>
    lab('教学试算 · 绝对量目标', [
      ['base', '基准年排放量（吨 CO₂e）', 10000],
      ['percent', '假设减排比例（%）', 42],
    ]),
  leap: () =>
    flow([
      ['定位', '哪些运营地或供应地与自然相接？'],
      ['评价', '依赖哪些生态系统服务，对自然产生哪些影响？'],
      ['评估', '哪些变化会转化为风险或机遇？'],
      ['准备', '怎样应对、设置目标和披露结果？'],
    ]),
  water: () =>
    `<div class="example"><small>AI 辅助示例 · 工厂取水</small>${group([
      ['依赖与影响', '生产依赖稳定水源，取水也可能减少河道流量。'],
      ['风险', '旱季供水限制可能压缩产能并增加采购成本。'],
      ['机遇', '通过循环用水降低取水需求，减少停产损失。'],
    ])}</div>`,
  score: () =>
    table(
      [
        ['层级', '较低档', '较高档'],
        ['披露', 'D−　1–49%', 'D　50–80%'],
        ['认知', 'C−　1–44%', 'C　45–80%'],
        ['管理', 'B−　1–44%', 'B　45–75%'],
        ['领导力', 'A−　1–69%', 'A　70–100%'],
      ],
      '2026 年企业完整版评分指南 · 层内得分区间',
    ),
  weight: () =>
    lab('教学试算 · 单一类别的加权贡献', [
      ['percent', '该类别得分率（%）', 75],
      ['share', '假设类别权重（%）', 20],
    ]),
  risk: () =>
    lab('教学试算 · 单一议题', [
      ['exposure', '风险敞口（分）', 8.1],
      ['share', '可管理比例（%）', 90],
      ['percent', '管理得分率（%）', 32],
    ]),
  bands: () =>
    ribbon([
      ['可忽略', '低于 10'],
      ['低风险', '10 至不足 20'],
      ['中风险', '20 至不足 30'],
      ['高风险', '30 至不足 40'],
      ['严重风险', '40 及以上'],
    ]),
  riskparts: () =>
    group([
      ['重大议题', '随业务模式和子行业变化'],
      ['基准议题', '公司治理、利益相关方治理'],
      ['其他议题', '系统性风险与企业特有事件'],
    ]),
  eco: () =>
    group([
      ['政策与承诺', '政策、外部倡议背书'],
      ['行动落实', '管理措施、认证与覆盖范围'],
      ['结果验证', '绩效报告和外部利益相关方反馈'],
    ]) +
    bars([
      ['政策与承诺', 25, '25%'],
      ['行动落实', 40, '40%'],
      ['结果验证', 35, '35%'],
    ]) +
    '<p>图中为主题原始分的权重结构。行动还需考虑覆盖情况，主题得分另有情境调整。</p>',
  medals: () =>
    bars([
      ['铂金', 1, '前 1%'],
      ['金牌', 5, '前 5%'],
      ['银牌', 15, '前 15%'],
      ['铜牌', 35, '前 35%'],
    ]),
  cnlevels: () =>
    flow([
      ['具体指标', '220 余项'],
      ['领域', '34 个'],
      ['主题', '15 个'],
      ['维度', '环境、社会责任、公司治理'],
      ['总分', '逐层加权'],
    ]),
  cntopics: () =>
    table([
      ['维度', '主题', '领域举例'],
      ['环境', '资源利用、气候变化、污废管理、生态保护、环境机遇', '水资源、排放、绿色业务'],
      ['社会责任', '员工、供应商、产品与客户、社会贡献', '健康与安全、账款支付、客户权益'],
      [
        '公司治理',
        '股东治理、董监高治理、ESG 治理、风险管理、信息披露、治理异常',
        '股东权利、治理成效、披露及时性',
      ],
    ]),
  cnrating: () => ribbon('AAA AA A BBB BB B CCC CC C D'.split(' ').map((a) => [a])),
  assur: () =>
    group([
      ['范围', '哪些实体、期间、指标和叙述包含在内'],
      ['依据', '报告编制标准与鉴证业务准则分别是什么'],
      ['保证程度', '结合程序、取证深度和结论措辞阅读'],
    ]),
  esmap: () =>
    `<div class="tree"><strong>ESRS 1 一般要求　 ·　 ESRS 2 一般披露</strong>${group([
      ['环境 E1 至 E5', '气候、污染、水、生物多样性和生态系统、资源利用与循环经济'],
      ['社会 S1 至 S4', '自身员工、价值链工人、受影响社区、消费者及最终用户'],
      ['治理 G1', '商业行为'],
    ])}</div>`,
  double: () =>
    group([
      ['影响重要性', '从企业活动和业务关系出发，分析对人或环境的正面与负面影响。'],
      ['财务重要性', '从风险与机遇出发，分析对财务状况、经营成果、现金流和融资的影响。'],
    ]),
  duty: () =>
    lab('一般规模条件 · 单年试算', [
      [
        'area',
        '设立地',
        'eu',
        [
          ['eu', '欧盟境内'],
          ['other', '欧盟境外'],
        ],
      ],
      ['staff', '平均员工数（人）', 5000],
      ['sales', '全球净营业额（亿欧元）', 16],
    ]),
  battery: () =>
    lab('第 77 条 · 电池护照范围', [
      [
        'type',
        '法规类别',
        'industry',
        [
          ['industry', '工业电池'],
          ['ev', '电动汽车电池'],
          ['lmt', '轻型交通工具电池'],
          ['sli', '启动、照明和点火电池'],
          ['portable', '便携式电池'],
        ],
      ],
      ['size', '电池容量（kWh）', 2],
    ]),
  forestDates: () =>
    table([
      ['适用日', '适用对象'],
      ['2026 年 12 月 30 日', '一般适用日，包括欧盟木材法规附件涵盖的产品'],
      [
        '2027 年 6 月 30 日',
        '截至 2024 年 12 月 31 日已符合条件的自然人或小微经营者，欧盟木材法规附件涵盖的产品除外',
      ],
      [
        '2027 年 12 月 30 日',
        '（EU）2026/2102 注明延期适用的新增产品，如编码 2101 11 00 的咖啡提取物、精汁及浓缩物',
      ],
    ]),
  cass: () =>
    `<div class="cascade">${[
      ['一级', '5 项', '前言、环境、社会、治理、后记'],
      ['二级', '9 项', '如应对气候变化'],
      ['三级', '26 项', '细分披露议题'],
      ['四级', '165 项', '具体信息与绩效数据'],
    ]
      .map(([a, b, c], i) => `<div><b style="--w:${48 + i * 17}%">${a}　${b}</b><span>${c}</span></div>`)
      .join('')}</div>`,
  iso: () =>
    group([
      ['遵循原则', '如何作出负责任的决定'],
      ['识别主题', '哪些人和环境会受到影响'],
      ['融入管理', '责任由谁执行、如何反馈'],
    ]),
  price: () =>
    lab('教学试算 · 两种方案的年度碳成本', [
      ['a', '方案甲排放量（吨 CO₂e）', 1200],
      ['b', '方案乙排放量（吨 CO₂e）', 800],
      ['price', '内部碳价（元/吨 CO₂e）', 100],
    ]),
  catalog: () =>
    flow([
      ['领域', '确定项目活动方向'],
      ['大类', '识别具体经济活动'],
      ['条目', '对照项目描述、限定条件与技术标准'],
    ]),
};

function bindLabs() {
  const n = (x) => x.toLocaleString('zh-CN', { maximumFractionDigits: 3 });
  for (const form of document.querySelectorAll('.lab')) {
    const f = form.elements;
    function draw() {
      const { area, staff, sales, type, size } = f;
      if (area) {
        staff.parentElement.hidden = staff.disabled = area.value !== 'eu';
        sales.parentElement.firstChild.textContent = staff.disabled
          ? '欧盟境内净营业额（亿欧元）'
          : '全球净营业额（亿欧元）';
      }
      if (type) size.parentElement.hidden = size.disabled = type.value !== 'industry';
      const out = form.querySelector('output');
      if (form.querySelector(':invalid')) {
        out.textContent = '请填写有效的非负数，百分比不能超过 100。';
        return;
      }
      const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, Number(x)]));
      let answer,
        why,
        chart = '';
      if (f.amount) {
        answer = n(v.amount * v.factor) + ' 吨 CO₂e';
        why = '用电量 × 1,000 × 每千瓦时排放因子 ÷ 1,000。千瓦时与兆瓦时、千克与吨的换算相互抵消。';
      }
      if (f.direct) {
        const total = v.direct + v.chain,
          pct = total ? (v.chain * 100) / total : 0,
          yes = v.chain * 3 >= v.direct * 2;
        answer = total
          ? n(pct) + '% · ' + (yes ? '达到 40% 门槛' : '低于 40% 门槛')
          : '总排放为零，无法计算占比';
        why = total
          ? yes
            ? '近期目标至少覆盖 ' + n(v.chain * 0.67) + ' 吨 CO₂e，即范围三的 67%。'
            : '范围三排放量 ÷ 三个范围的排放总量。'
          : '请调整任意一项排放量。';
        if (total) chart = bars([['范围三', pct, n(pct) + '%']]);
      }
      if (f.base) {
        answer = '目标年排放量 ' + n(v.base * (1 - v.percent / 100)) + ' 吨 CO₂e';
        why = '基准年排放量 ×（1 − 减排比例）。示例未判断目标是否符合验证要求。';
      }
      if (f.share && !f.exposure) {
        answer = n((v.share * v.percent) / 100) + ' 个百分点';
        why = '该类别得分率 × 类别权重，结果只计入相应层级。';
      }
      if (f.exposure) {
        const r = (v.exposure * v.share) / 100,
          managed = (r * v.percent) / 100;
        answer = '未管理风险 ' + n(v.exposure - managed) + ' 分';
        why =
          '不可管理风险 ＋ 管理缺口。可管理风险 ＝ 敞口 × 可管理比例。已管理风险 ＝ 可管理风险 × 管理得分率。';
        chart = bars(
          [
            ['已管理', managed, n(managed)],
            ['管理缺口', r - managed, n(r - managed)],
            ['不可管理', v.exposure - r, n(v.exposure - r)],
          ].map(([k, a, b]) => [k, v.exposure ? (a * 100) / v.exposure : 0, b + ' 分']),
        );
      }
      if (f.price) {
        const diff = (v.a - v.b) * v.price;
        answer = diff
          ? '方案' + (diff > 0 ? '乙' : '甲') + '每年少计 ' + n(Math.abs(diff)) + ' 元碳成本'
          : '两种方案碳成本相同';
        why = '排放量 × 内部碳价。甲 ' + n(v.a * v.price) + ' 元，乙 ' + n(v.b * v.price) + ' 元。';
      }
      if (area) {
        const yes = (staff.disabled || v.staff > 5000) && v.sales > 15;
        answer = yes ? '达到本年度一般规模条件' : '未达到本年度一般规模条件';
        why = staff.disabled
          ? '以上一财年的前一个财年为准，欧盟境内净营业额须超过 15 亿欧元。'
          : '平均员工超过 5,000 人，且全球净营业额超过 15 亿欧元。';
      }
      if (type) {
        const key = type.value,
          yes = ['lmt', 'ev'].includes(key) || (key === 'industry' && v.size > 2);
        answer = yes ? '列入第 77 条护照范围' : '未列入第 77 条护照范围';
        why =
          key === 'industry'
            ? '工业电池的容量需超过 2 kWh。'
            : '轻型交通工具电池和电动汽车电池按类别直接纳入。';
      }
      out.innerHTML = `<strong>${esc(answer)}</strong>${chart}<p>${esc(why)}</p>`;
    }
    form.oninput = draw;
    form.onreset = () => setTimeout(draw, 0);
    form.onsubmit = (e) => e.preventDefault();
    draw();
  }
}

const ibg =
  'https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards-issb/english/2023/issued/part-b/ifrs-s2-ibg.pdf.';
const climateWork = {
  governance: [
    '谁负责监督，信息如何进入决策？',
    '5–7',
    [
      ['职责与能力', '明确董事会、委员会或个人的职责如何写进授权文件，如何判断监督者是否具备所需能力。'],
      ['汇报与决策', '说明多久汇报一次，重大投资、战略和风险管理决策中如何权衡气候因素。'],
      ['执行与考核', '说明管理层受托职责、内部控制及目标进度的监督方式，交代考核指标是否纳入薪酬政策。'],
    ],
  ],
  strategy: [
    '哪些业务会受影响，战略能否应对？',
    '8–23',
    [
      [
        '定位风险与机遇',
        '区分极端天气等物理风险和政策、技术变化带来的转型风险。标出价值链中的集中地区、资产及影响期限。',
      ],
      [
        '连接财务报表',
        '说明当期及预期的财务状况、业绩和现金流量变化，结合资源投入解释如何调整业务及已有转型计划。',
      ],
      [
        '检验气候韧性',
        '用与企业情况相称的气候情景分析检验战略。说明采用的情景、假设、时间范围、主要不确定性与调整能力。',
      ],
    ],
  ],
  riskmgmt: [
    '怎样识别、排序并持续监测？',
    '24–26',
    [
      ['识别', '说明数据来源、涵盖的业务，以及是否和如何用情景分析识别风险与机遇。'],
      [
        '评估与排序',
        '说明怎样估计影响的性质、可能性和规模，如何使用定性因素或定量阈值，如何与其他风险比较。',
      ],
      ['跟踪与整合', '分别说明风险和机遇的监测办法、程序的变化，以及这些程序如何进入整体风险管理。'],
    ],
  ],
  metrics: [
    '用什么衡量表现，怎样跟踪进展？',
    '27–37',
    [
      ['跨行业指标', '覆盖温室气体排放、转型风险、物理风险、气候机遇、资本配置、内部碳价和薪酬七类信息。'],
      [
        '行业指标',
        '按实际业务选择行业，考虑行业指南指标的适用性。例如农产品企业可从采购成本判断供应链对缺水的敏感程度。',
      ],
      [
        '目标与实绩',
        '对自定及法规要求的目标，交代指标、范围、期限、基准期和阶段目标。比较实际进度，说明趋势和修订原因。',
      ],
    ],
  ],
};
function issbMap(href, industries) {
  const branches = [
    {
      id: 'ifrs-s1',
      code: 'IFRS S1',
      name: '可持续相关财务信息披露一般要求',
      en: 'IFRS S1 General Requirements for Disclosure of Sustainability-related Financial Information',
      text: '确定哪些可持续风险与机遇需要披露，以及如何判断信息的重要性、界定报告主体并衔接财务报表。',
      link: href('standard.html', { id: 'sasb' }),
      reference: 'SASB 行业标准',
      usage: '识别风险与机遇时参考行业主题。没有直接适用的准则时，还须参考相关指标，判断是否适用。',
      source: 'ISSB 行业指南应用材料 · 第 8 页',
      original:
        'IFRS S1 also requires entities to ‘refer to and consider the applicability of’ the SASB Standards as part of that identification.',
    },
    {
      id: 'ifrs-s2',
      code: 'IFRS S2',
      name: '气候相关披露',
      en: 'IFRS S2 Climate-related Disclosures',
      text: '在 S1 基础上，披露气候物理风险、转型风险和机遇对企业战略、财务状况和经营表现的影响。',
      link: '#ifrs-s2-industry',
      reference: 'S2 行业实施指南 · ' + industries + ' 个行业',
      usage: '结合实际业务，参考行业主题识别气候风险与机遇，选取适用的行业指标并核对计量口径。',
      source: 'ISSB 行业指南应用材料 · 第 9 页',
      original:
        'For the identification of climate-related risks and opportunities, IFRS S2 states that an entity ‘shall refer to and consider the applicability of’ the disclosure topics in the Industry-based Guidance on Implementing IFRS S2 (paragraph 12 of IFRS S2).',
    },
    {
      id: 'ifrs-nature',
      code: '自然相关披露',
      name: '实务公告第 1 号',
      text: '沿用 S1 的重要性判断，说明企业在不同地点对自然的依赖和影响，怎样产生风险或带来机遇。',
      link: '#ifrs-nature-cases',
      reference: '随附指南 · 4 个示例',
      usage: '从取水、林业资产、授粉和污染物减排四个例子，理解地点、财务影响与目标之间的关系。',
    },
  ];
  return `<div class="issbMap">
 <div class="issbRoot"><b>国际可持续准则理事会（ISSB）</b><span><span class="issbCore">共同披露框架　</span>治理 · 战略 · 风险管理 · 指标和目标</span></div>
 <div class="issbBranches">${branches
   .map(
     (b) => `<div class="issbBranch">
   <div class="issbStandard"><h3><a href="#${b.id}"><strong>${b.code}</strong>${b.name}</a>${b.id === 'ifrs-nature' ? '<span class="issbDraft">征求意见稿</span>' : note({ text: b.en, source: b.code + ' · 准则名称' })}</h3><p>${b.text}</p></div>
   <div class="issbGuide"><a href="${esc(b.link)}">${b.reference}</a><p>${b.usage}${note({ text: b.original, source: b.source })}</p></div>
 </div>`,
   )
   .join('')}</div>
 </div>`;
}

function climateTabs(pillars) {
  const tabs = [],
    panels = [];
  for (const [id, name] of pillars) {
    const [question, paras, rows] = climateWork[id.slice(8)];
    const current = !tabs.length;
    tabs.push(
      `<button type="button" role="tab" id="tab-${id}" aria-selected="${current}" aria-controls="${id}" tabindex="${current ? 0 : -1}">${esc(name)}</button>`,
    );
    panels.push(`<div role="tabpanel" id="${id}" aria-labelledby="tab-${id}" tabindex="0" ${current ? '' : 'hidden'}>
   <div class="s2Question"><h3>${question}${note(overrides[id])}</h3><small>IFRS S2 第 ${paras} 段</small></div>
   <div class="s2Points">${rows.map(([label, body]) => `<div><b>${label}</b><p>${body}</p></div>`).join('')}</div></div>`);
  }
  return `<div class="climateView"><div role="tablist" aria-orientation="vertical" aria-label="气候披露内容">${tabs.join('')}</div>${panels.join('')}</div>`;
}
function bindClimate() {
  const tabs = [...document.querySelectorAll('.climateView [role=tab]')];
  function activate(id, interact = false) {
    const active = tabs.find((t) => t.getAttribute('aria-controls') === id);
    if (!active) return null;
    for (const t of tabs) {
      t.setAttribute('aria-selected', String(t === active));
      t.tabIndex = t === active ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = t !== active;
    }
    if (interact) {
      active.focus({ preventScroll: true });
      history.replaceState(null, '', '#' + id);
    }
    return $('#ifrs-s2');
  }
  tabs.forEach((t, i) => {
    const choose = (n) => activate(tabs[(n + tabs.length) % tabs.length].getAttribute('aria-controls'), true);
    t.onclick = () => choose(i);
    t.onkeydown = (e) => {
      const n = {
        ArrowDown: i + 1,
        ArrowUp: i - 1,
        ArrowRight: i + 1,
        ArrowLeft: i - 1,
        Home: 0,
        End: tabs.length - 1,
      }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      choose(n);
    };
  });
  return activate;
}
function natureGuide() {
  const cite = (page, example = false) =>
    AcademyReading.link(naturePdf(example), page, example ? '随附指南' : '自然相关披露征求意见稿');
  const cases = [
    ['哪些工厂需要单独披露？', '几家小厂的取水条件相似，可以按地区汇总。D 流域的关键工厂只有一个水源，又没有替代来源。汇总会掩盖停产风险，因此单独说明。', 11],
    ['换供应商能应对授粉减少吗？', '如果野生授粉只在局部地区减少，库存和异地采购可以缓冲影响。若多个产区同时受影响，供应商都依赖野生授粉，分散采购的作用就会减弱。', 19],
    ['同一个减排目标，哪里先改造？', '企业计划从 20X0 年到 20X9 年将污染物 P 的排放量降低 70%。B 地的监管要求更严、生效更早，企业先改造 B 地设施，再改造 A 地设施。', 24],
  ];
  const areas = [
    ['治理', '谁监督', '董事会如何获知高风险地点的情况？原住民、当地社区等受影响群体的意见怎样进入决策？', 27],
    ['战略', '业务受什么影响', '风险集中在哪些地点和供应环节？说明经营决策、资金安排和财务影响，结合情景分析评估战略韧性。', 29],
    ['风险管理', '怎样排优先级', '说明如何识别敏感地点、评估风险大小和可能性，以及如何把自然风险纳入企业整体风险管理。', 30],
    ['指标和目标', '用什么衡量', '分别列出易受风险影响、与机遇相关的资产或业务活动的金额及占比。必要时按地点细分，并说明目标适用的地区。', 31],
  ];
  return `<div class="natureGuide">
    <p>IFRS S1 已要求企业披露可合理预期会影响其前景的自然相关风险与机遇的重要信息。判断时要看现金流、融资渠道或资本成本可能受到什么影响。${cite(10)}</p>
    <p>ISSB 于 2026 年 10 月发布《自然相关披露》实务公告第 1 号征求意见稿，反馈截止日为 2027 年 2 月 19 日。按草案设计，企业遵循 ISSB 准则时可以不采用该公告。${cite(25)}</p>
    <h3>自然变化如何影响企业？${cite(26)}</h3>
    <div class="natureChain">
      <div><b>依赖与影响</b><p>企业生产需要水和土壤，一些作物还依赖昆虫授粉。取水和污染也会改变周边生态。</p></div>
      <div><b>风险与机遇</b><p>缺水可能导致停产，法规趋严可能增加改造成本。可追溯的原料也可能带来新订单。</p></div>
      <div><b>财务影响</b><p>把变化落实到具体地点和业务，估算受影响的资产、收入和所需投资。</p></div>
    </div>
    <h3>草案如何细化四项披露？</h3>
    <dl>${areas.map(([area, question, detail, page]) => `<div><dt>${area}</dt><dd><b>${question}</b><span>${detail}${cite(page)}</span></dd></div>`).join('')}</dl>
    <h3 id="ifrs-nature-cases" tabindex="-1">随附指南的四个示例</h3>
    <div class="natureExample">
      <h4>林业企业的风险和机遇，各用什么作分母？</h4>
      <p>土壤退化影响林业资产，可追溯产品的合同带来收入。两项占比衡量的对象不同。</p>
      ${[['风险', '受土壤退化影响的林业资产', '3.6 亿 ÷ 林业资产总额 15 亿', 24, 15], ['机遇', '符合可追溯等条件的合同收入', '2.1 亿 ÷ 总收入 21 亿', 10, 16]].map(([label, subject, amount, ratio, page]) =>
        `<div class="natureBar"><span><b>${label}</b>${subject}</span><span>${amount}${cite(page, true)}</span><meter min="0" max="100" value="${ratio}" aria-label="${subject}占比"></meter><strong>${ratio}%</strong></div>`).join('')}
      <p>其中 A 区受影响资产为 3 亿，占全部林业资产的 20%。其他地区合计占 4%。</p>
    </div>
    <div class="natureCases">${cases.map(([title, body, page]) => `<div><h4>${title}</h4><p>${body}${cite(page, true)}</p></div>`).join('')}</div>
  </div>`;
}
function industryGuide([n, name, topics, d]) {
  const table = (metrics) =>
    metrics
      .map(
        ([code, label, unit, en, page, how]) => `<div class="ibgMetric">
 <span class="ibgCode">${esc(code)}</span><div><strong>${esc(label)}</strong>${note({ text: en, page, source: code + ' · 英文分册合订本第 ' + page + ' 页' })}${how ? `<p>${esc(how)}</p>` : ''}</div><span class="ibgUnit">${esc(unit)}</span></div>`,
      )
      .join('');
  const count = d.groups.reduce((sum, g) => sum + g.metrics.length, 0);
  const groups = d.groups
    .map(
      ({ en, metrics }, i) =>
        `<div class="industryTopic"><h4>${esc(topics[i])}${note({ text: en, page: metrics[0][4], source: 'IFRS S2 · 表 1' })}</h4>${table(metrics)}</div>`,
    )
    .join('');
  return `<div class="ibgTitle"><h3>${esc(name)}${note({ text: d.en, page: d.page, source: 'IFRS S2 · 第 ' + n + ' 分册' })}</h3><small>第 ${esc(n)} 分册 · ${topics.length} 个主题 · ${count} 项披露指标 · ${d.activity.length} 项活动指标</small></div>
 <p class="ibgIntro">${esc(d.intro)}</p>
 ${groups}
 ${
   n === '20'
     ? `<div class="waterDemo"><b>试算 · 高或极高水压力地区采购占比</b><div>
 <label>相关地区采购成本（万元）<input id="waterPart" type="number" min="0" step="any" value="120"></label>
 <label>全部一级供应商采购成本（万元）<input id="waterTotal" type="number" min="0" step="any" value="800"></label>
 <output for="waterPart waterTotal" aria-live="polite"></output></div></div>`
     : ''
 }
 <div class="ibgActivities"><h4>活动指标</h4><p>用业务规模解释披露数据的变化，比较时保持报告期间和统计范围一致。</p>${table(d.activity)}</div>
 <a class="ibgLink" href="${ibg}#page=${d.page}" target="_blank" rel="noopener noreferrer">IFRS 官方英文分册 · ${esc(name)}（PDF）</a>`;
}
function bindWaterExample() {
  const demo = $('.waterDemo');
  if (!demo) return;
  function update() {
    const a = $('#waterPart').valueAsNumber,
      b = $('#waterTotal').valueAsNumber;
    demo.querySelector('output').textContent = !(b > 0)
      ? '总成本须大于零'
      : !(a >= 0 && a <= b)
        ? '分项应在零与总成本之间'
        : (a / b).toLocaleString('zh-CN', { style: 'percent', maximumFractionDigits: 2 });
  }
  demo.oninput = update;
  update();
}
const griFiles = {
  1: 16167, 2: 16168, 3: 16169, 11: 16177, 12: 17715, 13: 18579,
  14: 25665, 101: 25460, 102: 29794, 103: 29800, 201: 16170, 202: 16171,
  203: 16172, 204: 16173, 205: 16174, 206: 16175, 207: 16176, 301: 16178,
  302: 16179, 303: 16180, 305: 16182, 306: 16183, 308: 16184, 401: 16185,
  402: 16186, 403: 16187, 404: 16188, 405: 16189, 406: 16190, 407: 16191,
  408: 16192, 409: 16193, 410: 16194, 411: 16196, 413: 16195, 414: 16197,
  415: 16198, 416: 16199, 417: 16200, 418: 16201,
};
function lookup(id, index, book, griFocus) {
  const items = book.groups.flatMap((g) => g.items);
  const rows =
    id === 'gri'
      ? items.map((t) => {
          const num = t.id.slice(4);
          return [t.id, num, t.title, index[num]];
        })
      : index;
  const name = id === 'gri' ? '标准' : '行业';
  const label = (r) =>
    id === 'gri' ? r[2] : id === 'sasb' ? r[1] + '　' + r[2].split('（')[0] : r[0] + '　' + r[1];
  const key = (r) => (id === 'sasb' ? r[1] : r[0]);
  const searchIndex =
    id === 'ifrs'
      ? new Map(
          rows.map((r) => {
            const [n, name, themes, d] = r;
            const metrics = [...d.groups.flatMap((g) => g.metrics), ...d.activity];
            return [
              n,
              [
                n,
                name,
                d.en,
                ...themes,
                ...d.groups.map((g) => g.en),
                ...metrics.flatMap((m) => m.slice(0, 4)),
              ]
                .join(' ')
                .toLowerCase(),
            ];
          }),
        )
      : null;
  const host = $('#finder');
  host.innerHTML = `<div class="searchline"><label>搜索${name}或议题<input type="search" id="find" placeholder="${id === 'sasb' ? '如服装、化学品、CG-AA、兆瓦时' : id === 'gri' ? '如采矿、供应商、305-1' : '如农产品、取水、FB-AG-440a.2'}"></label><label>选择${name}<select id="pick"></select></label><small id="matches" role="status"></small></div><div id="result"></div>`;
  const pick = $('#pick'),
    find = $('#find'),
    result = $('#result');
  let subset;
  function show() {
    const r = subset.find((v) => key(v) === pick.value);
    if (!r) {
      result.innerHTML = '<p>未找到匹配项，请换一个行业、议题或编号。</p>';
      return;
    }
    const [a, b, c, d, version, units] = r;
    if (id === 'sasb') {
      const en = c.slice(c.indexOf('（') + 1, -1),
        start = { '2025-12': '2027 年', '2023-12': '2025 年', '2023-06': '2024 年' }[version];
      const metrics = d
        .map(([cn, en, codes]) => {
          const title = esc(cn) + note({ text: en, source: b + ' · 表 1' });
          const details = codes
            .map((code) => {
              const [unit, original] = units[code];
              return `<div><span>${esc(code)}</span><span><button class="note" type="button" aria-label="${esc(unit)}，核对英文" data-text="${esc(original)}" data-source="${esc(code)} · 表 1" aria-controls="tip" aria-expanded="false">${esc(unit)}</button></span></div>`;
            })
            .join('');
          return `<div><dt>${title}</dt><dd class="units">${details}</dd></div>`;
        })
        .join('');
      result.innerHTML = `<h3>${esc(c.split('（')[0])}${note({ text: en, source: b })}</h3><p>${esc(b)} · ${esc(version)} 版 · 适用于 ${start} 1 月 1 日或以后开始的年度期间</p><dl>${metrics}</dl>`;
    } else if (id === 'ifrs') {
      result.innerHTML = industryGuide(r);
      bindWaterExample();
    } else {
      const sector = Number(b) >= 11 && Number(b) <= 14;
      const notices = {
        304: '历史标准 · 2026 年起查阅 GRI 101',
        101: '2026 年 1 月 1 日起生效',
        102: '2027 年 1 月 1 日起生效',
        103: '2027 年 1 月 1 日起生效',
        302: '2027 年起查阅 GRI 103',
        305: '2027 年起，305-1 至 305-5 转入 GRI 102',
        201: '2027 年起，201-2 转入 GRI 102',
      };
      result.innerHTML = `<h3>${esc(c)}</h3><p class="focus">${esc(griFocus[b])}</p>${notices[b] ? '<p>' + notices[b] + '</p>' : ''}${table([['编号', sector ? '可能的实质性议题' : b === '1' ? '章节' : '披露项', '中文版页码'], ...d.map(([k, v, p]) => [k, v, '第 ' + p + ' 页'])])}`;
      const fileId = griFiles[b];
      if (fileId) {
        result.querySelectorAll('tbody tr').forEach((row, i) => {
          const cell = row.lastElementChild;
          const anchor = document.createElement('a');
          anchor.href = 'https://www.globalreporting.org/pdf.ashx?id=' + fileId + '#page=' + d[i][2];
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          anchor.textContent = cell.textContent;
          cell.replaceChildren(anchor);
        });
      }
    }
  }
  function filter(reset) {
    const q = find.value.trim().toLowerCase();
    subset = rows.filter(
      (r) =>
        !q ||
        (searchIndex
          ? searchIndex.get(r[0]).includes(q)
          : (id === 'gri'
              ? [r[2], ...r[3].map((x) => x.slice(0, 2))]
              : [...r.slice(1, 5), ...Object.values(r[5])]
            )
              .flat(4)
              .join(' ')
              .toLowerCase()
              .includes(q)),
    );
    pick.innerHTML = subset.map((r) => `<option value="${esc(key(r))}">${esc(label(r))}</option>`).join('');
    pick.disabled = !subset.length;
    $('#matches').textContent = subset.length + ' / ' + rows.length + ' 个' + name;
    if (reset) show();
  }
  find.oninput = () => {
    filter(true);
    if (pick.value) saveChoice();
  };
  pick.onchange = () => {
    show();
    saveChoice();
  };
  function saveChoice() {
    history.replaceState(
      null,
      '',
      '#' +
        (id === 'gri' && ['gri-1', 'gri-2', 'gri-3'].includes(pick.value)
          ? 'index-' + pick.value
          : id + '-pick-' + pick.value),
    );
  }
  return (hash) => {
    const chosen = rows.find(
      (r) =>
        hash === id + '-pick-' + key(r) ||
        hash === 'index-' + key(r) ||
        (id === 'gri' && hash === r[0] && Number(r[1]) > 3) ||
        (id === 'sasb' && hash === r[0]),
    );
    if (!chosen && subset) return null;
    find.value = '';
    filter(false);
    pick.value = key(chosen || (id === 'ifrs' && rows.find((r) => key(r) === '20')) || rows[0]);
    show();
    return chosen ? host.closest('section') : null;
  };
}
function exhibit(spec, topic, chapter) {
  if (['sasb', 'ifrs', 'gri'].includes(spec)) return '<div id="finder"></div>';
  if (fig[spec]) return fig[spec]();
  if (spec === 'relation') spec = 'relation:table';
  if (spec === 'participate')
    return group(
      ['双向沟通', '建立信任', '倾听沉默群体'].map((t, i) => [
        t,
        ['让对方有表达和回应的机会。', '沟通要超越公共关系活动。', '主动了解表达意见的障碍。'][i],
        topic.sections.find((s) => s.id === 'how').blocks[i].quote,
      ]),
    );
  const [sid, type] = spec.split(':');
  const block = topic.sections.find((s) => s.id === sid)?.blocks.find((b) => b.type === type);
  if (!block) throw Error('资料结构变化 ' + chapter + ' ' + spec);
  if (type === 'table') {
    const rows = (block.columns ? [block.columns, ...block.rows] : block.rows).map((row) =>
      row.map((x) =>
        String(x)
          .replace(/（positive form）| (Height|Width|Depth|Time)$/g, '')
          .replace('包含的议题（标准原文）', '相关议题')
          .replace('2027 财年起强制适用修订版', '适用范围内的企业按修订版编报'),
      ),
    );
    if (chapter === 'esrs-climate') {
      const last = rows.find((row) => row[0] === 'E1-11');
      last[1] = '重大物理风险与转型风险的预期财务影响，以及潜在气候相关机遇';
    }
    if (chapter === 'eudr-products')
      rows.find((row) => row[0] === '咖啡制品')[1] =
        '对照附件一编码，区分咖啡豆和另设过渡期的咖啡提取物等产品';
    return table(rows);
  }
  if (chapter === 'iso-principles') {
    const seven = topic.sections.find((s) => s.id === 'seven').blocks,
      law = topic.sections.find((s) => s.id === 'law').blocks;
    const qs = [
      seven[0].quote,
      ...block.cards.map((x) => x.quote),
      seven[2].quote,
      ...law.slice(0, 3).map((x) => x.quote),
    ];
    return (
      '<dl class="principles">' +
      ['担责', '透明', '合乎道德的行为', '尊重利益相关方的利益', '尊重法治', '尊重国际行为规范', '尊重人权']
        .map(
          (k, i) =>
            '<div><dt>' +
            k +
            '</dt><dd>' +
            esc(
              [
                '对组织造成的社会、经济和环境影响负责。',
                '清楚公开政策、决定及其影响，同时保护隐私和机密。',
                '将诚实、公平和正直纳入组织决策。',
                '识别各方关切并作出回应。',
                '了解并遵守适用法律。',
                '在尊重法治的同时考虑国际行为规范。',
                '尊重人权及其普遍性。',
              ][i],
            ) +
            note(qs[i]) +
            '</dd></div>',
        )
        .join('') +
      '</dl>'
    );
  }

  const entries = (block.steps || block.pillars || block.cards).map((item, i) => {
    let name = item.title,
      content = item.desc || item.content || item.items?.join('、');
    let q = item.quote;
    if (chapter === 'csddd-governance' && name === '监测与沟通')
      content = '至少每五年评估一次。发生重大变化时及时复核，有理由怀疑措施失效或出现新风险时也要复核。';
    if (chapter === 'iso-integration' && i === 2) content = '逐项检查七个主题，根据影响程度和各方关切排序。';
    if (chapter === 'tnfd-risk') q = i < 2 ? { ...q, source: 'TNFD 建议 · 第 ' + (55 + i) + ' 页' } : null;
    if (chapter === 'assur-aa1000' && i === 0) content = '受决策影响的人有机会表达意见。';
    if (chapter === 'iso-boundary' && i === 2)
      content = '指南提供建议。相关义务需结合适用的法律、监管规定或合同判断。';
    if (chapter === 'assur-aa1000') {
      const [cn, en] = name.split(' ');
      name = cn;
      q = { text: en, source: 'AA1000AP 2018' };
    }
    return [name, content, q];
  });
  if (chapter === 'ghg-basics') {
    const accuracy = topic.sections
      .find((s) => s.id === sid)
      .blocks.flatMap((x) => x.cards || [])
      .find((x) => x.title === '准确性');
    entries.push([accuracy.title, accuracy.content, accuracy.quote]);
  }
  return diagram(type === 'process_flow' ? 'path' : 'group', entries);
}

// Only attach a passage to the claim it supports. Do not infer source language from the presence of a translation.
const references = {
  'sbti-boundary': 's3',
  'sbti-process': 'five',
  'ghg-boundary': 'consolidation',
  'tcfd-basics': 'four-pillars',
  'tcfd-strategy': 'scenario',
  'cdp-scoring': 'threshold',
  'cdp-questionnaire': 'integrated',
  'assur-issa5000': 'scope',
  'esrs-revision': 'transition',
  'esrs-application': 'dates',
  'esrs-materiality': 'double',
  'eubr-passport': 's1',
  'eubr-due-diligence': 's1',
  'eudr-due-diligence': 's1',
  'oecd-ncp': 'role',
  'oecd-basics': 'law',
  'greenfinance-transition': 'dates',
  'greenfinance-products': 'definition',
  'greenfinance-assessment': 'what',
  'cass-indicators': 'structure',
  'cass-process': 'eight',
  'carbonpricing-internal': 'definition',
};
const overrides = {
  'sa-framework': {
    text: 'The part of manageable risk that is not managed is called Issue Management Gap',
    source: 'Sustainalytics · ESG Risk Ratings 3.1 · 第 30 页',
  },
  'sa-meis': {
    text: 'Baseline Issues: Corporate Governance and Stakeholder Governance',
    source: 'Sustainalytics · ESG Risk Ratings 3.1 · 第 10 页',
  },
  'csddd-scope': {
    text: 'more than 5 000 employees on average',
    source: '（EU）2026/470 · 第 4 条修订后的第 2 条',
  },
  'tnfd-leap': { text: 'This approach is called LEAP.', source: 'TNFD 建议 · 第 69 页' },
  'csddd-governance': {
    text: 'They shall apply those measures from 26 July 2029',
    source: '（EU）2026/470 · 第 4 条',
  },
  'ifrs-s1': {
    text: '可持续相关财务信息披露应与相关财务报表的报告主体相同（参见B38段）。',
    source: 'IFRS S1 · 报告主体',
  },
  'ifrs-s2-governance': {
    text: 'The objective of climate-related financial disclosures on governance is to enable users of general purpose financial reports to understand the governance processes, controls and procedures an entity uses to monitor, manage and oversee climate-related risks and opportunities.',
    source: 'IFRS S2 · 第 5 段',
  },
  'ifrs-s2-strategy': {
    text: 'The objective of climate-related financial disclosures on strategy is to enable users of general purpose financial reports to understand an entity’s strategy for managing climate-related risks and opportunities.',
    source: 'IFRS S2 · 第 8 段',
  },
  'ifrs-s2-riskmgmt': {
    text: 'The objective of climate-related financial disclosures on risk management is to enable users of general purpose financial reports to understand an entity’s processes to identify, assess, prioritise and monitor climate-related risks and opportunities, including whether and how those processes are integrated into and inform the entity’s overall risk management process.',
    source: 'IFRS S2 · 第 24 段',
  },
  'ifrs-s2-metrics': {
    text: 'The objective of climate-related financial disclosures on metrics and targets is to enable users of general purpose financial reports to understand an entity’s performance in relation to its climate-related risks and opportunities, including progress towards any climate-related targets it has set, and any targets it is required to meet by law or regulation.',
    source: 'IFRS S2 · 第 27 段',
  },
  'gri-3': { text: '符合GRI标准编制报告的组织，需要确定其实质性议题。', source: 'GRI 3 · 第 1 节' },
  'gri-1': {
    text: '组织通过其活动和业务关系，对经济、环境和人产生影响，并反过来对可持续发展带来负面或正面作用。',
    source: 'GRI 1 · 第 1.1 节',
  },
  'gz-method': {
    text: '根据受评主体的主营业务类别，差异化设置指标和权重',
    source: '国证指数 2026 年二季刊 · 第 11 页',
  },
  'ghg-scope3': {
    text: 'This standard categorizes scope 3 emissions into 15 distinct categories.',
    source: 'GHG Protocol · 范围三标准第 5.4 节',
  },
};
export async function renderReader({ id, page, params, href }) {
  const [{ guides, documents, griFocus }, book, style, index] = await Promise.all([
    import(asset('study-guides.js')),
    read('../data/' + id + '.json'),
    styles(),
    ['gri', 'sasb', 'ifrs'].includes(id) ? read('study-' + id + '.json') : null,
  ]);
  library = documents[id];
  const guide = guides[id],
    requested = page === 'topic' ? params.get('id') : null;
  const items = book.groups.flatMap((g) => g.items);
  if (requested && !items.some((t) => t.id === requested)) throw Error('主题无效');
  const data = {};
  await Promise.all(
    guide.chapters.map(async ([key, , , ...widgets]) => {
      if (!references[key] && !widgets.some((w) => w.includes(':') || w === 'participate')) return;
      const item = items.find((t) => t.id === key);
      if (!item || item.detailFile !== 'data/' + id + '/' + key + '.json') throw Error('主题索引变化 ' + key);
      data[key] = await read('../' + item.detailFile);
    }),
  );
  const sections = guide.chapters
    .map(([key, title, lead, ...widgets]) => {
      const t = data[key],
        q =
          overrides[key] ||
          t?.sections.find((s) => s.id === references[key])?.blocks.find((b) => b.quote)?.quote;
      const diagrams = widgets
        .map((spec) =>
          spec === 'issbMap'
            ? issbMap(href, index.length)
            : exhibit(spec, data[key === 'oecd-relation' ? 'oecd-duediligence' : key], key),
        )
        .join('');
      return `<section id="${key}" tabindex="-1"><h2>${esc(title)}${key === 'ifrs-nature' ? '<span class="issbDraft">实务公告征求意见稿</span>' : ''}${!lead ? note(q) : ''}</h2>${lead ? `<p class="lead">${esc(lead)}${note(q)}</p>` : ''}${diagrams}</section>`;
    })
    .join('');
  const toc = [...guide.chapters, ['sources', '官方资料']];
  const related = (guide.related || [])
    .map(
      ([ref, title, part]) =>
        `<a href="${esc(ref === 'materiality' ? href('materiality.html') : href('standard.html', { id: ref }) + (part ? '#' + part : ''))}">${esc(title)}</a>`,
    )
    .join('');
  document.querySelectorAll('link[rel=stylesheet]:not([data-reader])').forEach((l) => {
    if (l !== style) l.disabled = true;
  });
  style.media = 'all';
  document.body.dataset.page = 'study-' + id;
  document.title = guide.title + ' | Halo ESG 社区';
  document.body.innerHTML = `<a class="skip" href="#reading">跳到正文</a>
 <header><div class="wrap"><a class="brand" href="${esc(href('community.html'))}">Hal<i aria-hidden="true"></i> ESG 社区</a>
 <a href="${esc(href('index.html'))}" id="academyLink">知识学堂</a></div></header>
 <main class="wrap" data-page-root><div class="intro"><h1>${esc(guide.title)}</h1><p>${esc(guide.lead)}</p></div>
 <div class="columns"><aside><nav aria-label="页内目录"><b>本文目录</b>${toc.map(([k, v]) => `<a href="#${k}">${esc(v)}</a>`).join('')}</nav>
 <label>目录<select id="sectionPick">${toc.map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label></aside>
 <article id="reading">${sections}${related ? `<div class="related">${related}</div>` : ''}
 <section id="sources"><h2>官方资料</h2><div class="sources">${documents[id].map(([title, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`).join('')}</div>
 ${['gri', 'cass', 'guozheng', 'iso26000', 'greenfinance'].includes(id) ? '' : '<small>由AI翻译，仅供参考。</small>'}</section>
 </article></div></main><div role="tooltip" id="tip" hidden></div>`;
  bindNotes();
  bindLabs();
  for (const b of document.querySelectorAll('.note')) {
    const prev = b.previousSibling;
    if (prev?.nodeType !== 3 || !prev.length) continue;
    const span = document.createElement('span');
    span.className = 'tail';
    const last = prev.splitText(Math.max(0, prev.length - 3));
    b.before(span);
    span.append(last, b);
  }
  const activate = id === 'ifrs' ? bindClimate() : () => null;
  const resolve = index ? lookup(id, index, book, griFocus) : () => null;
  const targets = toc.map(([k]) => document.getElementById(k));
  const picker = $('#sectionPick');
  function mark() {
    const current =
      innerHeight + scrollY >= document.documentElement.scrollHeight - 2
        ? targets.at(-1)
        : targets.filter((s) => s.getBoundingClientRect().top < 145).at(-1) || targets[0];
    picker.value = current.id;
    for (const a of document.querySelectorAll('nav a'))
      if (a.hash === '#' + current.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
  }
  function route() {
    const key = location.hash.slice(1) || requested;
    // Populate the industry guide even on direct links to a climate tab.
    const target =
      resolve(key) ||
      (key === 'ifrs-nature-cases' && document.getElementById(key)) ||
      activate(key) ||
      targets.find((e) => e.id === key) ||
      activate(requested) ||
      resolve(requested) ||
      targets.find((e) => e.id === requested);
    if (target) target.scrollIntoView();
    mark();
  }
  picker.onchange = () => {
    location.hash = picker.value;
    route();
  };
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', mark, { passive: true });
  route();
}
