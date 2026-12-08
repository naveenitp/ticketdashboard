/* ---------- collapsible sidebars ---------- */
document.querySelectorAll('.sbt').forEach(b=>{
  const box=$('#'+b.dataset.sb),key='tib-sb-'+b.dataset.sb;
  const apply=c=>{box.classList.toggle('sbc',c);b.setAttribute('aria-expanded',String(!c));b.title=c?'Expand sidebar':'Collapse sidebar';b.setAttribute('aria-label',b.title)};
  apply(store.get(key)==='1');
  b.onclick=()=>{const c=!box.classList.contains('sbc');store.set(key,c?'1':'0');apply(c);setTimeout(measureCards,340)};
});
