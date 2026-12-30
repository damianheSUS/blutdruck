'use strict';
// Blutdruck – Morgenroutine, Tablette abhaken, Verlauf, Bericht. Alle Daten bleiben auf diesem Gerät.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICONS={
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  pulse:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  chart:'<path d="M4 19h16M5 15l4-5 4 3 6-7"/>',
  doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  pill:'<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="m8.5 9.5 5 6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  back:'<path d="m15 18-6-6 6-6"/>',
  chev:'<path d="m9 18 6-6-6-6"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  share:'<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  alert:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  download:'<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
  arrow:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  sync:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  offline:'<path d="M4 12a8 8 0 0 1 16 0"/><path d="M8 12a4 4 0 0 1 8 0"/><circle cx="12" cy="16" r="1.5"/>'
};
const icon=(n,cls='ico')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;

// ---------- Datum ----------
const pad=n=>String(n).padStart(2,'0');
const dayKey=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const fromKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const timeOf=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
const fmtLong=d=>new Date(d).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
const fmtShort=d=>new Date(d).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});
const fmtDM=d=>new Date(d).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'});
const fmtDate=d=>new Date(d).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});
const wdShort=d=>new Date(d).toLocaleDateString('de-DE',{weekday:'short'}).replace('.','').slice(0,2);
const slotFor=d=>new Date(d).getHours()<14?'morgen':'abend';

// ---------- Zustand ----------
let prefs=null,readings=[],taken=new Map(),intakes=new Set(),view='heute',range=30,calMonth=null,report={from:null,to:null,preset:30};
async function load(){
  prefs=await Store.getPrefs();readings=await Store.readings();
  // Frühere Version: ein Medikament in prefs.med/dose/medTime
  if(!Array.isArray(prefs.meds)){const old=prefs.med===undefined?{name:'Ramipril',dose:'5 mg',time:'morgens'}:prefs.med?{name:prefs.med,dose:prefs.dose||'',time:prefs.medTime||'morgens'}:null;prefs=await Store.setPrefs({meds:old?[{id:'m1',...old}]:[]})}
  const ins=await Store.intakes(),first=prefs.meds[0]?.id||'m1';
  taken=new Map(ins.map(i=>[i.date,i.meds||{[first]:i.ts}]));recalc();
}
// intakes = Tage, an denen alle Medikamente abgehakt sind (für Bericht, Verlauf, Serie)
function recalc(){const ids=prefs.meds.map(m=>m.id);intakes=new Set([...taken].filter(([,m])=>ids.length&&ids.every(id=>m[id])).map(([d])=>d))}
const isTaken=(date,id)=>!!taken.get(date)?.[id];
async function setTaken(date,id,on,when=new Date()){const m={...(taken.get(date)||{})};if(on)m[id]=when.toISOString();else delete m[id];await Store.putIntake(date,m);if(Object.keys(m).length)taken.set(date,m);else taken.delete(date);recalc()}
const medName=m=>[m.name,m.dose].filter(Boolean).join(' ')||'Medikament';
const medsLabel=()=>prefs.meds.length===1?medName(prefs.meds[0]):prefs.meds.length?'Medikamente':'Tabletten';
const TIMES=['morgens','mittags','abends','zur Nacht'];
const medsFor=slot=>prefs.meds.filter(m=>slot==='abend'?m.time==='abends'||m.time==='zur Nacht':m.time==='morgens'||m.time==='mittags');
const val=r=>r?r.sys+'/'+r.dia:'–';
const avg=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null;
const avgVal=rs=>rs.length?avg(rs.map(r=>r.sys))+'/'+avg(rs.map(r=>r.dia)):'–';
const inTarget=r=>r.sys<prefs.targetSys&&r.dia<prefs.targetDia;
// Einordnung bewusst zurückhaltend: Zielbereich, leicht darüber, deutlich darüber. Keine Diagnose.
function judge(r){
  if(inTarget(r))return {key:'ok',text:'Im Zielbereich',cls:'ok-text'};
  if(r.sys>=180||r.dia>=110)return {key:'high',text:'Sehr hoch',cls:'warn-text'};
  if(r.sys>=140||r.dia>=90)return {key:'warn',text:'Deutlich über dem Ziel',cls:'warn-text'};
  return {key:'warn',text:'Leicht über dem Ziel',cls:'warn-text'};
}
// Pro Tag zählt der letzte Morgen- bzw. Abendwert
function byDay(){const m=new Map();for(const r of readings){const k=dayKey(r.ts);if(!m.has(k))m.set(k,{});m.get(k)[r.slot]=r}return m}
function morningsBetween(from,to){const d=byDay(),out=[];for(let x=new Date(from);x<=to;x=addDays(x,1)){const e=d.get(dayKey(x));if(e?.morgen)out.push(e.morgen)}return out}

// Messrhythmus: 1 = täglich, 2/3/7 = alle n Tage, 0 = nach Bedarf. Fällig ist der Tag n Tage nach dem letzten Morgenwert.
const every=()=>+(prefs.every??1);
function lastMorningBefore(day){for(let i=readings.length-1;i>=0;i--){const r=readings[i];if(r.slot==='morgen'&&new Date(r.ts)<day)return r}return null}
function nextDue(){const e=every();if(!e)return null;const l=lastMorningBefore(today());if(!l)return today();const d=addDays(fromKey(dayKey(l.ts)),e);return d<today()?today():d}
const RHYTHM=[[1,'Täglich'],[2,'Alle 2 Tage'],[3,'Alle 3 Tage'],[7,'Einmal pro Woche'],[0,'Nach Bedarf']];
function intakeStreak(id){let n=0,d=today();if(!isTaken(dayKey(d),id))d=addDays(d,-1);while(isTaken(dayKey(d),id)){n++;d=addDays(d,-1)}return n}
function lastMornings(n){return readings.filter(r=>r.slot==='morgen').slice(-n)}
// Messwoche: die 7 Tage vor dem Arzttermin, morgens und abends
function mw(){if(!prefs.appointment)return null;const a=fromKey(prefs.appointment),start=addDays(a,-7),end=addDays(a,-1),t=today();
  return {a,start,end,phase:t<start?'before':t<=end?'during':dayKey(t)===prefs.appointment?'day':'past',day:Math.round((t-start)/864e5)+1}}
function trendChip(tr){if(!tr)return '';const t=tr.dir==='down'?Math.abs(tr.sys)+' weniger':tr.dir==='up'?tr.sys+' mehr':'stabil';
  return `<em class="trend ${tr.dir}" title="Systolisch im Vergleich zu den 7 Tagen davor">${icon('arrow')}${t}</em>`}
const tagEmo=r=>r.tags?.length?' '+r.tags.map(k=>Insights.tagInfo(k)?.[1]||'').join(''):'';
function chips(sel){return `<div class="chips">${Insights.TAGS.map(([k,e,l])=>`<button type="button" class="chip${sel.includes(k)?' on':''}" data-tag="${k}" aria-pressed="${sel.includes(k)}"><span>${e}</span>${l}</button>`).join('')}</div>`}
function bindChips(sel){$$('#sheet [data-tag]').forEach(b=>b.onclick=()=>{const k=b.dataset.tag,i=sel.indexOf(k);if(i<0)sel.push(k);else sel.splice(i,1);const on=i<0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);Motion.tap();if(on)Motion.pop(b)})}

// ---------- Hilfen ----------
function toast(text,error=false){const t=$('#toast');try{t.hidePopover?.();t.showPopover?.()}catch{}t.innerHTML=icon(error?'alert':'check')+`<span>${esc(text)}</span>`;t.className='show'+(error?' error':'');clearTimeout(toast.t);toast.t=setTimeout(()=>{t.className='';setTimeout(()=>{try{t.hidePopover?.()}catch{}},300)},error?6000:2600)}
const greetWord=()=>{const h=new Date().getHours();return h<11?'Guten Morgen':h<18?'Hallo':'Guten Abend'};
const dayOfYear=d=>Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);
const greet=()=>{const h=new Date().getHours();const n=prefs.name?', '+esc(prefs.name.split(' ')[0]):'';return (h<11?'Guten Morgen':h<18?'Hallo':'Guten Abend')+n};
function seg(name,opts,cur,cls=''){return `<div class="segmented ${cls}" role="radiogroup">${opts.map(([v,l])=>`<label><input type="radio" name="${name}" value="${v}" ${String(v)===String(cur)?'checked':''}><span>${l}</span></label>`).join('')}</div>`}

// ---------- Ansichten ----------
function render(){
  document.body.dataset.view=view;bindToday.io?.disconnect();
  const c=$('#content');
  if(!prefs.setup){c.innerHTML=welcomeView();$('#tabbar').hidden=true;bindWelcome();return}
  $('#tabbar').hidden=false;
  const fresh=render.last!==view;render.last=view;
  c.innerHTML=view==='verlauf'?historyView():view==='bericht'?reportView():view==='settings'?settingsView():todayView();
  $$('.tile>b,.rl b').forEach(b=>{if((b.firstChild?.textContent||'').trim()==='–')b.classList.add('nil')});
  ({heute:bindToday,verlauf:bindHistory,bericht:bindReport,settings:bindSettings}[view]||bindToday)();
  $$('#tabbar [data-go]').forEach(b=>b.classList.toggle('active',b.dataset.go===view));
  if(fresh)window.Cosmos?.warp();
  {const e=$('.ringcard')?.style.getPropertyValue('--energy');if(e!=='')window.Cosmos?.energy?.(+e/4)}
  requestAnimationFrame(()=>{const tb=$('#tabbar'),a=$('#tabbar .active');if(tb&&a){tb.style.setProperty('--ax',a.offsetLeft+a.offsetWidth/2+'px');tb.classList.add('lit')}});
  Motion.counters(view);Motion.roll(c);Motion.ink();
  if(fresh)Motion.stagger(c);
  const fab=$('#tabbar .fab');if(fab)fab.classList.toggle('nudge',view==='heute'&&!byDay().get(dayKey(new Date()))?.morgen&&!!nextDue()&&nextDue()<=today());
}
function go(v){if(v===view){window.scrollTo({top:0,behavior:'smooth'});return}Motion.go(()=>{view=v;render();window.scrollTo(0,0)},v==='settings'?'forward':'fade')}

