/* ---------- present mode ---------- */
function present(on){
  document.body.classList.toggle('present',on);
  $('#present').textContent=on?'Exit':'Present';
  if(on&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  setTimeout(()=>{measureCards();if(rows.length&&!$('#app').hidden)renderDash()},250);
}
$('#present').onclick=()=>present(!document.body.classList.contains('present'));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('present'))present(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('present')&&!$('#dlg').open&&!$('#sdlg').open)present(false)});
