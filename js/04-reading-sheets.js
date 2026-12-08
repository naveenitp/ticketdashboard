/* ---------- reading sheets ---------- */
function readSheet(name,hr){
  const ws=wb.Sheets[name];
  const none={rows:[],cols:[],hr:0,colIdx:{},hdr:{},headerRow:1};
  if(!ws||!ws['!ref'])return none;
  const rng=XLSX.utils.decode_range(ws['!ref']);
  const a=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true,blankrows:true});
  const ok=v=>v!==''&&v!=null,cnt=r=>r.filter(ok).length;
  let h=0;
  if(hr)h=Math.min(hr-1,Math.max(a.length-1,0));
  else{const mx=Math.max(0,...a.slice(0,20).map(cnt)),need=Math.max(1,Math.ceil(mx*.6));h=a.findIndex((r,i)=>i<20&&cnt(r)>=need);if(h<0)h=0}
  const hd=a[h]||[],w=Math.max(hd.length,...a.slice(h).map(r=>r.length));
  const seen={},names=[],hdr={},colIdx={};
  for(let j=0;j<w;j++){
    const raw=ok(hd[j])?String(hd[j] instanceof Date?hd[j].toISOString().slice(0,10):hd[j]).trim():'';
    let n=raw||'Column '+(j+1);
    if(seen[n]){seen[n]++;n+=' ('+seen[n]+')'}else seen[n]=1;
    names.push(n);hdr[n]=raw;colIdx[n]=rng.s.c+j+1;
  }
  const body=a.slice(h+1).map((r,k)=>[r,h+1+k]).filter(([r])=>cnt(r)>0);
  const keep=names.map((n,j)=>ok(hd[j])||body.some(([r])=>ok(r[j])));
  const cols=names.filter((n,j)=>keep[j]);
  const out=body.map(([r,idx])=>{
    const o={};
    names.forEach((n,j)=>{if(keep[j])o[n]=ok(r[j])?r[j]:''});
    Object.defineProperty(o,'__row',{value:rng.s.r+idx+1});
    return o;
  });
  return{rows:out,cols,hr:h+1,colIdx,hdr,headerRow:rng.s.r+h+1};
}
function writeCell(sheet,row,col,v){
  const ws=wb.Sheets[sheet];if(!ws)return;
  const addr=XLSX.utils.encode_cell({r:row-1,c:col-1}),old=ws[addr]||{};
  if(v===''||v==null)delete ws[addr];
  else if(v instanceof Date)ws[addr]={t:'d',v:v,z:old.z};
  else if(typeof v==='number')ws[addr]={t:'n',v:v,z:old.z};
  else ws[addr]={t:'s',v:String(v)};
}
