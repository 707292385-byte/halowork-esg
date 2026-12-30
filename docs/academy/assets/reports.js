(function () {
'use strict';
if (location.protocol==='file:') {
  const target = new URL('https://esg.haloworkai.com/academy/reports.html');
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target.href);
  return;
}

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
// The homepage link is clickable before its scripts attach the embed parameter.
const embedded = params.get('embed') === '1' || window.parent !== window;
const standalone = new URL(location.href);
standalone.searchParams.delete('embed');
$('standalone-link').href = standalone.href;
if (embedded) {
  document.body.classList.add('embedded');
  for (const a of document.querySelectorAll('a[data-page]')) a.search = '?embed=1';
  window.parent.postMessage({type:'aiesg-community-navigation',page:'reports.html'},'*');
  let lastActivity = 0;
  function notifyActivity() {
    if (Date.now() - lastActivity < 5000) return;
    lastActivity = Date.now();
    window.parent.postMessage({type:'aiesg:community-activity'},'*');
  }
  for (const event of ['pointerdown','keydown','scroll','touchstart']) {
    document.addEventListener(event, notifyActivity, {passive:true,capture:true});
  }
}

const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = n => n.toLocaleString('zh-CN');
const norm = x => String(x || '').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const icon = name => '<svg class="ic" aria-hidden="true"><use href="#'+name+'"/></svg>';
const industryName = name => (name || '待补充').replaceAll('(HS)','');
function sizeLabel(bytes, exact) {
  if (!bytes) return '大小未知';
  return (exact ? '' : '约 ') + (bytes >= 1048576 ? (bytes/1048576).toFixed(1)+' MB' : (bytes/1024).toFixed(0)+' KB');
}
function safeUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' && /(^|\.)(cninfo\.com\.cn|hkexnews\.hk)$/.test(u.hostname)) return u.href;
  } catch (error) { /* Invalid source links are omitted. */ }
  return '';
}
let timer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').hidden = true, 4200);
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
}
$('tools-button').onclick = () => $('download-dialog').showModal();
$('help-button').onclick = () => $('help-dialog').showModal();

