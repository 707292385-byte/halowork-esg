'use strict';
// Keep destinations, labels and artwork identical in the home, search and directory views.
window.HaloLinks = (() => {
  function tools(pageHref,reportPageHref) {
    const msci=pageHref('standard.html',{id:'msci'});
    return [
      {key:'reports',prefix:'ESG ',label:'报告查询',url:reportPageHref(),
        kind:'按企业、行业和年度查找报告原文',keywords:'证券代码 A 股 港股 可持续发展报告'},
      {key:'industry',prefix:'MSCI ',label:'行业权重',url:msci+'#industry',
        kind:'查看行业平均权重，对比两个行业',keywords:'行业查询 GICS'},
      {key:'topics',prefix:'MSCI ',label:'议题查询',url:msci+'#topics',
        kind:'按环境、社会、治理查看关键议题与评估内容',keywords:'议题评估 评级指标'},
      {key:'materiality',prefix:'双重',label:'重要性评估',url:pageHref('materiality.html',{v:'20261230-1'}),
        kind:'选择议题、手动调分并生成双重重要性矩阵',keywords:'影响重要性 财务重要性'}
    ].map(x=>({...x,title:x.prefix+x.label,keywords:x.prefix.trim()+x.label+' '+x.keywords}));
  }
  function news({observations,insights},pageHref,cardPublisher) {
    const newsItem = (x,insight)=>({
      title:x.title,kind:insight?'研究洞察':x.category||'资讯', insight,
      text:x.summary||x.content?.find(b=>b.type==='lead')?.text||'', source:cardPublisher(x), date:x.date||'',
      url:insight?x.url:pageHref('observation.html',{id:x.id}),keywords:x.category,category:x.category,
      headline:x.shortTitle||window.HaloHeadlines?.[x.id]?.[0]||x.title,
      compact:x.compactTitle||window.HaloHeadlines?.[x.id]?.[1]
    });
    return observations.filter(x=>x.id).map(x=>newsItem(x,false))
      .concat(insights.map(x=>newsItem(x,true)))
      .sort((x,y)=>y.date.localeCompare(x.date));
  }
  function anchor(url) {
    if (/^https:\/\//i.test(url)) return ' target="_blank" rel="noopener noreferrer"';
    return '';
  }
  function activity(x,pageHref) {
    return x.page ? pageHref(x.page) : /^https:\/\//i.test(x.url) ? x.url : '';
  }
  function tool(key){
    const [light,dark,shape]={
      reports:['#71b4ff','#326bdf','<path fill="url(#tool-reports)" d="M14 5h17l11 11v25a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6"/><path d="M31 5v8a3 3 0 0 0 3 3h8" fill="#fff" opacity=".65"/><g stroke="#fff" stroke-width="3" fill="none"><circle cx="23" cy="27" r="7.5"/><path d="m29 33 6 6" stroke-linecap="round"/></g>'],
      industry:['#a797fb','#7550d7','<path d="M23 6a20 20 0 1 0 21 21H23Z" fill="url(#tool-industry)"/><path d="M26 4a20 20 0 0 1 20 20H26Z" fill="#bcb0ff"/><path d="M23 27 9.8 40a20 20 0 0 0 34.2-13Z" fill="#5335c1" opacity=".42"/>'],
      topics:['#ffbd69','#ee7820','<path d="M4 16a6 6 0 0 1 6-6h9l5 5h16q6 0 6 6v16q0 6-6 6H10q-6 0-6-6Z" fill="#f7a435"/><rect x="9" y="17" width="32" height="19" rx="3" fill="#fff2d7"/><rect x="3" y="20" width="44" height="24" rx="6" fill="url(#tool-topics)"/><path d="M15 28h20m-20 7h13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
      materiality:['#45d3bd','#02947d','<rect x="5" y="6" width="40" height="40" rx="11" fill="url(#tool-materiality)"/><path d="M18 14v24m-6-8h26" fill="none" stroke="white" stroke-width="2" opacity=".85"/><circle cx="29.5" cy="20.5" r="5.5" fill="white"/><circle cx="24.5" cy="35" r="2.8" fill="white" opacity=".66"/><circle cx="13.5" cy="24" r="2.4" fill="white" opacity=".72"/>']
    }[key];
    return '<svg class="toolart" aria-hidden="true" viewBox="0 0 50 50"><defs><linearGradient id="tool-'+key+'" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient></defs>'+shape+'</svg>';
  }
  return {tools,tool,news,anchor,activity};
})();
