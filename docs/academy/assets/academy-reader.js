// Shared reading shell. The four standards have independent learning paths and sources.
const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const release = new URL(import.meta.url).search;
async function json(url) {
  const response = await fetch(url + release, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error('未能读取资料');
  return response.json();
}
function stylesheet(path) {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.media = 'not all';
    link.href = 'assets/' + path + '.css' + release;
    link.onload = () => resolve(link);
    link.onerror = reject;
    document.head.append(link);
  });
}
const config = {
  csa: [
    '标普全球 CSA 企业可持续发展评估',
    '2026 年完整版问卷按 62 个行业设置，共涉及 34 项准则。行业决定适用的准则和权重。',
    ['评分架构', '行业权重', '计分方法', '评估准则'],
  ],
  hkex: [
    '港交所 ESG 报告守则',
    '先看公司适用的披露责任，再查环境、社会和气候指标。',
    ['守则结构', '气候要求', '报告编备', '披露内容'],
  ],
  ashare: [
    'A 股可持续发展报告指引与指南',
    '沪深北三所披露要求与 21 项议题',
    ['指引总览', '重要性判断', '议题查询', '编制指南'],
  ],
  mof: [
    '财政部企业可持续披露准则',
    '从基本准则到气候准则，按企业的业务活动查找行业指标。',
    ['准则体系', '行业指南', '指标口径', '准则要点'],
  ],
};
const link = (label, url) =>
  !/^https?:\/\//i.test(url || '')
    ? esc(label)
    : '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
let sources;
function original(source, topic) {
  if (source.startsWith('港交所 · 报告编备指南'))
    return AcademyReading.link(sources[2][1][0][1], 8, source);
  if (source === 'CSA 方法手册')
    return AcademyReading.link(sources[1][1][0][1], topic.page, 'CSA 方法手册');
  if (source.startsWith('行业代码 ') || source.startsWith('标普全球 ESG 评分方法')) {
    const idx = source.startsWith('行业代码') ? 0 : 2;
    return AcademyReading.link(sources[idx][1][0][1], Number(source.match(/第 (\d+) 页/)?.[1]), source);
  }
  // Multi-clause headings can quote a later paragraph, not the first one in the range.
  const exact = { 'hkex-1-1': 2, 'hkex-1-3': 15, 'hkex-2-2': 14, 'hkex-cd-1': 20 };
  return AcademyReading.hkex(exact[topic?.id] ? '附录 C2 · 第 ' + exact[topic.id] + ' 段' : source);
}
const note = (quote, source, topic) =>
  quote
    ? original(source, topic) || '<button type="button" class="note" data-quote="' +
      esc(quote) +
      '" data-origin="' +
      esc(source) +
      '" aria-label="查看原文和出处" aria-controls="hint" aria-expanded="false">原文</button>'
    : '';
const heading = (title, after = '') => '<div class="title"><h2>' + title + '</h2>' + after + '</div>';
const options = (rows, current) =>
  rows
    .map(
      ([value, name]) =>
        '<option value="' +
        esc(value) +
        '"' +
        (String(value) === String(current) ? ' selected' : '') +
        '>' +
        esc(name) +
        '</option>',
    )
    .join('');
const tabs = (key, rows, current, label) =>
  '<div class="tabs" role="group" aria-label="' +
  label +
  '">' +
  rows
    .map(
      ([val, text]) =>
        '<button data-' +
        key +
        '="' +
        esc(val) +
        '" aria-pressed="' +
        (val === current) +
        '">' +
        esc(text) +
        '</button>',
    )
    .join('') +
  '</div>';
const field = (label, id, entries, current) =>
  '<label>' + label + '<select id="' + id + '">' + options(entries, current) + '</select></label>';

