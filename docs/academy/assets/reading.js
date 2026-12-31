// Cite a verified file page, never a printed footer or a guessed page in another edition.
window.AcademyReading = (() => {
  'use strict';
  function link(url, page, source, search = '', label = '原文') {
    if (!/^https:\/\//i.test(url || '')) return '';
    const target = new URL(url);
    const isPage = Number.isSafeInteger(page) && page > 0;
    if (isPage) {
      target.hash = 'page=' + page + (search ? '&search=' + encodeURIComponent(search) : '');
    } else if (page !== null || !target.hash) return '';
    const a = document.createElement('a');
    a.className = 'note';
    a.href = target.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = label;
    a.dataset.source = source;
    a.setAttribute('aria-label', [label, source, isPage ? 'PDF 第 ' + page + ' 页' : '', '新窗口打开'].filter(Boolean).join('，'));
    return a.outerHTML;
  }

  // Main Board and GEM have different pagination in the Chinese editions.
  const appendix = 'https://cn-rules.hkex.com.hk/sites/default/files/net_file_store/HKEXCN_SC_10553_VER38253.pdf';
  const guidance = 'https://www.hkex.com.hk/-/media/HKEX-Market/Listing/Rules-and-Guidance/Environmental-Social-and-Governance/Exchanges-guidance-materials-on-ESG/';
  const clauses = [0, 1,1,2,2,2,2,2,3,3,3,3,4,5,5,5,13,13,13,14,15,17,17,18,18,18,20,21,22,22,24,24,24,24,24,25,25,25,26,26,26,27];
  const aspects = { A1:6, A2:7, A3:7, B1:8, B2:8, B3:9, B4:9, B5:10, B6:11, B7:12, B8:12 };
  const indicators = {
    A1:[0,1,2,8,9,9,10], A2:[0,10,12,12,13,14], A3:[0,14],
    B1:[0,1,2], B2:[0,2,3,4], B3:[0,4,5], B4:[0,6,6], B5:[0,7,8,8,9],
    B6:[0,9,10,10,11,11], B7:[0,11,12,13], B8:[0,13,13],
  };
  function hkex(source = '', label) {
    if (/^GEM 附录 C2 · 第 16 段/.test(source))
      return link(appendix.replace('10553_VER38253', '8299_VER38252'), 11, source, '', label);
    const kpi = source.match(/([AB][1-8])(?:\.(\d))?/);
    if (/^(?:《环境、社会及管治汇报指南》)?附录[二三]/.test(source) && kpi) {
      const file = kpi[1][0] === 'A' ? 'app2_envirokpis_c.pdf' : 'app3_socialkpis_c.pdf';
      return link(guidance + file, indicators[kpi[1]]?.[kpi[2]], source, kpi[0], label);
    }
    if (!/附录\s*C2/.test(source)) return '';
    const clause = source.match(/第\s*(\d+)/)?.[1];
    const page = kpi ? aspects[kpi[1]] : /第\s*25\s*段附注/.test(source) ? 19 : clauses[clause];
    return link(appendix, page, source, kpi?.[2] ? kpi[0] : '', label);
  }

  // SSE and SZSE publish separate English translations. BSE uses the current Chinese text.
  const rules = {
    SSE: ['https://english.sse.com.cn/start/sserules/stocks/listing/c/10753175/files/7e4ff1b670c9477784d7e2c765f074e9.pdf',
      [0,2,2,2,2,3,3,4,4,4,4,4,5,6,6,6,7,7,8,8,8,8,8,9,9,9,10,10,10,10,11,11,12,12,12,13,13,13,14,14,14,14,14,15,16,16,16,16,17,17,17,18,18,18,19,19,19,19,20,20,23,23,23,23]],
    SZSE: ['https://www.szse.cn/English/rules/siteRule/P020240412667555851701.pdf',
      [0,1,1,1,2,2,2,3,3,3,3,4,4,5,5,6,6,7,7,7,7,8,8,8,8,9,9,9,9,10,10,11,11,11,12,12,12,12,13,13,13,14,14,14,15,15,15,16,16,17,17,17,17,18,18,18,18,19,19,19,22,22,22,22]],
    BSE: ['https://www.bse.cn/uploads/6/file/public/202504/20250428110517_i0wq3no0b8.pdf',
      [0,1,1,1,2,2,3,3,4,4,4,5,5,6,6,7,8,9,9,9,10,10,10,11,11,11,12,12,12,13,13,14,14,15,16,16,16,16,17,17,18,18,18,19,19,20,20,20,21,22,22,23,23,23,23,24,24,25,25,25,30,30,30]],
  };
  function law(code, number, label) {
    const rule = rules[code];
    if (!rule?.[1][number]) return '';
    const en = code !== 'BSE';
    return link(rule[0], rule[1][number], (en ? '英文版' : '中文版') + '第 ' + number + ' 条', en ? 'Article ' + number : '', label || (en ? '英文原文' : '原文'));
  }
  function detail(data, label) {
    if (typeof data.source !== 'string' || data.related?.text) return '';
    const match = data.source.match(/^(?:上交所|上海证券交易所)指引第14号\s*·\s*第([一二三四五六七八九十]+)条/);
    if (!match) return hkex(data.source, label);
    const [a, b] = match[1].split('十').map((x) => '零一二三四五六七八九'.indexOf(x));
    return law('SSE', b === undefined ? a : (a || 1) * 10 + b);
  }
  return Object.freeze({ link, hkex, law, detail });
})();
