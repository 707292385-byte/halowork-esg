(() => {
'use strict';
const $ = id => document.getElementById(id);
const library = window.MaterialityTopicLibrary;
if (!library?.topics?.length) {
  $('status').textContent = '议题库未载入，请刷新页面。';
  return;
}
const embedded = new URLSearchParams(location.search).get('embed') === '1';
if (embedded) {
  document.body.classList.add('embedded');
  document.querySelector('.heading').append($('next'));
  $('home').href = 'community.html?embed=1';
}
const CAT = {E:'环境', S:'社会', G:'治理'};
const resultNames = {double:'双重重要', financial:'仅财务重要', impact:'仅影响重要', none:'不重要'};
const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key = 'halo-esg.materiality.manual.v1';
function readDraft() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || localStorage.getItem('aiesg-double-materiality-v1') || '{}');
    return data && typeof data === 'object' ? data : {};
  } catch { return {}; }
}
const saved = embedded ? {} : readDraft();
let labelPreference = typeof saved.showNames === 'boolean' ? saved.showNames : undefined;
const rating = (value, fallback) => Number.isFinite(value) && value>=1 && value<=5 ? Math.round(value*100)/100 : fallback;
const state = {
  showNames:saved.showNames!==false,
  matrixColors:{double:'#95bdf7',single:'#e5effd',none:'#f8fafe'},
  thresholds:{impact:rating(saved.impactThreshold,3),financial:rating(saved.financialThreshold,3)}
};
const custom = [];
const topics = [];
function addTopic(topic, manual) {
  if (!topic || typeof topic.id!=='string' || !/^[a-z0-9_-]{1,90}$/i.test(topic.id)
    || typeof topic.name!=='string' || !topic.name.trim() || !Object.hasOwn(CAT,topic.category)
    || topics.some(t=>t.code===topic.id)) return;
  const renamed = saved.names?.[topic.id];
  const name = (typeof renamed==='string' && renamed.trim() || topic.name.trim()).slice(0,100);
  const scores = saved.scores?.[topic.id];
  const description = typeof topic.description==='string' ? topic.description.slice(0,500) : '';
  if (manual) custom.push({id:topic.id,name,category:topic.category,description});
  topics.push({code:topic.id,category:topic.category,name,description,
    standards:manual?[]:topic.standards,
    impact:rating(scores?.impact,manual?3:topic.impact),
    finance:rating(scores?.financial,manual?3:topic.financial)});
}
library.topics.forEach(t=>addTopic(t,false));
if (Array.isArray(saved.customTopics)) saved.customTopics.forEach(t=>addTopic(t,true));
const selected = new Set((Array.isArray(saved.selected)?saved.selected:[]).filter(id=>topics.some(t=>t.code===id)));
let step = selected.size && [2,3].includes(saved.page) ? saved.page : 1;
let category='all', source='all', show='all', result='all', active='', storageIssue=false;
// Keep numbers stable while editing. The final index follows the combined score.
function ranked() {
  const rows=topics.filter(t=>selected.has(t.code));
  return step===3?rows.sort((a,b)=>(b.impact+b.finance)-(a.impact+a.finance)):rows;
}
function persist() {
  if(embedded){status();return;}
  try {
    localStorage.setItem(key,JSON.stringify({
      selected:[...selected],customTopics:custom,showNames:labelPreference,page:step,
      names:Object.fromEntries(topics.map(t=>[t.code,t.name])),
      scores:Object.fromEntries(topics.map(t=>[t.code,{impact:t.impact,financial:t.finance}])),
      impactThreshold:state.thresholds.impact,financialThreshold:state.thresholds.financial
    }));
    storageIssue=false;
  } catch { storageIssue=true; }
  status();
}
function status(message='') {
  $('status').classList.toggle('warn',!!message || storageIssue);
  $('status').textContent = message || (storageIssue?'无法在本机保存，请及时下载矩阵图。':
    step===1 ? (selected.size?'':'请选择评估议题') :
    step===2 ? '初始分为参考值' : '影响阈值 '+state.thresholds.impact+' · 财务阈值 '+state.thresholds.financial);
}