function bindHints() {
  const tip = $('#hint');
  let held, delay;
  function close() {
    clearTimeout(delay);
    if (held) held.setAttribute('aria-expanded', 'false');
    held = null;
    tip.hidden = true;
  }
  function show(e) {
    const b = e.target.closest('button.note');
    if (!b) return;
    close();
    held = b;
    b.setAttribute('aria-expanded', 'true');
    tip.innerHTML = '<div>' + esc(b.dataset.quote) + '</div><small>' + esc(b.dataset.origin) + '</small>';
    tip.hidden = false;
    const r = b.getBoundingClientRect();
    tip.style.left = Math.max(10, Math.min(innerWidth - tip.offsetWidth - 10, r.left - 75)) + 'px';
    tip.style.top =
      Math.max(
        8,
        r.bottom + tip.offsetHeight + 12 > innerHeight ? r.top - tip.offsetHeight - 8 : r.bottom + 8,
      ) + 'px';
  }
  for (const name of ['mouseover', 'focusin', 'click']) document.addEventListener(name, show);
  for (const name of ['mouseout', 'focusout'])
    document.addEventListener(name, (e) => {
      if (e.target.closest('.note,#hint')) delay = setTimeout(close, 200);
    });
  tip.onmouseover = () => clearTimeout(delay);
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.note,#hint')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  window.addEventListener('resize', close);
  window.addEventListener('scroll', close, { passive: true });
}
function bindTails(scope) {
  for (const b of scope.querySelectorAll('.note')) {
    const p = b.previousSibling;
    if (p?.nodeType !== 3 || !p.length || b.parentElement.classList.contains('tail')) continue;
    const span = document.createElement('span');
    span.className = 'tail';
    const end = p.splitText(Math.max(0, p.length - 3));
    b.before(span);
    span.append(end, b);
  }
}
function banner(id) {
  const curves = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const d = {
      csa:
        'M ' +
        (8 + 76 * t) +
        ' 143 C ' +
        (92 + 8 * t) +
        ' ' +
        (83 - 48 * t) +
        ' ' +
        (54 + 22 * t) +
        ' ' +
        (5 + 28 * t) +
        ' ' +
        (110 + 31 * t) +
        ' ' +
        (32 + 82 * t) +
        ' Q ' +
        (152 + 16 * t) +
        ' ' +
        (50 + 92 * t) +
        ' 201 ' +
        (-18 + 80 * t),
      hkex: 'M 0 ' + (80 + 54 * t) + ' Q ' + (128 + 28 * t) + ' ' + (90 - 168 * t) + ' 183 ' + (19 + 119 * t),
      ashare:
        'M ' +
        (17 + 15 * t) +
        ' 145 L ' +
        (76 + 65 * t) +
        ' ' +
        (74 - 62 * t) +
        ' L ' +
        (114 + 54 * t) +
        ' ' +
        (93 - 53 * t) +
        ' L 194 ' +
        (20 + 31 * t),
      mof: 'M ' + (12 + t * 82) + ' 130 Q ' + (78 + t * 125) + ' ' + (70 - 146 * t) + ' 180 ' + (50 + 56 * t),
    }[id];
    curves.push('<path d="' + d + '"/>');
  }
  return (
    '<svg class="print" aria-hidden="true" viewBox="0 0 174 124" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="wave"><stop stop-color="currentColor" stop-opacity=".04"/><stop offset="1" stop-color="currentColor" stop-opacity=".84"/></linearGradient></defs><g fill="none" stroke="url(#wave)" stroke-width="1.2">' +
    curves.join('') +
    '</g></svg>'
  );
}
function references(data) {
  return (
    heading('官方资料来源') +
    data.sources
      .map(
        ([key, refs, date]) =>
          '<div class="reference"><strong>' +
          esc(key) +
          '</strong><div class="jump">' +
          refs.map((r) => link(...r)).join('') +
          '</div><span>' +
          esc(date) +
          '</span></div>',
      )
      .join('') +
    '<div class="jump" id="locator"></div>'
  );
}
function topicLayout() {
  return '<div id="topicHead"></div><div id="topicReader"><aside id="directory" aria-label="主题目录"><div id="topicIndex"></div><label class="compactPick"><select id="topicPick" aria-label="切换主题"></select></label></aside><div id="topicView" aria-live="polite"></div></div>';
}
export async function renderReader({ id, page, params, href }) {
  const [data, base, style] = await Promise.all([
    json('assets/reader-' + id + '.json'),
    stylesheet('msci-reader'),
    stylesheet('academy-reader'),
  ]);
  const requested = page === 'topic' ? params.get('id') : null;
  sources = data.sources;
  const topics = data.topics,
    sectors = data.industries || [];
  const target = (key) => topics.find((t) => t.id === key);
  if (requested && !target(requested) && !sectors.some((i) => i.id === requested))
    throw Error('没有找到这个主题');
  const [title, description, nav] = config[id];
  const ids = id === 'ashare' ? ['flow', 'lookup', 'topics', 'method'] : ['flow', 'lookup', 'method', 'topics'];
  document.querySelectorAll('link[rel="stylesheet"]:not([data-reader])').forEach((l) => {
    if (l !== style && l !== base) l.disabled = true;
  });
  base.media = style.media = 'all';
  document.body.dataset.page = 'reader-' + id;
  document.title = title + ' | Halo ESG 社区';
  const sections = ids.map((key) =>
    `<section id="${key}"${key === 'flow' ? '' : ' class="chapter"'}>${key === 'topics' ? topicLayout() : ''}</section>`,
  ).join('');
  document.body.innerHTML = `<a href="#main" class="skip">跳到正文</a><header><div class="wrap"><a class="brand" aria-label="Halo ESG 社区" href="${esc(href('community.html'))}"><b>Hal</b><i aria-hidden="true"></i> ESG 社区</a><nav aria-label="学习目录">${ids.map((key, i) => '<a href="#' + key + '">' + nav[i] + '</a>').join('')}<a id="academyLink" href="${esc(href('index.html'))}">知识学堂</a></nav></div></header>
 <main id="main" class="wrap" data-page-root><article id="read"><section class="hero"><h1>${title}</h1><p>${description}</p>${banner(id)}</section>
 ${sections}<section id="sources" class="chapter references">${references(data)}</section></article>
 <footer><span>Halo ESG 社区</span>${id === 'csa' ? '<span>英文行业名称及英文评分资料由AI翻译，仅供参考。</span>' : ''}</footer></main>
 <div class="tip" role="tooltip" id="hint" hidden></div>`;
  bindHints();
  const ctx = { id, href, data, topics, select, go, setHash, requested };
  const module = { csa: setupCSA, hkex: setupHK, ashare: setupA, mof: setupFinance }[id](ctx);
  let chosen,
    turn = 0;
  function setHash(key) {
    if (location.hash !== '#' + key) history.replaceState(null, '', '#' + key);
  }
  function go(key) {
    document.getElementById(key)?.scrollIntoView({ block: 'start' });
    mark();
  }
  function mark() {
    if (id === 'csa') {
      const visible = [...document.querySelectorAll('.questionItem.detailed')].find((el) => {
        const box = el.getBoundingClientRect();
        return box.bottom > 130 && box.top < innerHeight;
      });
      for (const a of document.querySelectorAll('.questionNav a')) {
        if (visible && a.hash === '#' + visible.id) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      }
    }
    const active = ids.filter((key) => $('#' + key).getBoundingClientRect().top < 135).pop() || 'flow';
    for (const a of document.querySelectorAll('nav a[href^="#"]')) {
      if (a.hash === '#' + active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  }
  function select(key, manual = true) {
    const t = target(key);
    if (!t) return;
    chosen = t;
    const revision = ++turn;
    if (manual) setHash(t.id);
    if (manual || requested || location.hash === '#' + t.id)
      document.title = t.name + ' · ' + title + ' | Halo ESG 社区';
    const groups = [...new Set(topics.map((x) => x.section))];
    const current = module.group?.(t.section) ?? t.section;
    const grouped = [...new Set(groups.map((v) => module.group?.(v) ?? v))];
    const visible = (x) => (module.group?.(x.section) ?? x.section) === current;
    const groupTabs = grouped.map((k) => [
      k,
      k + ' ' + topics.filter((x) => (module.group?.(x.section) ?? x.section) === k).length,
    ]);
    const head = $('#topicHead');
    if (head.dataset.group !== current) {
      const filter = tabs('section', groupTabs, current, '主题分类');
      head.innerHTML = module.heading ? heading(module.heading, filter) : filter;
      head.dataset.group = current;
    }
    const host = $('#topicReader');
    host.dataset.pillar = current === '治理与经济' ? '治理' : current;
    const index = $('#topicIndex');
    if (index.dataset.group !== current) {
      index.innerHTML = groups
        .filter((g) => visible({ section: g }))
        .map(
          (g) =>
            '<div class="directoryGroup"><h3>' +
            esc(module.sectionLabel?.(g) ?? g) +
            '</h3><div>' +
            topics
              .filter((x) => x.section === g)
              .map(
                (x) => '<button aria-controls="topicView" data-topic="' + esc(x.id) + '"><span>' + esc(x.name) + '</span>' +
                  (module.directoryRef?.(x) || '') + '</button>',
              )
              .join('') +
            '</div></div>',
        )
        .join('');
      $('#topicPick').innerHTML = options(
        topics.filter(visible).map((x) => [x.id, x.name]),
        key,
      );
      index.dataset.group = current;
    }
    for (const b of index.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.topic === key);
    $('#topicPick').value = key;
    const view = $('#topicView');
    const quote = note(
      t.en || t.quote,
      id === 'csa'
        ? 'CSA 方法手册'
        : t.ref === '汇报指南'
          ? '港交所 · 报告编备指南'
          : '港交所 · 附录 C2 ' + t.ref,
      t,
    );
    const facts = t.points.length && !module.customSummary?.(t)
      ? '<h4 class="factorsLabel">' +
        module.factors +
        '</h4><div class="factorRow">' +
        t.points
          .map(
            (x, i) =>
              '<div class="itemFactor"><h5>' +
              esc(x) +
              '</h5>' +
              (t.details?.[i] ? '<p>' + esc(t.details[i]) + '</p>' : '') +
              '</div>',
          )
          .join('') +
        '</div>'
      : '';
    view.innerHTML = `<article class="topicArticle"><div class="issueName"><h3>${esc(t.name)}${t.en ? quote : ''}</h3>${module.directoryRef?.(t) || ''}</div>
  <p class="summary">${esc(t.lead)}${t.en ? '' : quote}</p><div id="focusLine">${module.line(t)}</div>${facts}<div id="extra"></div></article>`;
    const extra = $('#extra');
    module.extra?.(t, extra, () => turn === revision);
    module.locate?.(t);
    bindTails(view);
  }
  function switchTopic(key) {
    select(key);
    if (
      id === 'ashare' ||
      (id === 'hkex' && $('#topicView').getBoundingClientRect().top < $('#directory').getBoundingClientRect().top) ||
      (id === 'csa' && $('#topicHead').getBoundingClientRect().bottom < 80)
    ) go('topics');
  }
  $('#topics').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.section) {
      switchTopic(topics.find((t) => (module.group?.(t.section) ?? t.section) === b.dataset.section).id);
      $('#topicHead [aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    if (b.dataset.topic) switchTopic(b.dataset.topic);
  });
  $('#topicPick').onchange = (e) => switchTopic(e.target.value);
  $('#lookup').addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (b) {
      select(b.dataset.jump);
      go('topics');
    }
  });
  $('#flow').addEventListener('click', (e) => {
    const b = e.target.closest('[data-read]');
    if (!b) return;
    // Chapter anchors retain back/forward and open-in-new-tab behaviour.
    if (b.matches('a')) {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (b.hash !== location.hash) history.pushState(null, '', b.hash);
      route(false);
      return;
    }
    select(b.dataset.read);
    go(b.dataset.aspect ? 'aspect-' + b.dataset.aspect : 'topics');
  });
  function route(first) {
    const hash = location.hash.slice(1) || requested;
    const key = target(hash) ? hash : requested;
    if (first || target(hash)) select(target(key)?.id || module.first || topics[0].id, false);
    const deep = module.route?.(hash);
    const dest =
      deep ||
      (target(hash)
        ? 'topics'
        : ['flow', 'lookup', 'method', 'topics', 'sources', 'main'].includes(hash)
          ? hash
          : requested
            ? 'topics'
            : null);
    if (dest) go(dest);
    else mark();
  }
  window.addEventListener('hashchange', () => route(false));
  window.addEventListener('scroll', mark, { passive: true });
  bindTails($('#flow'));
  bindTails($('#lookup'));
  bindTails($('#method'));
  route(true);
  function refresh() {
    if (chosen) select(chosen.id, false);
  }
  ctx.refresh = refresh;
}
const summary = (key, value) => '<div class="basis"><h4>' + esc(key) + '</h4><p>' + value + '</p></div>';
function setupCSA(ctx) {
  const { topics, data } = ctx;
  const industries = data.industries;
  $('#flow').innerHTML = csaOverview(data);
  $('#lookup').innerHTML =
    heading('行业权重', '<small>2026 年 · 完整版 CSA</small>') +
    '<div class="controls"><label>查询行业<input type="search" placeholder="行业中文名或代码" id="search"></label>' +
    field(
      '所属行业',
      'industry',
      industries.map((x) => [x.code, x.name + ' · ' + x.code]),
    ) +
    '</div><div id="weights"></div>';
  let current = industries[0],
    selected = 2,
    criterion = 'CSA-SOC-01',
    exampleScore = 80;
  const label = ['治理与经济', '环境', '社会'],
    colors = ['#4876cd', '#138778', '#e18b36'];
  function draw() {
    const box = $('#weights');
    const w = current;
    if (!w) {
      $('#industryDoc').replaceChildren();
      box.innerHTML = '<p class="noMatch">没有匹配行业，请更换名称或代码。</p>';
      $('#method').hidden = true;
      return;
    }
    $('#method').hidden = false;
    const pairs = Object.entries(w.points)
      .map(([j, n]) => [topics[j], n])
      .sort((a, b) => b[1] - a[1]);
    const tabIds = w.totals.map((v, k) => [k, label[k] + ' ' + v + '%']);
    const active = selected;
    const visible = pairs.filter(([t]) => t.section === label[active]);
    box.innerHTML =
      '<div class="weightHead"><h3>' +
      esc(w.name) +
      note(w.en, '行业代码 ' + w.code + ' · 权重表第 ' + w.page + ' 页') +
      '</h3>' +
      tabs('dim', tabIds, active, '选择评估维度') +
      '</div><div class="spectrum">' +
      w.totals.map((n, i) => '<i style="width:' + n + '%;background:' + colors[i] + '"></i>').join('') +
      '</div><div class="weightRows">' +
      visible
        .map(
          ([t, n]) =>
            '<button data-jump="' +
            t.id +
            '" title="查看评估内容"><span>' +
            esc(t.name) +
            '</span><i><b style="width:' +
            (100 * n) / visible[0][1] +
            '%;background:' +
            colors[active] +
            '"></b></i><strong>' +
            n +
            '%</strong></button>',
        )
        .join('') +
      '</div>';
    bindTails(box);
    if (!visible.some(([t]) => criterion === t.id)) criterion = visible[0][0].id;
    $('#method').innerHTML =
      heading('一项准则能贡献多少分？') +
      '<div class="exercise"><div>' +
      field(
        '评估准则',
        'criterion',
        pairs.map(([t, n]) => [t.id, t.name + ' · ' + n + '%']),
        criterion,
      ) +
      '<label class="rangeLabel">示例得分 <output id="raw"></output><input type="range" id="scoreInput" min="0" max="100" step="1" value="80"></label><p class="formula" id="worked"></p></div><div class="contribution"><h3>这项准则对总分的贡献</h3><div class="ruler"><div id="fill"></div></div><div id="limit"></div><p>准则权重已经是占总分的比例。CSA 得分不含建模，标普全球 ESG 得分可纳入问题层面的建模结果。' +
      note('without the inclusion of any modeling approaches.', '标普全球 ESG 评分方法 · 第 4 页') +
      '</p></div></div>';
    bankExample();
    $('#method').insertAdjacentHTML(
      'beforeend',
      '<h3 class="scoringTitle">每道题如何评估？</h3><p>单题为 0 至 100 分。分析师结合企业提交的证据与公开资料评估，未提交问卷的企业则依据公开资料评估。</p>' +
        cells([
          ['管理准备', '以反歧视与反骚扰政策为例，查看承诺涵盖哪些行为、如何执行，以及违规如何处理。'],
          ['信息透明度', '例如集体谈判。查看企业是否跟踪并披露集体谈判协议覆盖的员工比例。'],
          ['实际表现', '例如董事会性别多元化。评估女性董事的实际占比，仅有多元化政策无法体现这一结果。'],
        ]),
    );
    function recalc() {
      const score = Number($('#scoreInput').value),
        weight = w.points[topics.findIndex((t) => t.id === $('#criterion').value)];
      const amount = Number(((score * weight) / 100).toFixed(2));
      $('#raw').value = score + ' 分';
      $('#worked').textContent = score + ' × ' + weight + '% = ' + amount + ' 分';
      $('#fill').style.width = (weight ? score : 0) + '%';
      $('#limit').innerHTML = '<strong>' + amount + ' 分</strong><span>满分贡献 ' + weight + ' 分</span>';
    }
    $('#scoreInput').value = exampleScore;
    $('#scoreInput').oninput = () => {
      exampleScore = Number($('#scoreInput').value);
      recalc();
    };
    $('#criterion').onchange = () => {
      criterion = $('#criterion').value;
      recalc();
      ctx.select(criterion, false);
    };
    recalc();
    bindTails($('#method'));
    $('#industryDoc').innerHTML = link(
      '当前行业 · ' + w.name + ' · 第 ' + w.page + ' 页',
      data.sources[0][1][0][1] + '#page=' + w.page,
    );
  }
  $('#locator').before(
    Object.assign(document.createElement('div'), { id: 'industryDoc', className: 'jump' }),
  );
  function line(t) {
    const n = current?.points[topics.indexOf(t)];
    drawScoreMap(data, current, t, label);
    if (n != null && selected !== label.indexOf(t.section)) {
      selected = label.indexOf(t.section);
      criterion = t.id;
      draw();
    }
    if (n != null && $('#criterion') && $('#criterion').value !== t.id) {
      criterion = $('#criterion').value = t.id;
      $('#scoreInput').oninput();
    }
    return summary(
      '行业权重',
      current
        ? esc(current.name) + (n != null ? ' · ' + n + '%' : '的完整版问卷未单列这项准则。')
        : '选择行业后可查询该项权重。',
    );
  }
  function update() {
    draw();
    if (current) ctx.select(criterion, false);
    else ctx.refresh();
  }
  $('#weights').onclick = (e) => {
    const b = e.target.closest('[data-dim]');
    if (b) {
      selected = Number(b.dataset.dim);
      update();
      $('#weights [aria-pressed="true"]').focus({ preventScroll: true });
    }
  };
  const map = $('#scoreMap');
  new ResizeObserver(() => connectBranches(map)).observe(map);
  map.onclick = (e) => {
    const b = e.target.closest('[data-branch],[data-branch-topic]');
    if (!b || !current) return;
    const group = b.dataset.branch;
    if (b.getAttribute('aria-pressed') === 'true' && !map.querySelector('.notListed')) return;
    const next =
      b.dataset.branchTopic ||
      topics.find((t, i) => t.section === label[group] && current.points[i] != null).id;
    ctx.select(next, false);
    if (location.hash) ctx.setHash('flow');
    const which = group == null ? 'branch-topic' : 'branch';
    map.querySelector('[data-' + which + '][aria-pressed="true"]')?.focus({ preventScroll: true });
  };
  $('#mapIndustry').onchange = (e) => {
    $('#search').value = '';
    $('#industry').innerHTML = options(
      industries.map((x) => [x.code, x.name + ' · ' + x.code]),
      e.target.value,
    );
    $('#industry').dispatchEvent(new Event('change'));
    if (location.hash) ctx.setHash('flow');
  };
  $('#search').oninput = (e) => {
    const q = e.target.value.trim().toLowerCase();
    const matches = industries.filter((x) => [x.name, x.en, x.code].some((v) => v.toLowerCase().includes(q)));
    current = matches.find((x) => [x.name, x.code].some((v) => v.toLowerCase() === q)) || matches[0];
    $('#industry').innerHTML = options(
      matches.map((x) => [x.code, x.name + ' · ' + x.code]),
      current?.code,
    );
    update();
  };
  $('#industry').onchange = (e) => {
    current = industries.find((v) => v.code === e.target.value);
    update();
  };
  draw();
  return {
    heading: '全部行业的评估准则',
    first: criterion,
    factors: '主要评估内容',
    sectionLabel: (g) => g + '维度',
    line,
    extra(t, box) {
      csaQuestionList(ctx, t, box, current, topics);
    },
    route(hash) {
      const page = Number(/^question-([0-9]+)$/.exec(hash)?.[1]);
      if (!page) return;
      const topic = topics.find((t) => t.questions.some((q) => q[1] === page));
      if (!topic) return;
      if (!document.getElementById(hash)) ctx.select(topic.id, false);
      if (!document.getElementById(hash)) $('#extra [data-scope="all"]')?.click();
      document.getElementById(hash)?.focus({ preventScroll: true });
      return hash;
    },
    locate(t) {
      $('#locator').innerHTML = link(
        t.name + ' · 中文手册第 ' + t.page + ' 页',
        data.sources[1][1][0][1] + '#page=' + t.page,
      );
    },
  };
}
function hkTable(block, gasRows) {
  let rows;
  if (block.rows) {
    const matrix = gasRows
      ? [block.rows[0], ...gasRows, ...block.rows.filter((row) => row[0]?.startsWith('汽车'))]
      : block.rows;
    rows = matrix.map((r, i) => r.map((text) => ({ text, header: !i })));
  } else {
    // Keep merged cells and line breaks, never interpolate source HTML.
    const template = document.createElement('template');
    template.innerHTML = block.content_cn;
    for (const br of template.content.querySelectorAll('br')) br.replaceWith('\n');
    rows = Array.from(template.content.querySelectorAll('tr'), (r) =>
      Array.from(r.cells, (c) => ({
        // Superscripts in the original table were flattened into five Chinese terms.
        text: c.textContent.trim().replace(/(子公司)52(?=对)|(电网营运商)57(?=。)|(代理数据)64(?=及)|(不同)67(?=，)|(取得)68(?=。)/g, '$1$2$3$4$5'),
        header: c.localName === 'th',
        cols: c.colSpan,
        span: c.rowSpan,
      })),
    );
  }
  return `<div class="hkTable" tabindex="0" role="region" aria-label="指引表格"><table>${rows
    .map(
      (r) =>
        `<tr>${r
          .map(({ text, header, cols, span }) => {
            const tag = header ? 'th' : 'td';
            return `<${tag}${cols > 1 ? ' colspan="' + cols + '"' : ''}${span > 1 ? ' rowspan="' + span + '"' : ''}>${esc(text)}</${tag}>`;
          })
          .join('')}</tr>`,
    )
    .join('')}</table></div>`;
}
function hkDetailBlock(b, gasRows) {
  const text = (x) => (x ? `<p>${esc(x)}</p>` : '');
  if (b.type === 'caption') return '<h6>' + esc(b.title) + '</h6>';
  if (b.type === 'table') return hkTable(b, gasRows);
  if (b.type === 'card_grid' || b.type === 'process_flow') {
    const cards = b.cards || b.steps,
      ordered = !!b.steps;
    const grid =
      !ordered && [2, 3, 4].includes(cards.length) && cards.every((c) => JSON.stringify(c).length < 155);
    const tag = ordered ? 'ol' : 'div';
    const item = ordered ? 'li' : 'div';
    return `<${tag} class="hkRows ${grid ? 'hkCols' + cards.length : ''}">${cards.map((c) => `<${item}>${c.title ? `<b>${esc(c.title)}</b>` : ''}${text(c.content || c.desc)}${c.items?.length ? `<ul>${c.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}${text(c.after)}</${item}>`).join('')}</${tag}>`;
  }
  return text(b.content_cn);
}
function hkDetails(t, sections, data) {
  if (t.guide) {
    // Some extracted pages mix illustrative company statements with the Code.
    // Keep the original tables, attach the verified summaries by section name.
    sections = sections.map(({ title, blocks }) => {
      const part = t.guide[title];
      const tables = blocks.filter((b) => b.type === 'table');
      return { title: part.title, blocks: [{ content_cn: part.text }], part, tables, key: title };
    });
    if (t.id === 'hkex-cd-10') {
      // Example 6.3 begins on the previous PDF page.
      const finance = sections.find((s) => s.key === '取得的进展');
      const property = sections.find((s) => s.key === '我们的方法');
      if (finance?.tables.length === 4 && property?.tables.length === 2)
        property.tables.unshift(finance.tables.pop());
    }
    for (const section of sections) {
      const { part, blocks, tables } = section;
      if (part.flow) blocks.push({ type: 'process_flow', steps: part.flow.map((title) => ({ title })) });
      tables.forEach((table, i) => {
        if (part.captions?.[i]) blocks.push({ type: 'caption', title: part.captions[i] });
        blocks.push(table);
      });
    }
  }
  const body = sections
    .map(({ title, blocks }, i) => {
      const code = title.match(/^([AB]\d+\.\d+)\b/)?.[1];
      const citation = code ? AcademyReading.hkex((code[0] === 'A' ? '附录二' : '附录三') + ' · ' + code) : '';
      const content = blocks.map((b) => hkDetailBlock(b, code === 'A1.1' ? data.gasRows : null)).join('');
      return `<div class="hkPart" tabindex="-1" id="${t.id}-part-${i + 1}"><h5>${esc(title)}${citation}</h5>${content}</div>`;
    })
    .join('');
  const name = t.kpis.length
    ? t.kpis[0][0][0] === 'A'
      ? '环境指标汇报指引'
      : '社会指标汇报指引'
    : '气候披露实施指引';
  const jump =
    t.kpis.length === 0 && sections.length > 2
      ? `<div class="hkJump">${sections.map((s, i) => `<a href="#${t.id}-part-${i + 1}">${esc(s.title)}</a>`).join('')}</div>`
      : '';
  return `<div class="hkDetail"><h4>${name}</h4>${jump}${body}<a href="#topics" class="hkReturn">返回议题目录</a></div>`;
}
function hkBrief(t) {
  const { title, rows, example } = t.brief;
  return `<div class="hkDetail ${example ? 'hkExample' : ''}"><h4>${esc(title)}${example ? '<small>AI 实务示例</small>' : ''}</h4>
 ${rows.map(([k, v]) => `<div class="hkJob"><b>${esc(k)}</b><p>${esc(v)}</p></div>`).join('')}
 ${t.id === 'hkex-2-1' ? '<a class="hkReturn" href="#method">查看六步分工与披露要点</a>' : ''}</div>`;
}
function showSteps(data) {
  const choices = data.steps.map(
    (step, i) =>
      `<button type="button" data-guide="${i}" aria-controls="guideWork"><span>0${i + 1}</span>${esc(step.title)}</button>`,
  );
  $('#method').innerHTML =
    heading('港交所报告编备六步法') +
    `<div class="hkMethod">
 <div id="guidance" class="hkChoices" role="group" aria-label="报告编备步骤">${choices.join('')}</div>
 <div id="guideWork" aria-live="polite"></div></div>`;
  const buttons = [...$('#guidance').querySelectorAll('button')];
  const guide = data.sources.find(([name]) => name === '编备指南')[1][0][1];
  function display(i) {
    const step = data.steps[i];
    buttons.forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)));
    $('#guideWork').innerHTML = `<h3>${esc(step.head)}</h3>
  ${step.work.map(([name, task]) => `<div class="hkJob"><b>${esc(name)}</b><p>${esc(task)}</p></div>`).join('')}
  <div class="hkReport"><b>写进报告</b><p>${esc(step.report)}</p></div>
  <div class="hkCite">${link('编备指南 · 第 ' + (step.page - 2) + ' 页', guide + '#page=' + step.page)}<span>附录 C2 第 ${esc(step.ref)} 段</span></div>`;
    bindTails($('#guideWork'));
  }
  buttons.forEach((button, i) => {
    button.onclick = () => display(i);
    button.onkeydown = (e) => {
      const j = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      const next = buttons[(j + buttons.length) % buttons.length];
      next.focus({ preventScroll: true });
      next.click();
    };
  });
  display(0);
}
function hkAspects(topics, part) {
  const aspects = topics
    .flatMap((t) =>
      Object.entries(t.aspects ?? {}).map(([code, { name }]) => ({
        code,
        name,
        id: t.id,
        count: t.kpis.filter(([key]) => key.startsWith(code + '.')).length,
      })),
    )
    .sort((a, b) => a.code.localeCompare(b.code));
  const total = aspects.reduce((sum, a) => sum + a.count, 0);
  const categories = ['环境', '社会'].map((name, i) => {
    const items = aspects.filter((a) => a.code.startsWith(i ? 'B' : 'A'));
    return `<div class="hkAspectGroup"><h4>${name}</h4><div>${items.map((a) => readLink(a.id, a.code + ' ' + a.name, a.count + ' 项', a.code)).join('')}</div></div>`;
  });
  return `<h3>${aspects.length} 个层面与 ${total} 项关键绩效指标</h3>
 <p>${esc(part.intro)}${note(part.quote, '附录 C2 · ' + part.ref)}</p>
 ${categories.join('')}<p class="hkChange">${esc(part.change)}</p>`;
}

function hkCode({ data, setHash }) {
  const tabs = [],
    panels = [];
  for (const part of data.codeParts) {
    const key = 'hkex-code-' + part.code.toLowerCase();
    const active = !tabs.length;
    tabs.push(
      `<button type="button" role="tab" id="tab-${key}" aria-controls="${key}" aria-selected="${active}" tabindex="${active ? 0 : -1}"><span>${part.code}</span>${esc(part.label)}</button>`,
    );
    const content =
      part.code === 'C'
        ? hkAspects(data.topics, part)
        : `<h3>${esc(part.title)}<small>${esc(part.ref)}</small></h3>` +
          part.rows
            .map(
              ([name, body, clause, quote, topic]) =>
                `<div class="hkJob"><b>${topic ? readLink(topic, name) : esc(name)}</b><div>${esc(body)}${note(quote, '附录 C2 · 第 ' + clause + ' 段')}</div></div>`,
            )
            .join('') +
          (part.code === 'D' ? '<a class="hkCompare" href="#lookup">按板块和年度对照披露责任</a>' : '');
    panels.push(
      `<div id="${key}" class="hkCodePanel" tabindex="0" role="tabpanel" aria-labelledby="tab-${key}" ${active ? '' : 'hidden'}>${content}</div>`,
    );
  }
  $('#flow').innerHTML =
    heading('一份 ESG 报告要回应哪些要求？') +
    `<div class="hkMethod"><div id="hkCode" class="hkChoices" role="tablist" aria-label="守则各部分" aria-orientation="vertical">${tabs.join('')}</div>${panels.join('')}</div>`;
  const buttons = [...$('#hkCode').querySelectorAll('button')];
  const compact = matchMedia('(max-width: 720px)');
  const orient = () =>
    $('#hkCode').setAttribute('aria-orientation', compact.matches ? 'horizontal' : 'vertical');
  compact.addEventListener('change', orient);
  orient();
  function activate(key, manual = false) {
    const current = buttons.find((b) => b.getAttribute('aria-controls') === key);
    if (!current) return;
    for (const b of buttons) {
      const active = b === current;
      b.setAttribute('aria-selected', String(active));
      b.tabIndex = active ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !active;
    }
    if (manual) {
      setHash(key);
      current.focus({ preventScroll: true });
    }
    return 'flow';
  }
  buttons.forEach((b, i) => {
    b.onclick = () => activate(b.getAttribute('aria-controls'), true);
    b.onkeydown = (e) => {
      const n = {
        ArrowUp: i - 1,
        ArrowDown: i + 1,
        ArrowLeft: i - 1,
        ArrowRight: i + 1,
        Home: 0,
        End: buttons.length - 1,
      }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      buttons[(n + buttons.length) % buttons.length].click();
    };
  });
  return activate;
}

function hkDuties({ common, others, issuers, industry, condition, reference, quote }) {
  const duty = (s) => (s === '强制披露' ? '<strong>' + esc(s) + '</strong>' : esc(s));
  const rowLabel = (text) => esc(text).replace('\n', '<br class="hkBreak">');
  const shared = ([title, status, clause, original]) =>
    `<tr><th scope="row">${rowLabel(title)}${note(original, '主板附录 C2 · 第 ' + clause + ' 段')}</th><td colspan="2">主板及 GEM 均${duty(status)}</td></tr>`;
  return (
    heading('哪些气候信息必须披露？') +
    `<table id="duties"><thead><tr><th scope="col">财政年度<br class="hkBreak">开始时间</th><th scope="col">2025 年</th><th scope="col">2026 年起</th></tr></thead>
 <tbody>${shared(common)}
 ${shared(industry)}</tbody>
 <tbody><tr><th scope="rowgroup" colspan="3">${esc(others)}</th></tr>
 ${issuers.map(([issuer, before, after, ref, text]) => `<tr><th scope="row">${rowLabel(issuer)}${note(text, ref)}</th><td>${duty(before)}</td><td>${duty(after)}</td></tr>`).join('')}</tbody></table>
 <p class="hkRule">“不遵守就解释”要求发行人在报告中说明经审慎考虑的理由。使用宽免时须满足相应条款的条件。</p><div class="hkConditions"><p><b>大型股条件</b>${esc(condition)}</p><p><b>行业指标的应用</b>第 36 段鼓励披露与业务模式及活动相关的指标。按第 41 段，${esc(reference)}${note(quote, '附录 C2 · 第 41 段')}</p></div>`
  );
}

function setupHK({ select, data, setHash }) {
  const openPart = hkCode({ data, setHash });
  $('#lookup').innerHTML = hkDuties(data.climateDuties);
  const rail = $('#directory');
  $('#topicHead').insertAdjacentHTML('beforebegin', heading('守则条款与关键绩效指标'));
  rail.prepend($('#topicHead'));
  const header = $('header');
  function measure() {
    document.body.style.setProperty('--hk-header', header.offsetHeight + 'px');
    rail.parentElement.style.setProperty('--hk-rail', rail.offsetHeight + 'px');
  }
  const resize = new ResizeObserver(measure);
  resize.observe(header);
  resize.observe(rail);
  measure();
  showSteps(data);
  const cache = new Map();
  function locatePart() {
    const part = document.getElementById(location.hash.slice(1));
    if (part?.classList.contains('hkPart')) {
      part.scrollIntoView();
      part.focus({ preventScroll: true });
    }
  }
  return {
    heading: '',
    first: 'hkex-5-1',
    group: (s) => (['守则基础', '报告编备'].includes(s) ? '编备' : s.replace('指标', '').replace('披露', '')),
    factors: '阅读要点',
    line(t) {
      return t.kpis.length
        ? hkKpis(t)
        : summary(
            '对应依据',
            t.ref === '汇报指南' ? '《如何编备环境、社会及管治报告》' : '附录 C2 · ' + esc(t.ref),
          );
    },
    async extra(t, box, valid) {
      if (t.brief) {
        box.innerHTML = hkBrief(t);
        return;
      }
      box.innerHTML = '<p role="status">正在读取专题指引…</p>';
      try {
        if (!cache.has(t.id)) cache.set(t.id, json('data/hkex/' + t.id + '.json'));
        const file = await cache.get(t.id);
        if (!valid()) return;
        if (file.id !== t.id || !file.sections?.length) throw Error('专题不匹配');
        box.innerHTML = hkDetails(t, file.sections, data);
        // Match by code. The order of the source sections may differ from the Code.
        for (const b of $('#focusLine').querySelectorAll('.kpis b')) {
          const key = b.textContent;
          const idx = file.sections.findIndex((s) => s.title.split(/\s/)[0] === key);
          if (idx >= 0)
            b.innerHTML = `<a aria-label="查看 ${esc(key)} 指引" href="#${t.id}-part-${idx + 1}">${esc(key)}</a>`;
        }
        locatePart();
      } catch {
        cache.delete(t.id);
        if (!valid()) return;
        box.innerHTML =
          '<p role="alert">专题指引未能载入。<button type="button" class="hkReturn">重新载入</button></p>';
        box.querySelector('button').onclick = () => this.extra(t, box, valid);
      }
    },
    route(hash) {
      if (/^hkex-code-[a-d]$/.test(hash)) return openPart(hash);
      const id = hash.match(/^(hkex-(?:cd|\d+)-\d+)-part-\d+$/)?.[1];
      if (!data.topics.some((t) => t.id === id)) return;
      if (!document.getElementById(hash) && $('#topicPick').value !== id) select(id, false);
      else locatePart();
      return hash;
    },
  };
}
function readingChoices(key, label, labels) {
  return '<div class="readingChoices" role="radiogroup" aria-label="' + esc(label) + '">' +
    labels.map((name, i) =>
      '<label><input type="radio" name="' + key + '" data-' + key + '="' + i + '" value="' + i + '">' +
      '<span>' + esc(name) + '</span></label>',
    ).join('') + '</div>';
}

function setupA(ctx) {
  const { href } = ctx;
  const { articles: groupArticles, render: renderClause, links: sourceLinks } = window.AShareClauses;
  const cache = new Map(),
    articles = new Map();
  $('#flow').innerHTML = aMap(ctx.topics);
  $('#directory').prepend($('#topicHead'));
  $('#method').insertAdjacentHTML('afterend', aAppendix());
  const framework = ctx.topics.find((t) => t.id === 'ashare-framework');
  $('#lookup').innerHTML =
    heading(
      '重要性与披露要求',
      '<a href="' + esc(href('materiality.html')) + '">双重重要性评估工具</a>',
    ) +
    '<div class="matrixPanel"><div class="dimensions">' +
    '<p><b>影响重要性</b>公司的经营活动会对经济、社会和环境产生重大影响吗？</p>' +
    '<p><b>财务重要性</b>风险或机遇会对经营、财务状况、现金流或融资成本等产生重大影响吗？</p>' +
    readingChoices('quad', '选择议题重要性组合', ['仅影响重要', '双重重要', '两者均不重要', '仅财务重要']) +
    '</div><div class="decision"><div aria-live="polite">' +
    '<div class="ruleHeading"><h3 id="ruleTitle"></h3><small id="ruleRef"></small></div><p id="ruleText"></p></div>' +
    '<div class="aFrame" id="framework">' +
    readingChoices('element', '四项披露要素', framework.points) +
    '<div class="elementDetail" aria-live="polite"><small id="elementRef"></small><p id="elementText"></p></div></div>' +
    '<div class="application" aria-live="polite"></div></div></div>';
  const refs = ['第 12 条', '第 13 至 17 条', '第 18 条', '第 19 条'];
  const quadrants = $('.dimensions .readingChoices');
  $('[data-element="0"]').checked = true;
  function showElement() {
    const index = Number($('[data-element]:checked').value);
    const scenario = Number($('[data-quad]:checked').value);
    $('#elementRef').textContent = refs[index];
    $('#elementText').textContent = framework.elements[index];
    $('.application').innerHTML = materialityExample(scenario, framework.points[index]);
  }
  $('.aFrame .readingChoices').onchange = showElement;

  function quadrant(i) {
    const facts = [
      [
        '按具体议题条款披露',
        '已列明的议题按对应条款披露。指引未列明的其他议题，按第十四条第三款说明重大影响，以及监测、预防、管理和减缓措施。',
        '第十一条第二款',
      ],
      [
        '围绕四要素披露，同时说明外部影响',
        '对企业有重大财务影响的风险和机遇，需按四要素展开。还要说明企业对外部的重大影响，并按具体议题条款补充信息。',
        '第五、十一、十四条',
      ],
      [
        '说明判断依据',
        '指引列明的议题若两个维度均不重要，应充分解释原因。法律法规规定的强制披露要求仍须遵守。',
        '第五、七条',
      ],
      [
        '围绕四要素说明财务影响',
        '解释风险和机遇如何影响企业经营、财务状况或现金流，并按该议题的具体规定披露。',
        '第十一条第一款',
      ],
    ][i];
    $('#ruleTitle').textContent = facts[0];
    $('#ruleText').textContent = facts[1];
    $('#ruleRef').textContent = facts[2];
    $('.aFrame').hidden = i === 0 || i === 2;
    quadrants.querySelector('[data-quad="' + i + '"]').checked = true;
    showElement();
  }
  quadrants.onchange = (e) => {
    quadrant(Number(e.target.value));
  };
  quadrant(1);
  $('#method').innerHTML =
    heading('配套编制指南') +
    '<div class="guides">' +
    [
      ['materiality', '总体要求与披露框架', '梳理公司活动和业务关系，建立议题清单，评估并确认重要性，披露分析过程及结果。'],
      ['climate', '应对气候变化', '用情景分析检验战略适应性。确定排放边界后，再按范围归集排放源和活动数据。'],
      [
        'pollution',
        '污染物排放',
        '分排放口、污染物和期间归集监测数据。将实际排放量与核定总量对照，另核查浓度是否超标。',
      ],
      [
        'energy',
        '能源利用',
        '各类能源实物量乘相应折标系数，统一折算成吨标准煤后加总。用能耗除以产量或收入，可观察能源强度。',
      ],
      [
        'water',
        '水资源利用',
        '通常可用取水量减去排水量估算耗水量。取水量反映从外部获取的水，耗水量反映未回归的水。',
      ],
    ]
      .map(
        ([key, name, detail], i) =>
          '<button data-jump="ashare-' + key + '"><small>第' + '一二三四五'[i] + '号</small><b>' +
          name + '</b><span>' + detail + '</span></button>',
      )
      .join('') +
    '</div>';
  $('#method').onclick = (e) => {
    const b = e.target.closest('[data-jump]');
    if (b) {
      ctx.select(b.dataset.jump);
      ctx.go('topics');
    }
  };

  return {
    heading: '',
    customSummary: (t) => t.id === 'ashare-sme',
    directoryRef: (t) => t.range ? '<small>第 ' + esc(t.range) + ' 条</small>' : '',
    route(key) {
      if (key === 'framework' && $('.aFrame').hidden) quadrant(1);
      return ['coverage', 'framework', 'appendix'].includes(key) ? key : null;
    },
    first: 'ashare-climate',
    factors: '披露要点',
    sectionLabel: (g) => (g === '方法' ? '报告编制方法' : g + '议题'),
    line: () => '',
    async extra(t, box, valid) {
      const deep = href('topic.html', { standard: 'ashare', id: t.id, detail: '1' });
      const figure =
        t.id === 'ashare-materiality'
          ? '<figure class="guideImage"><a href="assets/ashare-guides/sse-guide-cn-07/b26d34e6b831.png" target="_blank" rel="noopener"><img src="assets/ashare-guides/sse-guide-cn-07/b26d34e6b831.png" alt="示例 1 议题重要性分析流程，点击放大"></a><figcaption>上交所编制指南第一号 · 示例 1 议题重要性分析流程</figcaption></figure>'
          : '';
      box.innerHTML =
        '<div class="clause"><div id="clauseText" aria-live="polite">正在读取条款…</div></div>' +
        (t.note
          ? '<div class="explanation"><h4>编制指南 · ' +
            esc(t.guide) +
            '</h4><p>' +
            esc(t.note) +
            '</p>' +
            figure +
            '</div>'
          : '') +
        '<div class="topicBottom"><a class="caseLink local" href="' +
        esc(deep) +
        (t.guide ? '#guide' : '') +
        '">' +
        (t.guide ? '查看编制指南与解读' : '查看议题详解') +
        '</a></div>';
      const host = box.querySelector('#clauseText');
      async function load() {
        try {
          if (!cache.has(t.id)) cache.set(t.id, json('data/ashare/' + t.id + '.json'));
          const content = await cache.get(t.id);
          if (!valid()) return;
          const groups = groupArticles(
            content.sections.flatMap((s) => s.blocks.flatMap((b) => b.exchangeVariants || [])),
          );
          if (!groups.length) throw Error('缺少原文');
          function display(which) {
            const group = groups[which],
              article = group[0].article;
            articles.set(t.id, article);
            const picker =
              groups.length === 1
                ? article === 46
                  ? ''
                  : '<h4>指引原文 · 第 ' + esc(article) + ' 条</h4>'
                : '<h4>指引原文</h4><div class="clauseTabs" role="group" aria-label="选择条款" style="--articles:' +
                  groups.length + '">' +
                  groups
                    .map(
                      ([x], i) =>
                        '<button aria-pressed="' +
                        (i === which) +
                        '" data-article="' +
                        i +
                        '">第 ' +
                        esc(x.article) +
                        ' 条</button>',
                    )
                    .join('') +
                  '</div>';
            let first = true;
            const original =
              picker +
              renderClause(group, esc, (text, v) => {
                const en = first ? window.AShareClauses.excerpt(v) : '';
                first = false;
                return text
                  .split(/\n+/)
                  .map(
                    (p, i) =>
                      '<p>' +
                      esc(p) +
                      (i === 0 ? note(en, v.exchangeName + ' · 第 ' + article + ' 条英文节选') : '') +
                      '</p>',
                  )
                  .join('');
              });
            host.innerHTML = article === 46 ? payableRule(t, group, original) : original;
            bindTails(host);
            $('#locator').innerHTML =
              '<strong>第 ' + esc(article) + ' 条原件</strong>' + sourceLinks(group, esc);
          }
          host.onclick = (e) => {
            const b = e.target.closest('[data-article]');
            if (b) {
              display(Number(b.dataset.article));
              host.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
            }
          };
          const index = groups.findIndex(
            ([v]) => v.article === (articles.get(t.id) ?? (t.id === 'ashare-climate' ? 24 : Number(t.range))),
          );
          display(index < 0 ? 0 : index);
        } catch {
          cache.delete(t.id);
          if (!valid()) return;
          host.innerHTML = '<button class="local secondary">重新读取条文</button>';
          host.firstChild.onclick = load;
        }
      }
      $('#locator').replaceChildren();
      await load();
    },
  };
}

function setupFinance({ data }) {
  const sectors = data.industries;
  $('#flow').innerHTML = mofMap(data);
  $('#lookup').innerHTML =
    heading('哪些行业指南适用于企业？', '<small>第 101 至 109 号</small>') +
    '<div class="industries" role="group" aria-label="选择行业">' +
    sectors.map((v, i) => '<button data-sector="' + i + '">' + esc(v.name) + '</button>').join('') +
    '</div><div id="scope" aria-live="polite"></div>' +
    '<div class="controls" id="metricSearch"><label>跨行业查指标<input type="search" placeholder="输入指标、单位或适用业务" id="metricQuery"></label></div>' +
    '<div id="metricMatches" aria-live="polite"></div>';
  let current;
  const selections = new Map();
  function metric(index) {
    const m = current.metrics[index];
    selections.set(current.id, index);
    const keys = Object.keys(m.fields);
    $('#metricDetails').innerHTML =
      '<h3>' +
      esc(m.label) +
      AcademyReading.link(data.sources[2][1][1][1], m.page, '财政部行业应用指南第 ' + current.number + ' 号') +
      '</h3>' +
      (m.applies ? '<p class="qualifier">适用对象 · ' + esc(m.applies) + '</p>' : '') +
      '<dl>' +
      keys.map((key) => '<div><dt>' + esc(key) + '</dt><dd>' + esc(m.fields[key]) + '</dd></div>').join('') +
      '</dl>';
    for (const b of document.querySelectorAll('[data-metric]'))
      b.setAttribute('aria-pressed', Number(b.dataset.metric) === index);
    $('#metricSelect').value = index;
  }
  function show(i) {
    current = sectors[i];

    for (const b of document.querySelectorAll('.industries [data-sector]'))
      b.setAttribute('aria-pressed', Number(b.dataset.sector) === i);
    $('#scope').innerHTML = financialCase(current);
    $('#method').innerHTML =
      heading(esc(current.name) + '行业特定指标与目标', '<small>行业应用指南 · 第五部分</small>') +
      '<div class="metricGrid"><div class="metricList">' +
      current.metrics
        .map((x, i) => '<button data-metric="' + i + '">' + esc(x.label) + '</button>')
        .join('') +
      '</div>' +
      field(
        '查看指标',
        'metricSelect',
        current.metrics.map((x, i) => [i, x.label]),
      ) +
      '<div id="metricDetails" aria-live="polite"></div></div>';
    $('#metricSelect').onchange = (e) => metric(Number(e.target.value));
    metric(selections.get(current.id) ?? 0);
    const url = data.sources[2][1][1][1];
    $('#locator').innerHTML =
      link(current.name + ' · 第 ' + current.number + ' 号', url + '#page=' + current.page) +
      link('指标与目标 · 第 ' + current.metricsPage + ' 页起', url + '#page=' + current.metricsPage);
  }
  $('#method').onclick = (e) => {
    const b = e.target.closest('[data-metric]');
    if (b) metric(Number(b.dataset.metric));
  };
  $('#metricQuery').oninput = (e) => {
    const q = e.target.value.trim().toLowerCase();
    const matches = q ? sectors.flatMap((sector, i) => sector.metrics.flatMap((m, j) =>
      [sector.name, m.label, m.applies, ...Object.values(m.fields)].some(x => x?.toLowerCase().includes(q))
        ? ['<button type="button" data-sector="' + i + '" data-result="' + j + '">' + esc(sector.name + ' · ' + m.label) + '</button>']
        : [])) : [];
    $('#metricMatches').innerHTML = !q ? '' : matches.length ? matches.join('') : '<p>没有匹配指标</p>';
  };
  $('#lookup').onclick = (e) => {
    const b = e.target.closest('[data-sector]');
    if (b) {
      show(Number(b.dataset.sector));
      if (b.dataset.result != null) {
        metric(Number(b.dataset.result));
        $('#method').scrollIntoView();
      }
      history.replaceState(null, '', '#' + current.id);
    }
  };
  show(0);
  return {
    heading: '准则及应用指南要点',
    factors: '主要内容',
    line: (t) => summary(t.number, esc(t.ref)),
    sectionLabel: (g) => g + '及其指南',
    route(hash) {
      const i = sectors.findIndex((v) => v.id === hash);
      if (i >= 0) {
        show(i);
        return 'lookup';
      }
    },
  };
}

// 阅读地图中的主题沿用全文目录的选中状态和永久链接。
function readLink(id, text, ref = '', aspect = '') {
  return (
    '<button type="button" class="readLink" ' +
    (aspect ? 'data-aspect="' + esc(aspect) + '" ' : '') +
    'data-read="' +
    esc(id) +
    '">' +
    esc(text) +
    (ref ? '<small>' + esc(ref) + '</small>' : '') +
    '</button>'
  );
}
function cells(rows, cls = '') {
  return (
    '<div class="learnCells ' +
    cls +
    '">' +
    rows.map(([name, detail]) => '<div><h4>' + esc(name) + '</h4><p>' + esc(detail) + '</p></div>').join('') +
    '</div>'
  );
}
function csaOverview(data) {
  const choose = field(
    '行业',
    'mapIndustry',
    data.industries.map((i) => [i.code, i.name + ' · ' + i.code]),
  );
  return (
    heading('CSA 评分架构', choose) +
    '<p class="csaIntro">一项准则通常包含多道问题。标普先给各题打分，再逐级加权，算出准则分、维度分和总分。' +
    note(
      'These “Question-level Scores” aggregate up to the “criteria level”',
      '标普全球 ESG 评分方法 · 第 4 页',
    ) +
    '</p><div id="scoreMap"></div><p id="mapReading" aria-live="polite"></p>'
  );
}
const applicableQuestions = (topic, industry) =>
  topic.questions.filter(([, , codes]) => !codes || codes.split(' ').includes(industry.code));

function drawScoreMap(data, industry, chosen, sections) {
  const map = $('#scoreMap');
  const caption = $('#mapReading');
  $('#mapIndustry').value = industry?.code || '';
  if (!industry) {
    map.innerHTML = '<p>没有匹配行业，请重新选择行业。</p>';
    caption.textContent = '';
    return;
  }
  const groups = sections.map((section) =>
    data.topics.filter((t, i) => t.section === section && industry.points[i] != null),
  );
  const weight = (t) => industry.points[data.topics.indexOf(t)];
  const selected = sections.indexOf(chosen.section);
  const included = weight(chosen) != null;
  const pool = groups[selected];
  const entries = included ? applicableQuestions(chosen, industry) : chosen.questions;
  const column = (label, sub, content) =>
    `<div class="mapLevel"><div class="branchHead"><b>${label}</b><small>${sub}</small></div><div class="branchBody">${content}</div></div>`;
  const button = (what, key, name, numeric, active) =>
    `<button type="button" data-${what}="${esc(key)}" aria-pressed="${active}" aria-controls="scoreMap"><span>${esc(name)}</span><b>${numeric}%</b></button>`;
  const dims = sections.map((s, i) => button('branch', i, s, industry.totals[i], selected === i)).join('');
  const criteria = pool.map((t) => button('branch-topic', t.id, t.name, weight(t), t === chosen)).join('');
  const questions = entries
    .map(([name, page]) => {
      const angle = chosen.guide?.[page]?.angle;
      return `<a href="#question-${page}"><span>${esc(name)}</span>${angle ? '<small>' + esc(angle) + '</small>' : ''}</a>`;
    })
    .join('');
  map.dataset.pillar = String(selected);
  map.innerHTML =
    column('总分', '', '<div class="mapRoot"><strong>CSA 总分</strong><span>0 至 100 分</span></div>') +
    column('维度', '3 个', dims) +
    column(esc(chosen.section) + '维度的准则', pool.length + ' 项', criteria) +
    column(esc(chosen.name) + '的问题', (included ? '' : '全部行业 · ') + entries.length + ' 题', questions);
  if (!included) {
    map
      .querySelectorAll('.branchBody')[2]
      .insertAdjacentHTML('beforeend', '<span class="notListed">' + esc(chosen.name) + ' · 未单列</span>');
  }
  connectBranches(map);
  caption.textContent = included
    ? `${industry.name}的${chosen.section}维度占总分 ${industry.totals[selected]}%，其中${chosen.name}占总分 ${weight(chosen)}%。${entries.length === 1 ? '该准则下有 1 道适用问题。' : `这 ${entries.length} 道题共同评估该准则，题数不能用来推算单题权重。`}`
    : `${industry.name}未单列“${chosen.name}”准则。这里列出手册中该准则的全部行业问题。`;
}

// Connect the active parent to its children, including when labels wrap.
function connectBranches(map) {
  map.querySelector('svg')?.remove();
  const levels = [...map.querySelectorAll('.branchBody')];
  if (!levels.length || levels[0].getBoundingClientRect().left === levels[1].getBoundingClientRect().left)
    return;
  const origin = map.getBoundingClientRect();
  const paths = [],
    highlights = [];
  for (let i = 1; i < levels.length; i++) {
    const parent = levels[i - 1].querySelector('.mapRoot, [aria-pressed="true"], .notListed');
    if (!parent) continue;
    const box = parent.getBoundingClientRect();
    const x = box.right - origin.left;
    const y = box.top + box.height / 2 - origin.top;
    const children = [...levels[i].children];
    const center = (x + children[0].getBoundingClientRect().left - origin.left) / 2;
    for (const child of children) {
      const rect = child.getBoundingClientRect();
      const endpoint = rect.left - origin.left;
      const mid = rect.top + rect.height / 2 - origin.top;
      const active = child.matches('[aria-pressed="true"], .notListed');
      (active ? highlights : paths).push(
        `<path class="${active ? 'highlight' : ''}" d="M${x} ${y} H${center} V${mid} H${endpoint}"/>`,
      );
    }
  }
  map.insertAdjacentHTML(
    'afterbegin',
    '<svg aria-hidden="true">' + paths.concat(highlights).join('') + '</svg>',
  );
}

function humanCapitalDetails(t, page, sector) {
  const guide = t.guide[page];
  const intro = `<p class="questionFocus">${esc(guide.focus)}</p>`;
  const formula = guide.formula ? `<p class="questionFormula">${esc(guide.formula)}</p>` : '';
  const lines = guide.rows
    .map(([k, v]) => `<li><strong>${esc(k)}</strong><span>${esc(v)}</span></li>`)
    .join('');
  const example =
    guide.example && sector === 'AIR'
      ? `<aside class="airCase"><b>AI 实务示例</b>${esc(guide.example)}</aside>`
      : '';
  return `<dd class="questionBody">${intro}${formula}<ul>${lines}</ul>${example}</dd>`;
}

function csaQuestionList(ctx, t, box, current, topics) {
  const included = current?.points[topics.indexOf(t)] != null;
  const subset = included ? applicableQuestions(t, current) : t.questions;
  const kindNotes = {
    公开: '回答需有公开可查的依据。',
    部分公开: '相关信息有公开证据可获额外分。',
    灵活: '公开要求取决于公司是否上市。',
  };
  const picker =
    included && subset.length !== t.questions.length
      ? tabs(
          'scope',
          [
            ['industry', '本行业'],
            ['all', '全部行业'],
          ],
          'industry',
          '问题适用范围',
        )
      : '';
  box.innerHTML =
    '<div class="explanation"><div class="title"><h4></h4>' +
    picker +
    '</div><div id="proofMix" aria-label="手册的公开要求"></div>' +
    (t.guide
      ? '<p class="fteNote">按全职等效人数（FTE）判断适用性。25 人及以下通常整项不适用。26 至 100 人时，人力资本投资回报率、员工流失率和员工幸福感趋势三题不适用。</p>'
      : '') +
    '<dl class="examples"></dl></div>';
  function render(all) {
    const entries = all ? t.questions : subset;
    const title = all ? '全部行业' : current.name;
    box.querySelector('h4').textContent = title + ' · ' + t.name + ' · ' + entries.length + ' 道题';
    box
      .querySelectorAll('[data-scope]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.scope === (all ? 'all' : 'industry')));
    const counts = new Map();
    for (const [, , , kind] of entries) {
      const label = kind || '未标注';
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    box.querySelector('#proofMix').innerHTML = Array.from(
      counts,
      ([kind, count]) => `<span><b>${esc(kind)} <em>${count}</em> 题</b>${esc(kindNotes[kind] || '')}</span>`,
    ).join('');
    const [cn, air] = ctx.data.sources[1][1];
    const source = (url, p, label) =>
      `<a href="${esc(url)}#page=${p}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
    box.querySelector('dl').innerHTML = entries
      .map(([name, page, , kind]) => {
        const guide = t.guide?.[page];
        const en = guide && current?.code === 'AIR';
        const links =
          source(cn[1], page, guide ? '中文第 ' + page + ' 页' : '第 ' + page + ' 页') +
          (en ? source(air[1], guide.enPage, '英文第 ' + guide.enPage + ' 页') : '');
        return `<div class="questionItem${guide ? ' detailed' : ''}" id="question-${page}" data-question="${page}" tabindex="-1"><dt>${esc(name)}</dt><dd class="disclosureKind">${esc(kind)}</dd><dd class="pageLinks">${links}</dd>${guide ? humanCapitalDetails(t, page, current?.code) : ''}</div>`;
      })
      .join('');
    bindTails(box);
  }
  box.onclick = (e) => {
    const b = e.target.closest('[data-scope]');
    if (b) render(b.dataset.scope === 'all');
  };
  render(!included);
  const directory = $('#directory');
  directory.querySelector('.questionNav')?.remove();
  if (t.guide) {
    const links = subset.map(([name, p]) => `<a href="#question-${p}">${esc(name)}</a>`);
    directory.insertAdjacentHTML(
      'beforeend',
      '<div class="questionNav"><h3>' + esc(t.name) + ' · 手册问题</h3>' + links.join('') + '</div>',
    );
  }
}
function bankExample() {
  const host = document.createElement('div');
  host.className = 'bankExample';
  host.innerHTML =
    '<div class="title"><h3>一道题如何计入总分？</h3>' +
    tabs(
      'bank',
      [
        ['50', '单题 50 分'],
        ['100', '单题 100 分'],
      ],
      '50',
      '气候治理单题得分',
    ) +
    '</div>' +
    '<p>标普评分方法附录二的银行业示例采用逐层权重。每一栏只计算“气候治理”这一题贡献的分数。</p><div id="bankRow" aria-live="polite"></div>' +
    '<p>示例中，气候战略占总分的权重为 56.25% × 16% = 9%。上方行业表已合并这两层权重，试算时只乘一次。' +
    note(
      'Example Question Point Contribution to Criteria, Dimension and S&P Global ESG Score – Banks CSA',
      '标普全球 ESG 评分方法 · 附录二第 20 页',
    ) +
    '</p>' +
    cells([
      [
        '缺少证据',
        '未提供且公开渠道也查不到的资料，CSA 按零分处理。标普全球 ESG 得分可对部分缺口建模，必须公开的数据及争议扣分除外。',
      ],
      ['问题不适用', '企业需说明理由。经认可后，题目权重在同一准则的其他适用问题间重新分配。'],
      [
        '发生争议',
        '标普全年跟踪争议。媒体与利益相关方分析会考察事件严重程度与企业回应，可能下调相关准则得分。',
      ],
    ]);
  $('#method').append(host);
  function calculate(raw) {
    const weights = [8, 56.25, 16];
    const scores = [raw];
    for (const w of weights) scores.push((scores.at(-1) * w) / 100);
    host
      .querySelectorAll('[data-bank]')
      .forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.bank) === raw));
    $('#bankRow').innerHTML = ['气候治理 · 问题', '气候战略 · 准则', '环境 · 维度', '对总分的贡献']
      .map(
        (name, i) =>
          '<div><span>' +
          name +
          '</span><strong>' +
          Number(scores[i].toFixed(2)) +
          '<small> 分</small></strong>' +
          (i ? '<small>× ' + weights[i - 1] + '%</small>' : '') +
          '</div>',
      )
      .join('');
  }
  calculate(50);
  host.onclick = (e) => {
    const b = e.target.closest('[data-bank]');
    if (b) calculate(Number(b.dataset.bank));
  };
}
function hkKpis(t) {
  return Object.entries(t.aspects)
    .map(([code, { name, policy, en }]) => {
      return (
        '<div class="aspectBlock" id="aspect-' +
        code +
        '"><h4>' +
        code +
        ' ' +
        esc(name) +
        '</h4><p><strong>一般披露</strong>' +
        esc(policy) +
        note(en, '附录 C2 · ' + code + ' 一般披露') +
        '</p><div class="kpis">' +
        t.kpis
          .filter(([k]) => k.startsWith(code + '.'))
          .map(
            ([k, text, en]) =>
              '<div><b>' + esc(k) + '</b><span>' + esc(text) + note(en, '附录 C2 · ' + k) + '</span></div>',
          )
          .join('') +
        '</div></div>'
      );
    })
    .join('');
}