function welcomeView(){
  return `<section class="welcome">
  <div class="mark">${icon('pulse')}</div>
  <h1 class="display"><span class="ln"><span>Blutdruck,</span></span><span class="ln"><span><em>ganz in Ruhe.</em></span></span></h1>
  <p class="lead">Jeden Morgen geführt messen, Tablette abhaken und dem Arzt einen schönen Bericht zeigen.</p>
  <div class="trust"><span>${icon('lock')}Ohne Konto</span><span>${icon('offline')}Funktioniert offline</span><span>${icon('heart')}Daten bleiben auf dem Gerät</span></div>
  <form id="setupForm" class="panel">
   <div class="field"><label for="sName">Dein Name (für den Bericht)</label><input id="sName" name="name" autocomplete="name" placeholder="Vor- und Nachname"></div>
   <div class="formgrid">
    <div class="field"><label for="sMed">Medikament</label><input id="sMed" name="med" value="Ramipril"></div>
    <div class="field"><label for="sDose">Dosis</label><input id="sDose" name="dose" value="5 mg"></div>
   </div>
   <button class="btn primary big" type="submit">Los geht’s</button>
  </form>
  <p class="note">Diese App dokumentiert und zeigt deine Werte. Sie stellt keine Diagnose und ersetzt keine ärztliche Beratung. Zielwerte bitte mit deinem Arzt abstimmen.</p>
  </section>`;
}
function bindWelcome(){$('#setupForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);const med=f.get('med').trim();prefs=await Store.setPrefs({setup:1,name:f.get('name').trim(),meds:med?[{id:'m1',name:med,dose:f.get('dose').trim(),time:'morgens'}]:[]});Motion.tap(true);Motion.go(()=>{view='heute';render()})}}

function todayView(){
  const k=dayKey(new Date()),d=byDay().get(k)||{},m=d.morgen,a=d.abend;
  const daily=every()===1,last7=daily?morningsBetween(addDays(today(),-6),today()):lastMornings(7),inT=last7.filter(inTarget).length;
  const due=nextDue(),rest=!m&&!daily&&readings.length&&!(due&&due<=today()),prev=rest&&lastMorningBefore(addDays(today(),1));
  const j=m&&judge(m),tr=Insights.trend(readings),W=mw();
  const hero=rest&&prev?`${bigNum(prev)}
    <div class="hero-sub">${due?'Nächste Messung '+(dayKey(due)===dayKey(addDays(today(),1))?'morgen':'am '+fmtLong(due)):'Du misst, wann du möchtest.'}</div>
    <button class="btn light" data-measure="morgen">Trotzdem jetzt messen</button>`:m?`${bigNum(m)}
    <div class="hero-sub"><i class="dot ${j.key==='ok'?'ok':'warn'}"></i>${j.text}${m.pulse?' · Puls '+m.pulse:''}</div>`
   :`<div class="hero-title">Noch nicht gemessen</div><div class="hero-sub">Erst messen, dann die Tablette.</div>
    <button class="btn light" data-measure="morgen">Morgenmessung starten</button>`;
  const week=[...Array(7)].map((_,i)=>{const day=addDays(today(),i-6),e=byDay().get(dayKey(day))?.morgen,isT=i===6;
    return `<div style="--i:${i};--h:${e?Math.max(.08,Math.min(1,(e.sys-90)/90)).toFixed(2):0}"><small>${e?e.sys:''}</small><span class="bar"><i class="${e?(inTarget(e)?'ok':'warn'):daily?'':'free'}${isT?' today':''}" title="${e?val(e):'keine Messung'}"></i></span><span>${wdShort(day)}</span></div>`}).join('');
  const now=new Date(),first=prefs.name?esc(prefs.name.split(' ')[0]):'',st=prefs.meds.length?Math.max(...prefs.meds.map(x=>intakeStreak(x.id))):0;
  const tick=[last7.length?`Ø ${daily?'7 Tage':'zuletzt'} <b>${avgVal(last7)}</b>`:'',tr?`Trend <b>${tr.dir==='down'?'↘ '+Math.abs(tr.sys)+' mmHg':tr.dir==='up'?'↗ '+tr.sys+' mmHg':'stabil'}</b>`:'',last7.length?`Im Ziel <b>${inT}/${last7.length}</b>`:'',st>=2?`<b>${st}</b> Tage ${esc(prefs.meds.length===1?prefs.meds[0].name:'Tabletten')} am Stück`:'',W&&W.phase!=='past'?`Arzttermin <b>${fmtDM(W.a)}</b>`:'',readings.length?`<b>${readings.length}</b> Messungen`:'',`Ziel unter <b>${prefs.targetSys}/${prefs.targetDia}</b>`].filter(Boolean);
  const tk=tick.map(t=>`<span>${t}</span><i>✦</i>`).join('');
  const ref=m||(rest&&prev)||null,jr=ref&&judge(ref);
  const medsT=prefs.meds.filter(x=>isTaken(k,x.id)).length,wkN=morningsBetween(addDays(today(),-6),today()).length,wkGoal=every()?Math.ceil(7/every()):wkN||1;
  const rings=[['Messung',m?1:0,m?'1/1':'0/1'],['Tablette',prefs.meds.length?medsT/prefs.meds.length:0,prefs.meds.length?medsT+'/'+prefs.meds.length:'–'],['Woche',Math.min(1,wkN/wkGoal),wkN+'/'+wkGoal]];
  const wkP=Math.min(1,wkN/wkGoal),ang=wkP*360;
  const ringSvg=`<svg class="rings soft" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="liq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--acc-hi)"/><stop offset="1" style="stop-color:var(--acc)"/></linearGradient></defs><circle class="rtrack" cx="100" cy="100" r="86"/>${[0,90,180,270].map(d=>`<line class="rtick" x1="100" y1="22" x2="100" y2="30" transform="rotate(${d} 100 100)"/>`).join('')}${wkP>0?`<circle class="rfg rliq" cx="100" cy="100" r="86" pathLength="100" style="--p:${(wkP*100).toFixed(1)};--d:0ms"/><circle class="rknob" cx="${(100+86*Math.cos(ang*Math.PI/180)).toFixed(1)}" cy="${(100+86*Math.sin(ang*Math.PI/180)).toFixed(1)}" r="7"/>`:''}</svg>`;
  const ms7=last7.slice(-7),spark=ms7.length>1?(()=>{const lo=Math.min(...ms7.map(r=>r.sys))-4,hi=Math.max(...ms7.map(r=>r.sys))+4;return ms7.map((r,i)=>(i/(ms7.length-1)*100).toFixed(1)+','+(34-(r.sys-lo)/(hi-lo)*30).toFixed(1)).join(' ')})():'';
  const pulse=ref?.pulse,st2=prefs.meds.length?Math.max(...prefs.meds.map(x=>intakeStreak(x.id))):0;
  return `<header class="sporthead"><div><span class="mono">${now.toLocaleDateString('de-DE',{weekday:'short'}).replace('.','')} ${fmtDM(now)} <i></i> Tag ${dayOfYear(now)}</span><h1>${first?`<small>${greetWord()},</small>${esc(first)}`:greetWord()}</h1></div><button class="iconbtn" data-go="settings" aria-label="Einstellungen">${icon('gear')}</button></header>
  <section class="hero ringcard ${jr?jr.key:'none'}" aria-label="Heute" style="--energy:${ref?zoneIx(ref):1}">
   <div class="ringwrap">${ringSvg}
    <div class="ringcenter">${ref?`<div class="hero-value" data-big="${ref.id}" role="button" tabindex="0" aria-label="Groß anzeigen: ${val(ref)} mmHg"><b data-roll>${ref.sys}</b><b class="dia" data-roll>${ref.dia}</b></div><span class="mono">${m?'Heute '+timeOf(m.ts):'Zuletzt '+fmtDM(ref.ts)}</span>`:`<div class="ringempty"><b>–</b><span class="mono">Noch kein Wert</span></div>`}</div>
   </div>
   <div class="ringlegend">${rings.map((r,i)=>`<div class="rl r${i}"><i></i><span class="mono">${r[0]}</span><b>${r[2]}</b></div>`).join('')}</div>
   ${ref?zones(ref):''}
   ${!m?`<button class="btn go big" data-measure="morgen">${icon('pulse')}${rest&&prev?'Trotzdem jetzt messen':'Morgenmessung starten'}</button>`:''}
  </section>
  <div class="bento">
   <div class="tile"><span class="mono">Ø ${daily?'7 Tage':'Zuletzt'}</span><b>${avgVal(last7)}</b>${spark?`<svg class="spark" viewBox="0 0 100 36" preserveAspectRatio="none"><polyline points="${spark}" pathLength="1"/></svg>`:''}${trendChip(tr)}</div>
   <div class="tile"><span class="mono">Im Ziel</span><b>${last7.length?Math.round(inT/last7.length*100):'–'}<small>%</small></b><div class="dots">${last7.map(r=>`<i class="${inTarget(r)?'ok':'warn'}"></i>`).join('')}</div></div>
   <div class="tile pulse" style="--beat:${(60/(pulse||64)).toFixed(2)}s"><span class="mono">Puls</span><b>${pulse||'–'}<small>bpm</small></b>${icon('heart','ico hb')}</div>
   <div class="tile hot"><span class="mono">Serie</span><b>${st2}<small>${st2===1?'Tag':'Tage'}</small></b><span class="flame" aria-hidden="true">${st2>=3?'🔥':'💊'}</span></div>
  </div>
  ${mwCard(W)}
  <div class="kicker"><b>01</b>${prefs.meds.length>1?'Medikamente':'Tablette'}</div>
  ${prefs.meds.length?prefs.meds.map(md=>pillCard(md,k)).join(''):`<button class="panel rowbtn" data-go="settings"><div class="tag">${icon('pill')}</div><div class="main"><b>Medikament eintragen</b><small>Dann kannst du die Einnahme jeden Tag abhaken</small></div>${icon('chev','ico chev')}</button>`}
  <div class="kicker"><b>02</b>Abend</div>
  <button class="panel rowbtn" data-measure="abend"><div class="tag">${icon('moon')}</div><div class="main">${a?`<b>Abends · <span class="num">${val(a)}</span></b><small>${timeOf(a.ts)}${a.pulse?' · Puls '+a.pulse:''} · ${judge(a).text}</small>`:`<b>Abendmessung</b><small>${W?.phase==='during'?'Messwoche: heute Abend noch messen':'Optional, zum Beispiel in der Messwoche vor dem Arzttermin'}</small>`}</div>${icon('chev','ico chev')}</button>
  <div class="kicker"><b>03</b>Woche</div>
  <section class="panel"><div class="panel-head"><h2>Diese Woche</h2><span>${daily?'dokumentiert '+last7.length+' von 7':(()=>{const n=morningsBetween(addDays(today(),-6),today()).length;return n===1?'1 Messung':n+' Messungen'})()}</span></div><div class="week sky" style="--th:${Math.max(0,Math.min(1,(prefs.targetSys-90)/90)).toFixed(2)}">${week}</div></section>`;
}
function mwCard(W){
  if(!W||W.phase==='past')return '';const d=byDay();
  if(W.phase==='before'){const n=Math.round((W.start-today())/864e5);return `<button class="panel rowbtn mwsoon" data-mw><div class="tag">${icon('cal')}</div><div class="main"><b>Arzttermin ${fmtShort(W.a)}</b><small>Messwoche startet ${n===1?'morgen':'in '+n+' Tagen'}, dann morgens und abends messen</small></div>${icon('chev','ico chev')}</button>`}
  if(W.phase==='day')return `<section class="panel mw done"><div class="panel-head"><h2>${icon('cal')}Heute ist Arzttermin</h2></div><p class="muted small" style="margin:0 0 12px">Dein Bericht über die Messwoche ist fertig.</p><button class="btn primary wide" data-mw>${icon('share')}Bericht der Messwoche</button></section>`;
  let n=0;const cells=[...Array(7)].map((_,i)=>{const x=addDays(W.start,i),e=d.get(dayKey(x))||{},fut=x>today();n+=(e.morgen?1:0)+(e.abend?1:0);
    return `<div class="mwd${dayKey(x)===dayKey(today())?' today':''}" style="--i:${i}"><span>${wdShort(x)}</span>${['morgen','abend'].map(s=>`<i class="${e[s]?(inTarget(e[s])?'ok':'warn'):fut?'fut':''}">${icon(s==='abend'?'moon':'sun')}</i>`).join('')}</div>`}).join('');
  return `<section class="panel mw"><div class="panel-head"><h2>${icon('cal')}Messwoche · Tag ${W.day} von 7</h2><span>${n} von 14</span></div>
   <div class="mwbar"><i style="--w:${(n/14*100).toFixed(0)}%"></i></div><div class="mwgrid">${cells}</div>
   <p class="muted small" style="margin:10px 0 0">Arzttermin ${fmtLong(W.a)}. Morgens vor der Tablette und abends vor dem Schlafen messen.</p></section>`;
}
// Einordnung nach den Kategorien der ESH bzw. Deutschen Hochdruckliga (Praxiswerte, systolisch und diastolisch)
const zoneIx=r=>{const i=ZONES.findIndex(z=>r.sys<z[1]&&r.dia<z[2]);return i<0?4:i};
const ZONES=[['Optimal',120,80],['Normal',130,85],['Hoch-normal',140,90],['Grad 1',160,100],['Grad 2+',999,999]];
function zones(r){const zi=ZONES.findIndex(z=>r.sys<z[1]&&r.dia<z[2]),z=zi<0?4:zi;
  return `<div class="zones" style="--z:${z}"><div class="zhead"><span class="mono">Zone ${z+1}</span><b>${ZONES[z][0]}</b></div><div class="zbar">${ZONES.map((x,i)=>`<i class="z${i}${i===z?' on':''}" style="--i:${i}"></i>`).join('')}</div><div class="zscale mono"><span>&lt;120</span><span>130</span><span>140</span><span>160</span><span>160+</span></div></div>`}
function bigNum(r){return `<div class="hero-value poster-num" data-big="${r.id}" role="button" tabindex="0" aria-label="Groß anzeigen: ${val(r)} mmHg"><b data-roll>${r.sys}</b><b class="dia" data-roll>/${r.dia}</b><span>mmHg</span></div>`}
// Skala 90–180 systolisch mit Zielbereich und springendem Zeiger
function gauge(r){const P=v=>Math.max(0,Math.min(100,(v-90)/90*100)).toFixed(1);
  return `<div class="gauge" style="--x:${P(r.sys)}%;--t:${P(prefs.targetSys)}%" aria-hidden="true"><div class="gtrack"><i class="gzone"></i><s class="gtarget"></s><b class="gmark"><em>${r.sys}</em></b></div><div class="gscale"><span>90</span><span>Ziel ${prefs.targetSys}</span><span>180</span></div></div>`}
const pillSub=(md,k)=>isTaken(k,md.id)?'Heute eingenommen · '+timeOf(taken.get(k)[md.id]):'Täglich '+esc(md.time)+(md.time==='morgens'?' nach dem Messen':'');
function pillCard(md,k){const on=isTaken(k,md.id),streak=intakeStreak(md.id)>=2?intakeStreak(md.id):0;
  return `<section class="panel pillcard${on?' done':''}"><div class="badge-ico">${icon('pill')}</div><div class="main"><b>${esc(medName(md))}</b><small>${pillSub(md,k)}</small>${streak?`<span class="streak">${streak} Tage am Stück</span>`:''}</div>
   <div class="swipe${on?' on':''}"><span class="swl">${on?'Eingenommen':'Zum Abhaken wischen'}</span><i class="swfill"></i><button class="check" data-pill="${md.id}" aria-pressed="${on}" aria-label="${esc(medName(md))} heute eingenommen">${icon(on?'check':'chev')}</button></div></section>`}
function bindToday(){
  $$('[data-big]').forEach(b=>{const open=()=>bigView(readings.find(r=>r.id===b.dataset.big));b.onclick=open;b.onkeydown=e=>{if(e.key==='Enter')open()}});
  $$('[data-mw]').forEach(b=>b.onclick=()=>{report.preset='mw';go('bericht')});
  const togglePill=async b=>{const k=dayKey(new Date()),md=prefs.meds.find(x=>x.id===b.dataset.pill),on=!isTaken(k,md.id);await setTaken(k,md.id,on);Motion.tap(on);
    const card=b.closest('.pillcard'),sw=b.closest('.swipe');b.setAttribute('aria-pressed',on);b.innerHTML=icon(on?'check':'chev');b.style.transform='';sw.style.removeProperty('--p');card.classList.toggle('done',on);sw.classList.toggle('on',on);sw.querySelector('.swl').textContent=on?'Eingenommen':'Zum Abhaken wischen';card.querySelector('.main small').textContent=pillSub(md,k);
    if(on){setTimeout(()=>Motion.burst(b,true),260);window.Cosmos?.burst(1.2);toast(medName(md)+' abgehakt');checkBadges()}};
  $$('[data-pill]').forEach(b=>{const sw=b.closest('.swipe');let drag=null,moved=false;
    b.onpointerdown=e=>{if(sw.classList.contains('on'))return;drag={x:e.clientX,max:sw.clientWidth-b.offsetWidth-8};moved=false;b.setPointerCapture(e.pointerId);sw.classList.add('dragging')};
    b.onpointermove=e=>{if(!drag)return;const dx=Math.max(0,Math.min(drag.max,e.clientX-drag.x));if(dx>4)moved=true;b.style.transform=`translateX(${dx}px)`;sw.style.setProperty('--p',(dx/drag.max).toFixed(3));if(dx/drag.max>.5&&!drag.half){drag.half=1;Motion.tick()}};
    b.onpointerup=b.onpointercancel=e=>{if(!drag)return;const p=+(sw.style.getPropertyValue('--p')||0);sw.classList.remove('dragging');drag=null;if(p>.82){togglePill(b)}else{b.style.transform='';sw.style.removeProperty('--p')}};
    b.onclick=e=>{if(moved){moved=false;return}togglePill(b)}});
  // Plakat kippt mit dem Finger, Licht folgt
  const po2=$('.poster');if(po2&&!Motion.calm()){
    po2.onpointermove=e=>{const r=po2.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;po2.style.setProperty('--rx',((.5-y)*10).toFixed(2)+'deg');po2.style.setProperty('--ry',((x-.5)*14).toFixed(2)+'deg');po2.style.setProperty('--mx',(x*100).toFixed(1)+'%');po2.style.setProperty('--my',(y*100).toFixed(1)+'%');po2.classList.add('tilt')};
    po2.onpointerleave=po2.onpointercancel=()=>{po2.classList.remove('tilt');['--rx','--ry'].forEach(v=>po2.style.removeProperty(v))};
    // Nach unten ziehen startet die Messung
    let y0=null,dy=0;const T=120;
    po2.ontouchstart=e=>{y0=scrollY<=0?e.touches[0].clientY:null;dy=0};
    po2.ontouchmove=e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);const p=Math.min(1,dy/T);po2.style.setProperty('--pull',p.toFixed(3));po2.classList.toggle('pulling',dy>8);if(p>=1&&!po2.classList.contains('armed')){po2.classList.add('armed');Motion.tap(true)}else if(p<1)po2.classList.remove('armed')};
    po2.ontouchend=po2.ontouchcancel=()=>{const go=y0!=null&&dy>=T;y0=null;po2.classList.remove('pulling','armed');po2.style.removeProperty('--pull');if(go){const fab=$('#tabbar .fab');Motion.wipe(fab||po2,()=>Measure.start(slotFor(new Date())))}};
  }
  // Mini-Leiste, sobald die große Zahl aus dem Bild scrollt
  const mb=$('#minibar'),po=$('.poster');if(mb&&po&&'IntersectionObserver' in window){bindToday.io?.disconnect();bindToday.io=new IntersectionObserver(([en])=>mb.classList.toggle('show',!en.isIntersecting&&view==='heute'),{rootMargin:'-140px 0px 0px 0px'});bindToday.io.observe(po.querySelector('.hero-stats')||po)}
}

