/* Kalėdų kino burtai – page script (moved out of index.html so the CSP can allow scripts from this site only).
   Every value from weeks.json and tv/*.json is escaped with esc() before it goes into HTML. */
{
const FRAME=[
  {id:'2026-12-04',from:'2026-12-04',to:'2026-12-06',label:'Gruodžio 4–6 d.'},
  {id:'2026-12-07',from:'2026-12-07',to:'2026-12-13',label:'Gruodžio 7–13 d.'},
  {id:'2026-12-14',from:'2026-12-14',to:'2026-12-20',label:'Gruodžio 14–20 d.'},
  {id:'2026-12-21',from:'2026-12-21',to:'2026-12-27',label:'Gruodžio 21–27 d.'},
  {id:'2026-12-28',from:'2026-12-28',to:'2027-01-01',label:'Gruodžio 28 – sausio 1 d.'}];
const CH={'TV3':'#b3122e','TV6':'#c4561a','TV8':'#7a3a9e','TV3 Plus':'#13705f','LNK':'#1d55ad','BTV':'#8f6a1c','LRT':'#2a6a8f','LRT Plius':'#2f7d4c','TV1':'#6b4c8a','Info TV':'#4f5d73','Delfi TV':'#3d6b8a','Lietuvos Rytas TV':'#8a2d3f','2tv':'#5a6b2a'};
const DAYS=['Sekmadienis','Pirmadienis','Antradienis','Trečiadienis','Ketvirtadienis','Penktadienis','Šeštadienis'];
const MON=['sausio','vasario','kovo','balandžio','gegužės','birželio','liepos','rugpjūčio','rugsėjo','spalio','lapkričio','gruodžio'];
const arr=x=>Array.isArray(x)?x:[];const txt=x=>typeof x==='string'||typeof x==='number'?String(x):'';const esc=s=>txt(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const nowLT=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vilnius',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return{date:`${g('year')}-${g('month')}-${g('day')}`,mins:+g('hour')*60+ +g('minute')}};
const dnum=d=>{const[y,m,dd]=d.split('-').map(Number);return Date.UTC(y,m-1,dd)/864e5};
const addDay=(d,n)=>{const t=new Date((dnum(d)+n)*864e5);return t.toISOString().slice(0,10)};
const dayName=d=>{const[y,m,dd]=d.split('-').map(Number);const w=new Date(Date.UTC(y,m-1,dd)).getUTCDay();return`${DAYS[w]}, ${MON[m-1]} ${dd} d.`};
const short=d=>{if(typeof d!=='string')return'';const[,m,dd]=d.split('-').map(Number);return`${MON[m-1]} ${dd} d.`};
const tmin=t=>{const[h,m]=String(t).split(':').map(Number);return h*60+m};
const isNight=t=>tmin(t)<300;
const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:(n%10>=2&&(n%100<10||n%100>=20)?b:c);
const key=s=>`${s.date} ${s.time} ${s.ch}`;
const store=Object.create(null);try{const v=JSON.parse(localStorage.getItem('kkb-stars')||'{}');if(v&&typeof v==='object'&&!Array.isArray(v))for(const k of Object.keys(v))if(v[k])store[k]=1}catch(e){}
const saveStars=()=>{try{localStorage.setItem('kkb-stars',JSON.stringify(store))}catch(e){}};

const NOW=nowLT();
let weeks=[],sel=null,chFilter='Visi',onlyPicks=false,onlyStars=false;

function countdown(){
  const d=NOW.date,el=$('count');let html;
  const to=(t)=>dnum(t)-dnum(d);
  if(d<'2026-12-24'){const n=to('2026-12-24');html=`Iki Kūčių liko <b>${n}</b> ${plural(n,'diena','dienos','dienų')}`}
  else if(d==='2026-12-24')html='Šiandien <b>Kūčios</b> – jaukaus vakaro!';
  else if(d<='2026-12-26')html='<b>Linksmų Kalėdų!</b>';
  else if(d<'2027-01-01'){const n=to('2027-01-01');html=`Iki Naujųjų liko <b>${n}</b> ${plural(n,'diena','dienos','dienų')}`}
  else html='<b>Laimingų Naujųjų!</b>';
  el.innerHTML=html;
}

function chip(c){return`<span class="ch" style="--c:${Object.prototype.hasOwnProperty.call(CH,c)?CH[c]:'#4a4f63'}">${esc(c)}</span>`}
function kindBadge(k){return k==='kaledinis'?'<span class="kind k-kaledinis">Kalėdinis</span>':'<span class="kind">Šventinė klasika</span>'}
function allShows(){return weeks.flatMap(w=>arr(w.shows).map(s=>({...s,_w:w})))}
function isPick(s){return arr(s._w?.picks).some(p=>p.date===s.date&&p.time===s.time&&p.ch===s.ch)}
const sortS=(a,b)=>a.date===b.date?tmin(a.time)-tmin(b.time):a.date<b.date?-1:1;

function renderToday(){
  $('today-date').textContent=dayName(NOW.date);
  const all=allShows();
  const tomorrow=addDay(NOW.date,1);
  const list=all.filter(s=>(s.date===NOW.date&&!isNight(s.time))||(s.date===tomorrow&&isNight(s.time))).sort(sortS);
  const box=$('today');
  if(!list.length){
    const next=all.filter(s=>s.date>NOW.date).sort(sortS)[0];
    box.innerHTML=`<p class="empty">Šiandien kalėdinių filmų per TV nerodo.${next?` Artimiausias – <b>${esc(next.title)}</b>, ${esc(short(next.date))} ${esc(next.time)}, ${esc(next.ch)}.`:''}</p>`+fullWidget('t:'+NOW.date,'Visa šiandienos TV programa');
    return;
  }
  box.innerHTML='<ul class="tlist">'+list.map(s=>{
    const past=s.date===NOW.date&&NOW.mins-tmin(s.time)>120;
    return`<li class="trow${past?' past':''}"><div class="big">${esc(s.time)}${s.date!==NOW.date?'<small>po vidurnakčio</small>':past?'<small>jau rodė</small>':''}</div><div><div class="meta">${chip(s.ch)}${kindBadge(s.kind)}${isPick(s)?'<span class="pm">Patariame</span>':''}</div><h3>${esc(s.title)}</h3><p class="orig">${esc([s.orig,s.year,s.genre].map(txt).filter(Boolean).join(' · '))}</p></div></li>`}).join('')+'</ul>'+fullWidget('t:'+NOW.date,'Visa šiandienos TV programa');
}

/* full day programme of all channels: tv/<date>.json, loaded on demand */
const ORDER=['LRT','LNK','TV3','BTV','TV6','TV8','TV3 Plus','LRT Plius','Lietuvos Rytas TV','TV1','Info TV','Delfi TV','2tv'];
const rank=c=>{const i=ORDER.indexOf(c);return i<0?99:i};
const tvCache=new Map(),tvLoading=new Set(),fullOpen=new Map();   // slot ("t:"/"d:" + date) -> chosen channel
function fullWidget(slot,label){const open=fullOpen.has(slot);
  return`<button class="fullbtn" data-slot="${esc(slot)}" data-l="${esc(label)}" aria-expanded="${open}">${open?'Slėpti pilną programą':esc(label)}</button><div class="fullp" data-pslot="${esc(slot)}"${open?'':' hidden'}>${open?fullHTML(slot):''}</div>`}
function fullHTML(slot){
  const d=slot.slice(2),data=tvCache.get(d);
  if(data===undefined)return'<p class="note">Kraunama visa programa…</p>';
  const chans=(data&&Array.isArray(data.channels)?data.channels:[]).filter(c=>c&&typeof c.ch==='string'&&Array.isArray(c.items)&&c.items.length).sort((a,b)=>rank(a.ch)-rank(b.ch));
  if(!chans.length)return'<p class="note">Šios dienos pilna TV programa dar neskelbta – ji atsiranda maždaug savaitę į priekį.</p>';
  const films=new Map(allShows().filter(s=>s.date===d).map(s=>[s.ch+'|'+s.time,s]));
  const filmCh=new Set([...films.values()].map(s=>s.ch));
  let ch=fullOpen.get(slot);
  if(!chans.some(c=>c.ch===ch)){const f=[...films.values()].sort(sortS)[0];ch=f&&chans.some(c=>c.ch===f.ch)?f.ch:chans[0].ch}
  const items=chans.find(c=>c.ch===ch).items.filter(it=>it&&typeof it.t==='string'&&typeof it.title==='string'),today=d===NOW.date;
  const rows=items.map((it,i)=>{
    const st=tmin(it.t),nx=i+1<items.length?tmin(items[i+1].t):1740,f=films.get(ch+'|'+it.t);
    const past=today&&nx<=NOW.mins,now=today&&st<=NOW.mins&&NOW.mins<nx;
    return`<li class="fi${f?' film':''}${past?' past':''}${now?' now':''}"><span class="ft">${esc(it.t)}</span><span class="fn">${esc(it.title)}${it.ep?` <small>${esc(it.ep)}</small>`:''}${now?'<b class="nowb">Dabar</b>':''}${f?kindBadge(f.kind):''}</span></li>`}).join('');
  return`<div class="fchips" role="group" aria-label="Kanalai">${chans.map(c=>`<button class="fch" data-slot="${esc(slot)}" data-ch="${esc(c.ch)}" aria-pressed="${c.ch===ch}">${esc(c.ch)}${filmCh.has(c.ch)?' <i>★</i>':''}</button>`).join('')}</div><ul class="flist">${rows}</ul><p class="fsrc">★ – šią dieną šiuo kanalu rodomas kalėdinis filmas. Šaltinis: <a href="https://www.tv3.lt/programos/lietuviski-kanalai?d=${encodeURIComponent(d)}">tv3.lt TV programa</a>.</p>`;
}
function fillFull(slot){
  for(const p of document.querySelectorAll('[data-pslot]')){if(p.dataset.pslot!==slot)continue;
    p.hidden=!fullOpen.has(slot);if(p.hidden)continue;
    p.innerHTML=fullHTML(slot);const l=p.querySelector('.flist'),n=l&&l.querySelector('.now');if(n)l.scrollTop=Math.max(0,n.offsetTop-60);
    p.querySelector('.fch[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
  for(const b of document.querySelectorAll('.fullbtn'))if(b.dataset.slot===slot){const o=fullOpen.has(slot);b.setAttribute('aria-expanded',o);b.textContent=o?'Slėpti pilną programą':b.dataset.l}
}
function loadTv(d){
  if(tvCache.has(d)||tvLoading.has(d))return;tvLoading.add(d);
  fetch('tv/'+encodeURIComponent(d)+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{tvLoading.delete(d);tvCache.set(d,j);
    for(const s of fullOpen.keys())if(s.slice(2)===d)fillFull(s)});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.fullbtn');
  if(b){const s=b.dataset.slot;if(fullOpen.has(s))fullOpen.delete(s);else{fullOpen.set(s,'');loadTv(s.slice(2))}fillFull(s);return}
  const c=e.target.closest('.fch');
  if(c){fullOpen.set(c.dataset.slot,c.dataset.ch);fillFull(c.dataset.slot)}
});

const curWeek=()=>weeks.find(w=>NOW.date>=w.from&&NOW.date<=w.to)||(NOW.date<weeks[0].from?weeks[0]:weeks[weeks.length-1]);
const filtersOn=()=>chFilter!=='Visi'||onlyPicks||onlyStars;
function showLi(s){const k=key(s),on=!!store[k];
  return`<li class="show${isPick(s)?' is-pick':''}"><div class="time">${esc(s.time)}${isNight(s.time)?'<small>naktį</small>':''}</div><div><div class="meta">${chip(s.ch)}${kindBadge(s.kind)}${isPick(s)?'<span class="pm">Patariame</span>':''}</div><h4>${esc(s.title)}</h4><p class="orig">${esc([s.orig,s.year,s.genre].map(txt).filter(Boolean).join(' · '))}</p><p class="about">${esc(s.about)}</p></div><button class="star" data-k="${esc(k)}" aria-pressed="${on}" aria-label="${on?'Pašalinti iš mano sąrašo':'Noriu žiūrėti'}">★</button></li>`}
const dayBlock=(d,body)=>`<section class="day"><h3>${esc(dayName(d))}${d===NOW.date?'<span class="badge-today">Šiandien</span>':''}</h3>${body}${fullWidget('d:'+d,'Visa dienos TV programa')}</section>`;

function renderPicks(){
  const w=(sel==='all'?curWeek():weeks.find(x=>x.id===sel))||{};
  $('picks-sub').textContent=txt(w.label)?`${txt(w.label)} – ką verta pamatyti`:'Ką verta pamatyti šią savaitę';
  const shows=arr(w.shows);
  const cards=arr(w.picks).map(p=>{const s=shows.find(x=>x.date===p.date&&x.time===p.time&&x.ch===p.ch);if(!s)return'';
    return`<article class="card"><span class="seal" aria-hidden="true">★</span><h3>${esc(s.title)}</h3><p class="when">${esc(dayName(s.date))} · ${esc(s.time)} · ${esc(s.ch)}</p><p>${esc(p.why)}</p></article>`}).join('');
  $('picks').innerHTML=cards||'<p class="empty">Šios savaitės patarimai pasirodys, kai bus paskelbta programa.</p>';
}

function renderTabs(){
  const cur=weeks.find(w=>NOW.date>=w.from&&NOW.date<=w.to);
  $('tabs').innerHTML=`<button class="tab all" role="tab" id="tab-all" data-w="all" aria-selected="${sel==='all'}"><b>Visos savaitės</b><span>Visa programa iki sausio 1 d.</span></button>`+weeks.map(w=>`<button class="tab" role="tab" id="tab-${esc(w.id)}" data-w="${esc(w.id)}" aria-selected="${w.id===sel}"><b>${esc(w.label)}</b><span>${w===cur?'Ši savaitė':NOW.date>w.to?'Praėjo':arr(w.shows).length?'Programa paskelbta':'Netrukus'}</span></button>`).join('');
}

function renderWeek(){
  const all=sel==='all';
  const w=all?null:weeks.find(x=>x.id===sel);if(!all&&!w)return;
  $('intro').textContent=all?'Visi kalėdiniai ir šventiniai filmai nuo gruodžio 4 d. iki sausio 1 d. Naujų dienų programa atsiranda pirmadieniais ir ketvirtadieniais.':txt(w.intro);
  const shows=(all?allShows():arr(w.shows).map(s=>({...s,_w:w}))).sort(sortS);
  const chans=[...new Set(shows.map(s=>s.ch))];
  if(chFilter!=='Visi'&&!chans.includes(chFilter))chFilter='Visi';
  $('chips').innerHTML=shows.length?['Visi',...chans].map(c=>`<button class="chip" data-ch="${esc(c)}" aria-pressed="${c===chFilter}">${esc(c)}</button>`).join('')+`<button class="chip" data-f="picks" aria-pressed="${onlyPicks}">Tik patarimai</button><button class="chip" data-f="stars" aria-pressed="${onlyStars}">★ Mano sąrašas</button>`:'';
  const vis=shows.filter(s=>(chFilter==='Visi'||s.ch===chFilter)&&(!onlyPicks||isPick(s))&&(!onlyStars||store[key(s)]));
  if(all){
    const out=weeks.map(wk=>{
      const ws=vis.filter(s=>s._w===wk),has=arr(wk.shows).length;
      let body=[...new Set(ws.map(s=>s.date))].map(d=>dayBlock(d,'<ul class="shows">'+ws.filter(s=>s.date===d).map(showLi).join('')+'</ul>')).join('');
      if(!has)body=`<p class="note">${NOW.date>wk.to?'Šios savaitės duomenų nėra.':'Šios savaitės programa dar neskelbta.'}</p>`;
      else if(!ws.length)body='<p class="note">Pagal pasirinktus filtrus filmų nėra.</p>';
      if(has&&typeof wk.checkedTo==='string'&&wk.checkedTo<wk.to)body+=`<p class="note">Programa paskelbta iki ${esc(short(wk.checkedTo))}, likusios dienos – netrukus.</p>`;
      return`<h3 class="wk">${esc(wk.label)}</h3>${body}`;
    });
    $('days').innerHTML=out.join('');return;
  }
  if(!shows.length){$('days').innerHTML=`<p class="state">${NOW.date>w.to?'Šios savaitės duomenų nėra.':'Šios savaitės programa dar neskelbta – ji atsiras čia, kai tik TV kanalai ją paskelbs (atnaujinama pirmadieniais ir ketvirtadieniais).'}</p>`;return}
  const out=[];
  for(let d=w.from;d<=w.to;d=addDay(d,1)){
    const ds=vis.filter(s=>s.date===d);
    let body;
    if(ds.length)body='<ul class="shows">'+ds.map(showLi).join('')+'</ul>';
    else if(typeof w.checkedTo==='string'&&d>w.checkedTo)body='<p class="note">Šios dienos programa dar neskelbta.</p>';
    else if(filtersOn())body='<p class="note">Pagal pasirinktus filtrus filmų nėra.</p>';
    else body='<p class="note">Šią dieną kalėdinių filmų nerodo.</p>';
    out.push(dayBlock(d,body));
  }
  $('days').innerHTML=out.join('');
}

function renderAll(){renderTabs();renderPicks();renderWeek()}

$('tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;sel=b.dataset.w;renderAll();b.scrollIntoView({block:'nearest',inline:'nearest'});document.getElementById('tab-'+sel)?.focus()});
$('tabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const ids=['all',...weeks.map(w=>w.id)];const n=ids[ids.indexOf(sel)+(e.key==='ArrowRight'?1:-1)];if(!n)return;sel=n;renderAll();const t=document.getElementById('tab-'+sel);t?.focus();t?.scrollIntoView({block:'nearest',inline:'nearest'})});
$('chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;if(b.dataset.f==='picks')onlyPicks=!onlyPicks;else if(b.dataset.f==='stars')onlyStars=!onlyStars;else chFilter=b.dataset.ch;renderWeek()});
$('days').addEventListener('click',e=>{const b=e.target.closest('.star');if(!b)return;const k=b.dataset.k;if(store[k])delete store[k];else store[k]=1;saveStars();renderWeek()});

function load(){
  const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),10000);
  fetch('weeks.json',{cache:'no-store',signal:ctl.signal}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(data=>{
    clearTimeout(timer);
    const got=data&&Array.isArray(data.weeks)?data.weeks:[];
    const map=new Map(FRAME.map(f=>[f.id,{...f}]));
    for(const w of got){const f=w&&typeof w==='object'&&typeof w.id==='string'?map.get(w.id):null;if(f)map.set(f.id,{...f,...w,id:f.id,from:f.from,to:f.to,label:txt(w.label)||f.label})}
    weeks=[...map.values()].sort((a,b)=>a.from<b.from?-1:1);
    const cur=weeks.find(w=>NOW.date>=w.from&&NOW.date<=w.to);
    sel=(cur||(NOW.date<weeks[0].from?weeks[0]:weeks[weeks.length-1])).id;
    if(typeof data.updated==='string'){const u=new Date(data.updated);if(!isNaN(u))$('updated').textContent='Atnaujinta '+u.toLocaleString('lt-LT',{timeZone:'Europe/Vilnius',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})+'. Kalėdinių filmų sąrašas atnaujinamas pirmadieniais ir ketvirtadieniais, visa TV programa – kasdien (iki sausio 1 d.).'}
    renderToday();renderAll();
  }).catch(()=>{clearTimeout(timer);
    const msg='<p class="state">Nepavyko užkrauti programos. Patikrinkite ryšį ir atnaujinkite puslapį.</p>';
    $('today').innerHTML=msg;$('days').innerHTML=msg;$('picks').innerHTML='';
  });
}
countdown();$('today-date').textContent=dayName(NOW.date);load();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&nowLT().date!==NOW.date)location.reload()});

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduce){
  const cv=$('snow'),cx=cv.getContext('2d');let W=0,H=0,flakes=[];
  const size=()=>{const r=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*r;cv.height=H*r;cx.setTransform(r,0,0,r,0,0);const n=Math.min(90,Math.round(W*H/9000));flakes=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.2+.6,s:Math.random()*.6+.3,w:Math.random()*Math.PI*2}))};
  size();addEventListener('resize',size);
  let raf=0;
  const tick=()=>{cx.clearRect(0,0,W,H);cx.fillStyle='rgba(255,255,255,.85)';for(const f of flakes){f.y+=f.s;f.w+=.01;f.x+=Math.sin(f.w)*.35;if(f.y>H+4){f.y=-4;f.x=Math.random()*W}cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden)raf=requestAnimationFrame(tick)});
  addEventListener('pointerdown',e=>{for(let i=0;i<7;i++){const s=document.createElement('span');s.className='spark';const a=i/7*6.283,d=18+Math.random()*16;s.style.left=e.clientX-3+'px';s.style.top=e.clientY-3+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');document.body.appendChild(s);setTimeout(()=>s.remove(),720)}},{passive:true});
}
}