// HaloWork assessment geometry. Label placement never moves the underlying scores.
function verdict(t) {
  const hiI = t.impact >= state.thresholds.impact;
  const hiF = t.finance >= state.thresholds.financial;
  if (hiI && hiF) return {key: 'double', label: '双重重要'};
  if (hiF) return {key: 'financial', label: '仅财务重要'};
  if (hiI) return {key: 'impact', label: '仅影响重要'};
  return {key: 'none', label: '不重要'};
}
function mx(score) { return 72 + ((score - 1) / 4) * 468; }
function my(score) { return 522 - ((score - 1) / 4) * 438; }
// Label placement is independent of the axes. Moving a label never changes a score.
const measure = document.createElement('canvas').getContext('2d');
const labelSize = 11;
const matrixFont = '"PingFang SC","Microsoft YaHei",sans-serif';
function labelText(text, size) {
  measure.font = size + 'px ' + matrixFont;
  const width = s => measure.measureText(s).width;
  const chars = Array.from(text);
  const lines = [];
  const limit = Math.max(1, Math.ceil(chars.length / Math.max(1,Math.ceil(width(text) / 164))));
  for (let i = 0; i < chars.length; i += limit) lines.push(chars.slice(i,i+limit).join(''));
  return {lines,w:Math.max(...lines.map(width)) / 2 + 2,h:lines.length * (size+2) / 2};
}

// A line misses a rectangle if they separate horizontally, vertically or across its normal.
function crosses(link, box, pad) {
  const {p,endX,endY} = link;
  const dx = endX-p.x, dy = endY-p.y;
  const w = box.w+pad, h = box.h+pad;
  return Math.abs(box.x-p.x-dx/2) <= w+Math.abs(dx)/2
    && Math.abs(box.y-p.y-dy/2) <= h+Math.abs(dy)/2
    && Math.abs((box.x-p.x)*dy-(box.y-p.y)*dx) <= w*Math.abs(dy)+h*Math.abs(dx);
}

