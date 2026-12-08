/* ---------- keep data after refresh (IndexedDB) ---------- */
const DROP=$('#main').innerHTML,BOARD0=$('#board').innerHTML,SUB0=$('#sub').textContent;
const idb={
  db:null,
  open(){return new Promise((res,rej)=>{if(this.db)return res(this.db);try{const r=indexedDB.open('tib',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{this.db=r.result;res(this.db)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})},
  async get(k){const db=await this.open();return new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
  async set(k,v){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})},
  async clear(){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').clear();t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
};
let tW,tU;
function persistWb(){
  clearTimeout(tW);
  tW=setTimeout(async()=>{
    if(!wb)return;
    try{
      const data=XLSX.write(wb,{type:'array',bookType:'xlsx',cellDates:true});
      const rec={data,src:{kind:src.kind,name:src.name,gsId:src.gsId,gid:src.gid,syncUrl:src.syncUrl},pending:pending.map(e=>({...e}))};
      try{await idb.set('wb',{...rec,handle:src.handle})}catch(e){await idb.set('wb',rec)}
    }catch(e){}
  },150);
}
function collectUi(){
  return{view,dsheet:$('#sheet').value,hrow:$('#hrow').value,charts:charts.map(c=>({...c})),hide:hideEmpty,tsheet:$('#tsheet').value,throw:$('#throw').value,map:{...T.map},sort:T.sort};
}
function persistUi(){
  clearTimeout(tU);
  tU=setTimeout(async()=>{if(!wb)return;try{await idb.set('ui',collectUi())}catch(e){}},250);
}
function applyUi(u){
  if(!u||!wb)return;
  hideEmpty=u.hide!==false;$('#hide').checked=hideEmpty;
  if(u.dsheet&&wb.SheetNames.includes(u.dsheet)){
    $('#sheet').value=u.dsheet;$('#hrow').value=u.hrow||'';useSheet(u.dsheet);
    if(rows.length&&Array.isArray(u.charts)){
      const ok=u.charts.filter(c=>cols.includes(c.col));
      if(ok.length||!u.charts.length){charts=ok;drawFields();renderDash()}
    }
  }
  if(u.tsheet&&wb.SheetNames.includes(u.tsheet)){
    $('#tsheet').value=u.tsheet;$('#throw').value=u.throw||'';useTasks(u.tsheet);
    if(u.map){Object.keys(u.map).forEach(k=>{if(u.map[k]&&T.cols.includes(u.map[k]))T.map[k]=u.map[k]});buildBar()}
    T.sort=u.sort||'';$('#tsort').value=T.sort;renderBoard(true);
  }
  setView(u.view||'dash');
}
async function clearAll(){
  const n=pending.length;
  if(!confirm('Clear the imported data from this browser?'+(n?`\n\nYou have ${n} change${n>1?'s':''} that ${n>1?'are':'is'} not saved to the file or sheet yet, and ${n>1?'they':'it'} will be lost.`:'')))return;
  clearTimeout(tW);clearTimeout(tU);hideToast();
  Object.values(inst).forEach(i=>i.destroy());inst={};
  wb=null;src={kind:'',name:'',handle:null,gsId:'',gid:{},syncUrl:''};pending=[];confirmed=false;
  rows=[];cols=[];info={};charts=[];filters={};dashSheet='';dashStale=false;
  T={rows:[],cols:[],map:{},meta:{colIdx:{},hdr:{},headerRow:1},sheet:'',q:'',fa:'',fp:'',fs:'',sort:''};
  $('#main').style.gridColumn='1/-1';$('#main').innerHTML=DROP;$('#side').hidden=true;$('#fields').innerHTML='';
  $('#board').innerHTML=BOARD0;$('#tstats').innerHTML='';$('#schips').innerHTML='';$('#tprog').innerHTML='';
  $('#tfa').innerHTML='';$('#tfp').innerHTML='';$('#tmapbody').innerHTML='';$('#tq').value='';$('#tsort').value='';
  $('#sheet').innerHTML='';$('#tsheet').innerHTML='';$('#hrow').value='';$('#throw').value='';
  $('#sub').textContent=SUB0;
  setView('dash');updateSync();
  try{await idb.clear()}catch(e){}
}
$('#clear').onclick=clearAll;
(async()=>{
  try{
    const rec=await idb.get('wb');
    if(!rec||!rec.data||wb)return;
    const ui=(await idb.get('ui'))||{};
    wb=XLSX.read(rec.data,{type:'array',cellDates:true});
    const r=rec.src||{};
    src={kind:r.kind||'file',name:r.name||'Saved workbook',handle:rec.handle||null,gsId:r.gsId||'',gid:r.gid||{},syncUrl:r.syncUrl||store.get('tib-sync-'+(r.gsId||''))||''};
    pending=rec.pending||[];
    hideEmpty=ui.hide!==false;$('#hide').checked=hideEmpty;
    wbReady();applyUi(ui);
    if(src.kind==='gsheet'&&src.syncUrl&&pending.length)flushGs();
  }catch(e){}
})();
updateSync();
