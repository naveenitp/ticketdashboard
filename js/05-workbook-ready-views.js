/* ---------- workbook ready / views ---------- */
function wbReady(){
  const names=wb.SheetNames,has=n=>!!(wb.Sheets[n]&&wb.Sheets[n]['!ref']);
  const hid=i=>wb.Workbook&&wb.Workbook.Sheets&&wb.Workbook.Sheets[i]&&wb.Workbook.Sheets[i].Hidden;
  const opts=names.map((n,i)=>`<option value="${esc(n)}">${esc(n)}${has(n)?'':' (empty)'}${hid(i)?' (hidden)':''}</option>`).join('');
  $('#sheet').innerHTML=opts;$('#tsheet').innerHTML=opts;
  $('#hrow').value='';$('#throw').value='';
  const ne=names.filter(has),skip=/^(lists?|how to use|read ?me|instructions?|lookup|help|notes)$/i,ne2=ne.filter(n=>!skip.test(n)),pool=ne2.length?ne2:(ne.length?ne:names);
  const tg=pool.find(n=>/task|ticket|issue|jira|backlog|sprint/i.test(n));
  const d=pool.find(n=>n!==tg)||pool[0];
  $('#sheet').value=d;$('#tsheet').value=tg||pool[0];
  $('#sub').textContent=`${src.name} · ${names.length} sheet${names.length>1?'s':''} · saved in this browser`;
  useSheet(d);useTasks($('#tsheet').value);setView(view);updateSync();updateBell();showToast();
}
function setView(v){
  view=v;
  $('#app').hidden=v!=='dash';$('#tasks').hidden=v!=='tasks';
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  const multi=!!wb&&wb.SheetNames.length>1;
  if(v==='tasks')renderBoard(true);
  if(v==='dash')refreshDash();
  $('#hrow').hidden=!(!!wb&&v==='dash');$('#throw').hidden=!(!!wb&&v==='tasks');
  $('#sheet').hidden=!(multi&&v==='dash');$('#tsheet').hidden=!(multi&&v==='tasks');
  persistUi();
}
document.querySelector('.tabs').onclick=e=>{if(e.target.dataset.v)setView(e.target.dataset.v)};
$('#sheet').onchange=e=>{$('#hrow').value='';useSheet(e.target.value)};
$('#hrow').onchange=()=>useSheet($('#sheet').value);
$('#tsheet').onchange=e=>{$('#throw').value='';useTasks(e.target.value)};
$('#throw').onchange=()=>useTasks($('#tsheet').value);