function aMap(topics) {
  const chapter = (n, name) => '<small>第' + n + '章</small><b>' + name + '</b>';
  const subjects = ['环境', '社会', '治理'].map((section, i) => {
    const group = topics.filter((t) => t.section === section);
    return '<a href="#' + esc(group[0].id) + '" data-read="' + esc(group[0].id) + '">' +
      chapter('三四五'[i], section) + '<span>' + group.length + ' 项议题</span></a>';
  });
  return (
    '<div class="aTree" role="navigation" aria-label="指引章节">' +
    '<a href="#coverage">' + chapter('一', '总则') + '</a>' +
    '<a href="#lookup">' + chapter('二', '披露框架') + '</a>' +
    subjects.join('') +
    '<a href="#appendix">' + chapter('六', '附则和释义') + '</a></div>' +
    '<div id="coverage">' + heading('哪些公司需要披露？', '<small>第 3 条</small>') +
    '<div class="venueScope">' +
    [
      ['上交所', '上证 180、科创 50 指数样本公司', '应当披露'],
      ['深交所', '深证 100、创业板指数样本公司', '应当披露'],
      ['北交所', '上市公司', '自愿披露'],
    ].map(([name, detail, duty], i) =>
      '<div><b>' + name + '</b><p>' + detail + (i < 2 ? '，以及境内外同时上市的公司' : '') +
      '</p><strong>' + duty + '</strong></div>',
    ).join('') + '</div>' +
    '<p class="scopeNote">沪深指数样本公司须在整个报告期持续纳入相应指数。沪深两所鼓励其他上市公司自愿披露。自愿披露的内容涉及指引要求时，也应遵守相应规定。</p>' +
    '<div class="timing"><h3>报告时间与审议</h3><p>报告主体和期间与年报一致。经董事会审议通过后，在会计年度结束后四个月内披露，时间不得早于年报。</p>' +
    readLink('ashare-process', '第 4 条') + '</div></div>'
  );
}
function aAppendix() {
  return (
    '<section class="chapter" id="appendix">' + heading('附则和释义') +
    '<div class="endRules">' +
    '<div><h3>索引与鉴证</h3><p>鼓励用指标索引标明议题位置。聘请第三方鉴证或审验时，应披露机构独立性、与公司的关系、经验和资质，以及鉴证或审验报告。</p><small>第 57、58 条</small></div>' +
    '<div><h3>社会责任报告衔接</h3><p>原需披露社会责任报告的公司，按指引披露可持续发展报告后，无需另发社会责任报告。上交所明确包括自愿披露，北交所未单列此条。</p><small>沪深第 60 条</small></div>' +
    '<div><h3>首年过渡安排</h3><p>沪深应披露公司须在 2026 年 4 月 30 日前发布 2025 年度可持续发展报告，北交所未设这一首报期限。三所首个适用报告期均可省略指标同比变化。</p><small>沪深第 63 条<br>北交所第 62 条</small></div>' +
    '</div></section>'
  );
}

