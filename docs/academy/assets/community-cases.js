'use strict';

// The community link can be followed before the homepage adds its workbench flag.
if(window.parent!==window && !new URLSearchParams(location.search).has('embed')){
  const url=new URL(location.href);
  url.searchParams.set('embed','1');
  history.replaceState(history.state,'',url.href);
}

window.HaloCases = function({embedded, pageHref, reportPageHref, escapeHtml: esc}) {
  const el = id => document.getElementById(id);
  const cases = window.HaloShowcase.cases;
  const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
  const caseUrl = n => pageHref('cases.html', n ? {id:n} : {});
  const home = pageHref('community.html');
  el('brand').href=home;
  el('return-home').href=home+'#co-cases';
  el('co-reports').href=reportPageHref();
  document.querySelector('.author').href=pageHref('profile.html');
  document.body.classList.toggle('inside-workbench', embedded);
  const id = new URLSearchParams(location.search).get('id');
  const itemNo = (x,i) => x.number || i+1;
  const current = cases.findIndex((x,i)=>String(itemNo(x,i))===id);
  const params = new URLSearchParams(location.hash.slice(1));
  const groups = ['',...new Set(cases.map(x=>x.pillar).filter(Boolean))];

  const topics=['',...new Set(cases.map(x=>x.kind).filter(Boolean))];
  const searchText=cases.map((x,i)=>[x.company,x.title,x.industry,x.kind,x.topic,x.short,x.pillar,x.text,x.hint,x.publisher,x.report,x.year,'案例'+itemNo(x,i)].join(' ').toLowerCase());

  function matchingCases({group,topic,q}){
    const words=(q||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
    return cases.filter((x,i)=>(!group||x.pillar===group)&&(!topic||x.kind===topic)&&words.every(w=>searchText[i].includes(w)));
  }

  function directory(){
    el('directory').hidden=false;
    const tabs=el('case-tabs'), list=el('case-list'), terms=el('terms');
    const choices=el('case-topics');
    const saved=history.state || Object.fromEntries(params);
    let group=groups.includes(saved.group)?saved.group:'';
    let topic=cases.some(x=>x.kind===saved.topic&&(!group||x.pillar===group))?saved.topic||'':'';
    terms.value=saved.q || '';
    const results=cases.map((x,i)=>{
      const card=document.createElement('a');
      card.className='case-entry';
      card.href=caseUrl(itemNo(x,i));
      card.id='entry-'+itemNo(x,i);
      card.innerHTML=window.HaloBookArt(i%4)+'<div><h2>'+esc(x.title)+'</h2><small>'+
        esc([x.company,x.kind].join(' · '))+'</small><p>'+esc(x.text.split('\n')[0])+'</p></div>';
      list.append(card);
      return {x,card};
    });
    function filter(){
      const matches=matchingCases({group,q:terms.value});
      for(const {card,x} of results){
        card.hidden=!matches.includes(x)||!!(topic && x.kind!==topic);
      }
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.pillar===group));
      for(const b of choices.children){
        const key=b.dataset.topic;
        b.setAttribute('aria-pressed',String(key===topic));
        if(!key)continue;
        b.hidden=!!group&&!cases.some(x=>x.pillar===group&&x.kind===key);
        b.querySelector('span').textContent=matches.filter(x=>x.kind===key).length;
      }
      el('no-match').hidden=results.some(r=>!r.card.hidden);
    }
    function update(){
      filter();
      const hash=new URLSearchParams();
      if(group)hash.set('group',group);
      if(topic)hash.set('topic',topic);
      if(terms.value)hash.set('q',terms.value);
      history.replaceState(null,'',location.pathname+location.search+(hash.size?'#'+hash:''));
    }
    for(const g of groups){
      const b=document.createElement('button');
      b.textContent=(g||'全部')+' '+cases.filter(x=>!g||x.pillar===g).length;
      b.dataset.pillar=g;
      b.onclick=()=>{group=g;topic='';update()};
      tabs.append(b);
    }
    for(const key of topics){
      const b=document.createElement('button');
      b.dataset.topic=key;
      b.textContent=key||'全部议题';
      if(key)b.append(document.createElement('span'));
      b.onclick=()=>{topic=key;update()};
      choices.append(b);
    }
    terms.addEventListener('input',update);
    filter();
    // Keep search text in the fragment, including in storage-isolated workbench frames.
    list.addEventListener('click',event=>{
      const card=event.target.closest('a');
      if(!card||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const state={q:terms.value,group,topic,entry:card.id,y:Math.round(window.scrollY)};
      history.replaceState(state,'');
      card.hash=new URLSearchParams(state).toString();
    });
    const selected=results.find(r=>r.card.id===saved.entry)?.card;
    if(selected&&!selected.hidden){
      selected.focus({preventScroll:true});
      window.scrollTo(0,Number(saved.y)||0);
      if(selected.getBoundingClientRect().top>=innerHeight||selected.getBoundingClientRect().bottom<0)
        selected.scrollIntoView({block:'center'});
    }
  }

  function article(x){
    const back=el('return-list');
    back.hidden=false;
    const prior=history.state?.prior || (params.has('entry')?params.toString():'');
    if(prior){
      back.textContent='返回列表';
      if(params.has('entry'))history.replaceState({prior},'',location.pathname+location.search);
    }
    back.href=caseUrl()+(prior?'#'+prior:'');
    el('reader-top').hidden=false;
    if(!x){
      el('missing').hidden=false;
      el('missing').querySelector('a').href=caseUrl();
      return;
    }
    const book=x.number && window.HaloCasebook?.[x.number];
    const full=book && book.company===x.company;
    const pdf=(label,page)=>'<a class="pdf" href="'+esc(x.url+'#page='+page)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+icon('up')+'</a>';
    document.title=x.company+' · '+x.title+' · Halo ESG 社区';
    const itemTitle='<span class="firm">'+esc(x.company)+'</span><span class="separator"> · </span>'+esc(x.title);
    const sourceTitle='《'+x.report+'》';
    const meta=[x.industry,x.kind].filter(Boolean);
    if(full)meta.push('中证 ESG 评级 '+book.rating+'（2026 年 9 月）');
    const label=[x.publisher,sourceTitle].filter(Boolean).join(' ');
    const pages=[x.number&&'案例 '+x.number,'第 '+x.printed+' 页'].filter(Boolean).join(' · ');
    let html='<header><div class="meta">'+esc(meta.join('　·　'))+'</div><h1>'+itemTitle+'</h1>'+
      '<div class="attribution">'+pdf(label,x.page)+'<span>'+esc(pages)+'</span></div></header>';
    const sections=[];
    function heading(title){
      const name='section-'+(sections.length+1);
      sections.push({name,title});
      return '<h2 id="'+name+'">'+esc(title)+'</h2>';
    }
    let context=x.title;
    if(full){
      for(const [type,page,text,width,height] of book.blocks){
        switch(type){
          case 'heading':
            context=text;
            html+=heading(text);
            break;
          case 'sub':
            context=text;
            html+='<h3>'+esc(text)+'</h3>';
            break;
          case 'p': html+='<p>'+esc(text)+'</p>'; break;
          case 'source': html+='<p class="caption">'+esc(text)+'</p>';break;
          case 'figure': {
            const caption=x.company+' · '+context+'（PDF 第 '+page+' 页）';
            html+='<figure><div class="scroll-figure"><button type="button" aria-pressed="false" aria-label="放大图表" title="放大图表">'+
              '<img src="assets/casebook/sse-202611/'+esc(text)+'" alt="'+esc(caption)+'" width="'+width+'" height="'+height+'" loading="lazy" decoding="async"></button></div></figure>';
            break;
          }
        }
      }
    }else{
      html+=x.text.split('\n').map(t=>'<p>'+esc(t)+'</p>').join('');
    }
    html+='<section class="takeaway">'+heading('披露参考')+'<p>'+esc(x.hint)+'</p></section>';
    html+='<div class="original">'+pdf('查看原文 · PDF 第 '+x.page+(x.lastPage?'–'+x.lastPage:'')+' 页',x.page)+'</div>';
    const matches=prior?matchingCases(Object.fromEntries(new URLSearchParams(prior))):cases;
    const position=matches.indexOf(x);
    const adjacent=[position-1,position+1].map((offset,j)=>{
      const other=matches[offset];
      if(position<0||!other)return '';
      const i=cases.indexOf(other);
      return '<a rel="'+(j?'next':'prev')+'" href="'+esc(caseUrl(itemNo(other,i))+(prior?'#'+prior:''))+'"><small>'+(j?'下一篇':'上一篇')+'</small><b>'+esc(other.company+' · '+other.title)+'</b></a>';
    });
    const story=el('story');
    story.innerHTML=html+'<div class="adjacent">'+adjacent.join('')+'</div>';
    const outline=el('outline');
    outline.innerHTML='<b>本篇目录</b>'+sections.map(({name,title})=>'<a href="#'+name+'">'+esc(title)+'</a>').join('')+
      '<a class="top-link" href="#cases-page">回到顶部 ↑</a>';
    el('reader').hidden=false;
    const targets=sections.map(({name})=>el(name));
    const anchors=outline.querySelectorAll('a:not(.top-link)');
    let active=-1;
    function mark(){
      const end=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
      const index=end?targets.length-1:Math.max(0,targets.findLastIndex(h=>h.getBoundingClientRect().top<=100));
      if(index===active)return;
      anchors[active]?.removeAttribute('aria-current');
      anchors[index].setAttribute('aria-current','location');
      active=index;
    }
    window.addEventListener('scroll',mark,{passive:true});
    window.addEventListener('resize',mark);
    mark();
    story.addEventListener('click',event=>{
      const btn=event.target.closest('.scroll-figure button');
      if(!btn)return;
      const box=btn.parentElement;
      const area=btn.getBoundingClientRect();
      const center=event.detail?(event.clientX-area.left)/area.width:.5;
      const zoom=btn.getAttribute('aria-pressed')==='false';
      btn.setAttribute('aria-pressed', String(zoom));
      btn.title=zoom?'还原图表':'放大图表';
      btn.setAttribute('aria-label',btn.title);
      box.scrollLeft=zoom?center*btn.offsetWidth-box.clientWidth/2:0;
      if(event.detail)window.scrollBy(0,(event.clientY-area.top)*(btn.offsetHeight/area.height-1));
    });
  }
  if(id===null)directory();
  else article(cases[current]);
};