function placeLabels(points, tx, ty, size) {
  const placed = [];
  const clampTo = (x,a,b) => Math.min(Math.max(x,a),b);
  const hits = (a,b,pad) => Math.abs(a.x-b.x)<a.w+b.w+pad && Math.abs(a.y-b.y)<a.h+b.h+pad;
  const labels = points.map(p => ({...labelText(p.caption,size),p})).sort((a,b) => b.w-a.w);
  for (const label of labels) {
    const {p,w,h} = label;
    let best = Infinity;
    p.label = null;
    const sideX = tx+(p.x>=tx?1:-1)*(w+4);
    const sideY = ty+(p.y<=ty?-1:1)*(h+4);
    function consider(cx,cy) {
      const x = clampTo(cx,76+w,536-w), y = clampTo(cy,88+h,518-h);
      const endX = clampTo(p.x,x-w,x+w), endY = clampTo(p.y,y-h,y+h);
      const length = Math.hypot(endX-p.x,endY-p.y);
      if (length>best) return;
      const box = {x,y,w,h,p,endX,endY,length,lines:label.lines};
      if (points.some(pt => hits(box,pt,7)) || placed.some(other => hits(box,other,5))) return;
      let cost = length + Math.abs(p.x-x)*.06 + Math.abs(p.y-y)*.25;
      if ((x>=tx)!==(p.x>=tx) || (y<=ty)!==(p.y<=ty)) cost+=92;
      if (Math.abs(x-tx)<w+2 || Math.abs(y-ty)<h+2) cost+=65;
      if (placed.some(other => crosses(other,box,2) || crosses(box,other,2))) cost+=120;
      if (points.some(q => q!==p && !hits(q,p,2) && crosses(box,q,4))) cost+=90;
      if (cost<best) {best=cost; p.label=box;}
    }
    consider(sideX,sideY);
    if (Math.abs(p.x-tx)<w*2) {
      for (const dy of [1,-1]) for (const gap of [8,12,16,20,24,28,32]) consider(sideX,p.y+dy*(h+gap));
    }
    for (let gap=9; gap<180 && best>gap; gap+=size+3) {
      for (const side of [1,-1]) {
        consider(p.x+side*(w+gap), p.y);
        if (Math.abs(p.y-ty)<h+gap+6) consider(p.x+side*(w+gap),sideY);
        if (Math.abs(p.x-tx)<w+gap+6) consider(sideX,p.y+side*(h+gap));
        consider(p.x+side*(w+gap),p.y+h+gap);
        consider(p.x+side*(w+gap),p.y-h-gap);
        for (const delta of [0,-w*.55,w*.55,-w,w]) {
          consider(p.x+delta,p.y+side*(h+gap));
        }
      }
    }
    if (best>35) {
      const radius = Math.min(best,600);
      for (let y=Math.max(88+h,p.y-h-radius);y<=Math.min(518-h,p.y+h+radius);y+=6) {
        for (let x=Math.max(76+w,p.x-w-radius);x<=Math.min(536-w,p.x+w+radius);x+=8) consider(x,y);
      }
    }
    // Try a two-line name when a single line would straddle a threshold.
    if (best>=65 && label.lines.length===1 && label.w>size*2.8) {
      const chars = Array.from(p.caption);
      const splitAt = Math.min(chars.length-2,Math.round(chars.length*.67));
      const short = [chars.slice(0,splitAt).join(''), chars.slice(splitAt).join('')];
      const shortW = Math.max(...short.map(s=>measure.measureText(s).width))/2+2;
      const shortH = size+2;
      for (const side of [1,-1]) {
        const x = p.x + side*(shortW+9);
        const y = clampTo(p.y,88+shortH,518-shortH);
        const box = {x,y,w:shortW,h:shortH};
        if (x-shortW<76 || x+shortW>536 || Math.abs(x-tx)<shortW || Math.abs(y-ty)<shortH) continue;
        if (points.some(pt=>hits(box,pt,7)) || placed.some(other=>hits(box,other,5) || crosses(other,box,2))) continue;
        p.label = {...box,p,lines:short,length:9,endX:x-side*shortW,endY:y};
        break;
      }
    }
    p.label ??= {...label,x:clampTo(p.x,76+w,536-w),y:clampTo(p.y-12,88+h,518-h),endX:p.x,endY:p.y,length:0};
    placed.push(p.label);
  }
}

