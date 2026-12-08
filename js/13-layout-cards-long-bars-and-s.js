/* ---------- layout (cards / long bars) and size ---------- */
const BARHEAD='<div class="tb-head"><span class="tb-k">Ticket</span><span class="tb-m">Module</span><span class="tb-t0">Summary</span><span class="tb-p">Priority</span><span class="tb-who">Assignee</span><span class="dd">Due</span><span class="tb-s">Status</span></div>';
const SZ={w:[220,260,300,360,440],h:[172,192,208,242,282],f:[13,14,15,16,18],bh:[40,48,56,70,86],bf:[12,13,14,15,17],bl:[1,1,1,2,2]};
let tLayout=store.get('tib-layout')==='bars'?'bars':'cards',tSize=Math.min(5,Math.max(1,parseInt(store.get('tib-size'))||3));
function applyLayout(){
  const b=$('#board'),i=tSize-1,st=b.style;
  b.classList.toggle('bars',tLayout==='bars');
  st.setProperty('--cw',SZ.w[i]+'px');st.setProperty('--cardh',SZ.h[i]+'px');st.setProperty('--cfs',SZ.f[i]+'px');
  st.setProperty('--barh',SZ.bh[i]+'px');st.setProperty('--bfs',SZ.bf[i]+'px');st.setProperty('--lines',SZ.bl[i]);
  $('#lyC').classList.toggle('on',tLayout==='cards');$('#lyB').classList.toggle('on',tLayout==='bars');
  $('#tsize').value=tSize;$('#tsize').title=(tLayout==='bars'?'Bar height':'Card size')+': '+tSize+' of 5';
}
$('#lyC').onclick=()=>{tLayout='cards';store.set('tib-layout','cards');applyLayout();renderBoard(true)};
$('#lyB').onclick=()=>{tLayout='bars';store.set('tib-layout','bars');applyLayout();renderBoard(true)};
$('#tsize').oninput=e=>{tSize=+e.target.value;store.set('tib-size',String(tSize));applyLayout();requestAnimationFrame(measureCards)};
applyLayout();
