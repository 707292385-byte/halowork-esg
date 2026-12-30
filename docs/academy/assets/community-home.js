'use strict';
// Shared homepage for the standalone site and HaloWork's embedded community.
window.HaloCommunityHome = function({embedded, standards, pageHref, reportPageHref, escapeHtml: esc, cardPublisher, readNews}) {
  const el = id => document.getElementById(id);
  const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
  const links=window.HaloLinks;
  function entryControl(id,style,html,title){
    const [section,index]=id.split('-').map(Number);
    const item=groups[section][index];
    const url=section===4 ? pageHref('cases.html',{id:item.number||index+1}) :
      section===5 ? links.activity(item,pageHref) : item.url;
    if(!url)return '';
    return '<a href="'+esc(url)+'"'+links.anchor(url)+' class="'+style+'" data-item="'+esc(id)+'" title="'+esc(title)+'">'+html+'</a>';
  }
  const names = {
    msci:['MSCI','ESG 评级方法论'], csa:['标普全球','CSA 企业可持续发展评估'],
    hkex:['港交所','ESG 报告守则'], mof:['财政部','企业可持续披露准则'],
    ecovadis:['EcoVadis','可持续评级方法学'], guozheng:['国证 ESG','评价体系与指标'],
    gri:['GRI','可持续发展报告标准'], ifrs:['ISSB','IFRS S1 和 S2 准则'],
    sasb:['SASB','行业可持续会计标准'], ashare:['A 股','可持续发展报告指引与指南']
  };
  const aiTitles = {
    'esg-research':'用智能体完成一份可溯源的 ESG 调研报告',
    prompt:'写提示词，如何说清目标、材料和要求？', 'feishu-setup':'连接飞书，让智能体帮你创建应用',
    codex:'用 Codex 处理项目文件与代码', ima:'用腾讯 ima 整理个人知识库', context:'上下文如何影响 AI 的回答？'
  };
  const tools=links.tools(pageHref,reportPageHref);
  const topics=['方法与知识','资讯与动态','方法与工具','AI 入门与实践','优秀案例','交流活动'];
  const showcase = window.HaloShowcase || {cases:[],events:[]};
  const articles = window.AIPracticeData?.articles || [];
  const articleOrder = Object.keys(aiTitles);
  const priority = article => articleOrder.includes(article.id) ? articleOrder.indexOf(article.id) : articleOrder.length;
  const orgAliases = {'中国上市公司协会':'中上协','上海证券交易所':'上交所'};
  const priorityIds = ['msci','csa','hkex','ashare','mof'];
  const summaries = {
    csa:'62 个行业 · 34 项评估准则 · 2026 年行业权重',
    ashare:'沪深北三所 · 21 项议题 · 编制指南',
    hkex:'披露责任 · 34 项关键绩效指标 · 气候披露',
    mof:'基本准则 · 气候准则 · 9 项行业应用指南'
  };
  const ordered = [...priorityIds.map(id=>standards.find(x=>x.id===id)).filter(Boolean),
    ...standards.filter(x=>!priorityIds.includes(x.id))];
  const groups = [
    ordered.map(x=>({...x,kind:x.type,text:summaries[x.id]||x.summary||x.detail,keywords:names[x.id]?.join(' '),url:pageHref('standard.html',{id:x.id})})),
    [],
    tools,
    articles.filter(x=>x.id).sort((a,b)=>priority(a)-priority(b))
      .map(x=>({title:x.title,id:x.id,kind:x.kind,text:x.summary,keywords:aiTitles[x.id],url:pageHref('ai.html',{id:x.id})})),
    showcase.cases.map(x=>({...x,keywords:['优秀披露案例库',x.publisher,orgAliases[x.publisher],x.pillar,x.topic,x.short,x.number&&('案例'+x.number)].join(' ')})),
    showcase.events.map(x=>({...x,keywords:'行业交流 '+(orgAliases[x.host]||'')}))
  ];
  const modal=el('panel'), list=el('body'), terms=el('terms');
  let screen='', origin=null, research=false, loadState='loading';
  const color = {'研究洞察':'#4167ac','国内政策':'#11765f','国际监管':'#9c5321','国际标准':'#674ba5','供应链ESG':'#35628f'};
  const newsTime = x=>x.date?.slice(5,10).replace('-','/')||'';
  const shorter = s=>s.split(/[：，。]/u)[0];
  function newsMessage(){
    if(loadState==='error')return '<p class="load">资讯暂时无法读取 <button data-retry>重新加载</button></p>';
    return '<p class="load">'+(loadState==='loading'?'正在读取资讯…':'暂无相关资讯')+'</p>';
  }
  async function refreshNews() {
    loadState='loading';
    updateNews();
    try{
      groups[1]=links.news(await readNews(),pageHref,cardPublisher);
      loadState='ready';
    }catch(error){
      loadState='error';
      console.warn('无法读取社区资讯',error);
    }
    updateNews();
  }
  function updateNews(){
    const rows=[];
    for(const [i,x] of groups[1].entries()){
      if(research&&!x.insight)continue;
      const short=x.compact||shorter(x.headline);
      const html='<span class="kind" style="--ink:'+(color[x.kind]||'#536278')+'">'+esc(x.kind)+'</span>'+
        '<span class="headline"><span class="wide">'+esc(x.headline)+'</span><span class="short">'+esc(short.length>=9?short:x.headline)+'</span></span>'+
        '<time datetime="'+esc(x.date)+'">'+esc(newsTime(x))+'</time>';
      rows.push(entryControl('1-'+i,'row',html,x.title));
      if(rows.length===5)break;
    }
    el('headlines').innerHTML=rows.join('')||newsMessage();
    if(modal.open && screen==='find'){
      const top=list.scrollTop, item=list.contains(document.activeElement)&&document.activeElement.dataset.item;
      search();
      list.scrollTop=top;
      if(item)list.querySelector('[data-item="'+item+'"]')?.focus({preventScroll:true});
    }
  }
  function covers(mode){
    const ids=mode===0?priorityIds:mode===1?['hkex','ashare','mof','gri','ifrs','sasb']:['msci','csa','ecovadis','guozheng'];
    el('covers').dataset.mode=String(mode);
    el('covers').innerHTML=ids.map((id,index)=>{
      const i=groups[0].findIndex(x=>x.id===id);
      if(i<0)return '';
      const [title,desc]=names[id];
      const art=priorityIds.includes(id)?priorityIds.indexOf(id):index%4;
      return '<a class="cover c'+art+'" href="'+esc(groups[0][i].url)+'">'+coverArt(art,index)+'<strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span></a>';
    }).join('');
  }
  function featured(){
    covers(0);
    el('toolset').innerHTML=tools.map((x,i)=>entryControl('2-'+i,'tool',
      links.tool(x.key)+'<span><span class="tool-prefix">'+esc(x.prefix)+'</span>'+esc(x.label)+'</span>',x.title)
    ).join('');
    el('lessons').innerHTML=groups[3].slice(0,3).map((x,i)=>entryControl('3-'+i,'lesson',
      '<span>'+esc(aiTitles[x.id]||x.title)+'</span>'+icon('chev'),x.title)).join('');
    function entry(id,art,title,meta,status){
      const badge=status?'<span class="registration-status">'+esc(status)+'</span>':'';
      return entryControl(id,'entry',art+'<span class="summary"><b>'+esc(title)+badge+'</b><small>'+esc(meta)+'</small></span>',title);
    }
    el('examples').innerHTML=groups[4].map((x,i)=>({x,i})).sort((a,b)=>Number(!!b.x.featured)-Number(!!a.x.featured))
      .slice(0,4).map(({x,i},position)=>entry('4-'+i,window.HaloBookArt(position),x.short||x.title,x.company+' · '+(x.topic||x.kind))).join('');
    el('events').innerHTML=groups[5].map((x,i)=>({x,i})).sort((a,b)=>Number(!!b.x.featured)-Number(!!a.x.featured))
      .slice(0,2).map(({x,i})=>entry('5-'+i,skyline(x.city==='深圳'),x.short||x.title,
        (x.dateLabel || (x.reviewDate?'发布于 ':'')+x.date.replaceAll('-','.'))+' · '+x.city+' · '+x.kind,x.status)).join('');
    el('all-cases').hidden=!groups[4].length;
    for(const page of ['index','observations','tools','ai','cases','events']){
      el('all-'+page).href=pageHref(page+'.html');
    }
    el('all-events').hidden=!groups[5].length || (groups[5].length===1 && !!groups[5][0].page);
    for(const [id,label] of [['lessons','文章'],['examples','案例'],['events','活动']]){
      if(!el(id).childElementCount)el(id).innerHTML='<p class="load">暂无'+label+'</p>';
    }
  }
  const dateLabel=x=>x.dateLabel || (x.reviewDate?'回顾发布于 ':'')+x.date;
  function metadata(g,x){
    if(g===1)return [x.kind,x.date].filter(Boolean).join(' · ');
    if(g===4)return x.company+' · '+x.kind;
    if(g===5)return x.city+' · '+dateLabel(x);
    return x.kind;
  }
  function result(g,x,i){
    return entryControl(g+'-'+i,'result','<span><small>'+esc(metadata(g,x))+'</small><b>'+esc(x.title)+'</b></span>'+icon('chev'),x.title);
  }
  function search(){
    const words=terms.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let html='';
    groups.forEach((group,g)=>{
      const rows=group.map((x,i)=>{
        const match=[topics[g],x.kind,x.title,x.headline,x.compact,x.text,x.keywords,x.host,x.company,x.industry,x.report,x.year,x.date,x.dateLabel,x.status,x.city,x.source,x.section,x.hint]
          .join(' ').toLowerCase();
        return words.every(word=>match.includes(word))?result(g,x,i):'';
      }).join('');
      if(rows)html+='<h3>'+topics[g]+'</h3>'+rows;
    });
    list.innerHTML=html||'<p class="empty">没有匹配的内容，换个关键词试试。</p>';
    list.scrollTop=0;
  }
  function show(next,restore){
    screen=next;
    el('query').hidden=next!=='find';
    if(next==='find'){
      el('title').textContent='搜索社区内容';
      terms.value=restore?.query||'';
      search();
    }else{
      el('title').textContent='更多入口';
      list.innerHTML='<div class="menu">'+document.querySelector('nav .author').outerHTML+
        document.querySelector('nav .work').outerHTML+'<button data-contact>联系 Xiao〇'+icon('chev')+'</button></div>';
    }
    if(!modal.open){origin=document.activeElement;modal.showModal()}
    list.scrollTop=restore?.scroll||0;
    (next==='find'?terms:el('close')).focus({preventScroll:true});
  }
  function toggle(btn,attr,action){
    for(const node of btn.parentElement.children)node.setAttribute('aria-pressed',String(node===btn));
    action(Number(btn.dataset[attr]));
  }
  const contact=el('contact');
  document.addEventListener('click',event=>{
    const btn=event.target.closest('button');
    if(!btn)return;
    if(btn.dataset.mode!=null)toggle(btn,'mode',covers);
    if(btn.dataset.news!=null)toggle(btn,'news',v=>{research=Boolean(v);updateNews()});
    if(btn.dataset.panel)show(btn.dataset.panel);
    if(btn.id==='find')show('find');
    if(btn.id==='close')modal.close();
    if(btn.hasAttribute('data-contact')){modal.close();contact.showModal()}
    if(btn.hasAttribute('data-close-contact'))contact.close();
    if(btn.hasAttribute('data-retry'))refreshNews();
  });
  // Restore the result and its position on browser Back, without exposing search terms in the URL.
  list.addEventListener('click',event=>{
    const link=event.target.closest('a[data-item]');
    if(link&&screen==='find'&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey)
      history.replaceState({communitySearch:{query:terms.value,scroll:list.scrollTop,item:link.dataset.item}},'');
  });
  window.addEventListener('pageshow',()=>{
    const saved=history.state?.communitySearch;
    if(!saved)return;
    history.replaceState(null,'');
    if(!modal.open)show('find',saved);
  });
  terms.addEventListener('input',search);
  modal.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||event.isComposing||event.defaultPrevented)return;
    event.preventDefault();
    if(!event.repeat)modal.close();
  });
  modal.addEventListener('cancel',event=>{event.preventDefault();modal.close()});
  modal.addEventListener('close',()=>{
    if(modal.open)return;
    screen='';
    origin?.focus({preventScroll:true});
  });
  for(const dialog of [modal,contact]){
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
    });
  }
  document.addEventListener('keydown',event=>{
    if(!document.querySelector('dialog[open]')&&!event.isComposing&&(event.key==='/'||((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'))){
      event.preventDefault();
      show('find');
    }
  });
  document.body.classList.toggle('embedded-home', embedded);
  el('co-reports').href=tools.find(x=>x.key==='reports').url;
  document.querySelector('.author').href=pageHref('profile.html');
  document.querySelector('[data-profile]').href=pageHref('profile.html');
  featured();
  refreshNews();
  function coverArt(j,index){
   const palette=[['#245dec','#7ab3ff'],['#008978','#40ceb0'],['#da6027','#ffb25b'],['#6651c2','#bc99fe'],['#137aa3','#61c8da']][j];
   let lines='';
   for(let i=0;i<=32;i++){
    const t=i/32,S=Math.sin,C=Math.cos,pi=Math.PI;
    let shape='';
    if(j===0)shape='<path d="M '+(2+33*t)+' 138 C '+(54+25*t)+' '+(100-99*t)+' '+(122-32*t)+' '+(143-162*t)+' 198 '+(-8+114*t)+'"/>';
    if(j===1)shape='<path d="M '+(8+76*t)+' 143 C '+(92+8*t)+' '+(83-48*t)+' '+(54+22*t)+' '+(5+28*t)+' '+(110+31*t)+' '+(32+82*t)+' Q '+(152+16*t)+' '+(50+92*t)+' 201 '+(-18+80*t)+'"/>';
    if(j===2){
     let a=t*pi*1.05;
     shape='<ellipse cx="'+(125+24*S(a-1.2))+'" cy="'+(91-20*C(a-1.2))+'" rx="'+(58+8*S(a))+'" ry="'+(17+13*S(a))+'" transform="rotate('+(-71+122*t)+' '+(125+24*S(a-1.2))+' '+(91-20*C(a-1.2))+')"/>';
    }
    if(j===3)shape='<path d="M '+(17+15*t)+' 145 L '+(76+65*t)+' '+(74-62*t)+' L '+(114+54*t)+' '+(93-53*t)+' L 194 '+(20+31*t)+'"/>';
    if(j===4)shape='<path d="M '+(40+t*82)+' 130 Q '+(78+t*125)+' '+(70-146*t)+' 180 '+(50+56*t)+'"/>';
    lines+=shape
   }
   return '<svg class="print" aria-hidden="true" viewBox="0 0 174 124" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="ink'+index+'" x1="0" y1="1" x2=".92" y2=".15"><stop stop-color="'+palette[1]+'" stop-opacity=".16"/><stop offset=".46" stop-color="'+palette[0]+'" stop-opacity=".90"/><stop offset="1" stop-color="'+palette[1]+'"/></linearGradient></defs><g stroke="url(#ink'+index+')" fill="none" stroke-width="'+(j===2?'1.08':'1.21')+'">'+lines+'</g></svg>'
  }
  function skyline(shenzhen){
   const bg=shenzhen?'#e2f5f0':'#e5ecff',mid=shenzhen?'#7fc9b5':'#93b4ec',dark=shenzhen?'#288877':'#4a70bf';
   const art=shenzhen?
    '<circle cx="18" cy="14" r="7" fill="#ffce7a"/><path fill="'+mid+'" d="M0 34 9 29 16 29V21H22V27H28V18H34V30H43V24H52V30H58V15H64V29L72 24V44H0Z"/><path fill="'+dark+'" d="M0 38Q5 30 15 28L10 38H24V23L30 20V36H35L39 11 42 3 45 12 49 36H52V24L57 21V36H62V29H68V38H72V40H0Z"/><path fill="none" stroke="'+mid+'" d="M42 8V39M27 25V38M4 42H34M43 42H69"/>':
    '<circle cx="51" cy="13" r="7" fill="#ffca7a"/><path fill="'+mid+'" d="M0 32H7V26H13V19H19V31H28V25H33V32H40V20H48V30H54V26H58V18H64V32H72V44H0Z"/><path fill="'+dark+'" d="m5 38 5-2V23L8 18H21L18 24V36H25V30H30V36H34V16L47 20 54 36H49L44 27H39V36H58V30H62V25H67V38L72 39H0Z"/><path fill="'+mid+'" d="M38 20 45 23 47 27 38 24Z"/><path stroke="'+mid+'" fill="none" d="M3 41H30M35 41H66M14 21V37M36 19V36"/>';
   return '<svg class="skyline" viewBox="0 0 72 44" aria-hidden="true"><rect width="72" height="44" fill="'+bg+'"/>'+art+'</svg>'
  }
};