function historyView(){
  const from=addDays(today(),-(range-1)),rs=readings.filter(r=>new Date(r.ts)>=from),ms=morningsBetween(from,today());
  const rows=rs.slice().reverse().map(r=>{const j=judge(r),k=dayKey(r.ts),isT=k===dayKey(new Date()),isY=k===dayKey(addDays(today(),-1));
    return `<button class="row" data-id="${r.id}"><span class="tag">${icon(r.slot==='abend'?'moon':'sun')}</span><span class="main"><b>${isT?'Heute':isY?'Gestern':fmtShort(r.ts)}</b><small>${timeOf(r.ts)}${r.pulse?' · Puls '+r.pulse:''}${r.slot==='morgen'&&intakes.has(k)?' · '+esc(prefs.meds.length===1?prefs.meds[0].name:'Tabletten')+' ✓':''}${r.note?' · '+esc(r.note):''}${tagEmo(r)}</small></span><span class="val">${val(r)}<small class="${j.cls}">${j.key==='ok'?'im Ziel':j.text.replace(' über dem Ziel','').toLowerCase()}</small></span></button>`}).join('');
  return `<header class="pagehead"><div class="ph-text"><h1>Verlauf</h1><p>Zielbereich unter ${prefs.targetSys}/${prefs.targetDia} mmHg</p></div><button class="btn small" id="backfill">${icon('plus')}Nachtragen</button></header>
  ${seg('range',[[7,'7 Tage'],[30,'30 Tage'],[90,'90 Tage']],range)}
  <section class="panel"><div class="kpis plain" style="margin-bottom:12px"><div><span>Ø morgens</span><b data-roll>${avgVal(ms)}</b></div><div><span>Im Ziel</span><b>${ms.length?Math.round(ms.filter(inTarget).length/ms.length*100)+' %':'–'}</b></div></div>
   <div class="chart">${chart(rs,from,range)}</div>
   <div class="legend"><span><i class="l-sys"></i>systolisch</span><span><i class="l-dia"></i>diastolisch</span><span><i class="l-a"></i>abends</span><span><i class="l-hi"></i>über Ziel</span></div></section>
  ${calendarPanel()}
  ${slotPanel(rs)}
  ${tagPanel(rs)}
  <section class="panel"><div class="panel-head"><h2>Alle Messungen</h2><span>${rs.length}</span></div>${rows?`<div class="list">${rows}</div>`:`<div class="empty">In diesem Zeitraum gibt es noch keine Messungen.</div>`}</section>`;
}
const MONTHS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
function calendarPanel(){
  const t=today(),m=calMonth||new Date(t.getFullYear(),t.getMonth(),1),off=(m.getDay()+6)%7,n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),d=byDay(),cur=m.getFullYear()===t.getFullYear()&&m.getMonth()===t.getMonth();
  let cells='<span></span>'.repeat(off),cnt=0;
  for(let i=1;i<=n;i++){const x=new Date(m.getFullYear(),m.getMonth(),i),k=dayKey(x),e=d.get(k),r=e?.morgen||e?.abend,fut=x>t;if(r)cnt++;
    cells+=`<button class="cd ${r?judge(r).key:''}${k===dayKey(t)?' today':''}" data-day="${k}" style="--i:${off+i}" ${fut?'disabled':''} aria-label="${fmtLong(x)}${r?': '+val(r):''}"><span>${i}</span>${intakes.has(k)?'<i></i>':''}</button>`}
  return `<section class="panel cal"><div class="panel-head"><h2>${MONTHS[m.getMonth()]} ${m.getFullYear()}</h2><span class="calnav"><button class="iconbtn sm" data-cal="-1" aria-label="Voriger Monat">${icon('back')}</button><button class="iconbtn sm" data-cal="1" aria-label="Nächster Monat" ${cur?'disabled':''}>${icon('chev')}</button></span></div>
   <div class="calgrid wd">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(w=>`<span>${w}</span>`).join('')}</div><div class="calgrid">${cells}</div>
   <div class="legend"><span><i class="c-ok"></i>im Ziel</span><span><i class="c-warn"></i>über Ziel</span><span><i class="c-high"></i>sehr hoch</span><span><i class="c-pill"></i>Tablette</span></div>
   <p class="muted small" style="margin:8px 0 0">${cnt?cnt+(cnt===1?' Tag':' Tage')+' mit Messung. ':''}Tipp: Tag ohne Wert antippen zum Nachtragen.</p></section>`;
}
function slotPanel(rs){
  const s=Insights.slots(rs),bar=(lbl,x,ic)=>`<div class="cmp"><span>${icon(ic)}${lbl}</span><div class="cbar"><i style="--w:${Math.max(6,Math.min(100,(x.sys-60)/120*100)).toFixed(0)}%"></i><i class="d" style="--w:${Math.max(4,Math.min(100,(x.dia-60)/120*100)).toFixed(0)}%"></i></div><b>${x.sys}/${x.dia}</b></div>`;
  if(!s.morgen&&!s.abend)return '';
  if(!s.morgen||!s.abend)return `<section class="panel"><div class="panel-head"><h2>Morgens und abends</h2></div><p class="muted small" style="margin:0">Miss ab und zu auch ${s.morgen?'abends':'morgens'}, dann siehst du hier, wie sich dein Blutdruck über den Tag verändert.</p></section>`;
  const diff=s.abend.sys-s.morgen.sys;
  return `<section class="panel"><div class="panel-head"><h2>Morgens und abends</h2><span>Ø im Zeitraum</span></div>${bar('Morgens',s.morgen,'sun')}${bar('Abends',s.abend,'moon')}
   <p class="muted small" style="margin:10px 0 0">${Math.abs(diff)<3?'Morgens und abends ähnlich.':'Abends im Schnitt '+Math.abs(diff)+' mmHg '+(diff<0?'niedriger':'höher')+' als morgens.'}${s.morgen.sys-s.abend.sys>=15?' Ein deutlich höherer Morgenwert ist ein Thema für den Arzttermin.':''}</p></section>`;
}
function tagPanel(rs){
  const fx=Insights.tagEffects(rs);
  if(!fx.length)return rs.some(r=>r.tags?.length)?`<section class="panel"><div class="panel-head"><h2>Was deinen Blutdruck bewegt</h2></div><p class="muted small" style="margin:0">Sobald ein Merkmal bei mindestens zwei Messungen dabei ist, siehst du hier seinen Einfluss.</p></section>`:'';
  return `<section class="panel"><div class="panel-head"><h2>Was deinen Blutdruck bewegt</h2><span>systolisch</span></div>
   ${fx.map((f,i)=>`<div class="fx" style="--i:${i}"><span>${f.e} ${esc(f.l)}<small>${f.n}×</small></span><div class="fxbar"><i class="${f.sys>0?'up':'down'}" style="--w:${Math.min(50,Math.abs(f.sys)*2.5).toFixed(0)}%"></i></div><b class="${f.sys>=3?'warn-text':f.sys<=-3?'ok-text':''}">${f.sys>0?'+':''}${f.sys}</b></div>`).join('')}
   <p class="muted small" style="margin:10px 0 0">Unterschied zum Schnitt ohne dieses Merkmal. Ein Muster aus deinen Werten, keine Diagnose.</p></section>`;
}
function chart(rs,from,days){
  const W=320,H=200,L=28,R=6,T=8,B=22,TS=prefs.targetSys,TD=prefs.targetDia;
  let lo=60,hi=150;for(const r of rs){lo=Math.min(lo,Math.floor((r.dia-5)/10)*10);hi=Math.max(hi,Math.ceil((r.sys+5)/10)*10)}
  const X=ts=>{const d=new Date(ts),di=(fromKey(dayKey(d))-from)/864e5,f=(d.getHours()+d.getMinutes()/60)/24;return (L+(di+f)/days*(W-L-R)).toFixed(1)},Y=v=>(T+(hi-v)/(hi-lo)*(H-T-B)).toFixed(1);
  const step=hi-lo>120?30:hi-lo>80?20:15,grid=[];for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)grid.push(v);
  const ms=rs.filter(r=>r.slot==='morgen');
  const line=k=>ms.map(r=>X(r.ts)+','+Y(r[k])).join(' ');
  const dots=rs.map((r,i)=>`<circle style="--d:${(i/Math.max(1,rs.length)*0.7).toFixed(2)}s" class="pop ${r.slot==='abend'?'a':'m'}${inTarget(r)?'':' hi'}" cx="${X(r.ts)}" cy="${Y(r.sys)}" r="${days>40?2.6:3.6}"><title>${fmtShort(r.ts)} ${timeOf(r.ts)}: ${val(r)}</title></circle>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Verlauf der Blutdruckwerte mit Zielbereich">
   ${grid.map(v=>`<line class="grid" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L-6}" y="${+Y(v)+3}" text-anchor="end">${v}</text>`).join('')}
   <rect class="band" x="${L}" y="${Y(TS)}" width="${W-L-R}" height="${(Y(TS-10)-Y(TS)).toFixed(1)}" rx="3"/>
   <rect class="band" x="${L}" y="${Y(TD)}" width="${W-L-R}" height="${(Y(TD-10)-Y(TD)).toFixed(1)}" rx="3"/>
   ${ms.length>1?`<polyline class="dia" pathLength="1" points="${line('dia')}"/><polyline class="sys" pathLength="1" points="${line('sys')}"/>`:''}
   ${rs.map(r=>`<circle class="${r.slot==='abend'?'a':'m'}" cx="${X(r.ts)}" cy="${Y(r.dia)}" r="${days>40?1.8:2.4}" opacity=".55"/>`).join('')}
   ${dots}
   <text x="${L}" y="${H-6}">${fmtDM(from)}</text><text x="${W-R}" y="${H-6}" text-anchor="end">heute</text>
  </svg>`;
}
function bindHistory(){
  $$('input[name=range]').forEach(i=>i.onchange=()=>{range=+i.value;Motion.go(render)});
  $$('.row[data-id]').forEach(b=>b.onclick=()=>detailSheet(readings.find(r=>r.id===b.dataset.id)));
  $('#backfill').onclick=()=>Measure.backfill();
  $$('[data-cal]').forEach(b=>b.onclick=()=>{const t=today(),m=calMonth||new Date(t.getFullYear(),t.getMonth(),1);calMonth=new Date(m.getFullYear(),m.getMonth()+ +b.dataset.cal,1);Motion.tap();const y=scrollY;render();scrollTo(0,y)});
  $$('[data-day]').forEach(b=>b.onclick=()=>{const k=b.dataset.day,e=byDay().get(k);if(e)detailSheet(e.morgen||e.abend);else{const w=fromKey(k);w.setHours(7,30,0,0);Measure.backfill(w)}});
}

function reportRange(){
  if(report.preset==='custom'&&report.from&&report.to)return [fromKey(report.from),fromKey(report.to)];
  if(report.preset==='mw'){const W=mw();if(W)return [W.start,W.end<today()?W.end:today()<W.start?W.start:today()];report.preset=30}
  if(report.preset==='all'){const f=readings[0]?today().getTime()>new Date(readings[0].ts)?fromKey(dayKey(readings[0].ts)):today():today();return [f,today()]}
  return [addDays(today(),-(+report.preset-1)),today()];
}
function reportView(){
  const [from,to]=reportRange(),end=addDays(to,1),rs=readings.filter(r=>{const d=new Date(r.ts);return d>=from&&d<end});
  const days=Math.round((to-from)/864e5)+1;let taken=0;for(let x=new Date(from);x<=to;x=addDays(x,1))if(intakes.has(dayKey(x)))taken++;
  const W=mw();
  return `<header class="pagehead"><div class="ph-text"><h1>Bericht</h1><p>PDF für den Arzttermin</p></div></header>
  <section class="panel appt"><div class="panel-head"><h2>${icon('cal')}Nächster Arzttermin</h2></div>
   <div class="field" style="margin-bottom:${W&&W.phase!=='past'?12:0}px"><input type="date" id="appt" value="${esc(prefs.appointment)}" min="${dayKey(today())}" aria-label="Datum des Arzttermins"></div>
   ${W&&W.phase!=='past'?`<p class="muted small" style="margin:0 0 12px">Messwoche ${fmtDM(W.start)} bis ${fmtDM(W.end)}: morgens und abends messen. Die App zeigt dir jeden Tag, was noch fehlt.</p><button class="btn wide" id="mwIcs">${icon('bell')}Messwoche in den Kalender</button>`:`<p class="muted small" style="margin:0">Trag den Termin ein, dann plant die App die Messwoche davor.</p>`}
  </section>
  <section class="panel">
   <div class="field"><span>Zeitraum</span>${seg('preset',[...(W&&W.phase!=='past'?[['mw','Messwoche']]:[]),[7,'7 Tage'],[30,'30 Tage'],[90,'90 Tage'],['all','Alles']],report.preset,'inset'+(W&&W.phase!=='past'?' five':''))}</div>
   <div class="formgrid"><div class="field"><label for="rFrom">Von</label><input type="date" id="rFrom" value="${dayKey(from)}" max="${dayKey(today())}"></div><div class="field"><label for="rTo">Bis</label><input type="date" id="rTo" value="${dayKey(to)}" max="${dayKey(today())}"></div></div>
   <div class="kpis"><div><span>Messungen</span><b>${rs.length}</b></div><div><span>Einnahme (Tage)</span><b>${taken} von ${days}</b></div></div>
  </section>
  <div class="paper" aria-hidden="true"><div><i class="t"></i><i class="s"></i><div class="k"><i></i><i></i><i></i><i></i></div>
   <svg viewBox="0 0 150 56"><rect x="0" y="14" width="150" height="10" fill="#ececf2"/><polyline points="${miniLine(rs.filter(r=>r.slot==='morgen'))}" fill="none" stroke="#14122b" stroke-width="1.4"/></svg>
   ${'<i class="l"></i>'.repeat(6)}<i class="l" style="width:60%"></i></div></div>
  <button class="btn primary big" id="makePdf" ${rs.length?'':'disabled'}>${icon('share')}PDF erstellen und teilen</button>
  <button class="btn wide" id="makeCsv" style="margin-top:10px" ${rs.length?'':'disabled'}>${icon('table')}Als Tabelle (CSV)</button>
  <p class="note" style="text-align:center;margin-top:12px">${rs.length?'Name, Medikament und Messgerät für den Kopf des Berichts stellst du in den Einstellungen ein.':'Für diesen Zeitraum gibt es noch keine Messungen.'}</p>`;
}
function miniLine(ms){if(ms.length<2)return '0,30 150,30';const t0=new Date(ms[0].ts),t1=new Date(ms[ms.length-1].ts),span=Math.max(1,t1-t0);return ms.map(r=>((new Date(r.ts)-t0)/span*150).toFixed(1)+','+Math.max(2,Math.min(54,50-(r.sys-110)*1.2)).toFixed(1)).join(' ')}
function bindReport(){
  $$('input[name=preset]').forEach(i=>i.onchange=()=>{report.preset=['all','mw'].includes(i.value)?i.value:+i.value;render()});
  $('#appt').onchange=async e=>{prefs=await Store.setPrefs({appointment:e.target.value||''});if(prefs.appointment&&mw()?.phase!=='past')report.preset='mw';Motion.tap(true);render();if(prefs.appointment)toast('Arzttermin gespeichert')};
  const mi=$('#mwIcs');if(mi)mi.onclick=()=>{const W=mw(),ev=[];for(let i=0;i<7;i++){const d=addDays(W.start,i);if(d<today())continue;const a=new Date(d),b=new Date(d);const [h,mi2]=(prefs.remind||'07:00').split(':');a.setHours(+h,+mi2,0,0);b.setHours(21,0,0,0);
      ev.push({start:a,title:'Blutdruck messen (Messwoche, morgens)',desc:'Vor der Tablette, nach 5 Minuten Ruhe.',url:location.origin+location.pathname},{start:b,title:'Blutdruck messen (Messwoche, abends)',url:location.origin+location.pathname})}
    ev.push({start:(()=>{const x=new Date(W.a);x.setHours(8,0,0,0);return x})(),title:'Arzttermin: Blutdruck-Bericht mitnehmen',min:30});
    shareFile(new Blob([Insights.ics(ev)],{type:'text/calendar'}),'Messwoche.ics','Messwoche',false)};
  $('#makeCsv').onclick=()=>{const [from,to]=reportRange(),end=addDays(to,1),rs=readings.filter(r=>{const d=new Date(r.ts);return d>=from&&d<end});
    shareFile(new Blob([Insights.csv({readings:rs,taken,meds:prefs.meds})],{type:'text/csv'}),'Blutdruck_'+dayKey(from)+'-bis-'+dayKey(to)+'.csv','Blutdruck-Tabelle')};
  const custom=()=>{const f=$('#rFrom').value,t=$('#rTo').value;if(!f||!t)return;report={preset:'custom',from:f<=t?f:t,to:f<=t?t:f};render()};
  $('#rFrom').onchange=custom;$('#rTo').onchange=custom;
  $('#makePdf').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{const [from,to]=reportRange();await Report.share({prefs,readings,intakes,taken,from,to,colors:Theme.pdfColors()})}catch(err){console.error(err);toast('Der Bericht konnte nicht erstellt werden.',true)}finally{b.disabled=false}};
}

function settingsView(){
  const cur=Theme.get().palette||'blaugruen',main=Theme.PALETTES.filter(p=>!p.hex),more=Theme.PALETTES.filter(p=>p.hex),sel=Theme.find(cur);
  const radio=p=>`<input type="radio" name="palette" value="${p.key}" ${p.key===sel.key?'checked':''}>`;
  return `<header class="pagehead"><button class="iconbtn" data-go="heute" aria-label="Zurück">${icon('back')}</button><div class="ph-text" style="flex:1"><h1>Mehr</h1></div></header>
  ${badgePanel()}
  <section class="panel"><div class="panel-head"><h2>${icon('bell')}Erinnerung</h2></div>
   <div class="formgrid"><div class="field"><label for="remT">Morgens um</label><input type="time" id="remT" value="${esc(prefs.remind||'07:00')}"></div>
   <div class="field"><span>Rhythmus</span><div class="fakeinput">${esc((RHYTHM.find(r=>r[0]===every())||RHYTHM[0])[1])}</div></div></div>
   <button class="btn wide" id="remIcs">${icon('cal')}Als Kalender-Erinnerung hinzufügen</button>
   <button class="textbtn" id="remGuide" style="margin-top:6px">Oder per Kurzbefehl-Automation</button>
  </section>
  <section class="panel"><div class="panel-head"><h2>Medikamente</h2></div>
   <div class="list">${prefs.meds.map(md=>`<button class="row" data-med="${md.id}"><span class="tag">${icon('pill')}</span><span class="main"><b>${esc(medName(md))}</b><small>Täglich ${esc(md.time)}</small></span>${icon('chev','ico chev')}</button>`).join('')}</div>
   <button class="btn wide" id="addMed" style="margin-top:${prefs.meds.length?14:0}px">${icon('plus')}Medikament hinzufügen</button>
  </section>
  <section class="panel"><div class="panel-head"><h2>Apple Health</h2></div>
   <div class="list">
    <label class="row" for="hkFile"><span class="tag hk">${icon('heart')}</span><span class="main"><b>Health-Export importieren</b><small>Datei export.zip aus der Health-App</small></span>${icon('chev','ico chev')}</label>
    <button class="row" id="hkPaste"><span class="tag hk">${icon('share')}</span><span class="main"><b>Aus Kurzbefehl einfügen</b><small>Werte, die dein Kurzbefehl kopiert hat</small></span>${icon('chev','ico chev')}</button>
   </div>
   <input type="file" id="hkFile" accept=".zip,.xml,application/zip,text/xml" hidden>
   <button class="textbtn" id="hkGuide" style="margin-top:6px">So richtest du Export und Kurzbefehl ein</button>
  </section>
  <section class="panel"><h2 style="margin-bottom:14px">Farbe</h2>
   <div class="palettes">${main.map(p=>`<label class="palette">${radio(p)}<i style="background:${Theme.swatch(p)}"></i><span>${p.name}</span></label>`).join('')}</div>
   <div class="swatchhead"><span>Farbtafel</span><b id="swatchName">${sel.hex?esc(sel.name):''}</b></div>
   <div class="swatches">${more.map(p=>`<label class="swatch" title="${p.name}" style="--c:${p.hex}">${radio(p)}<span>${p.name}</span></label>`).join('')}</div>
   ${seg('mode',[['system','Automatisch'],['light','Hell'],['dark','Dunkel']],Theme.get().mode,'inset')}
   <p class="muted small" style="margin:0">Auch das App-Symbol bekommt diese Farbe. Auf dem Home-Bildschirm erscheint sie, wenn du die App dort neu hinzufügst.</p>
  </section>
  <form class="panel" id="prefForm"><h2 style="margin-bottom:14px">Für den Bericht</h2>
   <div class="formgrid"><div class="field"><label for="pName">Name</label><input id="pName" name="name" value="${esc(prefs.name)}" autocomplete="name"></div>
   <div class="field"><label for="pBirth">Geburtsjahr</label><input id="pBirth" name="birthYear" inputmode="numeric" maxlength="4" value="${esc(prefs.birthYear)}"></div></div>
   <div class="field"><label for="pDevice">Messgerät</label><input id="pDevice" name="device" value="${esc(prefs.device)}" placeholder="z. B. Omron X2+ Connect, Oberarm"></div>
   <h2 style="margin:6px 0 4px">Zielbereich</h2><p class="muted small">Im Ziel heißt: unter diesen Werten. Bitte mit deinem Arzt festlegen.</p>
   <div class="formgrid"><div class="field"><label for="pTs">Systolisch unter</label><input id="pTs" name="targetSys" inputmode="numeric" value="${prefs.targetSys}"></div>
   <div class="field"><label for="pTd">Diastolisch unter</label><input id="pTd" name="targetDia" inputmode="numeric" value="${prefs.targetDia}"></div></div>
   <h2 style="margin:6px 0 4px">Messen</h2><p class="muted small">Die Tablette bleibt täglich. Der Rhythmus bestimmt nur, wann die App dich zum Messen einlädt.</p>
   <div class="field"><label for="pEvery">Wie oft messen?</label><select id="pEvery" name="every">${RHYTHM.map(([v,l])=>`<option value="${v}" ${every()===v?'selected':''}>${l}</option>`).join('')}</select></div>
   <div class="formgrid"><div class="field"><label for="pRest">Ruhephase</label><select id="pRest" name="restSec">${[[120,'2 Minuten'],[180,'3 Minuten'],[300,'5 Minuten']].map(([v,l])=>`<option value="${v}" ${+prefs.restSec===v?'selected':''}>${l}</option>`).join('')}</select></div>
   <div class="field"><label for="pPause">Pause dazwischen</label><select id="pPause" name="pauseSec">${[[30,'30 Sekunden'],[60,'1 Minute'],[120,'2 Minuten']].map(([v,l])=>`<option value="${v}" ${+prefs.pauseSec===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
  </form>
  <section class="panel"><h2 style="margin-bottom:6px">Daten</h2><p class="muted small">Alles liegt nur auf diesem Gerät. Eine Sicherung schützt vor Verlust, wenn du den Browser-Speicher löschst oder das Handy wechselst.</p>
   <div class="sheet-actions"><button class="btn" id="backup">${icon('download')}Sichern</button><label class="btn" for="restore">${icon('upload')}Einspielen</label></div>
   <input type="file" id="restore" accept="application/json,.json" hidden>
   <div class="list" style="margin:12px -8px 0">
    <button class="row" id="encBackup"><span class="tag">${icon('lock')}</span><span class="main"><b>Verschlüsselt sichern</b><small>Mit Passwort, zum Beispiel für iCloud Drive</small></span>${icon('chev','ico chev')}</button>
    <label class="row" for="mergeFile"><span class="tag">${icon('sync')}</span><span class="main"><b>Mit anderem Gerät zusammenführen</b><small>Sicherung einlesen, ohne etwas zu überschreiben</small></span>${icon('chev','ico chev')}</label>
   </div>
   <input type="file" id="mergeFile" accept="application/json,.json" hidden>
   <button class="textbtn muted" id="wipe" style="margin-top:8px">${icon('trash')}Alle Daten löschen</button>
  </section>
  <p class="note">Diese App dokumentiert und zeigt deine Werte. Sie stellt keine Diagnose und ersetzt keine ärztliche Beratung. Messung nach den Empfehlungen der Deutschen Hochdruckliga: sitzend, angelehnt, Manschette auf Herzhöhe, morgens vor der Tablette; gewertet wird der Mittelwert aus 2. und 3. Messung. Bibliotheken: jsPDF, jsPDF-AutoTable, Schrift Inter.</p>`;
}
function bindSettings(){
  $$('input[name=palette]').forEach(i=>i.onchange=async()=>{const p=Theme.find(i.value);$('#swatchName').textContent=p.hex?p.name:'';await Theme.set({palette:i.value});Motion.tap()});
  $$('input[name=mode]').forEach(i=>i.onchange=()=>Theme.set({mode:i.value}));
  $('#prefForm').onchange=async e=>{const t=e.target;let v=t.value.trim();
    if(t.name==='every')v=+v;else if(['targetSys','targetDia','restSec','pauseSec'].includes(t.name)){v=parseInt(v,10);const lim={targetSys:[90,200],targetDia:[50,130],restSec:[30,900],pauseSec:[15,300]}[t.name];if(!(v>=lim[0]&&v<=lim[1])){toast('Bitte einen Wert zwischen '+lim[0]+' und '+lim[1]+' eingeben.',true);t.value=prefs[t.name];return}}
    prefs=await Store.setPrefs({[t.name]:v});toast('Gespeichert')};
  $('#prefForm').onsubmit=e=>e.preventDefault();
  $('#addMed').onclick=()=>medSheet(null);
  $('#remT').onchange=async e=>{if(!e.target.value)return;prefs=await Store.setPrefs({remind:e.target.value});toast('Gespeichert')};
  $('#remIcs').onclick=()=>{const [h,m]=(prefs.remind||'07:00').split(':'),d=new Date();d.setHours(+h,+m,0,0);if(d<new Date())d.setDate(d.getDate()+1);
    shareFile(new Blob([Insights.ics([{start:d,every:every()||1,title:'Blutdruck messen',desc:'5 Minuten Ruhe, dann 3 Messungen. Tablette danach.',url:location.origin+location.pathname}])],{type:'text/calendar'}),'Blutdruck-Erinnerung.ics','Erinnerung',false)};
  $('#remGuide').onclick=remindGuide;
  $$('.badge[data-badge]').forEach(b=>b.onclick=()=>{const a=Insights.achievements({readings,intakes,inTarget}).find(x=>x.key===b.dataset.badge);if(a?.got)celebrate(a,true);else{Motion.tap();toast(a.desc+' · '+a.have+' von '+a.need)}});
  $('#encBackup').onclick=encSheet;
  $('#mergeFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)mergeFile(f)};
  $('#hkFile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importHealthFile(f)};
  $('#hkPaste').onclick=pasteShortcut;$('#hkGuide').onclick=healthGuide;
  $$('[data-med]').forEach(b=>b.onclick=()=>medSheet(prefs.meds.find(m=>m.id===b.dataset.med)));
  $('#backup').onclick=async()=>{const data=await Store.exportAll(),blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'}),name='Blutdruck-Sicherung-'+dayKey(new Date())+'.json',f=new File([blob],name,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Blutdruck-Sicherung'});return}catch(e){if(e.name==='AbortError')return}}
    download(blob,name)};
  $('#restore').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!confirmTwice($('label[for=restore]'),'Ersetzt alle Daten?'))return;await Store.importAll(data);await load();await Theme.init();toast('Sicherung eingespielt');render()}catch(err){toast(err.message||'Die Datei konnte nicht gelesen werden.',true)}finally{e.target.value=''}};
  $('#wipe').onclick=async e=>{if(!confirmTwice(e.currentTarget,'Wirklich alles löschen? Nochmal tippen'))return;await Store.wipe();localStorage.removeItem('bd-theme');await load();await Theme.init();view='heute';render();toast('Alle Daten gelöscht')};
}
// Gefährliche Knöpfe brauchen einen zweiten Tipp (statt eines Browser-Dialogs)
function confirmTwice(el,label){if(el.dataset.armed){delete el.dataset.armed;return true}el.dataset.armed=1;const old=el.innerHTML;el.innerHTML=icon('alert')+esc(label);el.classList.add('danger');setTimeout(()=>{if(el.isConnected&&el.dataset.armed){delete el.dataset.armed;el.innerHTML=old;el.classList.remove('danger')}},4000);if(el.tagName==='LABEL'){delete el.dataset.armed;el.innerHTML=old;el.classList.remove('danger');return confirm(label)}return false}
async function shareFile(blob,name,title,share=true){const f=new File([blob],name,{type:blob.type});
  if(share&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title});return}catch(e){if(e.name==='AbortError')return}}
  download(blob,name)}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}

