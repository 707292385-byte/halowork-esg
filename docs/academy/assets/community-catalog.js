'use strict';
window.HaloCatalog = (() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const params=new URLSearchParams(location.search);
  const embedded=params.get('embed')==='1';
  const icons={
    search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
    source:'<path d="M8 16 19 5M8 5h11v11"/>',
    tools:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    basics:'<path d="M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1ZM12 6v14"/>',
    practice:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>'
  };
  const icon = key=>'<svg class="cat-icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';
  function header(){
    document.body.classList.toggle('catalog-embed',embedded);
    document.body.insertAdjacentHTML('afterbegin', `<svg class="catalog-symbols" width="0" height="0" aria-hidden="true"><defs>
<symbol id="report" viewBox="0 0 24 24"><path d="M10 21H5.5A1.5 1.5 0 0 1 4 19.5v-15A1.5 1.5 0 0 1 5.5 3H14l5 5v2M13 3v6h6M8 9h1M8 13h2"/><circle cx="16" cy="16" r="4"/><path d="m19 19 3 3"/></symbol>
<symbol id="house" viewBox="0 0 24 24"><path d="M3 10 12 3l9 7v10H3ZM10 20v-6h4v6"/></symbol>
<symbol id="person" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1.5a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6V21"/></symbol>
<symbol id="desktop" viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v3m-4 0h8"/></symbol>
</defs></svg>
<header class="catalog-header">
  <div class="wrap bar">
    <a href="community.html" class="brand" aria-label="Halo ESG 社区首页" data-page>Hal<img src="assets/halo-ring.svg" alt="o"><span>ESG</span><b>社区</b></a>
    <nav aria-label="社区导航">
      <a href="community.html" id="back-community" data-page class="home"><svg class="ic" aria-hidden="true"><use href="#house"/></svg>返回社区</a>
      <a class="reports" href="reports.html" data-page><svg class="ic" aria-hidden="true"><use href="#report"/></svg>报告查询</a>
      <a href="profile.html" class="author" data-page><svg class="ic" aria-hidden="true"><use href="#person"/></svg>关于 Xiao〇</a>
      <a href="https://haloworkai.com/" target="_blank" rel="noopener" class="work"><svg class="ic" aria-hidden="true"><use href="#desktop"/></svg>HaloWork 工作台</a>
    </nav>
  </div>
</header>`);
    if(embedded)for(const a of document.querySelectorAll('.catalog-header [data-page]')){
      const url=new URL(a.href);url.searchParams.set('embed','1');a.href=url.href;
    }
  }
  header();
  const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  function failed(root){
    root.innerHTML='<div class="catalog-empty" role="alert">内容暂时无法加载 <button type="button">重新加载</button></div>';
    root.querySelector('button').onclick=()=>location.reload();
  }
  function directory(root,{title,type,placeholder,items,categories=[],size=0,render,initial='all'}){
    root.classList.add('catalog','catalog-'+type);
    const tabs=[['all','全部'],...categories];
    const requested=params.get('category')||initial;
    let category=tabs.some(([key])=>key===requested)?requested:'all';
    let page=Math.max(1,parseInt(params.get('page'),10)||1);
    const field=type==='ai'?'ai-search':'catalog-search';
    root.innerHTML='<div class="catalog-heading"><h1>'+esc(title)+'</h1>'+
      (placeholder?'<label class="catalog-search">'+icon('search')+'<input type="search" aria-label="'+esc(placeholder)+'" placeholder="'+esc(placeholder)+'" id="'+field+'"></label>':'')+'</div>'+
      (categories.length?'<div class="catalog-bar"><div class="catalog-tabs" role="group" aria-label="分类">'+tabs.map(([key,name])=>'<button type="button" data-category="'+esc(key)+'"'+(type==='knowledge'?' data-knowledge-filter="'+esc(key)+'"':'')+'>'+esc(name)+'</button>').join('')+'</div><span class="catalog-count" role="status"></span></div>':'')+
      '<div class="catalog-results"></div><nav class="catalog-pagination" aria-label="分页" hidden></nav>';
    const input=root.querySelector('input'),list=root.querySelector('.catalog-results'),pages=root.querySelector('.catalog-pagination');
    if(input)input.value=params.get('q')||'';
    function refresh(save,move=false){
      const query=input?.value.trim()||'';
      const words=query.split(/\s+/).filter(Boolean).map(norm);
      const found=items.filter(item=>(category==='all'||item.category===category)&&words.every(word=>item.find.includes(word)));
      const total=size?Math.ceil(found.length/size):1;
      page=Math.max(1,Math.min(page,total));
      if(save){
        const url=new URL(location.href);
        for(const [key,value] of Object.entries({category:category===initial?'':category,q:query,page:page>1?page:''})){
          if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
        }
        history.replaceState(history.state,'',url);
      }
      for(const tab of root.querySelectorAll('[data-category]'))tab.setAttribute('aria-pressed',String(tab.dataset.category===category));
      const count=root.querySelector('.catalog-count');
      if(count)count.textContent='共 '+found.length+(type==='knowledge'?' 项':type==='ai'?' 篇':' 条');
      const rows=size?found.slice((page-1)*size,page*size):found;
      list.innerHTML=rows.length?rows.map(item=>render(item,{category,query})).join(''):
        '<div class="catalog-empty" role="status">'+(query?'没有匹配的内容 <button type="button" data-clear>清空搜索</button>':'空空如也')+'</div>';
      pages.hidden=total<=1;
      if(total>1){
        const indexes=[...new Set([1,page-1,page,page+1,total].filter(i=>i>=1&&i<=total))].sort((a,b)=>a-b);
        const btn=(n,html,label)=>'<button type="button" data-page="'+n+'" aria-label="'+label+'"'+(n===page?' aria-current="page"':'')+(n<1||n>total?' disabled':'')+'>'+html+'</button>';
        pages.innerHTML=btn(page-1,icon('prev'),'上一页')+indexes.map((n,i)=>(i&&n-indexes[i-1]>1?'<span>…</span>':'')+btn(n,n,'第 '+n+' 页')).join('')+btn(page+1,icon('next'),'下一页');
      }
      if(move){
        list.querySelector('a')?.focus({preventScroll:true});
        root.scrollIntoView({block:'start'});
      }
    }
    input?.addEventListener('input',()=>{page=1;refresh(true)});
    root.addEventListener('click',event=>{
      const btn=event.target.closest('button');if(!btn)return;
      if(btn.dataset.category){category=btn.dataset.category;page=1;refresh(true)}
      if(btn.dataset.page){page=Number(btn.dataset.page);refresh(true,true)}
      if(btn.hasAttribute('data-clear')){input.value='';page=1;refresh(true);input.focus()}
    });
    refresh(false);
    if(!performance.getEntriesByType('navigation').some(n=>n.type==='back_forward'))return;
    const saved=history.state?.directoryY;
    if(Number.isFinite(saved))scrollTo(0,saved);
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('.catalog-results a')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey)
      history.replaceState({...history.state,directoryY:scrollY},'');
  });
  const knowledgeLabels={rating:'评级方法',disclosure:'披露规则',assessment:'可持续评估',target:'目标设定',accounting:'核算方法',assurance:'鉴证审核',guidance:'行为准则',supply:'供应链法规'};
  function knowledge(root,standards,categoryOf,href,leading={}){
    const items=standards.map(x=>{
      const category=categoryOf(x.id),feature=leading[x.id];
      return {...x,category,feature,find:norm([x.title,x.titleEn,x.issuer,x.description,knowledgeLabels[category],x.id].join(' '))};
    });
    const rank=x=>Object.hasOwn(leading,x.id)?Object.keys(leading).indexOf(x.id):99;
    items.sort((a,b)=>rank(a)-rank(b));
    directory(root,{type:'knowledge',title:'方法与知识',placeholder:'搜索标准、评级方法或发布机构',
      categories:Object.entries(knowledgeLabels),items,render:x=>{
        const caption=x.feature?x.feature[0]+' · '+x.feature[1]:x.title;
        const summary=x.feature?x.feature[2]:x.description;
        return '<a class="catalog-card knowledge-card" data-knowledge-category="'+x.category+'" href="'+esc(href('standard.html',{id:x.id}))+'">'+
          '<span class="catalog-tag">'+esc(knowledgeLabels[x.category])+'</span><h2>'+esc(caption)+'</h2><p>'+esc(summary)+'</p></a>';
      }});
  }
  function tools(root,items){
    directory(root,{type:'tools',title:'方法与工具',items,render:x=>
      '<a class="catalog-card catalog-tool" href="'+esc(x.url)+'">'+window.HaloLinks.tool(x.key)+
      '<h2>'+esc(x.title)+'</h2><p>'+esc(x.kind)+'</p></a>'});
  }
  function news(root,rows,insights){
    function articleLink(item){
      if(item.insight)return item.url;
      const url=new URL(item.url,location.href);
      for(const [key,value] of new URLSearchParams(location.search)){
        if(['category','q','page'].includes(key))url.searchParams.set(key,value);
      }
      return url.href;
    }
    const kinds=new Set(rows.filter(x=>!x.insight).map(x=>x.kind));
    const ordered=new Set(['国内政策','监管动态','国际监管','国际标准','市场动态','供应链ESG',...kinds]);
    const categories=[...ordered].filter(x=>kinds.has(x)).map(x=>[x,x]);
    const items=rows.map(x=>({...x,category:x.insight?'insights':x.kind,find:norm([x.title,x.headline,x.source,x.text,x.kind,x.category].join(' '))}));
    directory(root,{type:'news',title:'资讯与动态',placeholder:'搜索资讯、研究报告或发布机构',size:12,
      categories:[...categories,['insights','研究洞察']],items,initial:insights?'insights':'all',
      render:x=>'<a class="catalog-row" data-kind="'+esc(x.kind)+'" href="'+esc(articleLink(x))+'"'+window.HaloLinks.anchor(x.url)+'>'+
        '<span class="catalog-tag">'+esc(x.kind)+'</span><div><h2>'+esc(x.title)+(x.insight?icon('source'):'')+'</h2>'+
        (x.source?'<p>'+esc(x.source)+'</p>':'')+'</div><time datetime="'+esc(x.date)+'">'+esc(x.date)+'</time></a>'});
  }
  function ai(root,data,href){
    const categories=data.categories.map(c=>[c.id,c.name]);
    const items=data.articles.filter(x=>x.id).map(x=>({...x,find:norm([x.title,x.mark,x.kind,x.series,x.summary,x.platform,...x.tags].join(' '))}));
    directory(root,{type:'ai',title:'AI 入门与实践',placeholder:'搜索文章、工具或系列',items,categories,
      render:(x,{category,query})=>{
        const target=href({category:category==='all'?'':category,q:query,id:x.id});
        const name=categories.find(([key])=>key===x.category)?.[1]||x.kind;
        return '<a href="'+esc(target)+'" class="catalog-card ai-entry-card" data-type="'+esc(x.category)+'">'+
          '<span class="catalog-tag">'+icon(x.category)+esc(name)+'</span><h2>'+esc(x.title)+'</h2><p>'+esc(x.summary)+'</p>'+
          (x.series?'<small>'+esc(x.series)+'</small>':'')+'</a>';
      }});
  }
  function events(root,events,href){
    directory(root,{type:'events',title:'交流活动',items:events.filter(x=>window.HaloLinks.activity(x,href)),
      render:x=>{
        const url=window.HaloLinks.activity(x,href);
        return '<a class="catalog-card" href="'+esc(url)+'"'+window.HaloLinks.anchor(url)+'><span class="catalog-tag">'+esc(x.status||x.kind)+'</span><h2>'+esc(x.title)+'</h2><p>'+esc(x.dateLabel||x.date)+' · '+esc(x.city)+'</p></a>';
      }});
  }
  return {knowledge,tools,news,events,ai,failed};
})();