// Present the two tests separately. Any change in the source wording falls back to the full rule.
function payableRule(t, group, original) {
  const { before, differences, after } = window.AShareClauses.compare(group);
  const [main, north] = differences;
  const common = '占总资产的比重超过50%';
  const extra = '超过300亿元或';
  const full = (test) => '披露主体报告期末应付账款（含应付票据）余额' + test +
    '的，应当披露报告期末逾期未支付款项的金额，以及拟采取的解决方案。';
  if (before.length || differences.length !== 2 || after.length !== 2 ||
      main.venues.join() !== 'SSE,SZSE' || north.venues.join() !== 'BSE' ||
      main.text !== full(extra + common) || north.text !== full(common) ||
      after[0] !== '披露主体或者其控股子公司通过国家企业信用信息公示系统向社会公示逾期尚未支付中小企业款项信息的，应当披露逾期未支付中小企业款项的金额、对中小企业供应商的账期设置、逾期账款的形成原因、是否涉及诉讼仲裁等情况，并披露解决方案。' ||
      after[1] !== '本所鼓励其他披露主体参照前两款规定进行披露。') return original;
  return (
    '<table class="payable"><thead><tr><th scope="col">什么情况下需要披露</th><th scope="col">应当披露什么</th></tr></thead><tbody>' +
    '<tr class="itemFactor"><th scope="row"><b>' + esc(t.points[0]) + '</b>' +
    '<div class="thresholds"><span>沪深两所</span><span><mark>超过 300 亿元</mark> 或占总资产超过 50%</span>' +
    '<span>北交所</span><span>占总资产超过 50%</span></div></th><td><p>' + esc(t.details[0]) + '</p></td></tr>' +
    '<tr class="itemFactor"><th scope="row"><b>' + esc(t.points[1]) + '</b>' +
    '<span>公司或控股子公司通过国家企业信用信息公示系统向社会公示。</span></th><td><p>' + esc(t.details[1]) + '</p></td></tr>' +
    '</tbody></table><div class="encouraged itemFactor"><b>' + esc(t.points[2]) + '</b><p>' + esc(t.details[2]) + '</p></div>' +
    '<details class="ruleCheck"><summary>核对第 46 条原文</summary>' + original + '</details>'
  );
}