// ---------- Erfolge ----------
function badgePanel(){const L=Insights.achievements({readings,intakes,inTarget}),n=L.filter(a=>a.got).length;
  return `<section class="panel"><div class="panel-head"><h2>${icon('trophy')}Erfolge</h2><span>${n} von ${L.length}</span></div>
   <div class="badges">${L.map((a,i)=>`<button class="badge${a.got?' got':''}" data-badge="${a.key}" style="--i:${i};--p:${(a.have/a.need*100).toFixed(0)}" aria-label="${esc(a.title)}: ${esc(a.desc)}"><span class="be">${a.e}</span><b>${esc(a.title)}</b></button>`).join('')}</div></section>`}
async function checkBadges(){
  const got=Insights.achievements({readings,intakes,inTarget}).filter(a=>a.got),have=prefs.badges,fresh=got.filter(a=>!have?.[a.key]);
  if(have&&!fresh.length)return;const next={...(have||{})};for(const a of fresh)next[a.key]=new Date().toISOString();
  prefs=await Store.setPrefs({badges:next});if(have&&fresh.length)setTimeout(()=>celebrate(fresh[fresh.length-1]),700);
}
function celebrate(a,again=false){
  document.querySelector('.trophy')?.remove();const el=document.createElement('div');el.className='trophy';el.setAttribute('role','status');
  el.innerHTML=`<div class="tcard"><span class="te">${a.e}</span><small>${again?'Erreicht':'Neuer Erfolg'}</small><b>${esc(a.title)}</b><p>${esc(a.desc)}</p></div>`;
  document.body.append(el);requestAnimationFrame(()=>el.classList.add('in'));Motion.tap(true);setTimeout(()=>Motion.burst(el.querySelector('.te'),true),220);
  const close=()=>{el.classList.remove('in');setTimeout(()=>el.remove(),350)};el.onclick=close;setTimeout(close,3600);
}
// Großansicht eines Werts, zum Beispiel zum Zeigen in der Praxis
function bigView(r){
  if(!r)return;if($('#dialog').open){closeSheet();setTimeout(()=>bigView(r),200);return}
  const j=judge(r),el=document.createElement('div');el.className='bigview '+j.key;el.setAttribute('role','dialog');el.setAttribute('aria-label','Großansicht');
  el.innerHTML=`<div class="bv-top"><span>${r.slot==='abend'?icon('moon'):icon('sun')}${fmtLong(r.ts)} · ${timeOf(r.ts)}</span><button class="closebtn">Schließen</button></div>
   <div class="bv-num"><b>${r.sys}</b><i></i><b>${r.dia}</b></div><div class="bv-unit">mmHg</div>
   <div class="bv-state"><i class="dot"></i>${j.text}</div>
   ${r.pulse?`<div class="bv-pulse" style="--beat:${(60/r.pulse).toFixed(2)}s">${icon('heart')}<b>${r.pulse}</b><span>Puls /min</span></div>`:''}
   ${r.tags?.length?`<div class="bv-tags">${r.tags.map(k=>{const t=Insights.tagInfo(k);return t?`<span>${t[1]} ${t[2]}</span>`:''}).join('')}</div>`:''}
   <div class="bv-foot">Ziel unter ${prefs.targetSys}/${prefs.targetDia} mmHg · antippen zum Schließen</div>`;
  document.body.append(el);el.querySelectorAll('.bv-num b').forEach(b=>Motion.countUp(b));requestAnimationFrame(()=>el.classList.add('in'));Motion.tap();
  const close=()=>{el.classList.remove('in');document.removeEventListener('keydown',esc2);setTimeout(()=>el.remove(),300)},esc2=e=>{if(e.key==='Escape')close()};el.onclick=close;document.addEventListener('keydown',esc2);
}
function remindGuide(){
  openSheet(`<div class="steplabel"><b>Erinnerung</b><button class="closebtn" data-close>Schließen</button></div>
  <h2>Per Kurzbefehl erinnern</h2><p class="lead">Webseiten dürfen auf dem iPhone keine eigenen Mitteilungen planen. Die Kalender-Erinnerung ist der einfachste Weg. Wer lieber eine Automation mag:</p>
  <div class="guide"><ol>
   <li>Kurzbefehle-App öffnen, unten <b>Automation</b>, dann <b>+</b>.</li>
   <li><b>Tageszeit</b> wählen, ${esc(prefs.remind||'07:00')} Uhr, <b>Täglich</b>, <b>Sofort ausführen</b>.</li>
   <li>Aktion <b>Mitteilung anzeigen</b>: „Zeit zum Blutdruckmessen“.</li>
   <li>Wenn du den Kurzbefehl „Blutdruck holen“ hast, füge ihn mit <b>Kurzbefehl ausführen</b> davor ein. Dann liegen die Werte aus Health gleich in der Zwischenablage.</li></ol></div>
  <button class="btn big" data-close>Alles klar</button>`);
}
// ---------- Verschlüsselte Sicherung und Zusammenführen ----------
function encSheet(){
  openSheet(`<div class="steplabel"><b>Verschlüsselt sichern</b><button class="closebtn" data-close>Abbrechen</button></div>
  <h2>Passwort festlegen</h2><p class="lead">Die Datei ist mit AES-256 verschlüsselt. Ohne dieses Passwort kann sie niemand öffnen, auch du nicht.</p>
  <form id="encForm"><div class="field"><label for="pw1">Passwort</label><input type="password" id="pw1" minlength="8" required autocomplete="new-password"></div>
  <div class="field"><label for="pw2">Wiederholen</label><input type="password" id="pw2" minlength="8" required autocomplete="new-password"></div>
  <p class="note" style="margin:0 0 14px">Leg die Datei in iCloud Drive. Auf einem anderen Gerät öffnest du die App, tippst <b>Mit anderem Gerät zusammenführen</b> und wählst sie aus.</p>
  <button class="btn primary big" type="submit">${icon('lock')}Verschlüsseln und sichern</button></form>`);
  setTimeout(()=>$('#pw1')?.focus(),300);
  $('#encForm').onsubmit=async e=>{e.preventDefault();const a=$('#pw1').value,b=$('#pw2').value;if(a.length<8){toast('Mindestens 8 Zeichen.',true);return}if(a!==b){toast('Die Passwörter sind verschieden.',true);return}
    const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;btn.classList.add('busy');
    try{const box=await Insights.encrypt(await Store.exportAll(),a);closeSheet();await shareFile(new Blob([JSON.stringify(box)],{type:'application/json'}),'Blutdruck-verschluesselt-'+dayKey(new Date())+'.json','Blutdruck-Sicherung')}catch(err){console.error(err);toast('Das Verschlüsseln hat nicht geklappt.',true)}finally{btn.disabled=false}};
}
async function mergeFile(file){
  let data;try{data=JSON.parse(await file.text())}catch{toast('Die Datei konnte nicht gelesen werden.',true);return}
  if(!data?.enc){await doMerge(data);return}
  openSheet(`<div class="steplabel"><b>Zusammenführen</b><button class="closebtn" data-close>Abbrechen</button></div><h2>Passwort der Sicherung</h2><p class="lead">Gespeichert am ${data.saved?fmtDate(data.saved):'unbekannt'}.</p>
  <form id="decForm"><div class="field"><label for="pw">Passwort</label><input type="password" id="pw" required autocomplete="current-password"></div><button class="btn primary big" type="submit">${icon('sync')}Entschlüsseln und zusammenführen</button></form>`);
  setTimeout(()=>$('#pw')?.focus(),300);
  $('#decForm').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button');btn.disabled=true;try{await doMerge(await Insights.decrypt(data,$('#pw').value))}catch(err){toast(err.message,true);const f=$('#decForm');if(f)f.classList.add('shake'),setTimeout(()=>f.classList.remove('shake'),500)}finally{btn.disabled=false}};
}
async function doMerge(data){
  if(data?.app!=='blutdruck'||!Array.isArray(data.readings)){toast('Diese Datei ist keine Blutdruck-Sicherung.',true);return}
  const m=Insights.merge({readings,intakes:[...taken].map(([date,meds])=>({date,meds})),prefs},data);
  await Store.bulk({readings:m.readings,intakes:m.intakes});if(m.meds.length!==prefs.meds.length)await Store.setPrefs({meds:m.meds});
  await load();closeSheet();render();Motion.tap(true);toast(m.added||m.pills?m.added+(m.added===1?' Messung':' Messungen')+' und '+m.pills+(m.pills===1?' Einnahme':' Einnahmen')+' übernommen':'Schon alles auf dem neuesten Stand');checkBadges();
}