function renderAxes() {
  return '<g class="dm-axes"><line class="dm-axis" x1="72" x2="540" y1="522" y2="522"/><line class="dm-axis" x1="72" x2="72" y1="84" y2="522"/>'
    + '<text class="dm-axis-title" x="306" y="579">财务重要性</text>'
    + '<text class="dm-axis-title" x="-303" y="20" transform="rotate(-90)">影响重要性</text></g>';
}
function renderMatrix() {
  const ti = state.thresholds.impact, tf = state.thresholds.financial;
  const tx = mx(tf), ty = my(ti);
  const colors = state.matrixColors;
  const pts = ranked().map((t,i) => ({
    index:i,
    x:mx(t.finance), y:my(t.impact), w:0, h:0, t,
    caption:state.showNames ? t.name : String(i+1)
  }));
  const size = labelSize;
  placeLabels(pts, tx, ty, size);
  const grid = [1, 2, 3, 4, 5].map(v =>
    '<line x1="' + mx(v) + '" x2="' + mx(v) + '" y1="84" y2="522"/><line x1="72" x2="540" y1="' + my(v) + '" y2="' + my(v) + '"/>'
    + '<text x="' + mx(v) + '" y="548">' + v + '</text><text x="53" y="' + (my(v) + 4) + '">' + v + '</text>').join('');
  const points = pts.map(p => {
    const {t,label} = p;
    const leader = label.length > 11 || pts.some(q => q!==p && Math.hypot(q.x-p.x,q.y-p.y)<12)
      ? '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + label.endX + '" y2="' + label.endY + '"/>' : '';
    const lines = label.lines.map((line,i) => {
      const y = label.y + (i-(label.lines.length-1)/2)*(size+2) + size*.34;
      return '<tspan x="' + label.x + '" y="' + y + '">' + esc(line) + '</tspan>';
    }).join('');
    return '<g class="dm-point ' + esc(t.category) + '" data-index="' + p.index + '"><title>'
      + esc((p.index+1) + '. ' + t.name + '｜影响 ' + t.impact.toFixed(2) + '｜财务 ' + t.finance.toFixed(2) + '｜' + verdict(t).label)
      + '</title>' + leader + '<circle class="marker" cx="' + p.x + '" cy="' + p.y + '" r="4"/>'
      + '<text class="label" font-size="' + size + '">' + lines + '</text></g>';
  }).join('');
  return '<svg class="dm-matrix" id="matrix" viewBox="0 56 570 540" xmlns="http://www.w3.org/2000/svg" role="group">'
    + '<title>' + '双重重要性矩阵</title>'
    + '<desc>横轴是财务重要性，纵轴是影响重要性，虚线为当前阈值。</desc>'
    + '<rect x="0" y="0" width="600" height="590" fill="#ffffff"/>'
    + '<rect class="dm-quadrant" x="72" y="84" width="' + Math.max(0, tx - 72) + '" height="' + Math.max(0, ty - 84) + '" fill="' + colors.single + '"></rect>'
    + '<rect class="dm-quadrant" x="' + tx + '" y="84" width="' + Math.max(0, 540 - tx) + '" height="' + Math.max(0, ty - 84) + '" fill="' + colors.double + '"></rect>'
    + '<rect class="dm-quadrant" x="72" y="' + ty + '" width="' + Math.max(0, tx - 72) + '" height="' + Math.max(0, 522 - ty) + '" fill="' + colors.none + '"></rect>'
    + '<rect class="dm-quadrant" x="' + tx + '" y="' + ty + '" width="' + Math.max(0, 540 - tx) + '" height="' + Math.max(0, 522 - ty) + '" fill="' + colors.single + '"></rect>'
    + '<g class="dm-grid">' + grid + '</g>'
    + '<line class="dm-threshold-line" x1="' + tx + '" x2="' + tx + '" y1="84" y2="522"></line>'
    + '<line class="dm-threshold-line" x1="72" x2="540" y1="' + ty + '" y2="' + ty + '"></line>'
    + renderAxes()
    + '<g class="dm-points">' + points + '</g></svg>';
}
const standards = Object.fromEntries(library.standards.map(s=>[s.id,s.short]));
const flag = (a,b) => 'aria-pressed="'+(a===b)+'"';
function filters(){
  const pool=step===1?topics:ranked();
  function group(title,items,attr,value,match) {
    return '<div class="filters"><h3>'+title+'</h3>'+Object.entries(items).map(([id,label])=>{
      const count=pool.filter(t=>id==='all'||match(t,id)).length;
      const color = attr==='cat'&&id!=='all'?'<i class="dot '+id+'"></i>':
        attr==='result'&&id!=='all'?'<i class="'+id+'"></i>':'';
      return '<button data-'+attr+'="'+id+'" '+flag(id,value)+'>'+color+label+'<span>'+count+'</span></button>';
    }).join('')+'</div>';
  }
  const cats=group('议题分类',{all:'全部分类',...CAT},'cat',category,(t,id)=>t.category===id);
  const old=$('filters').scrollLeft;
  $('filters').innerHTML=step===1?cats+group('参考标准',{all:'全部标准',...standards,custom:'自定义'},'source',source,
    (t,id)=>id==='custom'?!t.standards.length:t.standards.includes(id)):
    group('评估结果',{all:'全部议题',...resultNames},'result',result,(t,id)=>verdict(t).key===id)+cats;
  $('filters').scrollLeft=old;
}
function candidates() {
  const q=$('search').value.trim().toLowerCase();
  return topics.filter(t=>(category==='all'||category===t.category)
    &&(source==='all'||(source==='custom'?!t.standards.length:t.standards.includes(source)))
    &&(show==='all'||(show==='yes')===selected.has(t.code))
    &&(t.name+' '+t.description).toLowerCase().includes(q));
}
function updateHeader(){
  $('total').textContent=step===1?'共 '+topics.length+' 项 · 已选 '+selected.size+' 项':
    '共 '+selected.size+' 项 · 双重重要 '+ranked().filter(t=>verdict(t).key==='double').length+' 项';
  document.querySelectorAll('[data-step]:is(button)').forEach(button=>{
    button.disabled=button.dataset.step!=='1'&&!selected.size;
    if (+button.dataset.step===step)button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  $('next').disabled=!selected.size;
  status();
}
function renderPicker() {
  const rows=candidates();
  const checked=rows.filter(t=>selected.has(t.code)).length;
  $('batch').checked=!!rows.length&&checked===rows.length;
  $('batch').indeterminate=checked>0&&checked<rows.length;
  $('batch').disabled=!rows.length;
  $('batchLabel').textContent='全选当前列表（'+rows.length+'）';
  document.querySelectorAll('[data-show]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.show===show));
  $('list').innerHTML=rows.map(t=>'<label class="row option '+t.category+'"><input type="checkbox" data-topic="'+t.code+
    '" aria-label="选择'+esc(t.name)+'" '+(selected.has(t.code)?'checked':'')+'><span><b>'+esc(t.name)+'</b><small>'+
    esc(t.description || '自定义议题')+'</small></span><span class="tag">'+CAT[t.category]+'</span></label>').join('')||
    '<p class="empty">没有匹配的议题<br><button class="text" id="clearFilter">查看全部议题</button></p>';
  $('count').textContent=selected.size+' 项';
  $('clear').disabled=!selected.size;
  $('summary').innerHTML=Object.entries(CAT).map(([id,label])=>{
    const group=ranked().filter(t=>t.category===id);
    return group.length?'<h3><i class="dot '+id+'"></i>'+label+'<span>'+group.length+'</span></h3>'+
      group.map(t=>'<div class="flex row">'+esc(t.name)+'<span class="spacer"></span><button data-remove="'+t.code+
        '" aria-label="移除'+esc(t.name)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div>').join(''):'';
  }).join('')||'<div class="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="18" rx="3"/><path d="M8 10h8M8 14h8M8 18h4"/></svg>勾选后，议题会按分类列在这里</div>';
  updateHeader();
}
function resetFilters(){
  source=category=show=result='all';
  $('search').value='';
  $('list').scrollTop=$('filters').scrollLeft=0;
}
function selectionChanged(){
  const focused=document.activeElement?.dataset.topic;
  renderPicker();
  if(focused)document.querySelector('[data-topic="'+focused+'"]')?.focus({preventScroll:true});
  persist();
}
$('picker').onchange=e=>{
  if(e.target.type!=='checkbox')return;
  const list=e.target===$('batch')?candidates():topics.filter(t=>t.code===e.target.dataset.topic);
  list.forEach(t=>e.target.checked?selected.add(t.code):selected.delete(t.code));
  selectionChanged();
};
$('search').oninput=()=>{ $('list').scrollTop=0;renderPicker(); };
$('clear').onclick=()=>{selected.clear();selectionChanged();};
$('add').onclick=()=>{
  $('addForm').reset();
  $('newName').setCustomValidity('');
  $('custom').showModal();
  $('newName').focus();
};
$('cancel').onclick=()=>$('custom').close();
$('newName').oninput=()=>$('newName').setCustomValidity('');
$('addForm').onsubmit=e=>{
  e.preventDefault();
  const name=$('newName').value.trim();
  if(!name||topics.some(t=>t.name.toLowerCase()===name.toLowerCase())){
    $('newName').setCustomValidity(name?'已有同名议题，请直接勾选。':'请输入议题名称。');
    $('newName').reportValidity();
    return;
  }
  const id='custom-'+Date.now();
  addTopic({id,name,category:new FormData(e.target).get('group')},true);
  selected.add(id);
  $('custom').close();
  resetFilters();filters();selectionChanged();
  document.querySelector('[data-topic="'+id+'"]').scrollIntoView({block:'nearest'});
};
function controls(axis,value,code='') {
  const label=(axis==='impact'?'影响':'财务')+'重要性'+(code?'':'阈值');
  const attr='min="1" max="5" data-axis="'+axis+'" data-code="'+code+'" value="'+value+'"';
  return '<div class="control"><span>'+label+'</span><input type="number" required step="0.01" inputmode="decimal" '+attr+' aria-label="'+label+'数值">'+
    '<input type="range" step="0.01" '+attr+' aria-label="'+label+'"></div>';
}
function match(t) {
  return (category==='all'||category===t.category)&&(result==='all'||result===verdict(t).key);
}
function drawPlot(){
  $('plot').innerHTML=renderMatrix();
  const rows=ranked();
  $('plot').querySelectorAll('[data-index]').forEach(el=>{
    const t=rows[Number(el.dataset.index)];
    el.classList.toggle('current',active===t.code);
    el.classList.toggle('dim',!match(t)&&active!==t.code);
  });
}
function scoreRows(){
  const rows=ranked();
  const visible=rows.filter(match);
  if(!visible.some(t=>t.code===active))active=visible[0]?.code||'';
  $('scoreRows').innerHTML=rows.map((t,idx)=>{
    const verdictNow=verdict(t);

    const open=t.code===active;
    return '<div class="row '+t.category+(open?' active':'')+'" data-row="'+t.code+'"'+(match(t)?'':' hidden')+' >'+
      '<button class="pick" data-index="'+idx+'" aria-pressed="'+open+'"><span class="topic"><i class="number">'+(idx+1)+'</i><span>'+esc(t.name)+'</span></span>'+
      '<span class="impact-value">'+t.impact.toFixed(2)+'</span><span class="finance-value">'+t.finance.toFixed(2)+'</span>'+
      '<span class="badge '+verdictNow.key+'">'+verdictNow.label+'</span></button>'+
      (step===2?'<div class="score-editor"><div class="scores">'+controls('impact',t.impact,t.code)+controls('finance',t.finance,t.code)+'</div></div>':'')+'</div>';
  }).join('')+(visible.length?'':'<p class="empty">当前筛选下没有议题<br><button class="text" id="clearFilter">查看全部议题</button></p>');
  drawPlot();updateHeader();
}
function setActive(index,fromChart) {
  const t=ranked()[index];
  if(!t)return;
  if(!match(t)){resetFilters();filters();}
  active=t.code;
  scoreRows();
  const row=document.querySelector('[data-row="'+active+'"]');
  if(!fromChart)row.querySelector('button').focus({preventScroll:true});
  if(step===3&&!fromChart&&window.innerWidth<=820)$('plot').scrollIntoView({block:'center'});
  else row.scrollIntoView({block:'nearest'});
}
function scoreInput(event) {
  const input=event.target;
  if(!input.matches('input[data-axis]'))return;
  const {axis,code}=input.dataset;
  const record=code?topics.find(t=>t.code===code):state.thresholds;
  if(!input.validity.valid){
    if(event.type==='change'){
      input.value=record[axis];
      status('请输入 1 至 5 分，最多两位小数。');
    }
    return;
  }
  const value=input.valueAsNumber;
  if(record[axis]===value)return;
  record[axis]=value;
  for(const sibling of input.parentElement.querySelectorAll('input'))if(sibling!==input)sibling.value=value;
  // A result change must not detach the score slider during a drag.
  if(result!=='all'){
    result='all';
    $('scoreRows').querySelector('.empty')?.remove();
  }
  for(const row of $('scoreRows').querySelectorAll('[data-row]')){
    const t=topics.find(item=>item.code===row.dataset.row);
    row.hidden=!match(t);
    const v=verdict(t);
    row.querySelector('.impact-value').textContent=t.impact.toFixed(2);
    row.querySelector('.finance-value').textContent=t.finance.toFixed(2);
    const badge=row.querySelector('.badge');
    badge.className='badge '+v.key;
    badge.textContent=v.label;
  }
  filters();updateHeader();drawPlot();persist();
}
for(const name of ['input','change'])document.addEventListener(name,scoreInput);
function render(){
  document.body.dataset.step=step;
  $('title').textContent=['','选择议题','调整得分','双重重要性矩阵'][step];
  $('next').textContent=['','调整得分','生成矩阵图',embedded?'查看高清图':'下载矩阵图 PNG'][step];
  $('previous').hidden=step===1;
  $('previous').textContent=step===2?'返回选题':'返回调分';
  $('add').hidden=step!==1;
  $('labels').hidden=step===1;
  state.showNames=labelPreference ?? (selected.size<=12);
  $('labels').textContent=state.showNames?'显示编号':'显示名称';
  $('chart').hidden=$('scores').hidden=step===1;
  $('picker').hidden=$('chosen').hidden=step!==1;
  filters();
  if(step===1){renderPicker();return;}
  $('thresholds').hidden=step!==2;
  $('thresholds').innerHTML=step===2?controls('impact',state.thresholds.impact)+controls('financial',state.thresholds.financial):'';
  $('tableTitle').textContent=step===2?'议题评分':'评估结果';
  $('tip').textContent=step===2?'点击议题调分，范围 1–5 分':'按两项得分之和排序';
  scoreRows();
}
function move(next) {
  if(next===step||next!==1&&!selected.size)return;
  step=next;
  resetFilters();active='';
  render();persist();
  $('scoreRows').scrollTop=$('list').scrollTop=0;
  window.scrollTo(0,0);
  $('title').focus({preventScroll:true});
}
document.addEventListener('click',event=>{
  const el=event.target.closest('button,[data-index]');
  if(!el)return;
  const d=el.dataset;
  if(d.step)return move(Number(d.step));
  if(d.remove){selected.delete(d.remove);selectionChanged();return;}
  if(d.index!==undefined)return setActive(Number(d.index),!!el.closest('#plot'));
  if(el.id==='clearFilter')resetFilters();
  else if(d.show)show=d.show;
  else if(d.cat)category=d.cat;
  else if(d.result)result=d.result;
  else if(d.source)source=d.source;
  else return;
  $('list').scrollTop=$('scoreRows').scrollTop=0;
  render();
  if(d.cat||d.result||d.source){
    const next=$('filters').querySelector('[data-'+(d.cat?'cat':d.result?'result':'source')+'="'+(d.cat||d.result||d.source)+'"]');
    next.focus({preventScroll:true});
    next.scrollIntoView({block:'nearest',inline:'nearest'});
  }
});
$('labels').onclick=()=>{
  labelPreference=state.showNames=!state.showNames;
  $('labels').textContent=state.showNames?'显示编号':'显示名称';
  drawPlot();persist();
};
$('previous').onclick=()=>move(step-1);
$('next').onclick=async()=>{
  if(step!==3){move(step+1);return;}
  $('next').disabled=true;
  try{await exportPng();}catch(error){console.error(error);status('图片生成失败，请重新下载。');}
  finally{$('next').disabled=false;}
};

async function exportPng(){
  const rows=ranked();
  const svg=$('matrix').cloneNode(true);
  svg.setAttribute('width',1140);
  svg.setAttribute('height',1080);
  svg.querySelectorAll('.dm-point').forEach(g=>g.setAttribute('class','dm-point '+rows[+g.dataset.index].category));
  // Inline the rendered SVG styles. The isolated workspace cannot read stylesheet rules.
  const elements=$('matrix').querySelectorAll('text,line,circle');
  svg.querySelectorAll('text,line,circle').forEach((node,i)=>{
    const source=elements[i];
    const style=getComputedStyle(source);
    for(const key of ['font-size','font-weight','font-family','text-anchor','paint-order','fill','stroke','stroke-width','stroke-dasharray','stroke-linejoin']){
      node.style.setProperty(key,style.getPropertyValue(key));
    }
    if(node.matches('.marker')){node.style.stroke='white';node.style.strokeWidth='0.85px';}
    if(node.matches('.label'))node.style.fontWeight='400';
  });
  const img=new Image();
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
  try {
    img.src=url;
    await img.decode();
  } finally { URL.revokeObjectURL(url); }
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  const width=1200, base=1280;
  const font='24px '+matrixFont;
  ctx.font=font;
  const captions=state.showNames?[]:rows.map((t,i)=>{
    const lines=[''];
    for(const c of Array.from((i+1)+'. '+t.name)){
      if(ctx.measureText(lines.at(-1)+c).width>530)lines.push('');
      lines[lines.length-1]+=c;
    }
    return lines;
  });
  const heights=captions.filter((_,i)=>i%2===0).map((lines,i)=>Math.max(lines.length,captions[i*2+1]?.length||0)*36+10);
  canvas.width=width*2;
  canvas.height=(base+heights.reduce((sum,h)=>sum+h,0)+44)*2;
  ctx.scale(2,2);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,width,canvas.height/2);
  ctx.fillStyle='#172131';ctx.font='600 36px '+matrixFont;
  ctx.fillText('双重重要性矩阵',66,68);
  ctx.fillStyle='#45536a';ctx.font=font;
  ctx.fillText('影响阈值 '+state.thresholds.impact+'    财务阈值 '+state.thresholds.financial,765,65);
  ctx.drawImage(img,30,94,1140,1080);
  const legend=[['#95bdf7','双重重要'],['#e5effd','单一重要'],['#f8fafe','不重要'],['#11866d','环境'],['#b76612','社会'],['#516bd5','治理']];
  let x=74;
  legend.forEach(([color,text],i)=>{
    ctx.fillStyle=color;
    if(i<3){ctx.fillRect(x,1207,25,25);ctx.strokeStyle='#b9c9df';ctx.strokeRect(x,1207,25,25);}
    else{ctx.beginPath();ctx.arc(x+12,1219,9,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='#172131';ctx.fillText(text,x+38,1229);x+=i<3?202:155;
  });
  let y=base;
  captions.forEach((lines,i)=>{
    lines.forEach((line,j)=>ctx.fillText(line,68+(i%2)*555,y+26+36*j));
    if(i%2)y+=heights[Math.floor(i/2)];
  });
  const png=canvas.toDataURL('image/png');
  if(!png.startsWith('data:image/png'))throw Error('PNG');
  if(embedded){
    $('picture').src=png;
    $('preview').showModal();
    return;
  }
  const link=document.createElement('a');
  link.href=png;link.download='双重重要性矩阵.png';
  document.body.append(link);link.click();link.remove();
}
$('closePreview').onclick=()=>$('preview').close();
$('preview').onclose=()=>$('picture').removeAttribute('src');
render();
})();
