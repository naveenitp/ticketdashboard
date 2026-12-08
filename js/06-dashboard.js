/* ---------- dashboard ---------- */
function useSheet(name){
  dashSheet=name;
  const r=readSheet(name,parseInt($('#hrow').value)||0);
  $('#hrow').placeholder=r.hr?'Header row: '+r.hr:'Header row';
  setData(r.rows,r.cols);
}
function refreshDash(){
  if(!wb||!rows.length)return;
  if(dashStale){
    const r=readSheet(dashSheet,parseInt($('#hrow').value)||0);
    rows=r.rows;analyze();dashStale=false;
  }
  renderDash();
}
function emptyDash(){
  Object.values(inst).forEach(i=>i.destroy());inst={};rows=[];
  $('#side').hidden=true;$('#main').style.gridColumn='1/-1';
  $('#main').innerHTML='<div class="empty">This sheet has no data to chart. Pick another sheet, or set the header row if the column names are not on the first row.</div>';
}
function setData(data,c){
  rows=data;cols=c;filters={};
  if(!cols.length||!rows.length){emptyDash();return}
  analyze();dashStale=false;
  charts=autoCharts();
  $('#side').hidden=false;$('#main').style.gridColumn='';
  $('#main').innerHTML='<div id="dl"></div><div id="tix"></div><div class="chips" id="chips"></div><div class="grid" id="grid"></div>';
  drawFields();renderDash(true);
}
/* pick up to four useful charts: short category columns first, skipping IDs, free text and near-empty columns */
function autoCharts(){
  const n=rows.length||1,pat=/status|priority|assignee|owner|type|module|component|category|region|state|stage|team|severity|resolution|project|sprint|epic|label/i;
  const scored=cols.map((c,i)=>{
    const f=info[c];if(f.empty)return[c,-1,i];
    const vals=rows.map(r=>r[c]).filter(v=>v!==''&&v!=null),fill=vals.length/n,u=f.uniq;
    const len=vals.reduce((a,v)=>a+String(v).length,0)/(vals.length||1),idLike=n>10&&u>=n*.9;
    if(fill<.15)return[c,-1,i];
    let sc=-1;
    if(f.type==='cat'){if(u>=2&&len<=40&&!idLike)sc=u<=8?100:u<=15?85:u<=30?60:35}
    else if(f.type==='date'){if(u>=2)sc=45}
    else if(f.type==='num'){if(u>=2&&!idLike)sc=u<=15?65:30}
    if(sc>0){if(pat.test(c))sc+=40;sc*=.5+fill/2}
    return[c,sc,i];
  });
  const pick=scored.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).slice(0,4);
  if(pick.length<4){
    const have=new Set(pick.map(x=>x[0]));
    scored.filter(x=>!have.has(x[0])&&!info[x[0]].empty).slice(0,4-pick.length).forEach(x=>pick.push(x));
  }
  return pick.sort((a,b)=>a[2]-b[2]).map(x=>({col:x[0],type:info[x[0]].type==='date'?'line':'bar'}));
}
function analyze(){
  info={};
  cols.forEach(c=>{
    const vals=rows.map(r=>r[c]).filter(v=>v!==''&&v!=null);
    const uniq=new Set(vals.map(v=>v instanceof Date?+v:v)).size;
    let type='cat',fn=r=>{const v=String(r[c]).trim();return v===''?'(blank)':v};
    if(vals.length&&vals.every(v=>v instanceof Date)){
      type='date';fn=r=>r[c] instanceof Date?ymd(r[c]).slice(0,7):'(blank)';
    }else if(vals.length&&vals.every(v=>typeof v==='number')){
      type='num';
      if(uniq<=15)fn=r=>r[c]===''?'(blank)':String(r[c]);
      else{
        const n=vals.map(Number),mn=Math.min(...n),mx=Math.max(...n),w=(mx-mn)/8||1,f=x=>+x.toFixed(2);
        fn=r=>{const v=r[c];if(v==='')return '(blank)';const i=Math.min(7,Math.floor((v-mn)/w));return f(mn+i*w)+' – '+f(mn+(i+1)*w)};
      }
    }
    info[c]={type,fn,uniq,empty:!vals.length,ordered:type!=='cat',good:type==='cat'?(uniq>1&&uniq<=30):true};
  });
}
function drawFields(){
  $('#fields').innerHTML=cols.map((c,i)=>(hideEmpty&&info[c].empty)?'':`<label class="f"><input type="checkbox" data-c="${i}" ${charts.some(x=>x.col===c)?'checked':''}> <span>${esc(c)}</span><span class="t">${info[c].type==='cat'?'text':info[c].type}</span></label>`).join('');
}
$('#fields').onchange=e=>{
  const c=cols[+e.target.dataset.c];
  if(e.target.checked)charts.push({col:c,type:'bar'});
  else{charts=charts.filter(x=>x.col!==c);delete filters[c]}
  renderDash();
};
$('#autoch').onclick=()=>{if(!rows.length)return;charts=autoCharts();filters={};drawFields();renderDash()};
$('#hide').onchange=e=>{hideEmpty=e.target.checked;if(rows.length){drawFields();renderDash()}};
function filteredRows(skip){
  const f=Object.entries(filters).filter(([k,s])=>k!==skip&&s.size);
  return rows.filter(r=>f.every(([k,s])=>s.has(info[k].fn(r))));
}
function counts(c){
  const m=new Map(),fn=info[c].fn;let blank=0;
  filteredRows(c).forEach(r=>{const k=fn(r);if(k==='(blank)'){blank++;if(hideEmpty)return}m.set(k,(m.get(k)||0)+1)});
  let e=[...m];
  if(info[c].ordered)e.sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true}));
  else e.sort((a,b)=>b[1]-a[1]);
  if(e.length>12&&!info[c].ordered){
    const rest=e.slice(11).reduce((s,x)=>s+x[1],0);
    e=e.slice(0,11).concat([['Other ('+(e.length-11)+')',rest]]);
  }
  e.blank=blank;return e;
}
function gotoStatus(st){T.fs=st;T.fd='';$('#tfd').value='';T.q='';$('#tq').value='';setView('tasks')}
function renderTix(){
  const el=$('#tix');if(!el)return;
  const m=T.map;
  if(!T.rows.length||!m.status){el.innerHTML='';return}
  buildStatusColors();
  const stOf=r=>val(r,'status')||'(no status)',cnt=new Map();
  T.rows.forEach(r=>{const k=stOf(r);cnt.set(k,(cnt.get(k)||0)+1)});
  const sts=[...cnt.keys()].map((s,i)=>[s,i]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).map(x=>x[0]),tot=T.rows.length;
  let mods=[];
  if(m.module){
    const mc=new Map();
    T.rows.forEach(r=>{const k=val(r,'module')||'(no module)';if(k==='(no module)'&&hideEmpty)return;mc.set(k,(mc.get(k)||0)+1)});
    mods=[...mc.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]);
  }
  const tile=(s,n,col,i)=>`<button class="stile" data-s="${esc(s)}" style="--sc:${col};--n:${i}"><span>${s===''?'All tickets':esc(s)}</span><b>${n}</b><span>${Math.round(n/tot*100)}% of tickets</span><div class="bar"><i style="width:${Math.round(n/tot*100)}%"></i></div></button>`;
  el.innerHTML=`<div class="card"><div class="th"><strong>Tickets by status</strong><small>${esc(T.sheet)} · click a status to open those tickets</small></div>
    <div class="stt">${tile('',tot,'var(--accent)',0)}${sts.map((s,i)=>tile(s,cnt.get(s),sc(s),i+1)).join('')}</div>
    <div class="tcharts"><div><h3>Share of tickets</h3><div class="cv"><canvas id="tx1"></canvas></div></div>${mods.length?'<div><h3>Status by module</h3><div class="cv"><canvas id="tx2"></canvas></div></div>':''}</div></div>`;
  el.onclick=e=>{const b=e.target.closest('.stile');if(b)gotoStatus(b.dataset.s)};
  const ink=css('--mute'),grid=css('--grid'),hov=(ev,els)=>{ev.native.target.style.cursor=els.length?'pointer':'default'};
  const center={id:'ct',afterDraw(c){const a=c.chartArea,x=(a.left+a.right)/2,y=(a.top+a.bottom)/2,ctx=c.ctx;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=css('--ink');ctx.font='700 28px '+Chart.defaults.font.family;ctx.fillText(tot,x,y-8);ctx.fillStyle=css('--mute');ctx.font='12px '+Chart.defaults.font.family;ctx.fillText('tickets',x,y+16);ctx.restore()}};
  inst.t1=new Chart($('#tx1'),{type:'doughnut',data:{labels:sts,datasets:[{data:sts.map(s=>cnt.get(s)),backgroundColor:sts.map(sc),borderColor:css('--solid'),borderWidth:2}]},plugins:[center,valueLabels],
    options:{maintainAspectRatio:false,cutout:'64%',animation:{duration:700,easing:'easeOutQuart'},onHover:hov,onClick:(ev,els)=>{if(els.length)gotoStatus(sts[els[0].index])},plugins:{legend:{position:'right',labels:{color:ink,boxWidth:10}}}}});
  if(mods.length){
    inst.t2=new Chart($('#tx2'),{type:'bar',data:{labels:mods,datasets:sts.map(s=>({label:s,backgroundColor:sc(s),borderRadius:3,maxBarThickness:42,data:mods.map(md=>T.rows.filter(r=>stOf(r)===s&&(val(r,'module')||'(no module)')===md).length)}))},
      options:{maintainAspectRatio:false,animation:{duration:700,easing:'easeOutQuart'},onHover:hov,onClick:(ev,els)=>{if(els.length)gotoStatus(sts[els[0].datasetIndex])},
        scales:{x:{stacked:true,ticks:{color:ink},grid:{display:false}},y:{stacked:true,beginAtZero:true,ticks:{color:ink,precision:0},grid:{color:grid}}},plugins:{legend:{position:'bottom',labels:{color:ink,boxWidth:10}}}}});
  }
}
function toggle(c,v){const s=filters[c]||(filters[c]=new Set());s.has(v)?s.delete(v):s.add(v);renderDash()}
function renderDash(first){
  if(!$('#chips'))return;
  persistUi();
  const fl=Object.entries(filters).filter(([,s])=>s.size);
  $('#chips').innerHTML=fl.length?fl.flatMap(([c,s])=>[...s].map(v=>`<span class="chip" data-c="${esc(c)}" data-v="${esc(v)}">${esc(c)}: ${esc(v)} ✕</span>`)).join('')+'<button id="clr">Clear filters</button>':'';
  $('#chips').onclick=e=>{
    if(e.target.id==='clr'){filters={};renderDash();return}
    const c=e.target.dataset.c;if(c!=null)toggle(c,e.target.dataset.v);
  };
  Object.values(inst).forEach(i=>i.destroy());inst={};
  renderDeadlines();renderTix();
  const g=$('#grid');
  if(!charts.length){g.innerHTML='<div class="empty">Tick a field on the left to add a chart.</div>';return}
  g.innerHTML=charts.map((ch,i)=>`<div class="card ch" style="--n:${i}"><div class="hd"><div><strong title="${esc(ch.col)}">${esc(ch.col)}</strong><small id="cs${i}"></small></div>
    <select data-i="${i}" aria-label="Chart type">${[['bar','Column'],['hbar','Bar'],['donut','Donut'],['pie','Pie'],['line','Line']].map(([v,l])=>`<option value="${v}" ${ch.type===v?'selected':''}>${l}</option>`).join('')}</select>
    <button data-x="${i}" aria-label="Remove chart">✕</button></div><div class="cv"><canvas id="c${i}"></canvas></div></div>`).join('');
  g.onchange=e=>{if(e.target.dataset.i!=null){charts[+e.target.dataset.i].type=e.target.value;renderDash()}};
  g.onclick=e=>{const x=e.target.dataset.x;if(x!=null){const c=charts[+x].col;charts.splice(+x,1);delete filters[c];drawFields();renderDash()}};
  charts.forEach((ch,i)=>draw(ch,i));
}
const valueLabels={id:'vl',afterDatasetsDraw(c){
  const t=c.config.type,ctx=c.ctx,meta=c.getDatasetMeta(0);
  if(t==='doughnut'||t==='pie'){
    const d=c.data.datasets[0],tot=d.data.reduce((a,b)=>a+b,0)||1,W=[255,255,255,1];
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='700 11px '+Chart.defaults.font.family;
    meta.data.forEach((el,i)=>{
      const f=d.data[i]/tot;if(f<.06||el.hidden)return;
      const a=(el.startAngle+el.endAngle)/2,r=(el.innerRadius+el.outerRadius)/2;
      const bc=over(parseC(Array.isArray(d.backgroundColor)?d.backgroundColor[i]:d.backgroundColor)||[128,128,128,1],W);
      ctx.fillStyle=cr(W,bc)>=cr([11,15,26,1],bc)?'#ffffff':'#0b0f1a';
      ctx.fillText(Math.round(f*100)+'%',el.x+Math.cos(a)*r,el.y+Math.sin(a)*r);
    });
    ctx.restore();return;
  }
  const h=c.options.indexAxis==='y';
  ctx.save();ctx.fillStyle=css('--ink');ctx.font='600 11px '+Chart.defaults.font.family;
  ctx.textAlign=h?'left':'center';ctx.textBaseline=h?'middle':'bottom';
  meta.data.forEach((el,i)=>ctx.fillText(c.data.datasets[0].data[i],h?el.x+5:el.x,h?el.y:el.y-5));
  ctx.restore();
}};
function draw(ch,i){
  const e=counts(ch.col),labels=e.map(x=>x[0]),data=e.map(x=>x[1]);
  $('#cs'+i).textContent='count of rows'+(hideEmpty&&e.blank?' · '+e.blank+' empty hidden':'');
  const sel=filters[ch.col]&&filters[ch.col].size?filters[ch.col]:null;
  const ink=css('--mute'),grid=css('--grid'),bar=css('--bar'),pal=[1,2,3,4,5,6,7,8].map(n=>css('--c'+n));
  const pie=ch.type==='pie',donut=ch.type==='donut'||pie,line=ch.type==='line',h=ch.type==='hbar';
  const dc=donut?distinct(labels.length):[];
  const bg=labels.map((l,k)=>{const c=donut?(/^Other \(/.test(l)?'#98a2b3':dc[k]):bar;return !sel||sel.has(l)?c:c+'44'});
  inst[i]=new Chart($('#c'+i),{
    type:pie?'pie':donut?'doughnut':line?'line':'bar',
    data:{labels,datasets:[{data,backgroundColor:bg,borderColor:line?bar:donut?css('--solid'):undefined,borderWidth:line||donut?2:0,borderRadius:donut||line?0:5,fill:false,tension:.3,pointRadius:line?4:0,maxBarThickness:46}]},
    plugins:[valueLabels],
    options:{maintainAspectRatio:false,cutout:pie?0:donut?'58%':undefined,indexAxis:h?'y':'x',animation:{duration:650,easing:'easeOutQuart'},
      layout:{padding:{top:donut?0:20,right:h?30:8}},
      onClick:(ev,els)=>{if(els.length){const l=labels[els[0].index];if(!/^Other \(/.test(l))toggle(ch.col,l)}},
      onHover:(ev,els)=>{ev.native.target.style.cursor=els.length?'pointer':'default'},
      plugins:{legend:{display:donut,position:'right',labels:{color:ink,boxWidth:10}},tooltip:{callbacks:{label:c=>` ${(donut?c.parsed:h?c.parsed.x:c.parsed.y).toLocaleString()} rows`}}},
      scales:donut?{}:{x:{ticks:{color:ink,maxRotation:45,autoSkip:true},grid:{display:h,color:grid}},y:{beginAtZero:true,ticks:{color:ink,precision:0},grid:{display:!h,color:grid}}}}
  });
}