// ---------- Sheet ----------
let sheetT=null;
function openSheet(html){const d=$('#dialog');clearTimeout(sheetT);d.classList.remove('closing');$('#sheet').innerHTML='<div class="grip"></div>'+html;if(!d.open)d.showModal()}
function closeSheet(){const d=$('#dialog');Measure.stop();if(!d.open)return;if(Motion.calm()){d.close();return}d.classList.add('closing');clearTimeout(sheetT);sheetT=setTimeout(()=>{d.classList.remove('closing');d.close()},160)}

function detailSheet(r){
  if(!r)return;const j=judge(r),s=r.singles||[],tags=[...(r.tags||[])];
  openSheet(`<div class="steplabel"><b>${r.slot==='abend'?'Abendmessung':'Morgenmessung'}</b><button class="closebtn" data-close>Schließen</button></div>
  <h2>${fmtLong(r.ts)}</h2><p class="lead">${timeOf(r.ts)} Uhr</p>
  <div class="result"><b>${val(r)}</b><span>mmHg</span></div>
  <div class="state ${j.cls}"><i class="dot"></i>${j.text}${r.pulse?' · Puls '+r.pulse:''}</div>
  ${s.length>1?`<div class="singles">${s.map((x,i)=>`<span class="${s.length===3&&i===0?'off':''}">${i+1}. ${x[0]}/${x[1]}</span>`).join('')}</div>`:''}
  <button class="textbtn" id="dBig" style="display:flex;margin:-4px auto 12px">${icon('expand')}Groß anzeigen</button>
  <div class="field"><span>Merkmale</span>${chips(tags)}</div>
  <div class="field"><label for="dNote">Notiz</label><textarea id="dNote" placeholder="z. B. schlecht geschlafen">${esc(r.note)}</textarea></div>
  <div class="sheet-actions"><button class="btn danger" id="dDel">${icon('trash')}Löschen</button><button class="btn primary" id="dSave">Fertig</button></div>`);
  bindChips(tags);$('#dBig').onclick=()=>bigView(r);
  $('#dSave').onclick=async()=>{const n=$('#dNote').value.trim();if(n!==(r.note||'')||tags.join()!==(r.tags||[]).join()){r.note=n;r.tags=tags;await Store.updateReading(r);checkBadges()}closeSheet();render()};
  $('#dDel').onclick=async e=>{if(!confirmTwice(e.currentTarget,'Wirklich löschen?'))return;await Store.deleteReading(r.id);readings=readings.filter(x=>x.id!==r.id);closeSheet();render();toast('Messung gelöscht')};
}

