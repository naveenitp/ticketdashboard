/* ---------- animated dialogs ---------- */
function openDlg(d,from){
  d.classList.remove('closing');d.showModal();
  const b=d.getBoundingClientRect();let o={x:0,y:0};
  if(from){const c=from.getBoundingClientRect();o={x:c.left+c.width/2-(b.left+b.width/2),y:c.top+c.height/2-(b.top+b.height/2)}}
  d._o=o;
  d.animate([{transform:`translate(${o.x}px,${o.y}px) scale(.3)`,opacity:0},{transform:'none',opacity:1}],{duration:dur(340),easing:'cubic-bezier(.2,.8,.2,1)'});
}
function closeDlg(d){
  if(!d.open||d.classList.contains('closing'))return;
  d.classList.add('closing');const o=d._o||{x:0,y:0};
  const a=d.animate([{transform:'none',opacity:1},{transform:`translate(${o.x}px,${o.y}px) scale(.3)`,opacity:0}],{duration:dur(260),easing:'cubic-bezier(.5,0,1,.6)',fill:'forwards'});
  a.onfinish=()=>{d.close();a.cancel();d.classList.remove('closing')};
}
['dlg','sdlg','adlg','ndlg'].forEach(id=>{
  const d=$('#'+id);let down=false;
  d.addEventListener('mousedown',e=>{down=e.target===d});
  d.addEventListener('click',e=>{if((e.target===d&&down)||e.target.closest('[data-close]'))closeDlg(d)});
  d.addEventListener('cancel',e=>{e.preventDefault();closeDlg(d)});
});

/* expanded task (editable) */
let dIdx=-1,dShowEmpty=false,dMode='view';
function openTask(i,from){dIdx=i;dShowEmpty=false;dMode='view';fillDlg();openDlg($('#dlg'),from)}
function fillDlg(swap){dMode==='edit'?fillEdit(swap):fillView(swap)}
function timelineHtml(r){
  const m=T.map,due=dueKey(r),st=dateKeyOf(r,m.start),done=isDone(val(r,'status')),today=todayKey();
  if(!due&&!st)return '<div class="muted">No dates in the sheet.</div>';
  const day=k=>Date.parse(k)/864e5;
  let note='',tone='',pct=null;
  if(due){
    const dd=Math.round(day(due)-day(today));
    note=done?'Completed':dd<0?`${-dd} day${dd<-1?'s':''} overdue`:dd===0?'Due today':`${dd} day${dd>1?'s':''} left`;
    tone=done?'ok':dd<0?'bad':dd===0?'warn':'';
  }
  if(st&&due){const span=day(due)-day(st);pct=span<=0?100:Math.max(0,Math.min(100,Math.round((day(today)-day(st))/span*100)))}
  if(done&&pct!=null)pct=100;
  return `<div class="tl ${tone}"><div class="tl-h"><span>${st?'Start · <b>'+shortDay(st)+'</b>':''}</span><span>${due?'Due · <b>'+shortDay(due)+'</b>':''}</span></div>${pct!=null?`<div class="tl-bar"><i style="width:${pct}%"></i><b style="left:${pct}%"></b></div>`:''}${note?`<div class="tl-s">${note}</div>`:''}</div>`;
}
function fillView(swap){
  buildStatusColors();
  const r=T.rows[dIdx],m=T.map;
  const key=val(r,'key'),mo=val(r,'module'),t=val(r,'title')||'(untitled)',st=val(r,'status'),p=val(r,'priority'),a=val(r,'assignee'),desc=m.desc?fmt(r[m.desc]):'';
  const shown=new Set([m.key,m.title,m.status,m.priority,m.assignee,m.module,m.desc,m.due,m.start].filter(Boolean));
  const others=T.cols.filter(c=>!shown.has(c)&&r[c]!==''&&r[c]!=null);
  const fact=(l,v)=>`<div class="dv-f"><small>${l}</small><b>${v}</b></div>`;
  $('#dlg').innerHTML=`<div class="dl-in${swap?' swp':''}">
    <div class="dl-hd"><div><div class="dl-k">${keyChip(r)}</div><h3 class="dl-h">${esc(t)}</h3></div><button class="dl-x" data-close aria-label="Close">✕</button></div>
    <div class="dv-facts">
      ${m.status?fact('Status',st?`<span class="sp2" style="--sc:${sc(st)}">${esc(st)}</span>`:'—'):''}
      ${m.module?fact('Module',mo?esc(mo):'—'):''}
      ${p?fact('Priority',`<span class="pr ${pcls(p)}">${esc(p)}</span>`):''}
      ${a?fact('Assignee',esc(a)):''}
    </div>
    <h4 class="ah">Description</h4>
    <div class="dv-desc">${desc?esc(desc):'<span class="muted">No description in the sheet.</span>'}</div>
    <h4 class="ah">Timeline</h4>
    ${timelineHtml(r)}
    ${others.length?`<h4 class="ah">More details</h4><div class="dv-more">${others.map(c=>`<span>${esc(c)}</span><span>${esc(fmt(r[c]))}</span>`).join('')}</div>`:''}
    <div class="dl-ft"><button class="primary" id="dedit">Edit</button><button data-close>Close</button></div></div>`;
}
function fillEdit(swap){
  const r=T.rows[dIdx],m=T.map;
  const sts=m.status?[...new Set(T.rows.map(x=>val(x,'status')).filter(Boolean))]:[];
  const prs=m.priority?[...new Set(T.rows.map(x=>val(x,'priority')).filter(Boolean))]:[];
  const blank=c=>r[c]===''||r[c]==null;
  const vis=T.cols.map((c,ci)=>[c,ci]).filter(([c])=>dShowEmpty||!blank(c)||c===m.status);
  const emptyN=T.cols.filter(c=>blank(c)&&c!==m.status).length;
  const ctl=([c,ci])=>{
    const v=fmt(r[c]),opts=c===m.status?sts:c===m.priority?prs:null;
    if(opts){const list=[...new Set([...(c===m.status?[]:['']),...opts,v])];return `<select data-ci="${ci}">${list.map(x=>`<option value="${esc(x)}" ${x===v?'selected':''}>${x===''?'(none)':esc(x)}</option>`).join('')}</select>`}
    if(c===m.desc)return `<textarea data-ci="${ci}" rows="4">${esc(v)}</textarea>`;
    return `<input data-ci="${ci}" value="${esc(v)}">`;
  };
  $('#dlg').innerHTML=`<div class="dl-in${swap?' swp':''}"><div class="dl-hd"><div><div class="dl-k">${esc(['Editing',val(r,'key'),val(r,'module')].filter(Boolean).join(' · '))}</div><h3 class="dl-h">${esc(val(r,'title')||'(untitled)')}</h3></div><button class="dl-x" data-close aria-label="Close">✕</button></div>
    <div class="dl-grid">${vis.map(x=>`<label>${esc(x[0])}</label>${ctl(x)}`).join('')}</div>
    ${emptyN?`<button class="lnk" id="tgl">${dShowEmpty?'Hide':'Show'} ${emptyN} empty field${emptyN>1?'s':''}</button>`:''}
    <div class="dl-ft"><span>Changes are saved to the sheet as you go</span><button class="primary" id="dback">Done</button></div></div>`;
}
$('#dlg').addEventListener('change',e=>{
  const t=e.target;if(t.dataset.ci==null)return;
  const c=T.cols[+t.dataset.ci];
  setCell(dIdx,c,coerce(c,t.value));
  if(c===T.map.title)$('#dlg .dl-h').textContent=t.value||'(untitled)';
  buildBar();renderBoard();
});
$('#dlg').addEventListener('click',e=>{
  const id=e.target.id;
  if(id==='tgl'){dShowEmpty=!dShowEmpty;fillDlg()}
  if(id==='dedit'){dMode='edit';fillDlg(true)}
  if(id==='dback'){dMode='view';fillDlg(true)}
});

