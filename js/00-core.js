const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const dur=n=>matchMedia('(prefers-reduced-motion:reduce)').matches?0:n;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

let wb=null,src={kind:'',name:'',handle:null,gsId:'',gid:{},syncUrl:''};
let rows=[],cols=[],info={},charts=[],filters={},inst={},hideEmpty=true,dashStale=false,dashSheet='',view='dash';
let pending=[],flushing=false,sy={err:''},confirmed=false;