function initialize(data) {
  const companies = new Map(data.companies.map(c => [c.id,c]));
  const industryOptions = new Map();
  const industryKeys = new Map();
  function keysFor(ind) {
    if (!industryKeys.has(ind)) {
      const keys = ind[1] ? [] : ['unknown'];
      for (const level of [1,2,3]) {
        if (!ind[level]) continue;
        const path = ind.slice(1,level+1).join(' / ');
        const key = ind[0]+'|'+level+'|'+path;
        keys.push(key);
        industryOptions.set(key, {system:ind[0], level, path:industryName(path), name:industryName(ind[level])});
      }
      industryKeys.set(ind,keys);
    }
    return industryKeys.get(ind);
  }
  for (const c of companies.values()) {
    c.search = norm([c.name,c.full,...c.aliases,...c.codes].join(' '));
    c.industries.forEach(keysFor);
  }
  const byYear = r => String(r.y ?? 'unknown');
  const years = new Set();
  for (const r of data.reports) {
    r.search = norm([r.short,r.code,r.t].join(' ')) + companies.get(r.c).search;
    r.keys = keysFor(r.ind);
    years.add(byYear(r));
  }
  const yearValues = [...years].sort((a,b) => (Number(b)||0) - (Number(a)||0));
  const yearName = year => year === 'unknown' ? '未注明' : year || '全部';
  for (const year of yearValues) $('year').add(new Option(yearName(year),year));
  $('year-choices').innerHTML = ['', ...yearValues.slice(0,6)].map(year =>
    '<button data-year="'+esc(year)+'">'+esc(yearName(year))+' <span></span></button>').join('');
  $('as-of').textContent = '收录至 '+data.to;
  const industries = new Set(params.getAll('industry').filter(k => k==='unknown' || industryOptions.has(k)));
  const selected = new Set();
  const fields = {query:'q',market:'market',year:'year',language:'language',kind:'kind'};
  let page = 1, view = params.get('view') === 'companies' ? 'companies' : 'reports';
  let company = companies.get(params.get('company')), previous = null;
  let filtered = [], visibleCompanies = [], shown = [], debounce;
  let from = '', to = '';
  if (company) view = 'reports';
  for (const [id,key] of Object.entries(fields)) {
    if (params.has(key)) $(id).value = params.get(key);
    if ($(id).selectedIndex === -1) $(id).selectedIndex = 0;
  }
  $('from-date').value = params.get('from') || '';
  $('to-date').value = params.get('to') || '';
  from = $('from-date').value;
  to = $('to-date').value;
  const reportSorts = new Map(Array.from($('sort').options, o => [o.value,o.textContent]));
  const companySorts = new Map([['count','报告最多'],['company','企业名称'],['date-desc','最新发布']]);
  function setSort(key) {
    const choices = view === 'reports' ? reportSorts : companySorts;
    $('sort').replaceChildren(...Array.from(choices, ([v,label])=>new Option(label,v)));
    if (choices.has(key)) $('sort').value = key;
  }
  setSort(params.get('sort'));
  function syncUrl() {
    const url = new URL(location.href);
    const set = (key,value) => value ? url.searchParams.set(key,value) : url.searchParams.delete(key);
    if (embedded) set('embed','1');
    for (const [id,key] of Object.entries(fields)) set(key,$(id).value);
    set('from',from);
    set('to',to);
    set('view',view === 'companies' ? view : '');
    set('sort',$('sort').selectedIndex ? $('sort').value : '');
    set('company',company?.id);
    url.searchParams.delete('industry');
    for (const key of industries) url.searchParams.append('industry',key);
    if (url.href !== location.href) history.replaceState(null,'',url);
    url.searchParams.delete('embed');
    $('standalone-link').href = url.href;
  }

  const sortedIndustries = [...industryOptions].sort(([,a],[,b]) =>
    b.system.localeCompare(a.system,'zh') || a.path.localeCompare(b.path,'zh'));
  function renderIndustries() {
    const level = Number($('industry-level').value), q = norm($('industry-search').value);
    let system = '', html = '';
    function row(key,value,path) {
      return '<label class="industry-option" title="'+esc(path)+'"><input type="checkbox" value="'+esc(key)+'" '+
        (industries.has(key)?'checked':'')+'><span>'+esc(value)+'</span></label>';
    }
    for (const [key,item] of sortedIndustries) {
      if (level !== item.level || !norm(item.system+item.path).includes(q)) continue;
      if (system !== item.system) {
        system = item.system;
        html += '<h3>'+esc(system)+'行业</h3>';
      }
      html += row(key,level === 1 ? item.name : item.path,item.path);
    }
    if ('行业待补充'.includes(q)) html += row('unknown','行业待补充','行业待补充');
    $('industry-list').innerHTML = html || '<p>未找到相关行业</p>';
  }
  function updateYearMenu() {
    const year = $('year');
    const quickYears = new Set([...$('year-choices').children]
      .filter(b => getComputedStyle(b).display !== 'none').map(b => b.dataset.year));
    for (const option of year.options) {
      option.hidden = quickYears.has(option.value);
    }
    year.classList.toggle('other', !quickYears.has(year.value));
  }
  for (const max of [430,600]) matchMedia('(max-width: '+max+'px)').addEventListener('change',updateYearMenu);
  function renderFilters(counts) {
    const current = $('year').value;
    for (const button of $('year-choices').children) {
      const y = button.dataset.year;
      button.setAttribute('aria-pressed',String(y === current));
      button.querySelector('span').textContent = num(counts.get(y) || 0);
    }
    updateYearMenu();
    $('clear-industries').disabled = !industries.size;
    $('filter-count').textContent = industries.size + ['market','kind','language'].filter(id => $(id).value).length + Number(!!(from||to)) || '';
    $('date-button').classList.toggle('applied', !!(from||to));
    let chips = '';
    function chip(id,text) {
      return '<button data-remove="'+esc(id)+'" aria-label="移除'+esc(text)+'">'+esc(text)+icon('close')+'</button>';
    }
    for (const id of ['market','kind','language']) {
      const active = !!$(id).value;
      $(id).classList.toggle('applied',active);
      if (active) chips += '<span class="mobile-chip">'+chip(id,$(id).selectedOptions[0].textContent)+'</span>';
    }
    if (from || to) chips += chip('date','发布于 '+(from||'不限')+' 至 '+(to||'不限'));
    for (const key of industries) chips += chip(key,key==='unknown'?'行业待补充':industryOptions.get(key).path);
    $('chips').innerHTML = chips;
    $('company-context').hidden = !company;
    $('companies-tab').hidden = !!company;
    if (company) {
      $('company-title').textContent = company.name;
      $('company-description').textContent = [company.full,company.codes.join(' · ')].filter(Boolean).join('　');
    }
  }
  function apply(reset = true) {
    clearTimeout(debounce);
    if (reset) { page = 1; selected.clear(); }
    const query = norm($('query').value), market = $('market').value, lang = $('language').value;
    const year = $('year').value, kind = $('kind').value, sort = $('sort').value;
    const matches = keys => !industries.size || keys.some(k=>industries.has(k));
    const counts = new Map(), latest = new Map(), yearCounts = new Map();
    filtered = [];
    for (const r of data.reports) {
      if ((company && r.c !== company.id) || (query && !r.search.includes(query)) ||
          (market && r.m !== market) || (lang && r.l !== lang) || (kind && r.k !== kind) ||
          (from && r.d < from) || (to && r.d > to) || !matches(r.keys)) continue;
      const y = byYear(r);
      yearCounts.set(y,(yearCounts.get(y)||0)+1);
      yearCounts.set('',(yearCounts.get('')||0)+1);
      if (year && y !== year) continue;
      filtered.push(r);
      counts.set(r.c,(counts.get(r.c)||0)+1);
      if (!latest.has(r.c) || r.d > latest.get(r.c)) latest.set(r.c,r.d);
    }
    const needReport = year || lang || kind || from || to;
    visibleCompanies = data.companies.filter(c => (!company || c === company) &&
      (!query || c.search.includes(query) || counts.has(c.id)) &&
      (!market || c.codes.some(code=>code.startsWith(market.toUpperCase()+':'))) &&
      c.industries.some(ind=>matches(keysFor(ind))) && (!needReport || counts.has(c.id))
    ).map(c=>({c,count:counts.get(c.id)||0,latest:latest.get(c.id)||''}));
    if (view === 'reports') {
      filtered.sort((a,b) => {
        switch (sort) {
          case 'date-asc': return a.d.localeCompare(b.d) || a.id.localeCompare(b.id);
          case 'company': return companies.get(a.c).name.localeCompare(companies.get(b.c).name,'zh') || b.d.localeCompare(a.d);
          case 'size-desc': return (b.sz||0)-(a.sz||0) || b.d.localeCompare(a.d);
          case 'year-desc': return (b.y||0)-(a.y||0) || b.d.localeCompare(a.d);
          default: return b.d.localeCompare(a.d) || a.id.localeCompare(b.id);
        }
      });
    } else {
      visibleCompanies.sort((a,b) => (sort === 'count' ? b.count-a.count : sort === 'date-desc' ? b.latest.localeCompare(a.latest) : 0)
        || a.c.name.localeCompare(b.c.name,'zh'));
    }
    renderFilters(yearCounts);
    render();
    syncUrl();
  }
  function action(label, glyph, attrs) {
    return '<button class="icon" title="'+label+'" aria-label="'+label+'" '+attrs+'>'+icon(glyph)+'</button>';
  }
  function companyButton(c) {
    return '<button class="company-name" title="'+esc(c.full||c.name)+'" data-company="'+esc(c.id)+'">'+esc(c.name)+'</button>';
  }
  function reportRow(r) {
    const c = companies.get(r.c), url = safeUrl(r.url), source = safeUrl(r.source);
    const market = r.m==='a'?'A股':'港股';
    const industry = industryName(r.ind[1]);
    const code = r.code.split(';').join(' / ');
    const codes = '<span class="market '+(r.m==='a'?'cn':'hk')+'">'+market+'</span>'+esc(code);
    const attrs = 'target="_blank" rel="noopener noreferrer"';
    const title = url ? '<a class="report-title" href="'+esc(url)+'" '+attrs+' title="'+esc(r.t)+'">'+esc(r.t)+'</a>' : esc(r.t);
    const meta = [r.k, r.l==='en'?'英文':'中文', r.rev?'修订版':'',sizeLabel(r.sz,r.sizeExact)].filter(Boolean).join(' · ');
    const download = url ? action('下载报告','download','data-download="'+esc(r.id)+'"') : '';
    const origin = source ? '<a class="icon" href="'+esc(source)+'" '+attrs+' title="查看披露来源" aria-label="查看披露来源">'+icon('source')+'</a>' : '';
    return '<tr><td class="check-col"><input type="checkbox" class="report-check" data-id="'+esc(r.id)+'" aria-label="选择'+esc(r.t)+'"'+(selected.has(r.id)?' checked':'')+'></td>'+
      '<td class="issuer">'+companyButton(c)+'<span class="sub" title="'+esc(market+' '+code+' · 披露简称 '+r.short)+'">'+codes+'</span></td>'+
      '<td class="document"><div class="file">'+icon('pdf')+'<div>'+title+'<span class="sub">'+esc(meta)+'</span></div></div></td>'+
      '<td class="industry" title="'+esc(industryName(r.ind.join(' / ')))+'">'+esc(industry)+'<span class="sub">'+esc(industryName(r.ind[2]||r.ind[0]))+'</span></td>'+
      '<td class="year'+(r.y?'':' missing')+'">'+esc(r.y||'未注明')+'</td><td class="date">'+esc(r.d)+'</td>'+
      '<td class="actions"><div>'+download+origin+'</div></td></tr>';
  }
  function companyRow({c,count,latest}) {
    const names = c.industries.map(i=>industryName(i[1])).join(' / ');
    const id = esc(c.id);
    return '<tr><td class="issuer">'+companyButton(c)+'<span class="sub" title="'+esc(c.full)+'">'+esc(c.full)+'</span></td>'+
      '<td class="codes" title="'+esc(c.codes.join(' · '))+'">'+esc(c.codes.join(' · '))+'</td>'+
      '<td class="industry" title="'+esc(names)+'">'+esc(names)+'</td><td class="total">'+num(count)+' 份</td>'+
      '<td class="date">'+esc(latest||'—')+'</td><td class="actions"><div>'+
      action('查看企业报告','report','data-company="'+id+'"')+
      action('导出企业报告清单','export','data-company-download="'+id+'"'+(!count?' disabled':''))+'</div></td></tr>';
  }
  function updateSelection() {
    const checked = shown.filter(r=>selected.has(r.id)).length;
    $('select-page').checked = checked > 0 && checked === shown.length;
    $('select-page').indeterminate = checked > 0 && checked < shown.length;
    $('download-selected').parentElement.hidden = !selected.size || view !== 'reports';
    $('download-selected').textContent = '导出所选 ('+num(selected.size)+')';
  }
  function render() {
    const isReports = view === 'reports', items = isReports ? filtered : visibleCompanies;
    const size = Number($('page-size').value), pages = Math.max(1,Math.ceil(items.length/size));
    page = Math.min(page,pages);
    const start = (page-1)*size;
    shown = items.slice(start,start+size);
    $('report-table').hidden = !isReports || !items.length;
    $('company-table').hidden = isReports || !items.length;
    $('report-rows').innerHTML = isReports ? shown.map(reportRow).join('') : '';
    $('company-rows').innerHTML = isReports ? '' : shown.map(companyRow).join('');
    $('empty').hidden = !!items.length;
    $('reports-tab').setAttribute('aria-pressed',String(isReports));
    $('companies-tab').setAttribute('aria-pressed',String(!isReports));
    $('stat-reports').textContent = num(filtered.length);
    $('stat-companies').textContent = num(visibleCompanies.length);
    $('result-count').textContent = num(filtered.length)+' 份报告 · '+num(visibleCompanies.length)+' 家企业';
    $('page-summary').parentElement.hidden = !items.length;
    $('page-summary').textContent = num(start+1)+'–'+num(start+shown.length)+' / '+num(items.length);
    $('page-number').textContent = page+' / '+num(pages);
    $('prev').disabled = page <= 1;
    $('next').disabled = page >= pages;
    $('download-filtered').disabled = !filtered.length;
    $('apply-filter').textContent = '查看 '+num(items.length)+(isReports?' 份报告':' 家企业');
    updateSelection();
  }

  function exportCSV(reports) {
    if (embedded) { toast('请点击右上方“独立打开”，再导出清单。'); return; }
    const rows = [['报告名称','证券简称（披露时）','证券代码','公司全称','市场','行业体系','一级行业','二级行业','三级行业','报告年度','发布日期','报告大小（字节）','大小依据','语言','报告类型','报告链接','来源链接']];
    for (const r of reports) rows.push([r.t,r.short,r.code,companies.get(r.c).full,r.m==='a'?'A股':'港股',...r.ind,r.y??'',r.d,r.sz??'',r.sizeExact?'实际文件':'来源估计',r.l==='zh'?'中文':'英文',r.k,r.url,r.source]);
    const csv = '\ufeff'+rows.map(row => row.map(v => {
      let s = String(v??'');
      if (/^[=+\-@\t\r]/.test(s)) s = "'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    }).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    a.download = 'ESG报告清单_'+new Date().toISOString().slice(0,10)+'.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }

  $('report-layout').addEventListener('click',e=>{
    const button = e.target.closest('button');
    if (!button) return;
    const attr = button.dataset;
    if (attr.company) {
      if (company) { $('company-context').scrollIntoView(); return; }
      previous = {view,page,sort:$('sort').value,q:$('query').value,scroll:window.scrollY};
      company = companies.get(attr.company);
      view = 'reports';
      setSort('date-desc');
      $('query').value = '';
      apply();
      window.scrollTo(0,0);
    } else if (attr.download) {
      const url = safeUrl(shown.find(r => r.id === attr.download)?.url);
      if (!url) { toast('报告链接暂不可用'); return; }
      window.open(url,'_blank','noopener');
      toast('请在原文页面下载或保存报告。');
    } else if (attr.companyDownload) {
      exportCSV(filtered.filter(r=>r.c === attr.companyDownload));
    }
  });
  $('exit-company').onclick = () => {
    company = null;
    view = previous?.view || 'reports';
    page = previous?.page || 1;
    $('query').value = previous?.q || '';
    setSort(previous?.sort);
    selected.clear();
    apply(false);
    window.scrollTo(0,previous?.scroll || 0);
    previous = null;
  };
  $('download-selected').onclick = () => exportCSV(filtered.filter(r=>selected.has(r.id)));
  $('download-filtered').onclick = () => exportCSV(filtered);
  $('select-page').onchange = e => {
    for (const r of shown) e.target.checked ? selected.add(r.id) : selected.delete(r.id);
    for (const box of $('report-rows').querySelectorAll('.report-check')) box.checked = e.target.checked;
    updateSelection();
  };
  $('clear-selected').onclick = () => { selected.clear(); render(); };
  $('report-rows').onchange = e => {
    const box = e.target;
    if (box.matches('.report-check')) {
      box.checked ? selected.add(box.dataset.id) : selected.delete(box.dataset.id);
      updateSelection();
    }
  };
  $('chips').onclick = e => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    const key = b.dataset.remove;
    if (key === 'date') from = to = '';
    else if (industries.delete(key)) renderIndustries();
    else $(key).value = '';
    apply();
  };
  $('industry-list').onchange = e => {
    const box = e.target;
    box.checked ? industries.add(box.value) : industries.delete(box.value);
    apply();
  };
  $('industry-search').oninput = renderIndustries;
  $('industry-level').onchange = () => { renderIndustries(); $('industry-list').scrollTop = 0; };
  $('clear-industries').onclick = () => { industries.clear(); renderIndustries(); apply(); };
  $('year-choices').onclick = e => {
    const b = e.target.closest('[data-year]');
    if (b) { $('year').value = b.dataset.year; apply(); }
  };
  $('query').oninput = () => { clearTimeout(debounce); debounce = setTimeout(apply,160); };
  for (const id of ['market','year','language','kind']) $(id).onchange = () => apply();
  $('sort').onchange = () => { page = 1; apply(false); };
  function go(n) {
    page = n;
    render();
    document.querySelector('.results').scrollIntoView({block:'start'});
  }
  $('page-size').onchange = () => go(1);
  $('prev').onclick = () => go(page-1);
  $('next').onclick = () => go(page+1);
  for (const type of ['reports','companies']) $(type+'-tab').onclick = () => {
    if (view === type) return;
    view = type;
    page = 1;
    setSort();
    apply(false);
  };
  function reset() {
    for (const id of [...Object.keys(fields),'industry-search']) $(id).value = '';
    $('industry-level').value = '1';
    company = previous = null;
    from = to = '';
    industries.clear();
    setSort();
    renderIndustries();
    $('industry-list').scrollTop = 0;
    apply();
  }
  $('reset').onclick = $('empty-reset').onclick = reset;
  $('clear-filter').onclick = () => {
    for (const id of ['market','kind','language','industry-search']) $(id).value = '';
    from = to = '';
    industries.clear();
    renderIndustries();
    apply();
  };
  const drawer = $('filter-dialog');
  $('toggle-filter').onclick = () => {
    $('mobile-fields').append($('fields'),$('sidebar'));
    drawer.showModal();
  };
  drawer.onclose = () => {
    $('filter-slot').append($('fields'));
    $('side-slot').append($('sidebar'));
  };
  $('apply-filter').onclick = () => drawer.close();
  matchMedia('(max-width: 820px)').addEventListener('change',e => {
    if (!e.matches && drawer.open) drawer.close();
  });
  $('date-button').onclick = () => {
    $('from-date').value = from;
    $('to-date').value = to;
    $('date-error').hidden = true;
    $('date-dialog').showModal();
  };
  $('clear-date').onclick = () => {
    $('from-date').value = $('to-date').value = '';
    $('date-error').hidden = true;
  };
  $('apply-date').onclick = () => {
    const a = $('from-date').value, b = $('to-date').value;
    if (a && b && a > b) { $('date-error').hidden = false; return; }
    from = a;
    to = b;
    $('date-dialog').close();
    apply();
  };
  renderIndustries();
  apply();
}

let loading = false;
async function start() {
  if (loading) return;
  loading = true;
  $('retry-load').hidden = true;
  $('load-title').textContent = '正在载入报告';
  $('load-progress').hidden = false;
  $('load-progress').removeAttribute('value');
  $('load-message').textContent = '';
  try {
    const data = await ReportCatalogue.load((done,total)=>{
      $('load-progress').max = total;
      $('load-progress').value = done;
      $('load-message').textContent = Math.round(done/total*100)+'%';
    });
    initialize(data);
    $('load-state').hidden = true;
    $('report-layout').hidden = false;
    document.body.dataset.reportsReady = 'true';
  } catch (error) {
    console.error('报告载入失败',error);
    $('load-progress').hidden = true;
    $('load-title').textContent = '报告暂时未能载入';
    $('load-message').textContent = '请检查网络后重试';
    $('retry-load').hidden = false;
  } finally { loading = false; }
}
$('retry-load').onclick = start;
start();
})();
