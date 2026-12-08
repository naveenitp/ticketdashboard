/* ---------- tasks ---------- */
let T={rows:[],cols:[],map:{},meta:{colIdx:{},hdr:{},headerRow:1},sheet:'',q:'',fa:'',fp:'',fs:'',fm:'',fd:'',sort:''};
const GUESS=[['key',[/jira(?!.*(status|state|assign|priority|date|comment|remark|desc))/i,/^(issue ?key|key|ticket( ?(id|no\.?|number))?|issue ?(id|no\.?|number)|id|#)$/i,/^(?!.*desc)(?!.*freshdesk).*(ticket|issue).*(no\b|number|id\b|key|#)/i]],['status',/status|state|stage/i],['assignee',/assign|owner/i],['priority',/priority|severity/i],['due',/due|deadline|target/i],['module',/module|component|area|epic|feature|project/i],['start',/^(?!.*\bby\b).*(start|created|begin|opened|reported)/i],['title',/summary|title|task|name|subject/i],['desc',/description|details|notes|body|comment/i]];
const LBL={title:'Title',status:'Status',assignee:'Assignee',priority:'Priority',key:'Jira ticket no',due:'Due date',start:'Start / created',module:'Module',desc:'Description'};
function useTasks(name){
  const rd=readSheet(name,parseInt($('#throw').value)||0);
  $('#throw').placeholder=rd.hr?'Header row: '+rd.hr:'Header row';
  T.rows=rd.rows;T.cols=rd.cols;T.meta=rd;T.sheet=name;T.map={};
  const used=new Set();
  GUESS.forEach(([k,re])=>{let c='';for(const x of (Array.isArray(re)?re:[re])){c=T.cols.find(c=>!used.has(c)&&x.test(c))||'';if(c)break}T.map[k]=c;if(c)used.add(c)});
  if(!T.map.title&&T.map.desc){T.map.title=T.map.desc;T.map.desc=''}
  if(!T.map.title){const c=T.cols.find(c=>!used.has(c));T.map.title=c||''}
  T.q='';T.fa='';T.fp='';T.fs='';T.fm='';T.fd='';$('#tq').value='';
  buildBar();renderBoard(true);
}
const pad2=n=>String(n).padStart(2,'0');
const localKey=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const ymd=d=>localKey(new Date(d.getTime()+30*60000));
const todayKey=()=>localKey(new Date());
const fmt=v=>v instanceof Date?ymd(v):String(v==null?'':v);
const val=(r,k)=>T.map[k]?fmt(r[T.map[k]]):'';
const isDone=s=>/done|closed|resolved|complete/i.test(s);
function buildBar(){
  const m=T.map,uniq=k=>[...new Set(T.rows.map(r=>val(r,k)||'(none)'))].sort();
  $('#tfa').innerHTML='<option value="">All assignees</option>'+(m.assignee?uniq('assignee').map(v=>`<option>${esc(v)}</option>`).join(''):'');
  $('#tfp').innerHTML='<option value="">All priorities</option>'+(m.priority?uniq('priority').map(v=>`<option>${esc(v)}</option>`).join(''):'');
  $('#tfm').innerHTML='<option value="">All modules</option>'+(m.module?uniq('module').map(v=>`<option>${esc(v)}</option>`).join(''):'');
  $('#tfm').hidden=!m.module;
  $('#tfd').hidden=!m.due;$('#tfd').value=T.fd||'';
  $('#tfa').value=T.fa;$('#tfp').value=T.fp;$('#tfm').value=T.fm||'';
  $('#tmapbody').innerHTML=Object.keys(LBL).map(k=>`<label for="m_${k}" style="font-size:12px;color:var(--mute)">${LBL[k]}</label><select id="m_${k}" data-k="${k}"><option value="">(none)</option>${T.cols.map(c=>`<option ${m[k]===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`).join('');
}
$('#tmapbody').onchange=e=>{T.map[e.target.dataset.k]=e.target.value;T.fa=T.fp=T.fs=T.fm=T.fd='';buildBar();renderBoard(true)};
$('#tq').oninput=e=>{T.q=e.target.value;renderBoard()};
$('#tfa').onchange=e=>{T.fa=e.target.value;renderBoard(true)};
$('#tfp').onchange=e=>{T.fp=e.target.value;renderBoard(true)};
$('#tfm').onchange=e=>{T.fm=e.target.value;renderBoard(true)};
$('#tfd').onchange=e=>{T.fd=e.target.value;renderBoard(true)};
const jiraBase=()=>{let b=(store.get('tib-jira')||'').trim().replace(/\/+$/,'');if(!b)return '';if(!/\/browse$/.test(b))b+='/browse';return b+'/'};
$('#jira').value=store.get('tib-jira')||'';
$('#jira').onchange=e=>{store.set('tib-jira',e.target.value.trim());renderBoard()};
const shortDate=d=>{const dt=new Date(d);if(isNaN(dt))return 'Due '+d;return 'Due '+dt.toLocaleDateString(undefined,{day:'numeric',month:'short',...(/^\d{4}-\d{2}-\d{2}/.test(d)?{timeZone:'UTC'}:{})})};
$('#tsort').onchange=e=>{T.sort=e.target.value;renderBoard(true)};
const rank=s=>/backlog|open|to ?do|new/i.test(s)?0:/progress|doing|dev/i.test(s)?1:/review|test|qa|block|hold/i.test(s)?2:isDone(s)?3:1.5;
const pcls=p=>/highest|critical|blocker|high|urgent/i.test(p)?'p-h':/med|normal/i.test(p)?'p-m':/low|minor|trivial/i.test(p)?'p-l':'p-n';
const prank=p=>/highest|critical|blocker/i.test(p)?0:/high|urgent/i.test(p)?1:/med|normal/i.test(p)?2:/low|minor|trivial/i.test(p)?3:4;
const pcol=p=>PC[prank(p)]||'#98a2b3';
const hslHex=(h,sat,l)=>{sat/=100;l/=100;const k=n=>(n+h/30)%12,a=sat*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')};
/* n clearly different colours: the theme palette first, then generated hues */
function distinct(n){
  if(document.documentElement.dataset.theme==='bw')return Array.from({length:n},(_,i)=>hslHex(0,0,n<2?15:Math.round(10+i*(80/(n-1)))));
  const out=[1,2,3,4,5,6,7,8].map(i=>css('--c'+i)).filter(c=>parseC(c));
  const pn=parseC(css('--panel'))||[255,255,255,1],dark=lum(pn)<.25;
  for(let i=out.length;i<n;i++)out.push(hslHex((i*137.508+20)%360,66,dark?64:46));
  return out.slice(0,n);
}
let SC={};
function buildStatusColors(){
  SC={};const used=new Set(),extra=distinct(14);let xi=0;
  [...new Set(T.rows.map(r=>val(r,'status')||'(no status)'))].sort((a,b)=>rank(a)-rank(b)).forEach(s=>{
    const r=rank(s);let c=ST[r===0?0:r===3?3:r===2?2:1]||'#0f6fde';
    while(used.has(c)&&xi<extra.length)c=extra[xi++];
    used.add(c);SC[s]=c;
  });
}
const sc=s=>SC[s]||ST[rank(s)===0?0:rank(s)===3?3:rank(s)===2?2:1]||'#0f6fde';
function keyInfo(r){
  const raw=val(r,'key').trim();if(!raw)return null;
  if(/^https?:\/\//i.test(raw)){const m=raw.match(/\/browse\/([^/?#]+)/)||raw.match(/([A-Za-z][A-Za-z0-9]+-\d+)/);return{label:m?m[1]:raw.replace(/^https?:\/\//,'').slice(0,24),href:raw}}
  const jb=jiraBase(),num=/^\d+$/.test(raw);
  return{label:num?'#'+raw:raw,href:jb&&!num?jb+encodeURIComponent(raw):''};
}
function keyChip(r){
  const k=keyInfo(r);if(!k)return '';
  return k.href?`<a class="key" href="${esc(k.href)}" target="_blank" rel="noopener" title="Open in Jira">${esc(k.label)}</a>`:`<span class="key" title="Jira ticket no">${esc(k.label)}</span>`;
}
function dateKeyOf(r,col){
  const v=col&&r[col];
  if(v===''||v==null||v===false)return null;
  if(v instanceof Date)return ymd(v);
  const t=String(v).trim();
  if(/^\d{4}-\d{2}-\d{2}/.test(t))return t.slice(0,10);
  const d=new Date(t);return isNaN(d)?null:localKey(d);
}
function dueKey(r){return dateKeyOf(r,T.map.due)}
const shortDay=k=>new Date(k).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const dnum=r=>{const k=dueKey(r);return k?Date.parse(k):9e15};
const dueMatch=(r,m)=>{if(isDone(val(r,'status')))return false;const k=dueKey(r);if(!k)return false;return m==='over'?k<todayKey():k===todayKey()};
function late(r){return dueMatch(r,'over')}
function tview(){
  buildStatusColors();
  const m=T.map,q=T.q.toLowerCase(),stOf=r=>val(r,'status')||'(no status)';
  const base=T.rows.map((r,i)=>[r,i]).filter(([r])=>(!q||Object.values(r).some(v=>fmt(v).toLowerCase().includes(q)))&&(!T.fa||(val(r,'assignee')||'(none)')===T.fa)&&(!T.fp||(val(r,'priority')||'(none)')===T.fp)&&(!T.fm||(val(r,'module')||'(none)')===T.fm)&&(!T.fd||dueMatch(r,T.fd)));
  const sts=m.status?[...new Set(T.rows.map(stOf))].map((s,i)=>[s,i]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).map(x=>x[0]):[];
  let list=T.fs?base.filter(([r])=>stOf(r)===T.fs):base;
  if(T.sort){const k=T.sort==='prio'?r=>prank(val(r,'priority')):T.sort==='due'?dnum:r=>rank(stOf(r));list=[...list].sort((a,b)=>k(a[0])-k(b[0]))}
  return{base,sts,list,stOf};
}
function renderMeta(){
  updateBell();
  if(!T.rows.length){$('#tstats').innerHTML='';$('#schips').innerHTML='';$('#tprog').innerHTML='';return}
  const m=T.map,{base,sts,list,stOf}=tview();
  const done=list.filter(([r])=>isDone(val(r,'status'))).length,lt=list.filter(([r])=>late(r)).length,pct=list.length?Math.round(done/list.length*100):0;
  $('#tstats').innerHTML=[['Tasks',list.length],['Open',list.length-done],['Done',done],['Overdue',lt]].map(k=>`<div class="card kpi"><small>${k[0]}</small><b>${k[1]}</b></div>`).join('');
  $('#tprog').innerHTML=m.status?`<div class="pl"><span>Progress</span><b>${pct}% done</b></div><div class="pb"><i style="width:${pct}%"></i></div>`:'';
  $('#schips').innerHTML=m.status?`<button class="sl ${T.fs?'':'on'}" data-s=""><i></i><span>All</span><b>${base.length}</b></button>`+sts.map(s=>`<button class="sl ${T.fs===s?'on':''}" data-s="${esc(s)}"><i style="--d:${sc(s)}"></i><span>${esc(s)}</span><b>${base.filter(([r])=>stOf(r)===s).length}</b></button>`).join(''):'';
}
function renderBoard(anim){
  const bd=$('#board');
  persistUi();
  if(!T.rows.length){bd.innerHTML='<div class="empty">This sheet has no rows. Pick another sheet, or set the header row.</div>';renderMeta();return}
  const m=T.map,{sts,list,stOf}=tview();renderMeta();
  bd.classList.toggle('anim',!!anim);
  bd.innerHTML=list.length?(tLayout==='bars'?BARHEAD:'')+list.map(([r,i],n)=>{
    const a=val(r,'assignee'),p=val(r,'priority'),d=val(r,'due'),cur=stOf(r),t=val(r,'title')||'(untitled)',k=val(r,'key'),mo=val(r,'module'),jb=jiraBase();
    const keyEl=keyChip(r);
    if(tLayout==='bars')return `<div class="tcw" style="--n:${Math.min(n,14)}"><div class="tc tb" tabindex="0" data-i="${i}" style="--sc:${sc(cur)};--pc:${pcol(p)}">
      <span class="tb-k">${keyEl}</span><span class="tb-m">${mo?`<span class="mod" title="Module">${esc(mo)}</span>`:''}</span>
      <div class="tb-t" title="${esc(t)}">${esc(t)}</div>
      <span class="tb-p">${p?`<span class="pr ${pcls(p)}">${esc(p)}</span>`:''}</span>
      <span class="tb-who">${a?`<span class="av" title="${esc(a)}">${esc(a.trim().slice(0,2).toUpperCase())}</span><span class="nm" title="${esc(a)}">${esc(a)}</span>`:''}</span>
      <span class="dd ${d&&late(r)?'late':''}">${d?esc(shortDate(d).replace('Due ','')):''}</span>
      ${m.status?`<select class="sv" aria-label="Status">${sts.map(x=>`<option value="${esc(x)}" ${x===cur?'selected':''}>${esc(x)}</option>`).join('')}</select>`:''}
    </div></div>`;
    return `<div class="tcw" style="--n:${Math.min(n,14)}"><div class="tc" tabindex="0" data-i="${i}" style="--sc:${sc(cur)};--pc:${pcol(p)}">
      <div class="tc-top">${mo?`<span class="mod" title="Module">${esc(mo)}</span>`:''}${p?`<span class="pr ${pcls(p)}" style="margin-left:auto">${esc(p)}</span>`:''}</div>
      <div class="tc-t"><span>${esc(t)}</span></div>
      ${a||d?`<div class="tc-m">${a?`<span class="av" title="${esc(a)}">${esc(a.trim().slice(0,2).toUpperCase())}</span><span class="nm" title="${esc(a)}">${esc(a)}</span>`:'<span class="nm"></span>'}${d?`<span class="dd ${late(r)?'late':''}">${esc(shortDate(d))}</span>`:''}</div>`:''}
      <div class="tc-f">${keyEl}${m.status?`<select class="sv" aria-label="Status">${sts.map(x=>`<option value="${esc(x)}" ${x===cur?'selected':''}>${esc(x)}</option>`).join('')}</select>`:''}</div>
    </div></div>`}).join(''):'<div class="empty">No tasks match these filters.</div>';
  requestAnimationFrame(measureCards);
}
function measureCards(){
  if($('#tasks').hidden)return;
  const ts=[...document.querySelectorAll('#board .tc-t')];
  ts.forEach(t=>{t.classList.remove('fit','clipped');t.style.removeProperty('--ch');t.style.removeProperty('--full')});
  const ms=ts.map(t=>[t,t.clientHeight,t.scrollHeight]);
  ms.forEach(([t,h,f])=>{
    if(f>h+1){t.classList.add('clipped');t.style.setProperty('--ch',h+'px');t.style.setProperty('--full',f+'px')}
    else t.classList.add('fit');
  });
}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(measureCards,150)});
$('#schips').onclick=e=>{const b=e.target.closest('.sl');if(b){T.fs=b.dataset.s;renderBoard(true)}};
const bd=$('#board');
bd.onchange=e=>{if(e.target.classList.contains('sv'))setStatus(+e.target.closest('.tc').dataset.i,e.target.value)};
bd.onclick=e=>{if(e.target.closest('select,a'))return;const t=e.target.closest('.tc');if(t)openTask(+t.dataset.i,t)};
bd.onkeydown=e=>{if(e.key==='Enter'&&e.target.classList.contains('tc'))openTask(+e.target.dataset.i,e.target)};
