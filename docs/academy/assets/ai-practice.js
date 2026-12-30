(function () {
  'use strict';
  const data = window.AIPracticeData;
  const root = document.getElementById('ai-page');
  if (!data || !root) return;
  const params = new URLSearchParams(location.search);
  const embedded = params.get('embed') === '1';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const validCategories = new Set(data.categories.map(c => c.id));
  let category = validCategories.has(params.get('category')) ? params.get('category') : 'all';
  let query = params.get('q') || '';
  const seriesState = {};
  function href(values = {}, page = 'ai.html') {
    const p = new URLSearchParams();
    if (embedded) p.set('embed', '1');
    Object.entries(values).forEach(([k,v]) => {if(v) p.set(k,v);});
    return page + (p.size ? '?' + p : '');
  }
  function listValues() { return {category: category === 'all' ? '' : category, q: query}; }
  function notify() {
    if(embedded && window.parent !== window) window.parent.postMessage({type:'aiesg-community-navigation',page:'ai.html'}, '*');
  }
  let lastActivity = 0;
  ['pointerdown','keydown','scroll','touchstart'].forEach(name => document.addEventListener(name, () => {
    const now = Date.now();
    if (embedded && window.parent !== window && now-lastActivity > 5000) {
      lastActivity = now;
      window.parent.postMessage({type:'aiesg:community-activity'}, '*');
    }
  }, {passive:true,capture:true}));
  function references(a) {
    if (Array.isArray(a.links)) return a.links;
    return a.source ? [{label:a.sourceName || '官方入口',url:a.source}] : [];
  }
  function paneBody(a) {
    const refs=references(a);
    const source = refs.length ? '<section class="ai-source"><h2>参考与官方入口</h2><div class="ai-source-actions">'+refs.map((ref,index)=>'<a class="'+(index===0?'is-primary':'')+'" href="'+esc(ref.url)+'" target="_blank" rel="noopener noreferrer">'+esc(ref.label)+'</a>').join('')+'</div></section>' : '';
    return '<div class="ai-series-pane-head"><h3>'+esc(a.title)+'</h3><p>'+esc(a.summary)+'</p></div>'
      + a.sections.map(block).join('') + source;
  }
  function seriesNav(list, selected) {
    return '<nav class="ai-series-nav" aria-label="'+esc(list[0].series)+' 目录"><strong>'+esc(list[0].series)+'</strong>'+list.map(a=>'<button type="button" data-series-tab data-series="'+esc(list[0].series)+'" data-article="'+esc(a.id)+'" aria-current="'+(a.id===selected.id)+'"><span>'+esc(a.mark||'')+'</span>'+esc(a.cardTitle||a.title)+'</button>').join('')+'</nav>';
  }
  function renderSeries(seriesId) {
    const list = data.articles.filter(a=>a.seriesId===seriesId);
    if(!list.length) {
      document.title = '内容未找到｜AI入门与实践';
      root.innerHTML='<div class="ai-shell"><section class="ai-empty"><h1>这个系列暂时无法找到</h1><p>链接可能已变更，请返回列表继续浏览。</p><a href="'+href(listValues())+'">返回文章列表</a></section>' + '</div>';
      return;
    }
    const seriesName = list[0].series;
    if (!seriesState[seriesName] || !list.some(a=>a.id===seriesState[seriesName])) seriesState[seriesName]=list[0].id;
    const selected = list.find(a=>a.id===seriesState[seriesName]);
    document.title = seriesName+'｜AI入门与实践';
    root.innerHTML='<div class="ai-shell"><a class="ai-back" href="'+href(listValues())+'">返回 AI 入门与实践</a>'
      +'<section class="ai-series-view" aria-label="'+esc(seriesName)+'"><header class="ai-series-view-head"><span class="ai-eyebrow">实操系列</span><h1>'+esc(seriesName)+'</h1><p>共 '+list.length+' 篇</p></header>'
      +'<div class="ai-series ai-series--page">'+seriesNav(list, selected)+'<div class="ai-series-pane">'+paneBody(selected)+'</div></div></section>'
       + '</div>';
  }
  function block(s) {
    const cards=s.cards?'<div class="ai-scenario-grid">'+s.cards.map(card=>'<article><h3>'+esc(card.title)+'</h3><p>'+esc(card.text)+'</p></article>').join('')+'</div>':'';
    const actions=s.actions?'<div class="ai-section-actions">'+s.actions.map(action=>'<a href="'+esc(action.url)+'" target="_blank" rel="noopener noreferrer">'+esc(action.label)+'</a>').join('')+'</div>':'';
    const contact=s.contactQr?'<div class="ai-contact-qr"><button type="button" data-contact-qr aria-expanded="false">'+esc(s.contactQr.label)+'</button><div class="ai-contact-popover" role="tooltip"><div class="ai-contact-qr-frame"><img src="'+esc(s.contactQr.image)+'" alt="'+esc(s.contactQr.alt)+'"></div><strong>'+esc(s.contactQr.caption)+'</strong><small>咨询注册、套餐选择与会员开通</small></div></div>':'';
    const figure=s.image?'<figure class="ai-knowledge-code"><img src="'+esc(s.image.src)+'" alt="'+esc(s.image.alt)+'"><figcaption>'+esc(s.image.caption)+'</figcaption></figure>':'';
    const tree=s.tree?'<div class="ai-tree">'+'<p class="ai-tree-root"><code>'+esc(s.tree.root)+'</code><span>'+esc(s.tree.caption||'')+'</span></p>'
      +'<ol class="ai-tree-list">'+s.tree.nodes.map(node=>'<li><div class="ai-tree-head"><span class="ai-tree-kind'+(node.kind==='dir'?' is-dir':'')+'">'+(node.kind==='dir'?'文件夹':'文件')+'</span><code>'+esc(node.name)+'</code>'+(node.must?'<em>必备</em>':'')+'</div><div class="ai-tree-meta"><p><span>内容</span>'+esc(node.content)+'</p><p><span>作用</span>'+esc(node.role)+'</p></div></li>').join('')+'</ol>'
      +(s.tree.note?'<p class="ai-tree-note">'+esc(s.tree.note)+'</p>':'')+'</div>':'';
    return '<section>'+(s.heading?'<h2>'+esc(s.heading)+'</h2>':'')+(s.text?'<p>'+esc(s.text)+'</p>':'')+cards+(s.steps?'<ol>'+s.steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>':'')+actions+contact+figure+tree+(s.prompt?'<div class="ai-prompt"><pre>'+esc(s.prompt)+'</pre><button type="button" data-copy>复制提示词</button><span role="status" aria-live="polite"></span></div>':'')+'</section>';
  }
  function renderDetail(id) {
    const a = data.articles.find(item=>item.id===id || (Array.isArray(item.aliases) && item.aliases.includes(id)));
    if(!a) {
      document.title = '内容未找到｜AI入门与实践';
      root.innerHTML='<div class="ai-shell"><section class="ai-empty"><h1>这篇内容暂时无法找到</h1><p>链接可能已变更，请返回列表继续浏览。</p><a href="'+href(listValues())+'">返回文章列表</a></section>' + '</div>';
      return;
    }
    const cat=data.categories.find(c=>c.id===a.category);
    document.title=a.title+'｜AI入门与实践';
    const related=data.articles.filter(item=>item.id!==a.id&&item.tags.some(t=>a.tags.includes(t))).slice(0,3);
    const refs=references(a);
    const seriesMeta = a.seriesId ? '<a href="'+href({...listValues(),series:a.seriesId})+'">'+esc(a.series)+'</a>' : '<span>'+esc(a.series || a.kind)+'</span>';
    root.innerHTML='<div class="ai-shell"><a class="ai-back" href="'+href(listValues())+'">返回 AI 入门与实践</a><article class="ai-article ai-article--'+esc(a.category)+'"><header><div class="ai-card-meta"><a href="'+href({category:a.category})+'">'+esc(cat.name)+'</a>'+seriesMeta+'</div><h1>'+esc(a.title)+'</h1><p class="ai-summary">'+esc(a.summary)+'</p></header>'+a.sections.map(block).join('')+(refs.length?'<section class="ai-source"><h2>参考与官方入口</h2><div class="ai-source-actions">'+refs.map((ref,index)=>'<a class="'+(index===0?'is-primary':'')+'" href="'+esc(ref.url)+'" target="_blank" rel="noopener noreferrer">'+esc(ref.label)+'</a>').join('')+'</div></section>':'')+'</article>'+(related.length?'<section class="ai-related ai-related--'+esc(a.category)+'"><h2>继续阅读</h2>'+related.map(r=>'<a href="'+href({...listValues(),id:r.id})+'">'+esc(r.title)+' →</a>').join('')+'</section>':'') + '</div>';
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('.ai-contact-qr'))return;
    root.querySelectorAll('[data-contact-qr][aria-expanded="true"]').forEach(button=>button.setAttribute('aria-expanded','false'));
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    root.querySelectorAll('[data-contact-qr][aria-expanded="true"]').forEach(button=>button.setAttribute('aria-expanded','false'));
  });
  root.addEventListener('click',async e => {
    const seriesTab=e.target.closest('[data-series-tab]');
    if(seriesTab) {
      const seriesName=seriesTab.dataset.series;
      const article=data.articles.find(x=>x.id===seriesTab.dataset.article);
      if(!article||article.series!==seriesName)return;
      seriesState[seriesName]=article.id;
      const view=seriesTab.closest('.ai-series');
      view.querySelectorAll('[data-series-tab]').forEach(b=>b.setAttribute('aria-current',String(b===seriesTab)));
      const pane=view.querySelector('.ai-series-pane');
      if(pane) pane.innerHTML=paneBody(article);
      return;
    }
    const contactQr=e.target.closest('[data-contact-qr]');
    if(contactQr){
      const expanded=contactQr.getAttribute('aria-expanded')==='true';
      root.querySelectorAll('[data-contact-qr][aria-expanded="true"]').forEach(button=>button.setAttribute('aria-expanded','false'));
      contactQr.setAttribute('aria-expanded',String(!expanded));return;
    }
    const copy=e.target.closest('[data-copy]');
    if(copy){
      const status=copy.parentElement.querySelector('[role=status]');
      try{await navigator.clipboard.writeText(copy.parentElement.querySelector('pre').textContent);status.textContent='已复制';}catch{status.textContent='请选中上方文字手动复制';}
    }
  });
  window.addEventListener('popstate',()=>location.reload());
  if(params.has('id'))renderDetail(params.get('id'));else if(params.get('series'))renderSeries(params.get('series'));else window.HaloCatalog.ai(root,data,href);
  notify();
})();