function materialityExample(i, element) {
  const [story, questions] = [
    [
      '工厂大量取水挤占了社区用水，但尚未识别出对公司财务的重大影响。按第 36 条，重点要交代哪些情况？',
      [
        ['用水规模', '总耗水量是多少吨？每单位产品消耗多少水？'],
        ['节水行动', '制定了什么节水目标？采取哪些措施？'],
        ['回收与困难', '水如何回收利用？用水过程中遇到了什么困难？'],
      ],
    ],
    [
      '缺水导致工厂减产，工厂取水也影响居民用水。两方面均重要，除第 36 条的用水数据外，还需说明什么？',
      [
        ['治理', '谁负责缺水风险和社区用水问题？董事会多久听取一次汇报？'],
        ['战略', '限制取水会影响哪些产线和收入？改造循环水系统需要多少投入？'],
        ['影响、风险和机遇管理', '如何筛查水资源紧张地区的工厂、听取居民意见、跟踪取水限制？'],
        ['指标与目标', '基准年耗水量是多少？本年单位产量耗水下降多少，是否达到目标？'],
      ],
    ],
    [
      '一家以办公为主的企业用水很少，供应链也未发现重大水风险。怎样解释两个维度的判断依据？',
      [
        ['财务判断', '说明用水对运营和成本的影响，分析供水中断是否会造成重大损失。'],
        ['外部影响', '结合用水规模、取水来源及当地水资源状况，说明为何未发现重大影响。'],
      ],
    ],
    [
      '限水可能导致关键产线停产，造成重大损失。企业取水对外部的影响未达重要程度。除第 36 条的用水数据外，还需说明什么？',
      [
        ['治理', '谁监督供水中断风险和应急计划？'],
        ['战略', '限水如何影响当期产量、收入和下一年经营？'],
        ['影响、风险和机遇管理', '如何监测缺水预警，并决定哪些产线优先调整？'],
        ['指标与目标', '用哪些耗水强度指标跟踪工艺改造进度？'],
      ],
    ],
  ][i];
  const question = questions.find(([name]) => name === element);
  return (
    '<div class="title"><h3>水资源利用案例</h3><small>AI 梳理 · 假设情境</small></div><p>' + esc(story) + '</p>' +
    (question
      ? '<p class="caseQuestion">' + esc(question[1]) + '</p>'
      : '<dl>' + questions.map(([name, text]) =>
          '<div><dt>' + esc(name) + '</dt><dd>' + esc(text) + '</dd></div>',
        ).join('') + '</dl>')
  );
}
function mofMap(data) {
  const lookup = Object.fromEntries(data.topics.map((t) => [t.id, t]));
  const [basic, guide, climate, climateGuide] = [
    'mof-basic',
    'mof-basic-guide',
    'mof-climate',
    'mof-climate-guide',
  ].map((id) => lookup[id]);
  return (
    heading('基本准则、气候准则和应用指南是什么关系？') +
    '<div class="levelMap">' +
    [
      [
        basic,
        '六章通用要求',
        '总则、披露目标与原则、信息质量、披露要素、其他披露要求和附则。',
        guide,
        '八项应用问题',
        '价值链、信息关联、使用者、重要性、相称性、财务影响、韧性和影响信息。',
      ],
      [
        climate,
        '气候信息的四个方面',
        '治理、战略、风险和机遇管理、指标和目标。还需补充这些方面未涵盖的重要气候影响。',
        climateGuide,
        '五项应用问题',
        '气候相关影响、战略、风险和机遇管理、温室气体排放及行业特定指标。',
      ],
    ]
      .map(
        ([a, h, p, b, k, d]) =>
          '<div>' +
          [
            [a, h, p],
            [b, k, d],
          ]
            .map(
              ([t, title, detail]) =>
                '<div>' + readLink(t.id, t.name) + '<h4>' + title + '</h4><p>' + detail + '</p></div>',
            )
            .join('') +
          '</div>',
      )
      .join('') +
    '<div><a class="readLink" href="#lookup">气候行业应用指南 · 第 101 至 109 号</a><p>按业务活动确定适用行业，再核对风险和机遇、财务影响、排放来源及行业特定指标。</p></div></div>' +
    '<p class="reason">在实施范围和实施要求另作规定前，基本准则、气候准则及相关应用指南由企业自愿实施。</p>' +
    '<div class="focusLesson"><h3>基本准则怎样判断一项信息是否重要？</h3>' +
    cells(
      [
        [
          '风险和机遇 · 对企业',
          '遗漏、错报或模糊信息，是否可能影响投资者、债权人等基本使用者的决策？判断时综合考虑事项的性质与规模。',
        ],
        [
          '可持续影响 · 对外部',
          '企业的活动如何影响经济、社会和环境？补充披露四要素尚未涵盖的重要影响，并与风险和机遇信息清晰区分。',
        ],
      ],
      'pair',
    ) +
    '<table class="impactTable"><caption>评估企业对外部的影响</caption><thead><tr><th>影响方向</th><th>已经发生</th><th>可能发生</th></tr></thead><tbody><tr><th>负面</th><td>严重程度，考虑规模、范围和不可补救性</td><td>严重程度及发生的可能性</td></tr><tr><th>正面</th><td>规模和范围</td><td>规模、范围及发生的可能性</td></tr></tbody></table>' +
    '<p>披露的信息要可靠、相关、可比、可验证、可理解、及时。报告期间与财务报表一致。除监管部门另有要求外，报告与财务报表同时披露。遵循准则全部要求时，才可发表明确且无保留的合规声明。</p></div>' +
    '<div class="focusLesson"><h3>气候准则在哪些方面要求披露？</h3>' +
    cells(
      [
        ['治理 · 第 5 至 9 条', '谁监督气候风险和机遇，管理层如何分工，如何跟踪目标？'],
        ['战略 · 第 10 至 20 条', '哪些环节受影响？交代当前和预期财务影响，用情景分析评估韧性。'],
        ['风险和机遇管理 · 第 21 至 25 条', '如何识别、评估、排序和监控，并纳入整体风险管理？'],
        ['指标和目标 · 第 26 至 46 条', '报告行业通用和行业特定指标，交代目标范围、基准期、进展与修订。'],
      ],
      'four',
    ) +
    '<h4 class="indLead">第 27 条规定的七类行业通用指标</h4><div class="measureRows">' +
    [
      ['温室气体排放', '按范围一、二、三分别列报绝对排放总量，单位为吨二氧化碳当量。'],
      ['物理风险', '易受高温、洪水等影响的资产或业务活动，列示金额及占比。'],
      ['转型风险', '易受低碳政策、技术或市场变化影响的资产或业务活动，列示金额及占比。'],
      ['气候相关机遇', '列明与机遇相关的资产或业务活动的金额及占比。'],
      ['资本配置', '列明针对气候风险和机遇发生的资本支出、融资或投资金额。'],
      ['内部碳定价', '说明决策是否及如何使用碳价，披露内部评估排放成本时采用的每吨价格。'],
      ['薪酬', '说明决定高级管理人员薪酬时是否以及如何考虑气候相关因素。'],
    ]
      .map(([label, detail]) => '<div><b>' + label + '</b><p>' + detail + '</p></div>')
      .join('') +
    '</div>' +
    cells([
      [
        '核算依据 · 第 30 条',
        '按国家相关部门的企业碳排放核算标准核算，尚无相应标准的领域可参照《温室气体核算体系》。',
      ],
      ['范围二 · 第 33 条', '按位置披露范围二排放量并提供相关合同或结算信息，也可补充基于市场的结果。'],
      [
        '范围三 · 第 34 至 36 条',
        '说明计入哪些价值链类别，优先使用直接计量及特定活动数据。涉及资管、银行或保险业务时，还要披露融资排放信息。',
      ],
    ]) +
    '</div>'
  );
}
function financialCase(current) {
  const [risk, now, next, emission] = current.case;
  return (
    summary('第 ' + current.number + ' 号 · ' + esc(current.name), esc(current.scope) + '。') +
    '<div class="sectorExample"><h3>' +
    esc(current.name) +
    '行业的风险如何影响财务报表？</h3>' +
    cells([
      ['风险情形', risk],
      ['当期可能影响', now],
      ['预期可能影响', next],
    ]) +
    '<p><b>范围一排放来源举例</b>' +
    esc(emission) +
    '</p><p><b>行业机遇举例</b>' +
    esc(current.opportunity) +
    '</p></div>' +
    '<p class="reason">涉及多个行业时，可按最近一个会计年度的经营收入构成，结合业务风险、机遇和指标关联性判断适用指南。</p>'
  );
}