function medSheet(md){
  const isNew=!md;md=md||{id:'m'+Date.now().toString(36),name:'',dose:'',time:'morgens'};
  openSheet(`<div class="steplabel"><b>${isNew?'Neues Medikament':'Medikament'}</b><button class="closebtn" data-close>Abbrechen</button></div>
  <form id="medForm"><div class="field"><label for="mdName">Name</label><input id="mdName" name="name" value="${esc(md.name)}" placeholder="z. B. Ramipril" autocomplete="off" required></div>
  <div class="field"><label for="mdDose">Dosis</label><input id="mdDose" name="dose" value="${esc(md.dose)}" placeholder="z. B. 5 mg"></div>
  <div class="field"><span>Wann?</span>${seg('time',TIMES.map(t=>[t,t[0].toUpperCase()+t.slice(1)]),md.time,'inset')}</div>
  <div class="sheet-actions">${isNew?'':`<button type="button" class="btn danger" id="mdDel">${icon('trash')}Entfernen</button>`}<button class="btn primary" type="submit">Speichern</button></div></form>`);
  if(isNew)setTimeout(()=>$('#mdName')?.focus(),300);
  $('#medForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),x={...md,name:f.get('name').trim(),dose:f.get('dose').trim(),time:f.get('time')||'morgens'};if(!x.name)return;
    const meds=isNew?[...prefs.meds,x]:prefs.meds.map(m=>m.id===x.id?x:m);prefs=await Store.setPrefs({meds});recalc();closeSheet();render();toast(isNew?medName(x)+' hinzugefügt':'Gespeichert')};
  const del=$('#mdDel');if(del)del.onclick=async e=>{if(!confirmTwice(e.currentTarget,'Wirklich entfernen?'))return;prefs=await Store.setPrefs({meds:prefs.meds.filter(m=>m.id!==md.id)});recalc();closeSheet();render();toast(medName(md)+' entfernt')};
}

