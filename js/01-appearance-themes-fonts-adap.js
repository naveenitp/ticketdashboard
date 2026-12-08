/* ---------- appearance: themes, fonts, adaptive text colour ---------- */
const DK='--st0:#9aa4b8;--st1:#5aa7ff;--st2:#f0b43a;--st3:#3fcf8e;--p0:#ff6b78;--p1:#f0c93a;--p2:#3fcf8e;--p3:#8a93a8';
const HERO={
  bw:{bg:'#ffffff',panel:'#ffffff',ink:'#000000',mute:'#444444',line:'#000000',acc:'#000000',acc2:'#eeeeee',h1:'#000000',h2:'#000000',grid:'#cccccc',pal:['#000000','#555555','#888888','#bbbbbb','#333333','#777777','#aaaaaa','#222222'],x:'--st0:#888;--st1:#000;--st2:#555;--st3:#bbb;--p0:#000;--p1:#555;--p2:#999;--p3:#ccc;--sh:4px 4px 0 #000;--shh:6px 6px 0 #000;--hsh:0 3px 0 #000'},
  ironman:{dark:1,bg:'#14090b',panel:'#201215',ink:'#fbebd2',mute:'#c8a98c',line:'#3b2327',acc:'#f5c518',acc2:'#3a2c0e',h1:'#7a0d12',h2:'#c8102e',hfg:'#ffe9a8',hf:'Orbitron',pal:['#f5c518','#e03a3e','#ff8c42','#c9ccd1','#9a1b2b','#ffd978','#ff6b4a','#7d8590']},
  captain:{bg:'#eef2fb',panel:'#ffffff',ink:'#0b1f4d',mute:'#4a5b85',line:'#cdd6ec',acc:'#c8102e',acc2:'#fde6e9',h1:'#0a2a6b',h2:'#1d4ed8',hf:'Bebas Neue',pal:['#1d4ed8','#c8102e','#0a2a6b','#8aa4e0','#e45b6f','#9aa3b8','#3b5bbd','#7a1020']},
  hulk:{dark:1,bg:'#0f1a12',panel:'#172619',ink:'#ebf8ed',mute:'#a3c8ab',line:'#28402d',acc:'#7ddc4b',acc2:'#223b27',h1:'#3b1a5a',h2:'#5b2a86',hf:'Bangers',pal:['#7ddc4b','#a45fd8','#3fb27f','#c9a7ff','#e0e04a','#4fc3f7','#ff8a65','#b0bec5']},
  thor:{dark:1,bg:'#0e1420',panel:'#172033',ink:'#ecf2ff',mute:'#a3b4d4',line:'#28364f',acc:'#5cc8ff',acc2:'#1b2c47',h1:'#0b1e3f',h2:'#7a1c1c',hf:'Cinzel',pal:['#5cc8ff','#f2b705','#e0474c','#a3b4d4','#7aa2ff','#e07a5f','#a8dadc','#ffd166']},
  panther:{dark:1,bg:'#0b0b10',panel:'#15151d',ink:'#edecf6',mute:'#aba8c4',line:'#2a2a38',acc:'#b388ff',acc2:'#241c3b',h1:'#120a24',h2:'#3b1d6e',hf:'Rajdhani',pal:['#b388ff','#c0c0d0','#7c4dff','#e0e0e0','#ff80ab','#80cbc4','#ffd54f','#8e8ea0']},
  spider:{dark:1,bg:'#0d1020',panel:'#171b33',ink:'#f2f4ff',mute:'#a9b1d8',line:'#2a3059',acc:'#ff4d4d',acc2:'#3a1b2e',h1:'#1b2a8f',h2:'#d42a2a',hf:'Bangers',pal:['#ff4d4d','#4f7cff','#8fa3ff','#ffd1d1','#1b2a8f','#ffb347','#6ee7b7','#c084fc']},
  deadpool:{dark:1,bg:'#0d0d0f',panel:'#18181c',ink:'#f5f5f5',mute:'#b0b0b8',line:'#2c2c33',acc:'#e31b23',acc2:'#3a1012',h1:'#000000',h2:'#8b0f14',hf:'Bebas Neue',pal:['#e31b23','#f5f5f5','#8b0f14','#9a9aa6','#ff6b70','#5a5a66','#ffb3b6','#c4c4cc']},
  batman:{dark:1,bg:'#0a0a0a',panel:'#161616',ink:'#f2f2f2',mute:'#ababab',line:'#2c2c2c',acc:'#ffd400',acc2:'#2c2600',h1:'#000000',h2:'#2a2a2a',hfg:'#ffd400',hf:'Oswald',pal:['#ffd400','#9e9e9e','#f5f5f5','#c9a400','#616161','#e0e0e0','#ffe766','#424242']},
  superman:{bg:'#eef5ff',panel:'#ffffff',ink:'#0a2358',mute:'#4a64a0',line:'#cbd9f3',acc:'#d9202c',acc2:'#fde6e8',h1:'#0a47c2',h2:'#1e6ee8',hf:'Russo One',pal:['#1e6ee8','#d9202c','#f5c400','#0a47c2','#7aa7f5','#f08a8f','#ffe066','#14306e']},
  wonder:{bg:'#fbf3e4',panel:'#fffdf7',ink:'#3a0b14',mute:'#7a4a52',line:'#ecd9b8',acc:'#b3122a',acc2:'#fbe3b0',h1:'#7a0c1e',h2:'#1f3b8f',hfg:'#ffe9a8',hf:'Cinzel',pal:['#b3122a','#1f3b8f','#d4a017','#7a0c1e','#5b7bd6','#e8b84a','#d65a6c','#14285f']},
  flash:{bg:'#fff4ec',panel:'#ffffff',ink:'#2b0a0a',mute:'#7a4a40',line:'#f0d3c2',acc:'#e11d1d',acc2:'#ffe2d6',h1:'#a60f0f',h2:'#f5a300',hf:'Russo One',pal:['#e11d1d','#f5a300','#7a0f0f','#ffd166','#c2410c','#fb7185','#92400e','#f97316']}
};
const HFQ={'Orbitron':'Orbitron:wght@600;700','Bebas Neue':'Bebas+Neue','Bangers':'Bangers','Cinzel':'Cinzel:wght@600;700','Oswald':'Oswald:wght@500;700','Rajdhani':'Rajdhani:wght@600;700','Russo One':'Russo+One'};
const mk=(id,o)=>`:root[data-theme="${id}"]{${o.dark?'color-scheme:dark;':''}--bg:${o.bg};--page:${o.bg};--pagec:${o.bg};--panel:${o.panel};--ink:${o.ink};--mute:${o.mute};--line:${o.line};--accent:${o.acc};--accent2:${o.acc2};--bar:${o.acc};--grid:${o.grid||o.line};--h1:${o.h1};--h2:${o.h2};--hfg:${o.hfg||'#ffffff'};--hprim:${o.hprim||o.hfg||o.acc};${o.pal.map((c,i)=>`--c${i+1}:${c}`).join(';')};${o.dark?DK:''};${o.x||''};--hfont:${o.hf?`"${o.hf}",var(--font)`:'var(--font)'}}`;
let txt=`@media (prefers-color-scheme:dark){:root[data-theme="auto"]{color-scheme:dark;${DK}}}:root[data-theme="dark"],:root[data-theme="midnight"],:root[data-theme="glass"],:root[data-theme="neud"]{color-scheme:dark;${DK}}`;
Object.entries(HERO).forEach(([id,o])=>{txt+=mk(id,o)});
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:txt}));
const GROUPS=[
 ['Standard',[['auto','System'],['light','Light'],['dark','Dark'],['ocean','Ocean'],['forest','Forest'],['sunset','Sunset'],['violet','Violet'],['midnight','Midnight']]],
 ['Style',[['glass','Glass'],['neu','Neumorphic'],['neud','Neumorphic Dark'],['bw','Black & White']]],
 ['Marvel',[['ironman','Iron Man'],['captain','Captain America'],['hulk','Hulk'],['thor','Thor'],['panther','Black Panther'],['spider','Spider-Man'],['deadpool','Deadpool']]],
 ['Super heroes',[['batman','Batman'],['superman','Superman'],['wonder','Wonder Woman'],['flash','The Flash']]]
];
const PREV={auto:['#f2f5fa','#0b3d91','#1f77d0'],light:['#f2f5fa','#0b3d91','#1f77d0'],dark:['#10141b','#1c3a66','#5aa7ff'],ocean:['#eef6f9','#053d57','#0a9cc4'],forest:['#f0f5f1','#0f4a28','#2a9d5c'],sunset:['#fbf5f1','#8f2a10','#ee7d3a'],violet:['#f4f2fb','#35208a','#7a58e0'],midnight:['#0a0e1f','#1a1f5c','#6c9bff'],glass:['#2a3a9a','#7c3aed','#9ff0ff'],neu:['#e0e5ec','#a3b1c6','#5a67d8'],neud:['#2b2f3a','#1c1f27','#7c8cff'],bw:['#ffffff','#000000','#888888'],ironman:['#14090b','#c8102e','#f5c518'],captain:['#eef2fb','#0a2a6b','#c8102e'],hulk:['#0f1a12','#5b2a86','#7ddc4b'],thor:['#0e1420','#0b1e3f','#5cc8ff'],panther:['#0b0b10','#3b1d6e','#b388ff'],spider:['#0d1020','#1b2a8f','#ff4d4d'],deadpool:['#0d0d0f','#8b0f14','#e31b23'],batman:['#0a0a0a','#262626','#ffd400'],superman:['#eef5ff','#0a47c2','#d9202c'],wonder:['#fbf3e4','#7a0c1e','#d4a017'],flash:['#fff4ec','#a60f0f','#f5a300']};
const THEME_IDS=GROUPS.flatMap(g=>g[1].map(x=>x[0]));
const FONTS=[
 ['sys','System','"Segoe UI",system-ui,-apple-system,Roboto,sans-serif',''],
 ['inter','Inter','"Inter","Segoe UI",system-ui,sans-serif','Inter:wght@400;500;600;700'],
 ['poppins','Poppins','"Poppins","Segoe UI",system-ui,sans-serif','Poppins:wght@400;500;600;700'],
 ['montserrat','Montserrat','"Montserrat","Segoe UI",system-ui,sans-serif','Montserrat:wght@400;500;600;700'],
 ['nunito','Nunito','"Nunito","Segoe UI",system-ui,sans-serif','Nunito:wght@400;600;700'],
 ['slab','Roboto Slab','"Roboto Slab",Georgia,serif','Roboto+Slab:wght@400;500;700'],
 ['merri','Merriweather','"Merriweather",Georgia,serif','Merriweather:wght@400;700'],
 ['mono','JetBrains Mono','"JetBrains Mono",Consolas,monospace','JetBrains+Mono:wght@400;600;700'],
 ['orbitron','Orbitron','"Orbitron","Segoe UI",sans-serif','Orbitron:wght@500;700'],
 ['rajdhani','Rajdhani','"Rajdhani","Segoe UI",sans-serif','Rajdhani:wght@500;600;700'],
 ['oswald','Oswald','"Oswald","Segoe UI",sans-serif','Oswald:wght@400;500;700'],
 ['comic','Comic Neue','"Comic Neue","Comic Sans MS",cursive','Comic+Neue:wght@400;700']
];
const loadedFonts=new Set();
function loadFonts(qs,cb){
  const href='https://fonts.googleapis.com/css2?family='+qs.join('&family=')+'&display=swap';
  if(loadedFonts.has(href)){cb&&setTimeout(cb,0);return}
  loadedFonts.add(href);
  const l=document.createElement('link');l.rel='stylesheet';l.href=href;
  l.onload=l.onerror=()=>{cb&&cb()};document.head.appendChild(l);
}
/* adaptive text colour: nudge text colours until they are readable on the theme's surfaces */
const parseC=v=>{v=(v||'').trim();let m;
  if(m=v.match(/^#([0-9a-f]{3,8})$/i)){let h=m[1];if(h.length<=4)h=h.split('').map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16);return[n>>16&255,n>>8&255,n&255,h.length===8?parseInt(h.slice(6),16)/255:1]}
  if(m=v.match(/^rgba?\(([^)]+)\)/i)){const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return[p[0],p[1],p[2],p[3]==null?1:p[3]]}
  return null};
const lin=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};
const lum=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]);
const cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const over=(f,b)=>[0,1,2].map(i=>f[i]*f[3]+b[i]*(1-f[3])).concat(1);
const mix=(a,b,t)=>[0,1,2].map(i=>a[i]*(1-t)+b[i]*t).concat(1);
const hex=c=>'#'+c.slice(0,3).map(x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('');
const ADAPT=['--ink','--mute','--acct','--onacc','--hfg','--hprimfg'];
function adapt(){
  const st=document.documentElement.style;ADAPT.forEach(p=>st.removeProperty(p));
  const cs=getComputedStyle(document.documentElement),g=n=>parseC(cs.getPropertyValue(n));
  const W=[255,255,255,1],K=[11,15,26,1];
  const page=g('--pagec')||g('--bg')||W,panel=over(g('--panel')||W,page);
  const best=bg=>cr(W,bg)>=cr(K,bg)?W:K;
  const push=(c,bg,ok)=>{const d=best(bg);for(let t=0;t<=1.001;t+=.1){const x=mix(c,d,t);if(ok(x))return x}return d};
  let ink=g('--ink');ink=ink?over(ink,panel):best(panel);
  if(cr(ink,panel)<4.5){ink=push(ink,panel,x=>cr(x,panel)>=7);st.setProperty('--ink',hex(ink))}
  let mute=g('--mute');mute=mute?over(mute,panel):ink;
  if(cr(mute,panel)<4.5){mute=push(mute,panel,x=>cr(x,panel)>=4.5);st.setProperty('--mute',hex(mute))}
  const acc=over(g('--accent')||ink,panel),acc2=over(g('--accent2')||panel,panel);
  if(cr(acc,panel)<4.5||cr(acc,acc2)<4.5)st.setProperty('--acct',hex(push(acc,panel,x=>cr(x,panel)>=4.5&&cr(x,acc2)>=4.5)));
  st.setProperty('--onacc',cr(W,acc)>=cr(K,acc)?'#ffffff':'#0b0f1a');
  const h1=g('--h1')||panel,h2=g('--h2')||h1,hb=mix(over(h1,page),over(h2,page),.5),hfg=g('--hfg');
  if(!hfg||cr(over(hfg,hb),hb)<4.5)st.setProperty('--hfg',hex(best(hb)));
  const hp=g('--hprim')||W;st.setProperty('--hprimfg',cr(W,hp)>=cr(K,hp)?'#ffffff':'#0b0f1a');
}
let ST=[],PC=[];
function loadPal(){ST=[0,1,2,3].map(i=>css('--st'+i));PC=[css('--p0'),css('--p0'),css('--p1'),css('--p2'),css('--p3')]}
function rerender(){
  if(!wb)return;
  if(!$('#app').hidden&&rows.length)renderDash();
  if(T.rows.length)renderBoard();
}
function setTheme(t){
  if(!THEME_IDS.includes(t))t='auto';
  document.documentElement.dataset.theme=t;store.set('tib-theme',t);
  const hf=HERO[t]&&HERO[t].hf;
  if(hf)loadFonts([HFQ[hf]],rerender);
  adapt();loadPal();rerender();
}
function setFont(id){
  const f=FONTS.find(x=>x[0]===id)||FONTS[0];
  store.set('tib-font',f[0]);
  document.documentElement.style.setProperty('--font',f[2]);
  const done=()=>{if(window.Chart)Chart.defaults.font.family=f[2];rerender()};
  f[3]?loadFonts([f[3]],done):done();
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>setTimeout(()=>{adapt();loadPal();rerender()},50));
function openAppear(from){
  const cur=document.documentElement.dataset.theme,fc=store.get('tib-font')||'sys';
  $('#adlg').innerHTML=`<div class="dl-in"><div class="dl-hd"><div><h3 class="dl-h">Appearance</h3><div class="dl-k">Text colours adjust automatically so everything stays readable on every theme</div></div><button class="dl-x" data-close aria-label="Close">✕</button></div>
   ${GROUPS.map(([g,l])=>`<h4 class="ah">${g}</h4><div class="swg">${l.map(([id,n])=>`<button class="sw ${id===cur?'sel':''}" data-t="${id}"><span class="sp"><i style="background:${PREV[id][0]}"></i><i style="background:${PREV[id][1]}"></i><i style="background:${PREV[id][2]}"></i></span>${esc(n)}</button>`).join('')}</div>`).join('')}
   <h4 class="ah">Font</h4><div class="swg">${FONTS.map(f=>`<button class="sw fb ${f[0]===fc?'sel':''}" data-f="${f[0]}" style="font-family:${f[2].replace(/"/g,"'")}">Aa ${esc(f[1])}</button>`).join('')}</div></div>`;
  openDlg($('#adlg'),from);
  loadFonts(FONTS.filter(f=>f[3]).map(f=>f[3]));
}
$('#appear').onclick=e=>openAppear(e.currentTarget);
$('#adlg').addEventListener('click',e=>{
  const b=e.target.closest('.sw');if(!b)return;
  if(b.dataset.t){setTheme(b.dataset.t);$('#adlg').querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('sel',x===b))}
  if(b.dataset.f){setFont(b.dataset.f);$('#adlg').querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('sel',x===b))}
});
setFont(store.get('tib-font')||'sys');
setTheme(store.get('tib-theme')||'auto');
