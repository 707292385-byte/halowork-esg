// Reader and deep links use the same article comparison. Preserve all source records.
(() => {
  'use strict';
  const markets = { SSE: '上交所', SZSE: '深交所', BSE: '北交所' };
  function articles(variants) {
    const rows = new Map();
    for (const v of variants) {
      if (!rows.has(v.article)) rows.set(v.article, []);
      rows.get(v.article).push(v);
    }
    return [...rows.values()].map((group) =>
      group
        .slice()
        .sort((a, b) => Object.keys(markets).indexOf(a.exchange) - Object.keys(markets).indexOf(b.exchange)),
    );
  }
  function paragraphs(v) {
    let text = v.content.trim();
    // Two missing separators in the historical extraction, checked against the originals.
    if (v.article === 11) text = text.replace('相关影响风险和机遇的治理', '相关影响、风险和机遇的治理');
    if (v.article === 32) text = text.replace('重点生态功能区生态保护红线', '重点生态功能区、生态保护红线');
    return text
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  function comparable(article, text) {
    let key = text.replace(/\s/g, '');
    // Only the verified editorial variants are equivalent. Never strip numbers, conjunctions or negation.
    if (article === 11) key = key.replace('应当结合下列四个方面', '应当围绕下列四个方面');
    if (article === 32) key = key.replace('退出生产经营活动、相关设施处置', '退出生产经营活动、处置相关设施');
    return key;
  }
  function compare(group) {
    const parts = group.map(paragraphs);
    const n = group[0].article;
    const full = comparable(n, parts[0].join(''));
    if (parts.every((row) => comparable(n, row.join('')) === full)) {
      return { before: parts[0], differences: [], after: [] };
    }
    const common = (offset) =>
      parts.every((row) => comparable(n, row.at(offset)) === comparable(n, parts[0].at(offset)));
    const shortest = Math.min(...parts.map((p) => p.length));
    let start = 0,
      end = 0;
    while (start < shortest && common(start)) start++;
    while (end < shortest - start && common(-end - 1)) end++;
    const variants = new Map();
    group.forEach((v, i) => {
      const text = parts[i].slice(start, parts[i].length - end).join('\n');
      if (!text && parts.every((row) => row.length === start + end)) return;
      const key = comparable(n, text);
      if (!variants.has(key)) variants.set(key, { text, venues: [] });
      variants.get(key).venues.push(v.exchange);
    });
    return {
      before: parts[0].slice(0, start),
      differences: [...variants.values()],
      after: parts[0].slice(parts[0].length - end),
    };
  }
  function excerpt(v) {
    const en = v.officialEnglish?.content?.trim().replace(/\s+/g, ' ') || '';
    return en.match(/^.*?[.!?](?=\s|$)/)?.[0] || en;
  }
  // Highlight only the verified threshold phrases inside the escaped Chinese text.
  function threshold(html) {
    return html.replace(/超过300亿元或占总资产的比重超过50%|占总资产的比重超过50%/, '<mark>$&</mark>');
  }
  function render(group, esc, format) {
    const { before, differences, after } = compare(group);
    const article = group[0].article;
    if (differences.length === 0) return format(before.join('\n\n'), group[0]);
    let result = before.map((p) => format(p, group[0])).join('');
    if (differences.length) {
      const heading =
        article === 46 ? '第 46 条第一款 · 应付账款披露门槛' : '第 ' + article + ' 条 · 交易所差异';
      result +=
        '<div class="venueDelta" role="group" aria-label="' +
        esc(heading) +
        '"><strong>' +
        esc(heading) +
        '</strong>' +
        differences
          .map(({ text, venues }) => {
            const label = venues.map((code) => markets[code] || code).join('、');
            return (
              '<div data-venues="' +
              esc(venues.join(' ')) +
              '"><b>' +
              esc(label) +
              '</b><div>' +
              (text
                ? text
                    .split('\n')
                    .map((p) => {
                      const html = format(
                        p,
                        group.find((v) => v.exchange === venues[0]),
                      );
                      return article === 46 ? threshold(html) : html;
                    })
                    .join('')
                : '本所该条无对应段落') +
              '</div></div>'
            );
          })
          .join('') +
        '</div>';
    }
    return result + after.map((p) => format(p, group[0])).join('');
  }
  function links(group, esc) {
    const pageUrl = (file) => {
      const url = file?.sourceUrl;
      const page = file?.pages?.[0];
      if (!/\.pdf(?:\?|$)/i.test(url) || !Number.isSafeInteger(page) || page < 1) return url;
      return url.split('#')[0] + '#page=' + page;
    };
    return group
      .flatMap((v) => [
        [pageUrl(v), markets[v.exchange]],
        [pageUrl(v.officialEnglish), markets[v.exchange] + '英文'],
      ])
      .filter(([url]) => /^https?:\/\//i.test(url || ''))
      .map(
        ([url, label]) =>
          '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>',
      )
      .join('');
  }
  window.AShareClauses = { articles, compare, render, links, excerpt };
})();
