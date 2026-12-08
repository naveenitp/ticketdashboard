/* ---------- Google Sheets ---------- */
async function fetchGsWorkbook(id,gids){
  try{
    const r=await fetch(`https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`);
    if(r.ok)return{wb:XLSX.read(await r.arrayBuffer(),{type:'array',cellDates:true}),gid:{}};
  }catch(e){}
  const w=XLSX.utils.book_new(),gid={};
  for(const g of gids){
    const r=await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&gid=${g}`);
    if(!r.ok)throw 0;
    const w2=XLSX.read(await r.text(),{type:'string',cellDates:true}),name='Tab '+g;
    XLSX.utils.book_append_sheet(w,w2.Sheets[w2.SheetNames[0]],name);gid[name]=g;
  }
  return{wb:w,gid};
}
$('#gs').onclick=async()=>{
  const u=prompt('Paste your Google Sheets link (sharing must be "Anyone with the link can view"):');
  if(!u)return;
  const m=u.match(/\/d\/([a-zA-Z0-9_-]+)/),g=u.match(/[#&?]gid=(\d+)/);
  if(!m){alert('That does not look like a Google Sheets link.');return}
  if(pending.length&&!confirm('You have changes that are not saved yet. Importing replaces them. Continue?'))return;
  try{
    const same=wb&&src.kind==='gsheet'&&src.gsId===m[1];
    const gids=[...new Set([...(same?Object.values(src.gid):[]),g?g[1]:'0'])];
    const res=await fetchGsWorkbook(m[1],gids);
    wb=res.wb;pending=[];
    src={kind:'gsheet',name:'Google Sheet',handle:null,gsId:m[1],gid:res.gid,syncUrl:store.get('tib-sync-'+m[1])||''};
    wbReady();
    if(Object.keys(res.gid).length)alert('Google only allowed the tab in your link to load. To add another tab, click Google Sheet again and paste that tab’s link (it includes gid=…). Or download the sheet as Excel and import the file to get every tab at once.');
  }catch(e){alert('Could not load the sheet. Check that sharing is set to "Anyone with the link can view".')}
};
async function refreshGs(){
  if(src.kind!=='gsheet')return;
  if(pending.length&&!confirm('You have changes that are not synced yet. Refreshing replaces them with the sheet’s current data. Continue?'))return;
  const ui=collectUi(),btn=$('#refresh'),gids=Object.values(src.gid);
  btn.disabled=true;btn.textContent='Refreshing…';
  try{
    const res=await fetchGsWorkbook(src.gsId,gids.length?gids:['0']);
    wb=res.wb;src.gid=res.gid;pending=[];wbReady();applyUi(ui);
  }catch(e){alert('Could not refresh. Check that the sheet is still shared with "Anyone with the link can view".')}
  btn.disabled=false;btn.textContent='Refresh';
}
$('#refresh').onclick=refreshGs;
