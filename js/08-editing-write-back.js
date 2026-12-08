/* ---------- editing + write-back ---------- */
function coerce(col,txt){
  const s=T.rows.find(r=>r[col]!==''&&r[col]!=null),t=s&&s[col];
  if(t instanceof Date){if(txt.trim()==='')return '';const m=txt.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/),d=m?new Date(+m[1],+m[2]-1,+m[3]):new Date(txt);return isNaN(d)?txt:d}
  if(typeof t==='number'){if(txt.trim()==='')return '';return isNaN(+txt)?txt:+txt}
  return txt;
}
function setCell(i,col,v){
  const r=T.rows[i],ci=T.meta.colIdx[col];
  if(!ci)return;
  r[col]=v;
  writeCell(T.sheet,r.__row,ci,v);
  if(T.sheet===dashSheet)dashStale=true;
  pending=pending.filter(e=>!(e.sheet===T.sheet&&e.row===r.__row&&e.col===ci));
  pending.push({sheet:T.sheet,row:r.__row,col:ci,header:T.meta.hdr[col]||'',headerRow:T.meta.headerRow,value:v instanceof Date?ymd(v):v});
  if(src.kind==='gsheet'&&src.syncUrl)flushGs();else updateSync();
  renderDeadlines();updateBell();if($('#ndlg').open)fillNotify();
}
function setStatus(i,v){
  setCell(i,T.map.status,v==='(no status)'?'':v);
  const c=document.querySelector(`.tc[data-i="${i}"]`);
  if(T.fs||T.sort==='status'||!c){renderBoard();return}
  c.style.setProperty('--sc',sc(v));
  const sv=c.querySelector('.sv');if(sv)sv.value=v;
  renderMeta();
}
async function postEdit(e){
  const body=JSON.stringify({sheet:e.sheet,gid:src.gid[e.sheet]||'',row:e.row,col:e.col,header:e.header,headerRow:e.headerRow,value:e.value});
  const o={method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body};
  try{const r=await fetch(src.syncUrl,o),j=await r.json();if(j.ok)return true;sy.err=j.error||'rejected';return false}
  catch(err){try{await fetch(src.syncUrl,{...o,mode:'no-cors'});return true}catch(e2){sy.err='network error';return false}}
}
async function flushGs(){
  if(flushing||!src.syncUrl)return;
  flushing=true;sy.err='';updateSync();
  while(pending.length){
    if(!(await postEdit(pending[0])))break;
    pending.shift();
  }
  flushing=false;updateSync();
}
function canOverwrite(){return !!src.handle&&src.kind==='file'&&/\.(xlsx|xls|csv|tsv)$/i.test(src.name)}
function download(){
  XLSX.writeFile(wb,(src.name||'workbook').replace(/\.[^.]+$/,'')+'-updated.xlsx',{cellDates:true});
  pending=[];updateSync('Downloaded an updated copy');
}
async function saveAll(){
  if(canOverwrite()){
    if(!confirmed){
      if(!confirm('This writes your changes back into the original file. Any cell styling or charts inside the Excel file may be lost. Continue? (Cancel downloads a separate updated copy instead.)')){download();return}
      confirmed=true;
    }
    try{
      if(src.handle.requestPermission&&(await src.handle.requestPermission({mode:'readwrite'}))!=='granted')throw 0;
      const ext=src.name.match(/\.([^.]+)$/)[1].toLowerCase(),w=await src.handle.createWritable();
      if(ext==='csv'||ext==='tsv')await w.write(XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]],{FS:ext==='tsv'?'\t':','}));
      else await w.write(XLSX.write(wb,{bookType:ext==='xls'?'biff8':'xlsx',type:'array',cellDates:true}));
      await w.close();pending=[];updateSync('Saved to '+src.name);return;
    }catch(e){}
  }
  download();
}
function updateSync(note){
  const el=$('#sync'),sv=$('#save'),sb=$('#syncbtn');
  if(!wb){$('#bell').hidden=true;el.hidden=sv.hidden=sb.hidden=true;$('#clear').hidden=$('#refresh').hidden=true;return}
  $('#clear').hidden=false;$('#refresh').hidden=src.kind!=='gsheet';persistWb();
  const n=pending.length,gs=src.kind==='gsheet';let t,cls='ok';
  el.hidden=false;sb.hidden=!gs;sb.textContent=src.syncUrl?'Sync settings':'Set up sync';
  if(gs&&src.syncUrl){
    sv.hidden=true;
    if(flushing){t='Syncing to Google Sheet…';cls='busy'}
    else if(n){t=`${n} change${n>1?'s':''} not synced${sy.err?' ('+sy.err+')':''} – click to retry`;cls='warn'}
    else t=note||'Synced with Google Sheet';
  }else{
    if(n){t=`${n} unsaved change${n>1?'s':''}${gs?' – set up sync to update the Google Sheet':''}`;cls='warn'}
    else t=note||(src.kind==='sample'?'Sample data':'No changes yet');
    sv.hidden=!n;sv.textContent=canOverwrite()?'Save to file':'Download updated file';
  }
  el.className='sync '+cls;el.textContent=t;
}
$('#sync').onclick=()=>{if(src.kind==='gsheet'&&src.syncUrl&&pending.length)flushGs()};
$('#save').onclick=saveAll;
$('#texp').onclick=()=>{
  const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(T.rows,{cellDates:true}),'Tasks');
  XLSX.writeFile(w,'tasks-export.xlsx',{cellDates:true});
};