/* Google Sheet sync setup */
const GCODE=`function doPost(e){
  var d=JSON.parse(e.postData.contents);
  var ss=SpreadsheetApp.getActive(),sh=ss.getSheetByName(d.sheet);
  if(!sh&&d.gid){sh=ss.getSheets().filter(function(s){return String(s.getSheetId())===String(d.gid)})[0]}
  if(!sh)return out({ok:false,error:'sheet not found'});
  if(d.header&&String(sh.getRange(d.headerRow,d.col).getDisplayValue()).trim()!==String(d.header).trim())return out({ok:false,error:'header mismatch'});
  sh.getRange(d.row,d.col).setValue(d.value);
  return out({ok:true});
}
function doGet(){return out({ok:true,sheets:SpreadsheetApp.getActive().getSheets().map(function(s){return s.getName()})})}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}`;
$('#syncbtn').onclick=e=>{
  $('#sdlg').innerHTML=`<div class="dl-in"><div class="dl-hd"><div><h3 class="dl-h">Write changes back to your Google Sheet</h3><div class="dl-k">One-time setup, about two minutes</div></div><button class="dl-x" data-close aria-label="Close">✕</button></div>
  <ol><li>Open your Google Sheet, then <b>Extensions → Apps Script</b>.</li><li>Replace the code with the script below and save.</li><li><b>Deploy → New deployment → Web app</b>. Execute as <b>Me</b>, access <b>Anyone</b>. Copy the Web app URL.</li><li>Paste the URL here.</li></ol>
  <pre id="gcode"></pre>
  <input class="url" id="gurl" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(src.syncUrl)}" aria-label="Web app URL">
  <div class="row"><button id="gcopy">Copy script</button><button id="gtest">Test</button><button class="primary" id="gsave">Save and connect</button>${src.syncUrl?'<button id="gdis">Disconnect</button>':''}<span id="smsg"></span></div>
  <p class="dl-k" style="margin-top:12px">Anyone with that URL can edit the sheet through the script, so keep it private. Once connected, every edit here is written to the sheet right away.</p></div>`;
  $('#gcode').textContent=GCODE;
  openDlg($('#sdlg'),e.currentTarget);
};
$('#sdlg').addEventListener('click',async e=>{
  const id=e.target.id,msg=t=>$('#smsg').textContent=t;
  if(id==='gcopy'){try{await navigator.clipboard.writeText(GCODE);msg('Copied')}catch(_){msg('Select the code and copy it manually')}}
  if(id==='gtest'){
    const u=$('#gurl').value.trim();msg('Testing…');
    try{const j=await (await fetch(u)).json();msg(j.ok?'Connected. Tabs: '+(j.sheets||[]).join(', '):'Script replied with an error')}catch(_){msg('Could not verify from the browser. It may still work, so try saving and editing a task.')}
  }
  if(id==='gsave'){
    const u=$('#gurl').value.trim();
    if(!/^https:\/\/script\.google\.com\//.test(u)){msg('That should be a script.google.com web app URL');return}
    src.syncUrl=u;store.set('tib-sync-'+src.gsId,u);closeDlg($('#sdlg'));updateSync();flushGs();
  }
  if(id==='gdis'){src.syncUrl='';store.set('tib-sync-'+src.gsId,'');closeDlg($('#sdlg'));updateSync()}
});