// ---------- Apple Health ----------
async function importHealthFile(file){
  openSheet(`<div class="steplabel"><b>Apple Health</b><button class="closebtn" data-close>Abbrechen</button></div><h2>Export wird gelesen</h2><p class="lead">Das kann bei großen Exporten eine Minute dauern. Die Datei verlässt dein Gerät nicht.</p><div class="loadbar"><i id="hkBar"></i></div><p class="note" id="hkInfo">Start…</p>`);
  const mb=file.size/1048576;
  try{const found=await Health.fromFile(file,(n,pass)=>{const bar=$('#hkBar'),info=$('#hkInfo');if(!bar)return;const total=file.name.endsWith('.zip')?mb*9:mb,done=n/1048576;bar.style.width=Math.min(98,(pass-1)*50+done/total*50)+'%';info.textContent=(pass===1?'Blutdruck suchen':'Puls zuordnen')+' · '+Math.round(done)+' MB gelesen'});
    if($('#dialog').open)importSheet(found,'Health-Export')}
  catch(err){console.error(err);if($('#dialog').open)openSheet(`<div class="steplabel"><b>Apple Health</b><button class="closebtn" data-close>Schließen</button></div><h2>Das hat nicht geklappt</h2><p class="lead">${esc(err.message||'Die Datei konnte nicht gelesen werden.')}</p><button class="btn big" data-close>Okay</button>`)}
}
async function pasteShortcut(){
  let t='';try{t=await navigator.clipboard.readText()}catch{}
  if(!t.trim()){openSheet(`<div class="steplabel"><b>Kurzbefehl</b><button class="closebtn" data-close>Abbrechen</button></div><h2>Text einfügen</h2><p class="lead">Lass zuerst deinen Kurzbefehl laufen. Falls das Einfügen nicht automatisch klappt, füge den Text hier ein.</p><div class="field"><textarea id="hkText" rows="5" placeholder="S|2026-12-21T07:10:00+01:00|124"></textarea></div><button class="btn primary big" id="hkGo">Werte suchen</button>`);
    $('#hkGo').onclick=()=>importSheet(Health.fromText($('#hkText').value),'Kurzbefehl');return}
  importSheet(Health.fromText(t),'Kurzbefehl');
}
function importSheet(found,src){
  const fresh=Health.onlyNew(found,readings),f=fresh[0],l=fresh[fresh.length-1];
  openSheet(`<div class="steplabel"><b>${esc(src)}</b><button class="closebtn" data-close>Abbrechen</button></div>
  ${fresh.length?`<h2><span class="bigcount" data-to="${fresh.length}">${fresh.length}</span> neue Messungen</h2><p class="lead">${fmtDate(f.ts)} bis ${fmtDate(l.ts)}${found.length>fresh.length?' · '+(found.length-fresh.length)+' sind schon in der App':''}. Mehrere Werte kurz hintereinander werden wie bei der geführten Messung zusammengefasst.</p>
   <div class="list" style="margin:0 -8px 16px">${fresh.slice(-4).reverse().map(r=>`<div class="row"><span class="tag">${icon(r.slot==='abend'?'moon':'sun')}</span><span class="main"><b>${fmtShort(r.ts)}</b><small>${timeOf(r.ts)}${r.pulse?' · Puls '+r.pulse:''}${r.singles.length>1?' · '+r.singles.length+' Einzelwerte':''}</small></span><span class="val">${val(r)}</span></div>`).join('')}</div>
   <button class="btn primary big" id="hkSave">${fresh.length===1?'Messung':fresh.length+' Messungen'} übernehmen</button>`
  :`<h2>Nichts Neues gefunden</h2><p class="lead">${found.length?'Alle '+found.length+' Messungen sind schon in der App.':'In den Daten war kein Blutdruck. Prüfe, ob dein Messgerät in Apple Health schreibt.'}</p><button class="btn big" data-close>Okay</button>`}`);
  const b=$('#hkSave');if(b)b.onclick=async()=>{b.disabled=true;for(const r of fresh)readings.push(await Store.addReading(r));readings.sort((a,c)=>a.ts<c.ts?-1:1);Motion.tap(true);Motion.burst(b);closeSheet();Motion.go(()=>{view='verlauf';render()});toast(fresh.length+' Messungen übernommen');checkBadges()};
}
function healthGuide(){
  openSheet(`<div class="steplabel"><b>Apple Health</b><button class="closebtn" data-close>Schließen</button></div>
  <h2>Werte aus Health holen</h2><p class="lead">Webseiten dürfen Health nicht direkt lesen. Mit einem dieser beiden Wege kommen die Werte deines Messgeräts trotzdem hierher.</p>
  <div class="guide"><h3>Einmalig: alles importieren</h3><ol>
   <li>Health-App öffnen, oben rechts auf dein Profilbild tippen.</li>
   <li>Ganz unten <b>Alle Gesundheitsdaten exportieren</b> wählen und warten.</li>
   <li><b>In Dateien sichern</b> wählen.</li>
   <li>Hier <b>Health-Export importieren</b> tippen und die Datei <i>Export.zip</i> auswählen.</li></ol></div>
  <div class="guide"><h3>Regelmäßig: per Kurzbefehl</h3><ol>
   <li>Kurzbefehle-App öffnen, mit <b>+</b> einen neuen Kurzbefehl anlegen, Name „Blutdruck holen“.</li>
   <li>Aktion <b>Health-Samples suchen</b>: Typ <i>Blutdruck (systolisch)</i>, Startdatum <i>in den letzten 14 Tagen</i>.</li>
   <li>Aktion <b>Wiederholen mit jedem</b>, darin eine Aktion <b>Text</b>: <code>S|[Startdatum]|[Wert]</code>. Die Variablen in eckigen Klammern tippst du über die Leiste über der Tastatur (Wiederholungsobjekt → Startdatum bzw. Wert).</li>
   <li>Dasselbe für <i>Blutdruck (diastolisch)</i> mit <code>D|…</code> und optional <i>Herzfrequenz</i> mit <code>P|…</code>.</li>
   <li>Aktion <b>Text</b> mit den drei Wiederholungsergebnissen untereinander, danach <b>In Zwischenablage kopieren</b>.</li>
   <li>Kurzbefehl laufen lassen, diese App öffnen und <b>Aus Kurzbefehl einfügen</b> tippen.</li></ol>
   <p class="note" style="margin:8px 0 0">Tipp: In der Kurzbefehle-App unter Automation kannst du ihn jeden Morgen automatisch laufen lassen.</p></div>
  <button class="btn big" data-close>Alles klar</button>`);
}

