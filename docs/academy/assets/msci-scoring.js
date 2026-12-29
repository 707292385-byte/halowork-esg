export function setupScoring() {
  const $ = (selector) => document.querySelector(selector);
  // Horizontal axis: exposure. The vertical axis changes between MSCI Exhibits 15 and 16.
  function exposureExample(risk, x) {
    const m = risk ? 4 : 7,
      weight = 50 + 5 * x,
      effective = Math.max(x, 2);
    const raw = risk ? 7 - (effective - m) : (m * weight + 5 * (100 - weight)) / 100;
    const v = Math.max(0, Math.min(10, raw));
    return {
      x,
      m,
      v,
      label: '敞口 ' + x + ' 分',
      step: risk ? 'max(' + x + ', 2) = ' + effective : '管理权重 ' + weight + '%',
      sum: risk
        ? '7 − (' + effective + ' − ' + m + ') = ' + v + ' 分'
        : m + ' × ' + weight + '% ＋ 5 × ' + (100 - weight) + '% = ' + v + ' 分',
    };
  }
  const govRows = [
    ['企业行为', 'Corporate Behavior', 28.5, 50],
    ['公司治理', 'Corporate Governance', 94, 100],
    ['治理支柱', 'Governance Pillar', 28.5 + 94, 128],
  ].map(([label, en, pts, cap]) => {
    const v = Math.max(0, 10 - (10 * pts) / cap).toFixed(1);
    return {
      label,
      en,
      pts,
      cap,
      v,
      step: label === '治理支柱' ? '28.5 ＋ 94 = 122.5 点' : pts + ' 点，上限 ' + cap + ' 点',
      sum:
        '10 − 10 × ' + pts + ' ÷ ' + cap + (Number(v) * cap === 10 * (cap - pts) ? ' = ' : ' ≈ ') + v + ' 分',
    };
  });
  const examples = {
    carbon: [1, 2, 4].map((x) => exposureExample(true, x)),
    clean: [0, 5, 10].map((x) => exposureExample(false, x)),
    board: govRows,
  };
  function graphText(x, y, str, cls = '', anchor = 'middle', english = '', angle = 0) {
    const transform = angle ? ' transform="rotate(' + angle + ' ' + x + ' ' + y + ')"' : '';
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" text-anchor="' +
      anchor +
      '" class="' +
      cls +
      '"' +
      transform +
      '>' +
      str +
      (english ? '<title>' + english + '</title>' : '') +
      '</text>'
    );
  }
  function diagramFrame(title, desc, body) {
    return (
      '<svg viewBox="0 0 440 284" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      title +
      '。' +
      desc +
      '"><title>' +
      title +
      '</title><desc>' +
      desc +
      '</desc>' +
      body +
      '</svg>'
    );
  }
  function plotExposure(risk, item) {
    const X = (x) => 42 + x * 37,
      Y = (y) => 239 - y * 20.5;
    function line(x, y, x2, y2, c = '', style = '') {
      return (
        '<path d="M' + X(x) + ' ' + Y(y) + ' L' + X(x2) + ' ' + Y(y2) + '" class="' + c + '" ' + style + '/>'
      );
    }
    const mx = item.x,
      my = risk ? item.m : item.v;
    let graph = graphText(
      5,
      16,
      risk ? '管理得分' : '议题得分',
      'axisName',
      'start',
      risk ? 'Management Score' : 'Key Issue Score',
    );
    graph += graphText(
      227,
      279,
      risk ? '风险敞口得分' : '机遇敞口得分',
      'axisName',
      'middle',
      'Exposure Score',
    );
    if (!risk) graph += '<path class="zone" d="M42 34H412L42 85.25Z M42 239H412L42 187.75Z"/>';
    for (let i = 0; i <= 10; i++) {
      if (i % 2 === 0) graph += line(0, i, 10, i, 'axisGrid') + line(i, 0, i, 10, 'axisGrid');
      graph +=
        graphText(X(i), 257, i, mx === i ? 'hot' : 'tick') +
        graphText(30, Y(i) + 4, i, my === i ? 'hot' : 'tick', 'end');
    }
    graph += line(0, 0, 10, 0, '', 'stroke="#b7c4d5"') + line(0, 0, 0, 10, '', 'stroke="#b7c4d5"');
    const slant = (Math.atan2(-20.5, 37) * 180) / Math.PI;
    if (risk) {
      for (let v = 0; v <= 10; v++) {
        const bottom = Math.max(0, v - 5);
        const start = Math.max(2, 7 - v),
          end = Math.min(10, 17 - v);
        const d =
          (v >= 5 ? 'M42 ' + Y(bottom) + ' L' : 'M') +
          X(start) +
          ' ' +
          Y(bottom) +
          ' L' +
          X(end) +
          ' ' +
          Y(end + v - 7);
        const attr =
          v === item.v
            ? 'class="focusLine"'
            : 'fill="none" stroke="#295ab2" stroke-width="' +
              (v % 5 === 0 ? 2 : 1.5) +
              '" opacity="' +
              (0.9 - v * 0.039) +
              '"';
        graph +=
          '<path data-iso="' + v + '" d="' + d + '" ' + attr + '><title>议题得分 ' + v + ' 分</title></path>';
      }
      graph += graphText(X(4.65), Y(7.65) - 10, '议题 10 分', 'curveLabel', 'middle', 'KI Score = 10', slant);
      graph += graphText(X(7.6), Y(5.6) + 4, '议题 5 分', 'curveLabel', 'middle', 'KI Score = 5', slant);
      graph += graphText(X(8.8), Y(1.8) + 17, '议题 0 分', 'curveLabel', 'middle', 'KI Score = 0', slant);
    } else {
      for (const m of [0, 5, 10]) {
        const intercept = 2.5 + m / 2;
        graph += line(0, intercept, 10, m, '', 'data-mgmt="' + m + '" stroke="#3c68b5" stroke-width="1.9"');
        const angle = (Math.atan2((intercept - m) * 20.5, 370) * 180) / Math.PI;
        graph += graphText(
          X(6.8),
          Y(intercept + 0.68 * (m - intercept)) + 4,
          '管理 ' + m + ' 分',
          'curveLabel',
          'middle',
          'Mgmt Score = ' + m,
          angle,
        );
      }
      graph += line(0, examples.clean[0].v, 10, examples.clean[2].v, 'focusLine');
    }
    const px = X(mx),
      py = Y(my),
      bx = Math.min(383, Math.max(px, 71)),
      by = py - (risk ? 43 : mx === 0 ? 54 : 36);
    graph += line(mx, 0, mx, my, 'linkMark');
    if (mx > 0) graph += line(0, my, mx, my, 'linkMark');
    if (!risk)
      graph += graphText(
        X(3.05),
        Y(6.305) + 4,
        '管理 7 分',
        'curveLabel hot',
        'middle',
        '',
        (Math.atan2(-20.5, 370) * 180) / Math.PI,
      );
    const mark = '议题 ' + item.v + ' 分';
    graph +=
      '<path class="focusLine" style="stroke-width:1.3" d="M' +
      px +
      ' ' +
      (py - 7) +
      ' L' +
      bx +
      ' ' +
      (by + 22) +
      '"/>' +
      '<rect x="' +
      (bx - 38) +
      '" y="' +
      by +
      '" width="76" height="24" rx="6" fill="#006e65"/>' +
      '<text x="' +
      bx +
      '" y="' +
      (by + 16.5) +
      '" font-size="13" font-weight="620" fill="#fff" text-anchor="middle">' +
      mark +
      '</text>' +
      '<circle class="pt" cx="' +
      px +
      '" cy="' +
      py +
      '" r="5.6"/>';
    const title = risk
      ? '风险类等分线，每条蓝线对应同一议题得分'
      : '机遇类计分，蓝线标出管理得分为 0、5、10 分的情形，绿色为 7 分';
    return diagramFrame(
      title,
      item.label + '，管理得分 ' + item.m + ' 分，议题得分 ' + item.v + ' 分',
      graph,
    );
  }
  // MSCI Exhibit 22. Points share a scale; the maximum for each column is independent.
  function plotGovernance(selected) {
    const Y = (p) => 229 - p * 1.38;
    const colors = ['#2755ae', '#00766b'];
    let graph = graphText(4, 16, '风险点数', 'axisName', 'start', 'Points');
    for (let i = 0; i < 2; i++) {
      const x = 202 + i * 110;
      graph +=
        '<rect x="' +
        x +
        '" y="6" width="11" height="11" rx="2" fill="' +
        colors[i] +
        '"/>' +
        graphText(x + 18, 16, govRows[i].label, 'axisName', 'start', govRows[i].en);
    }
    for (let t = 0; t <= 140; t += 20) {
      graph +=
        '<path class="axisGrid" d="M40 ' + Y(t) + 'H430"/>' + graphText(30, Y(t) + 4, t, 'tick', 'end');
    }
    govRows.forEach((row, i) => {
      const x = 102 + i * 130,
        active = row === selected;
      graph +=
        '<g class="govColumn" data-column="' +
        i +
        '"><title>' +
        row.label +
        '，' +
        row.step +
        '，得分 ' +
        row.v +
        ' 分</title>' +
        '<rect x="' +
        (x - 53) +
        '" y="27" width="106" height="257" fill="transparent"/>' +
        '<rect class="barTrack" x="' +
        (x - 38) +
        '" y="' +
        Y(row.cap) +
        '" width="76" height="' +
        1.38 * row.cap +
        '" fill="#e9eef5" stroke="#c9d4e5"/>';
      graph += graphText(x, Y(row.cap) - 8, '上限 ' + row.cap, 'axisName', 'middle', 'Maximum');
      for (let k = 0; k < 2; k++) {
        if (i !== 2 && i !== k) continue;
        const value = govRows[k].pts,
          base = i === 2 && k === 1 ? govRows[0].pts : 0;
        graph +=
          '<rect x="' +
          (x - 38) +
          '" y="' +
          Y(base + value) +
          '" width="76" height="' +
          1.38 * value +
          '" opacity="' +
          (active ? 1 : 0.87) +
          '" fill="' +
          colors[k] +
          '"/>' +
          '<text x="' +
          x +
          '" y="' +
          (Y(base + value / 2) + 5) +
          '" font-size="14" font-weight="650" fill="#fff" text-anchor="middle">' +
          value +
          '</text>';
      }
      graph +=
        graphText(x, 249, row.label, 'axisName', 'middle', row.en) +
        (active ? '<rect x="' + (x - 36) + '" y="256" width="72" height="25" rx="6" fill="#006e65"/>' : '') +
        '<text x="' +
        x +
        '" y="273.5" font-size="15" font-weight="660" text-anchor="middle" fill="' +
        (active ? 'white' : '#1d375c') +
        '">' +
        row.v +
        ' 分</text></g>';
    });
    return diagramFrame(
      '治理支柱风险点数及得分',
      '企业行为 28.5 点和公司治理 94 点合计 122.5 点，按支柱上限 128 换算为 0.4 分',
      graph,
    );
  }
  for (const [id, items] of Object.entries(examples)) {
    const root = $('#' + id),
      controls = root.querySelector('.presets'),
      figure = root.querySelector('.diagram'),
      out = root.querySelector('output');
    const buttons = items.map((item, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML =
        '<span>' +
        item.label +
        '</span><strong>' +
        (id === 'board' ? '' : '<small>议题</small> ') +
        item.v +
        ' 分</strong>';
      b.setAttribute(
        'aria-label',
        item.label + '，' + (id === 'board' ? '得分' : '议题得分') + item.v + ' 分',
      );
      if (item.en) b.title = item.en;
      b.onclick = () => choose(i);
      b.onkeydown = (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const next =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? items.length - 1
              : (i + items.length + (e.key === 'ArrowLeft' ? -1 : 1)) % items.length;
        buttons[next].focus({ preventScroll: true });
        choose(next);
      };
      controls.appendChild(b);
      return b;
    });
    function choose(i) {
      const item = items[i];
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      out.innerHTML = '<span>' + item.step + '</span><b>' + item.sum + '</b>';
      figure.innerHTML = id === 'board' ? plotGovernance(item) : plotExposure(id === 'carbon', item);
    }
    if (id === 'board')
      figure.onclick = (e) => {
        const group = e.target.closest('[data-column]');
        if (group) choose(+group.dataset.column);
      };
    choose(id === 'carbon' ? 0 : id === 'clean' ? 1 : 2);
  }
}
