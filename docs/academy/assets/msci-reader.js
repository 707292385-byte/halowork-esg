import { setupScoring } from './msci-scoring.js?v=20261229-msci';
const version = new URL(import.meta.url).search;
async function getResource(path, type = 'json') {
  const response = await fetch(path + version, { cache: 'no-cache', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('未能载入 MSCI 评级方法，请刷新后重试');
  return response[type]();
}
function loadStyle() {
  return new Promise((resolve, reject) => {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.dataset.reader = '';
    sheet.href = 'assets/msci-reader.css' + version;
    sheet.media = 'not all';
    sheet.onload = () => resolve(sheet);
    sheet.onerror = () => reject(new Error('未能载入页面样式，请刷新后重试'));
    document.head.append(sheet);
  });
}
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
function coverArt() {
  let lines = '';
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    lines +=
      '<path d="M ' +
      (2 + 33 * t) +
      ' 138 C ' +
      (54 + 25 * t) +
      ' ' +
      (100 - 99 * t) +
      ' ' +
      (122 - 32 * t) +
      ' ' +
      (143 - 162 * t) +
      ' 198 ' +
      (-8 + 114 * t) +
      '"/>';
  }
  return (
    '<svg class="print" aria-hidden="true" viewBox="0 0 174 124" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="ink0" x1="0" y1="1" x2=".92" y2=".15"><stop stop-color="#7ab3ff" stop-opacity=".16"/><stop offset=".46" stop-color="#245dec" stop-opacity=".90"/><stop offset="1" stop-color="#245dec"/></linearGradient></defs><g stroke="url(#ink0)" fill="none" stroke-width="1.21">' +
    lines +
    '</g></svg>'
  );
}

export async function renderReader({ params, href, page }) {
  const [{ topics, documents: url }, html, sheet] = await Promise.all([
    getResource('assets/msci-topics.json'),
    getResource('assets/msci-reader.html', 'text'),
    loadStyle(),
  ]);
  const requested = page === 'topic' ? topics.find((t) => t.code === params.get('id')) : null;
  if (page === 'topic' && !requested) throw new Error('没有找到该 MSCI 议题');
  if (
    !Object.values(url).every((addr) => new URL(addr).origin === 'https://www.msci.com') ||
    !topics.every((t) => Number.isInteger(t.id) && url[t.id])
  )
    throw new Error('MSCI 原文地址无效');
  document
    .querySelectorAll('link[rel="stylesheet"]:not([data-reader])')
    .forEach((link) => (link.disabled = true));
  sheet.media = 'all';
  document.body.dataset.page = 'msci-reader';
  document.body.innerHTML = html;
  $('.hero').insertAdjacentHTML('beforeend', coverArt());
  $('.brand').href = href('community.html');
  $('#academyLink').href = href('index.html');

  setupScoring();
  const refs = {
    govsum: [1, 33, 'the sum of the Theme points values'],
    weights: [1, 10, 'weight-setting is undertaken at the Pillar level'],
    s: [1, 5, 'two to seven Environmental and Social Key Issues'],
    g: [1, 15, 'a minimum value of 33%'],
    w: [1, 37, 'Weighted Average Key Issue Score'],
    peer: [1, 37, 'normalized relative to ESG Rating Industry peers'],
    buf: [1, 38, 'A buffer zone of ±0.1 points'],
    risk: [7, 5, 'modified by controversies'],
    weight: [11, 4, 'the Exposure score determines the weight placed on the Management score'],
    vote: [34, 9, 'in excess of 10% in the most recently reported election'],
    periodic: [3, 9, 'fully reviewed at least once a year'],
  };
  let hold = null,
    timer = 0;
  const hint = $('#hint');
  const docTitles = {
    1: 'ESG 评级方法论',
    3: 'ESG 评级流程',
    ...Object.fromEntries(topics.map((t) => [t.id, t.name + '议题方法'])),
  };
  const urlPage = (id, p) => url[id] + (p ? '#page=' + p : '');
  for (const a of all('#sources [data-doc]')) a.href = urlPage(a.dataset.doc, a.dataset.page);

  function closeHint() {
    clearTimeout(timer);
    hint.hidden = true;
    if (hold) hold.setAttribute('aria-expanded', 'false');
    hold = null;
  }
  function showHint(b) {
    closeHint();
    hold = b;
    const [n, p, q] = refs[b.dataset.ref];
    $('#quote').textContent = q;
    $('#doc').textContent = 'MSCI《' + docTitles[n] + '》第 ' + p + ' 页';
    hint.hidden = false;
    b.setAttribute('aria-expanded', 'true');
    let r = b.getBoundingClientRect();
    hint.style.left = Math.max(10, Math.min(innerWidth - hint.offsetWidth - 10, r.left - 90)) + 'px';
    hint.style.top =
      Math.max(
        8,
        r.bottom + 8 + hint.offsetHeight > innerHeight ? r.top - hint.offsetHeight - 8 : r.bottom + 8,
      ) + 'px';
  }
  function later() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (hold !== document.activeElement && !hint.matches(':hover')) closeHint();
    }, 200);
  }
  function wireNotes(scope) {
    scope.querySelectorAll('.note:not([aria-expanded])').forEach((b) => {
      const prev = b.previousSibling,
        tail = document.createElement('span');
      tail.className = 'tail';
      if (prev?.nodeType === 3) {
        const cut = prev.textContent.match(/(?:[0-9.]+%?|[0-9]+ 项)$/u)?.[0] || prev.textContent.slice(-3);
        prev.textContent = prev.textContent.slice(0, -cut.length);
        b.before(tail);
        tail.append(cut, b);
      }
      b.setAttribute('aria-label', '查看英文原文片段和出处');
      b.setAttribute('aria-controls', 'hint');
      b.setAttribute('aria-expanded', 'false');
      b.onmouseenter = b.onfocus = b.onclick = () => showHint(b);
      b.onmouseleave = b.onblur = later;
    });
  }
  hint.onmouseenter = () => clearTimeout(timer);
  hint.onmouseleave = later;
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#hint,.note')) closeHint();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeHint();
  });
  window.addEventListener('resize', closeHint);
  window.addEventListener(
    'scroll',
    () => {
      if (!hold) return;
      const r = hold.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) closeHint();
      else if (hold === document.activeElement || hint.matches(':hover')) showHint(hold);
      else closeHint();
    },
    { passive: true },
  );
  const safe = (s) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const methodOf = (t) => (t.kind === '治理' ? 'board' : t.kind === '机遇' ? 'clean' : 'carbon');
  function setMethod(method) {
    closeHint();
    all('[data-method]').forEach((b) => {
      const selected = b.dataset.method === method;
      b.setAttribute('aria-pressed', String(selected));
      $('#' + b.dataset.method).hidden = !selected;
    });
  }
  all('[data-method]').forEach((b) => (b.onclick = () => setMethod(b.dataset.method)));
  const byId = (id) => topics.find((t) => t.id === Number(id));
  const index = $('#topicIndex'),
    pick = $('#topicPick'),
    sourcePicker = $('#issueDoc');
  const selectedByPillar = new Map();

  function addGroup(el, title, ts) {
    const group = document.createElement('optgroup');
    group.label = title;
    for (const t of ts) {
      const op = new Option(t.name, t.id);
      op.title = t.label;
      group.append(op);
    }
    el.append(group);
  }
  for (const p of ['环境', '社会', '治理'])
    addGroup(
      sourcePicker,
      p,
      topics.filter((t) => t.p === p),
    );
  function setDoc(id) {
    const t = byId(id),
      links = $('#docLinks');
    links.replaceChildren();
    sourcePicker.value = t ? String(t.id) : '';
    if (!t) return;
    const pages =
      t.kind === '治理'
        ? [
            [t.sources[0][0], '议题概述'],
            [t.mpage, '治理指标'],
          ]
        : [
            [4, '计分公式'],
            [t.mpage, '管理指标'],
            [t.epage, t.kind + '敞口'],
          ];
    if (t.id === 38) pages.push([5, '扣分表']);
    if (t.id === 34) pages.push([9, '董事选举']);
    if (t.id === 36) pages.push([10, '股东权利']);
    if (t.id === 33) pages.push([6, '审计独立性']);
    if (t.id === 35) pages.push([6, '争议事件']);
    if (t.id === 37) pages.push([10, '薪酬水平']);
    const seen = new Set();
    for (const [page, label] of pages) {
      if (seen.has(page)) continue;
      seen.add(page);
      const a = document.createElement('a');
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.href = urlPage(t.id, page);
      a.textContent = label + ' · 第 ' + page + ' 页';
      a.setAttribute('aria-label', 'MSCI《' + t.name + '》' + a.textContent);
      links.append(a);
    }
  }
  sourcePicker.onchange = () => setDoc(sourcePicker.value);
  const note = (t, j) => {
    const k = 'evidence' + t.id + 'x' + j;
    refs[k] = [t.id, ...t.sources[j]];
    return '<button type="button" class="note" data-ref="' + k + '">原文</button>';
  };
  const themeNames = (ts) => [...new Set(ts.map((t) => t.theme))];
  function setPillar(p, id, manual = true) {
    closeHint();
    const ts = topics.filter((t) => t.p === p);
    const next = ts.find((t) => t.id === (id || selectedByPillar.get(p))) || ts[0];
    all('[data-pillar]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pillar === p)));
    $('#topicReader').dataset.pillar = p;
    index.replaceChildren();
    pick.replaceChildren();
    for (const theme of themeNames(ts)) {
      const group = ts.filter((t) => t.theme === theme);
      addGroup(pick, theme, group);
      const set = document.createElement('div');
      set.className = 'directoryGroup';
      set.innerHTML =
        '<h3>' +
        safe(theme) +
        '</h3><div>' +
        group
          .map(
            (t) =>
              '<button type="button" title="' +
              safe(t.label) +
              '" data-topic="' +
              t.id +
              '" aria-controls="topicView">' +
              safe(t.name) +
              '</button>',
          )
          .join('') +
        '</div>';
      index.append(set);
    }
    chooseTopic(next, manual);
  }
  function chooseTopic(t, manual = true) {
    closeHint();
    selectedByPillar.set(t.p, t.id);
    pick.value = String(t.id);
    all('#topicIndex [data-topic]').forEach((btn) =>
      btn.setAttribute('aria-pressed', String(+btn.dataset.topic === t.id)),
    );
    if (manual) {
      setDoc(t.id);
      const link = new URL(location.href);
      if (page === 'topic') link.searchParams.set('id', t.code);
      link.hash = 'issue' + t.id;
      history.replaceState(null, '', link);
    }
    document.title = (manual ? t.name + ' · ' : '') + 'MSCI ESG 评级方法 | Halo ESG 社区';
    const gov = t.kind === '治理';
    const first = gov ? '评分依据' : safe(t.kind) + '敞口';
    const sub = t.id === 38 ? '税差如何影响得分' : gov ? '主要治理指标' : '主要管理因素';
    const cells = t.items
      .map(
        ([h, c], j) =>
          '<div class="itemFactor"><h5>' + safe(h) + '</h5><p>' + safe(c) + note(t, j + 2) + '</p></div>',
      )
      .join('');
    const example =
      t.id === 7
        ? '<a class="caseLink local" href="' +
          href('cases.html', { id: '5' }) +
          '" >社区案例 · 宝钢股份与出口欧盟的碳成本</a>'
        : '';
    const tax =
      t.id === 38
        ? '<div class="taxGrid" aria-label="估算税差与税务透明度议题得分"><table><thead><tr><th scope="col">估算税差</th><th scope="col">不超过 5%</th><th scope="col">超过 5% 至 10%</th><th scope="col">超过 10%</th></tr></thead><tbody><tr><th scope="row">无税务争议</th><td>10 分</td><td>10 分</td><td>10 分</td></tr><tr><th scope="row">有税务争议</th><td>6 分</td><td>3 分</td><td>0 分</td></tr></tbody></table></div>'
        : '';
    const taxBody =
      t.id === 38
        ? '<div class="taxBody"><p>' +
          safe(t.items[0][1]) +
          note(t, 2) +
          '</p>' +
          tax
            .replace('无税务争议', '无税务争议' + note(t, 3))
            .replace('有税务争议', '有税务争议' + note(t, 4)) +
          '</div>'
        : '';
    const detail = $('#topicView');
    detail.innerHTML =
      '<article class="topicArticle" id="issue' +
      t.id +
      '"><div class="issueName"><h3 tabindex="-1" title="' +
      safe(t.label) +
      '">' +
      safe(t.name) +
      '</h3><span>' +
      safe(t.kind) +
      '类</span></div><p class="summary">' +
      safe(t.summary) +
      note(t, 0) +
      '</p>' +
      '<div class="basis"><h4>' +
      first +
      '</h4><p>' +
      safe(t.basis) +
      note(t, 1) +
      '</p></div>' +
      '<h4 class="factorsLabel' +
      (taxBody ? ' flat' : '') +
      '">' +
      sub +
      '</h4>' +
      (taxBody || '<div class="factorRow">' + cells + '</div>') +
      '<div class="topicBottom"><button type="button" id="toMethod">查看' +
      safe(t.kind) +
      '类计分方法</button>' +
      example +
      '</div></article>';
    wireNotes(detail);
    $('#toMethod').onclick = () => {
      const target = methodOf(t);
      setMethod(target);
      $('#score').scrollIntoView({ block: 'start' });
      $('[data-method="' + target + '"]').focus({ preventScroll: true });
    };
  }
  index.onclick = (e) => {
    const b = e.target.closest('[data-topic]');
    if (b) chooseTopic(byId(b.dataset.topic));
  };
  pick.onchange = () => chooseTopic(byId(pick.value));
  all('[data-pillar]').forEach((b) => (b.onclick = () => setPillar(b.dataset.pillar)));
  function study(name) {
    const t = topics.find((t) => t.name === name);
    if (name === '治理支柱') setPillar('治理');
    else if (t) setPillar(t.p, t.id);
    else return;
    $('#topics').scrollIntoView({ block: 'start' });
    (pick.offsetWidth ? pick : $('#topicView h3')).focus({ preventScroll: true });
  }

  function populateWeights(data) {
    const weighted = topics.filter((t) => t.p !== '治理');
    const keys = [...weighted.map((t) => t.name), '治理'];
    const governance = weighted.length;
    const environmentCount = weighted.filter((t) => t.p === '环境').length;
    const names = [...keys.slice(0, -1), '治理支柱'];
    const labels = weighted.map((t) => t.label).concat('Governance Pillar');
    const sectorNames = Object.fromEntries(
      data.rows.filter((r) => r.level === 'Sector').map((r) => [r.gics_code, r.industry_cn]),
    );
    const rows = data.rows
      .filter((r) => r.level === 'Sub-industry')
      .map((r) => {
        if (
          !sectorNames[r.gics_code.slice(0, 2)] ||
          !keys.every((key) => Number.isFinite(r.weights[key]) && r.weights[key] >= 0 && r.weights[key] <= 1)
        )
          throw new Error('行业和议题权重不匹配');
        return [
          r.gics_code,
          r.industry_cn,
          r.industry,
          keys.map((k) => Math.round(1000 * r.weights[k]) / 10),
        ];
      });
    if (!rows.length || new Set(rows.map((row) => row[0])).size !== rows.length)
      throw new Error('行业数据缺失或重复');
    const byCode = (c) => rows.find((r) => r[0] === c),
      fmt = (v) => v.toFixed(1) + '%';
    let compare = false;
    const menu = (i) => $('#sel' + i),
      query = (i) => $('#q' + i);
    function prepare(i) {
      const wrap = i ? $('#second') : $('#first'),
        sub = i ? '对比行业' : '所在行业';
      wrap.innerHTML =
        '<label for="q' +
        i +
        '">' +
        sub +
        '</label><div class="inputs"><input type="search" role="searchbox" enterkeyhint="search" autocomplete="off" id="q' +
        i +
        '" placeholder="输入行业名称或 GICS 代码"><select id="sel' +
        i +
        '" aria-label="选择' +
        sub +
        '"></select></div>';
      query(i).oninput = (e) => {
        if (!e.isComposing) search(i);
      };
      query(i).oncompositionend = () => search(i);
      query(i).onkeydown = (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          const opt = menu(i).options[1];
          if (opt) {
            menu(i).value = menu(i).value || opt.value;
            selectIndustry(i);
          }
        }
      };
      menu(i).onchange = () => selectIndustry(i);
      options(i);
      if (i === 0) selectFirstIndustry();
    }
    function selectFirstIndustry() {
      const first = menu(0).querySelector('optgroup option');
      if (first) menu(0).value = first.value;
    }
    function options(i, term = '', value = '') {
      const q = term.trim().toLowerCase();
      const filtered = rows.filter(
        (r) =>
          (!i || r[0] !== menu(0).value) &&
          (!q || [...r.slice(0, 3), sectorNames[r[0].slice(0, 2)]].some((u) => u.toLowerCase().includes(q))),
      );
      const sel = menu(i);
      sel.replaceChildren(
        new Option(
          !filtered.length
            ? '未找到，试试其他名称'
            : q
              ? '匹配 ' + filtered.length + ' 个子行业，请选择'
              : i
                ? '选择另一个子行业'
                : '按板块选择子行业（共 ' + rows.length + ' 个）',
          '',
        ),
      );
      for (const [code, sector] of Object.entries(sectorNames)) {
        const list = filtered.filter((t) => t[0].startsWith(code));
        if (!list.length) continue;
        const group = document.createElement('optgroup');
        group.label = sector;
        for (const t of list)
          group.append(Object.assign(new Option(t[1] + ' · ' + t[0], t[0]), { title: t[2] }));
        sel.append(group);
      }
      sel.disabled = !filtered.length;
      const exact = q && filtered.find((t) => t.slice(0, 3).some((v) => v.toLowerCase() === q));
      sel.value = exact ? exact[0] : value && filtered.some((r) => r[0] === value) ? value : '';
    }
    function search(i) {
      options(i, query(i).value);
      if (i === 0 && !compare && !query(i).value.trim()) selectFirstIndustry();
      if (i === 0 && compare && menu(0).value) options(1, query(1).value, menu(1).value);
      draw();
    }
    function selectIndustry(i) {
      const value = menu(i).value;
      query(i).value = '';
      options(i, '', value);
      if (!i && compare) options(1, query(1).value, menu(1).value);
      draw();
    }
    function comparison(on) {
      compare = on;
      $('#second').hidden = !on;
      $('#compareToggle').textContent = on ? '退出对比' : '添加对比行业';
      $('#compareToggle').setAttribute('aria-expanded', on);
      query(1).value = '';
      options(1);
    }
    function draw() {
      const a = byCode(menu(0).value);
      menu(0).title = a?.[2] || '';

      const b = compare ? byCode(menu(1).value) : null;
      menu(1).title = b?.[2] || '';
      const comp = $('#comp');
      $('#compareToggle').hidden = !a && !compare;
      $('#selected').hidden = !a;
      $('#swap').hidden = !a || !b;
      comp.replaceChildren();
      if (!a) return;
      const list = b ? [a, b] : [a];
      comp.classList.toggle('single', !b);
      $('#resultsTitle').textContent = b ? '两个行业的平均权重' : a[1] + ' · 议题和平均权重';
      const idx = names
        .map((_, i) => i)
        .filter((i) => i !== governance && list.some((r) => r[3][i] > 0))
        .sort((i, j) => a[3][j] - a[3][i] || (b ? b[3][j] - b[3][i] : i - j));
      const header = b
        ? '<div class="head"><b>议题 / 支柱</b>' +
          list.map((r) => '<span title="' + safe(r[2]) + '">' + safe(r[1]) + '</span>').join('') +
          '</div>'
        : '';
      comp.innerHTML =
        header +
        [...idx, governance]
          .map((i) => {
            const item =
              '<button class="study" type="button" data-learn="' +
              i +
              '" aria-label="查看' +
              safe(names[i]) +
              '的评估内容" title="' +
              safe(labels[i]) +
              '">' +
              safe(names[i]) +
              '</button>';
            return (
              '<div class="' +
              (i === governance ? 'gov' : '') +
              '">' +
              item +
              list
                .map(
                  (r, j) =>
                    '<span class="num"><span class="meter"><i style="width:' +
                    r[3][i] +
                    '%;background:' +
                    (b
                      ? j
                        ? '#4476cb'
                        : '#129981'
                      : i < environmentCount
                        ? '#129981'
                        : i < governance
                          ? '#db842f'
                          : '#4476cb') +
                    '"></i></span>' +
                    fmt(r[3][i]) +
                    '</span>',
                )
                .join('') +
              '</div>'
            );
          })
          .join('');
      all('[data-learn]').forEach((b) => (b.onclick = () => study(names[b.dataset.learn])));
    }
    prepare(0);
    prepare(1);
    draw();
    $('#compareToggle').onclick = () => {
      comparison(!compare);
      draw();
      if (compare) query(1).focus({ preventScroll: true });
    };
    $('#swap').onclick = () => {
      let a = menu(0).value,
        b = menu(1).value;
      if (!a || !b) return;
      query(0).value = query(1).value = '';
      options(0, '', b);
      options(1, '', a);
      draw();
    };
  }
  function mark() {
    let section = 'flow';
    for (const id of ['industry', 'score', 'topics'])
      if ($('#' + id).getBoundingClientRect().top < 135) section = id;
    all('nav a[href^="#"]').forEach((a) => {
      if (a.hash === '#' + section) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  function route(initial = false) {
    const fragment = location.hash.slice(1);
    const match = /^issue([0-9]+)$/.exec(fragment);
    const selected = match ? byId(match[1]) : null;
    if (selected) {
      setPillar(selected.p, selected.id);
      setMethod(methodOf(selected));
    }
    const legacyTopic =
      page === 'topic' &&
      !['main', 'flow', 'industry', 'score', 'formulas', 'sources', 'topics'].includes(fragment);
    const moduleSection = { materiality: 'industry', process: 'flow', overview: 'flow' };
    const aliases = {
      modules: 'flow',
      overview: 'flow',
      map: 'industry',
      'materiality-table': 'industry',
      formulas: 'score',
      indicators: 'topics',
    };
    const target =
      selected || legacyTopic
        ? 'topics'
        : aliases[fragment] || fragment || (page === 'module' && moduleSection[params.get('id')]);
    if (initial && page === 'topic' && !selected) {
      setPillar(requested.p, requested.id, false);
      setDoc(requested.id);
      setMethod(methodOf(requested));
      document.title = requested.name + ' · MSCI ESG 评级方法 | Halo ESG 社区';
    }
    if (target) document.getElementById(target)?.scrollIntoView({ block: 'start' });
    mark();
  }
  async function loadWeights() {
    const status = $('#weightStatus');
    status.hidden = false;
    status.textContent = '正在加载行业权重…';
    try {
      populateWeights(await getResource('data/msci/materiality.json'));
      status.hidden = true;
      $('.lookup').hidden = false;
    } catch (error) {
      const retry = document.createElement('button');
      retry.className = 'local secondary';
      retry.textContent = '重新加载';
      retry.onclick = loadWeights;
      status.replaceChildren('暂时无法读取行业权重。', retry);
    }
  }
  window.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('hashchange', () => route());
  setMethod('carbon');
  setPillar('环境', null, false);
  wireNotes(document);
  const weights = loadWeights();
  if (location.hash || page !== 'standard') await weights;
  route(true);
}
