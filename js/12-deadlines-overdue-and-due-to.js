/* ---------- deadlines: overdue and due today ---------- */
function deadlines(){
  const over=[],now=[],today=todayKey();
  if(!T.map.due)return{over,now};
  T.rows.forEach((r,i)=>{
    if(isDone(val(r,'status')))return;
    const k=dueKey(r);if(!k)return;
    if(k<today)over.push([r,i,k]);else if(k===today)now.push([r,i,k]);
  });
  over.sort((a,b)=>a[2]<b[2]?-1:a[2]>b[2]?1:0);
  return{over,now};
}
function dlItems(list,tone){
  if(!list.length)return `<div class="empty" style="padding:14px">${tone==='over'?'Nothing overdue. Nice work.':'Nothing due today.'}</div>`;
  const today=Date.parse(todayKey());
  return list.map(([r,i,k])=>{
    const dd=Math.round((today-Date.parse(k))/864e5),st=val(r,'status'),a=val(r,'assignee'),key=(keyInfo(r)||{}).label||'',t=val(r,'title')||'(untitled)';
    return `<button class="dli" data-i="${i}" style="--tone:var(--${tone==='over'?'p0':'p1'});--sc:${sc(st||'(no status)')}">${key?`<span class="key">${esc(key)}</span>`:''}<span class="t" title="${esc(t)}">${esc(t)}</span>${a?`<small>${esc(a)}</small>`:''}<span class="late-d">${tone==='over'?dd+' day'+(dd>1?'s':'')+' late':'Due today'}</span>${st?`<span class="sp2">${esc(st)}</span>`:''}</button>`;
  }).join('');
}
function renderDeadlines(){
  const el=$('#dl');if(!el)return;
  if(!T.rows.length||!T.map.due){el.innerHTML='';return}
  buildStatusColors();
  const {over,now}=deadlines();
  const panel=(cls,title,sub,list,tone,fd)=>`<div class="card dlc ${cls}" style="--tone:var(--${tone})"><div class="th"><strong>${title}</strong><span class="cnt">${list.length}</span><small>${sub}</small><button class="lnk" data-fd="${fd}" style="margin-left:auto">Open in Tasks</button></div><div class="dll">${dlItems(list,fd==='over'?'over':'today')}</div></div>`;
  el.innerHTML=`<div class="dlg2">${panel('od','Overdue','timeline crossed',over,'p0','over')}${panel('td','Due today','timeline ends today',now,'p1','today')}</div>`;
}
function gotoDue(fd){T.fd=fd;T.fs='';T.q='';$('#tq').value='';$('#tfd').value=fd;setView('tasks')}
$('#main').addEventListener('click',e=>{
  const it=e.target.closest('.dli');if(it){openTask(+it.dataset.i,it);return}
  const f=e.target.closest('[data-fd]');if(f)gotoDue(f.dataset.fd);
});
function updateBell(){
  const b=$('#bell');if(!b)return;
  if(!wb||!T.rows.length||!T.map.due){b.hidden=true;return}
  const {over,now}=deadlines(),n=over.length+now.length,bb=$('#bellb');
  b.hidden=false;bb.textContent=n;bb.hidden=!n;bb.className='bb'+(over.length?'':' warn');
  b.title=n?`${over.length} overdue, ${now.length} due today`:'No overdue or due-today tickets';
}
function fillNotify(){
  buildStatusColors();
  const {over,now}=deadlines();
  $('#ndlg').innerHTML=`<div class="dl-in"><div class="dl-hd"><div><h3 class="dl-h">Deadline alerts</h3><div class="dl-k">${esc(todayKey())} · ${over.length} overdue · ${now.length} due today</div></div><button class="dl-x" data-close aria-label="Close">✕</button></div>
    <h4 class="ah">Overdue (${over.length})</h4><div class="dll" style="--tone:var(--p0)">${dlItems(over,'over')}</div>
    <h4 class="ah">Due today (${now.length})</h4><div class="dll">${dlItems(now,'today')}</div>
    <div class="dl-ft"><button class="lnk" data-fd="over">Open overdue in Tasks</button><button class="primary" data-close>Close</button></div></div>`;
}
function openNotify(from){fillNotify();openDlg($('#ndlg'),from)}
$('#bell').onclick=e=>openNotify(e.currentTarget);
$('#ndlg').addEventListener('click',e=>{
  const it=e.target.closest('.dli');if(it){openTask(+it.dataset.i,it);return}
  const f=e.target.closest('[data-fd]');if(f){closeDlg($('#ndlg'));gotoDue(f.dataset.fd)}
});
let toastT;
function hideToast(){const t=$('#toast');if(t.hidden)return;clearTimeout(toastT);t.classList.add('out');setTimeout(()=>{t.hidden=true;t.classList.remove('out')},300)}
function showToast(){
  if(!wb||!T.map.due)return;
  const {over,now}=deadlines();if(!over.length&&!now.length)return;
  const t=$('#toast'),parts=[over.length?over.length+' overdue':'',now.length?now.length+' due today':''].filter(Boolean).join(' · ');
  t.innerHTML=`<span class="ti">${over.length?'⚠️':'🔔'}</span><div><b>${parts}</b><div class="dl-k">Timeline alerts for ${esc(T.sheet)}</div></div><button class="primary" id="tview">View</button><button class="dl-x" id="tdis" aria-label="Dismiss">✕</button>`;
  t.classList.remove('out');t.hidden=false;
  const b=$('#bell');b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring');
  clearTimeout(toastT);toastT=setTimeout(hideToast,15000);
}
$('#toast').addEventListener('click',e=>{
  if(e.target.id==='tview'){hideToast();openNotify($('#bell'))}
  if(e.target.id==='tdis')hideToast();
});