// ---------- Geführte Messung ----------
// Ablauf nach Deutscher Hochdruckliga: Ruhephase, drei Messungen mit Pause, gewertet wird der Mittelwert aus 2. und 3.
const Measure=(()=>{
  let st=null,timer=null;
  const STEPS=['rest','m1','pause','m2','pause','m3','result'];
  const bar=()=>{const p={rest:0,m1:1,m2:2,m3:3,result:4,quick:1}[st.step]??(st.n+1);return `<div class="progress">${[0,1,2,3,4].map(i=>`<i class="${i<=p?'on':''}"></i>`).join('')}</div>`};
  function start(slot){
    const last=readings.filter(r=>r.slot===slot).slice(-1)[0]||readings.slice(-1)[0],base=last?[last.sys,last.dia,last.pulse||70]:[125,80,70];
    st={slot,step:'rest',i:0,n:0,vals:[base.slice(),base.slice(),base.slice()],picks:{},note:'',tags:[],when:null,ends:Date.now()+prefs.restSec*1000,total:prefs.restSec};
    draw();
  }
  function stop(){clearInterval(timer);timer=null}
  function tick(){
    const ring=$('#ring');if(!ring){stop();return}
    const left=Math.max(0,st.ends-Date.now()),p=100-left/(st.total*1000)*100,s=Math.ceil(left/1000);
    ring.style.setProperty('--p',p.toFixed(1));$('#ringT').textContent=Math.floor(s/60)+':'+pad(s%60);
    if(st.step==='rest'&&left>0)$('#ringS').textContent=((Date.now()-st.t0)%10000)<4000?'Einatmen':'Ausatmen';
    if(left<=0){stop();Motion.tap(true);$('#ringS').textContent=st.step==='rest'?'Bereit':'Jetzt messen';const b=$('#mNext');if(b)b.classList.add('primary')}
  }
  function countdown(sec){st.t0=Date.now();st.total=sec;st.ends=Date.now()+sec*1000;stop();timer=setInterval(tick,250);tick()}
  const head=label=>`<div class="steplabel"><b>${label}</b><button class="closebtn" data-close>Abbrechen</button></div>${bar()}`;
  function dials(v){return `<div class="readout">${[['Sys','mmHg',0],['Dia','mmHg',1],['Puls','/min',2]].map(([l,u,k])=>`<div class="dial"><span>${l}</span><button type="button" data-inc="${k}" aria-label="${l} plus eins">+</button><input inputmode="numeric" pattern="[0-9]*" maxlength="3" data-k="${k}" value="${v[k]}" aria-label="${l}"><button type="button" data-dec="${k}" aria-label="${l} minus eins">−</button><small>${u}</small></div>`).join('')}</div>`}
  function bindDials(v){
    $$('#sheet [data-inc],#sheet [data-dec]').forEach(b=>{const k=+(b.dataset.inc??b.dataset.dec),d=b.dataset.inc!=null?1:-1;let hold=null;
      const bump=()=>{v[k]=Math.max(20,Math.min(300,(+v[k]||0)+d));const inp=$(`#sheet input[data-k="${k}"]`);inp.value=v[k];inp.classList.remove('up','down');void inp.offsetWidth;inp.classList.add(d>0?'up':'down')};
      b.onclick=()=>{bump();Motion.tap()};b.onpointerdown=()=>{hold=setTimeout(function rep(){bump();hold=setTimeout(rep,70)},450)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(hold)});
    $$('#sheet input[data-k]').forEach(i=>{i.onfocus=()=>i.select();i.oninput=()=>{i.value=i.value.replace(/\D/g,'').slice(0,3);v[+i.dataset.k]=+i.value||0};
      // Wischen wie ein Drehrad: nach oben mehr, nach unten weniger, mit leichtem Klick pro Schritt
      const k=+i.dataset.k,dial=i.closest('.dial');
      i.onpointerdown=e=>{const y0=e.clientY,b0=+v[k]||0;let moved=false;
        const mv=ev=>{const dy=y0-ev.clientY;if(!moved){if(Math.abs(dy)<7)return;moved=true;i.blur();dial.classList.add('scrub')}ev.preventDefault();
          const nv=Math.max(20,Math.min(300,b0+Math.round(dy/9)));if(nv!==v[k]){i.classList.remove('up','down');void i.offsetWidth;i.classList.add(nv>v[k]?'up':'down');v[k]=nv;i.value=nv;Motion.tick()}};
        const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);dial.classList.remove('scrub')};
        addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}});
  }
  const valid=v=>v[0]>=60&&v[0]<=260&&v[1]>=30&&v[1]<=160&&v[0]>v[1]&&(!v[2]||(v[2]>=30&&v[2]<=220));
  const result=()=>{if(st.step==='quick'||st.quick)return st.vals[0].slice();const a=st.vals[1],b=st.vals[2];return [0,1,2].map(k=>Math.round((a[k]+b[k])/2))};
  function draw(){
    stop();const s=st.step,slotTxt=st.slot==='abend'?'Abendmessung':'Morgenmessung';let h='';
    if(s==='rest'){
      h=head(slotTxt+' · Vorbereitung')+`<div class="stepbody">${seg('slot',[['morgen','Morgens'],['abend','Abends']],st.slot,'inset')}<h2>Kurz zur Ruhe kommen</h2>
      <ul class="tips"><li>${icon('check')}Sitzen, anlehnen, Füße flach auf den Boden</li><li>${icon('check')}Manschette am Oberarm auf Herzhöhe</li><li>${icon('check')}Nicht sprechen${st.slot==='morgen'?', Tablette erst danach':''}</li></ul>
      <div class="ring" id="ring"><i class="breath"></i><div><span><b id="ringT">0:00</b><small id="ringS">Einatmen</small></span></div></div>
      <button class="btn big" id="mNext">Erste Messung eintragen</button>
      <button class="textbtn" id="mQuick" style="display:flex;margin:8px auto 0">Einzelwert eintragen oder nachtragen</button></div>`;
    }else if(s==='pause'){
      h=head(slotTxt+' · Pause')+`<div class="stepbody"><h2>Eine Minute durchatmen</h2><p class="lead">Ruhig sitzen bleiben, die Manschette bleibt dran.</p>
      <div class="ring" id="ring"><div><span><b id="ringT">0:00</b><small id="ringS">bis Messung ${st.n+1}</small></span></div></div>
      <button class="btn big" id="mNext">Messung ${st.n+1} eintragen</button></div>`;
    }else if(s[0]==='m'){
      const n=+s[1],hint=n===1?'Werte vom Gerät übernehmen. Die erste Messung zählt nicht mit, sie gewöhnt den Arm.':n===2?'Zweite Messung, sie zählt für den Mittelwert.':'Letzte Messung, gleich hast du deinen Wert.';
      h=head(slotTxt+' · Messung '+n+' von 3')+`<div class="stepbody"><h2>Messung ${n}</h2><p class="lead">${hint}</p>${dials(st.vals[n-1])}
      <p class="hint">Tipp: Zahl nach oben oder unten wischen</p><button class="btn primary big" id="mNext">${n<3?'Weiter, '+pauseLabel()+' Pause':'Ergebnis berechnen'}</button></div>`;
    }else if(s==='quick'){
      const now=st.when||new Date();
      h=head(st.backfill?'Nachtragen':'Wert eintragen')+`<div class="stepbody"><h2>${st.backfill?'Wert nachtragen':'Ein Wert'}</h2><p class="lead">${st.backfill?'Datum und Uhrzeit der Messung wählen und den Wert vom Gerät oder Zettel übernehmen.':'Zum Beispiel, wenn dein Gerät selbst mehrfach misst und mittelt, oder zum Nachtragen.'}</p>
      <div class="formgrid"><div class="field"><label for="qDate">Datum</label><input type="date" id="qDate" value="${dayKey(now)}" max="${dayKey(new Date())}"></div><div class="field"><label for="qTime">Uhrzeit</label><input type="time" id="qTime" value="${timeOf(now)}"></div></div>
      ${seg('qslot',[['morgen','Morgens'],['abend','Abends']],st.slot,'inset')}${dials(st.vals[0])}
      <button class="btn primary big" id="mNext">Weiter</button></div>`;
    }else{
      const v=result(),r={sys:v[0],dia:v[1],pulse:v[2]},j=judge(r),wk=dayKey(st.when||new Date()),due=medsFor(st.slot);if(st.pillDay!==wk||st.pillSlot!==st.slot){st.pillDay=wk;st.pillSlot=st.slot;st.picks=Object.fromEntries(due.map(x=>[x.id,isTaken(wk,x.id)]))}
      h=head(slotTxt+' · Ergebnis')+`<div class="stepbody"><h2>${st.slot==='abend'?'Dein Abendwert':'Dein Morgenwert'}</h2><p class="lead">${st.quick?'Einzelwert':'Mittelwert aus 2. und 3. Messung'}</p>
      <div class="result"><b>${v[0]}/${v[1]}</b><span>mmHg</span></div>
      <div class="state ${j.cls}"><i class="dot"></i>${j.text}${v[2]?' · Puls '+v[2]:''}</div>
      ${st.quick?'':`<div class="singles">${st.vals.map((x,i)=>`<span class="${i===0?'off':''}">${i+1}. ${x[0]}/${x[1]}</span>`).join('')}</div>`}
      ${j.key==='high'?`<p class="note" style="margin:0 0 14px">Ein sehr hoher Wert. Wenn du dich unwohl fühlst oder der Wert so bleibt, hol dir ärztlichen Rat.</p>`:''}
      ${due.map(x=>`<button class="togglecard" data-pick="${x.id}"><span class="check" aria-pressed="${!!st.picks[x.id]}">${icon('check')}</span><span class="main"><b>${esc(medName(x))} eingenommen</b><small>${wk===dayKey(new Date())?'Gleich mit abhaken':'Am '+fmtShort(fromKey(wk))}</small></span></button>`).join('')}
      <div class="field"><span>Was war heute? (optional)</span>${chips(st.tags)}</div>
      <div class="field"><label for="mNote">Notiz (optional)</label><input id="mNote" value="${esc(st.note)}" placeholder="z. B. Treppe gelaufen"></div>
      <button class="btn primary big" id="mSave">Speichern</button></div>`;
    }
    openSheet(h);bindStep();
    if(s==='result'){const rb=$('#sheet .result b');if(rb){Motion.countUp(rb);if(judge({sys:result()[0],dia:result()[1]}).key==='ok')setTimeout(()=>Motion.burst(rb,true),380)}}
    if(s==='rest')countdown(prefs.restSec);else if(s==='pause')countdown(prefs.pauseSec);
  }
  const pauseLabel=()=>{const p=+prefs.pauseSec;return p%60?p+' Sekunden':p===60?'1 Minute':p/60+' Minuten'};
  function next(){st.i=Math.min(STEPS.length-1,st.i+1);st.step=STEPS[st.i];if(st.step==='pause')st.n=+STEPS[st.i-1][1];if(st.step[0]==='m'&&st.step!=='m1'){const n=+st.step[1];st.vals[n-1]=st.vals[n-2].slice()}draw()}
  function bindStep(){
    const s=st.step;
    $$('input[name=slot]').forEach(i=>i.onchange=()=>{st.slot=i.value;const left=st.ends;draw();st.ends=left});
    if(s[0]==='m'||s==='quick')bindDials(st.vals[s==='quick'?0:+s[1]-1]);
    const nb=$('#mNext');if(nb)nb.onclick=()=>{
      if(s[0]==='m'||s==='quick'){const v=st.vals[s==='quick'?0:+s[1]-1];if(!valid(v)){toast('Bitte die Werte prüfen: systolisch 60–260, diastolisch 30–160.',true);return}}
      if(s==='quick'){const d=$('#qDate').value,t=$('#qTime').value;const w=d&&t?new Date(d+'T'+t):new Date();if(w>new Date(Date.now()+6e4)){toast('Der Zeitpunkt liegt in der Zukunft.',true);return}st.when=w;st.quick=true;st.step='result';draw();return}
      Motion.tap();next()};
    $$('input[name=qslot]').forEach(i=>i.onchange=()=>{st.slot=i.value});
    const qt=$('#qTime');if(qt)qt.onchange=()=>{if(qt.value){st.slot=+qt.value.slice(0,2)<14?'morgen':'abend';const r=$(`input[name=qslot][value=${st.slot}]`);if(r)r.checked=true}};
    const q=$('#mQuick');if(q)q.onclick=()=>{st.step='quick';st.quick=true;draw()};
    $$('[data-pick]').forEach(p=>p.onclick=()=>{const id=p.dataset.pick;st.picks[id]=!st.picks[id];p.querySelector('.check').setAttribute('aria-pressed',st.picks[id]);Motion.tap(st.picks[id])});
    const n=$('#mNote');if(n)n.oninput=()=>{st.note=n.value};
    if(s==='result')bindChips(st.tags);
    const sv=$('#mSave');if(sv)sv.onclick=save;
  }
  async function save(){
    const v=result(),when=st.when||new Date(),singles=st.quick?[st.vals[0]]:st.vals;
    const r=await Store.addReading({ts:when.toISOString(),slot:st.slot,sys:v[0],dia:v[1],pulse:v[2]||null,singles,note:st.note.trim(),tags:st.tags.slice()});
    readings.push(r);readings.sort((a,b)=>a.ts<b.ts?-1:1);
    const k=dayKey(when);for(const [id,on] of Object.entries(st.picks||{}))if(on!==isTaken(k,id))await setTaken(k,id,on,st.backfill?when:new Date());
    Motion.tap(true);Motion.burst($('#mSave'));window.Cosmos?.burst(1.6);closeSheet();const back=st.backfill;Motion.go(()=>{view=back?'verlauf':'heute';render()});toast((back?'Nachgetragen: ':'Gespeichert: ')+v[0]+'/'+v[1]);checkBadges();
  }
  function backfill(at){start('morgen');stop();let y=at;if(!y){y=addDays(new Date(),-1);y.setHours(7,30,0,0)}if(y>new Date())y=new Date();st.when=y;st.step='quick';st.quick=true;st.backfill=true;draw()}
  return {start,stop,backfill};
})();

// ---------- Start ----------
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
  const m=e.target.closest('[data-measure]');if(m){const slot=m.dataset.measure==='auto'?slotFor(new Date()):m.dataset.measure;if(m.classList.contains('fab')&&!Motion.calm())Motion.wipe(m,()=>Measure.start(slot));else Measure.start(slot);return}
  if(e.target.closest('[data-close]')){closeSheet();return}
  if(e.target.id==='dialog')closeSheet();
});
$('#dialog').addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
// Nach Mitternacht oder beim Zurückkehren zur App die Heute-Ansicht auffrischen
let shownDay=dayKey(new Date());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dayKey(new Date())!==shownDay){shownDay=dayKey(new Date());if(!$('#dialog').open)render()}});
(async()=>{
  try{await load();await Theme.init()}catch(err){console.error(err);$('#content').innerHTML='<div class="empty">Der Speicher dieses Browsers ist nicht verfügbar. Im privaten Modus funktioniert die App nicht.</div>';return}
  if(!prefs.setup&&readings.length)prefs=await Store.setPrefs({setup:1});
  render();checkBadges();
  if(location.hash.startsWith('#hk=')&&prefs.setup){const t=decodeURIComponent(location.hash.slice(4));history.replaceState(null,'',location.pathname);importSheet(Health.fromText(t),'Kurzbefehl')}
  if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
})();
