'use strict';
// Auswertungen ohne Oberfläche: Trend, Merkmale, Morgen/Abend, Erfolge, CSV, Kalenderdatei, verschlüsselte Sicherung.
const Insights=(()=>{
  const p2=n=>String(n).padStart(2,'0');
  const dk=d=>{d=new Date(d);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
  const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;

  // Merkmale, die man zu einer Messung antippen kann
  const TAGS=[['kaffee','☕','Kaffee'],['sport','🏃','Sport'],['stress','😣','Stress'],['schlaf','😴','Schlecht geschlafen'],['salz','🧂','Salzig gegessen'],['alkohol','🍷','Alkohol'],['kopf','🤕','Kopfschmerz'],['schwindel','💫','Schwindel'],['krank','🤒','Krank'],['entspannt','🧘','Entspannt']];
  const tagInfo=k=>TAGS.find(t=>t[0]===k);
  const tagText=tags=>(tags||[]).map(k=>tagInfo(k)?.[2]).filter(Boolean).join(', ');

  // Trend: letzte 7 Tage gegen die 7 Tage davor (nur Morgenwerte)
  function trend(readings,now=new Date()){
    const t=new Date(now);t.setHours(23,59,59,999);const a=new Date(t-7*864e5),b=new Date(t-14*864e5);
    const ms=readings.filter(r=>r.slot==='morgen'),cur=ms.filter(r=>new Date(r.ts)>a),prev=ms.filter(r=>{const d=new Date(r.ts);return d>b&&d<=a});
    if(cur.length<2||prev.length<2)return null;
    const ds=Math.round(mean(cur.map(r=>r.sys))-mean(prev.map(r=>r.sys))),dd=Math.round(mean(cur.map(r=>r.dia))-mean(prev.map(r=>r.dia)));
    return {sys:ds,dia:dd,dir:ds<=-3?'down':ds>=3?'up':'flat'};
  }
  // Wie stark hängt ein Merkmal mit dem Wert zusammen? Mittelwert mit gegen ohne Merkmal.
  function tagEffects(rs){
    const out=[];for(const [k,e,l] of TAGS){const w=rs.filter(r=>r.tags?.includes(k)),wo=rs.filter(r=>!r.tags?.includes(k));
      if(w.length<2||wo.length<2)continue;out.push({k,e,l,n:w.length,sys:Math.round(mean(w.map(r=>r.sys))-mean(wo.map(r=>r.sys))),dia:Math.round(mean(w.map(r=>r.dia))-mean(wo.map(r=>r.dia)))})}
    return out.sort((a,b)=>Math.abs(b.sys)-Math.abs(a.sys));
  }
  function slots(rs){const f=s=>{const x=rs.filter(r=>r.slot===s);return x.length?{n:x.length,sys:Math.round(mean(x.map(r=>r.sys))),dia:Math.round(mean(x.map(r=>r.dia))),pulse:Math.round(mean(x.filter(r=>r.pulse).map(r=>r.pulse))||0)}:null};return {morgen:f('morgen'),abend:f('abend')}}

  // Längste Serie aufeinanderfolgender Tage in einer Menge von Tagesschlüsseln
  function longestRun(keys){const s=[...keys].sort();let best=0,run=0,prev=null;for(const k of s){const d=new Date(k+'T12:00');run=prev&&Math.round((d-prev)/864e5)===1?run+1:1;best=Math.max(best,run);prev=d}return best}

  // Erfolge: bewusst ruhig, ohne Druck
  function achievements({readings,intakes,inTarget}){
    const n=readings.length,ms=readings.filter(r=>r.slot==='morgen'),pills=longestRun(intakes);
    let zr=0,zbest=0;const lastPerDay=new Map();for(const r of ms)lastPerDay.set(dk(r.ts),r);for(const r of lastPerDay.values()){zr=inTarget(r)?zr+1:0;zbest=Math.max(zbest,zr)}
    const days=new Map();for(const r of readings){const k=dk(r.ts);days.set(k,{...(days.get(k)||{}),[r.slot]:1})}
    const both=[...days].filter(([,v])=>v.morgen&&v.abend).map(([k])=>k),week=longestRun(both);
    const early=ms.filter(r=>new Date(r.ts).getHours()<8).length,tagged=readings.filter(r=>r.tags?.length||r.note).length;
    const L=[
      ['first','🌱','Der Anfang','Erste Messung eingetragen',n,1],
      ['m10','🔟','Zehn Werte','10 Messungen dokumentiert',n,10],
      ['m50','📈','Fünfzig','50 Messungen dokumentiert',n,50],
      ['m100','💯','Hundert','100 Messungen dokumentiert',n,100],
      ['p7','💊','Eine Woche','7 Tage am Stück Tabletten genommen',pills,7],
      ['p30','🗓️','Ein Monat','30 Tage am Stück Tabletten genommen',pills,30],
      ['p100','🏆','Hundert Tage','100 Tage am Stück Tabletten genommen',pills,100],
      ['z7','🎯','Im Ziel','7 Morgenwerte hintereinander im Zielbereich',zbest,7],
      ['week','🩺','Messwoche','7 Tage am Stück morgens und abends gemessen',week,7],
      ['early','🌅','Früher Vogel','10 Morgenmessungen vor 8 Uhr',early,10],
      ['diary','📝','Tagebuch','10 Messungen mit Merkmal oder Notiz',tagged,10]];
    return L.map(([key,e,title,desc,have,need])=>({key,e,title,desc,have:Math.min(have,need),need,got:have>=need}));
  }

  // CSV für Tabellenkalkulation (Excel erkennt Semikolon und UTF-8 mit BOM)
  function csv({readings,taken,meds}){
    const q=v=>{v=String(v??'');return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
    const head=['Datum','Uhrzeit','Tageszeit','Systolisch','Diastolisch','Puls','Merkmale','Notiz','Einzelwerte',...meds.map(m=>[m.name,m.dose].filter(Boolean).join(' '))];
    const rows=readings.map(r=>{const d=new Date(r.ts),k=dk(d);return [p2(d.getDate())+'.'+p2(d.getMonth()+1)+'.'+d.getFullYear(),p2(d.getHours())+':'+p2(d.getMinutes()),r.slot==='abend'?'abends':'morgens',r.sys,r.dia,r.pulse||'',tagText(r.tags),r.note||'',(r.singles||[]).length>1?r.singles.map(s=>s[0]+'/'+s[1]).join(' '):'',...meds.map(m=>taken.get(k)?.[m.id]?'ja':'')]});
    return '\ufeff'+[head,...rows].map(r=>r.map(q).join(';')).join('\r\n');
  }

  // Kalenderdatei mit Erinnerung. Ohne Zeitzone = Ortszeit des Geräts.
  function ics(events){
    const st=d=>d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'T'+p2(d.getHours())+p2(d.getMinutes())+'00',now=new Date(),esc=s=>String(s).replace(/[,;\\]/g,m=>'\\'+m).replace(/\n/g,'\\n');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Blutdruck//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
    events.forEach((e,i)=>{const end=new Date(e.start.getTime()+(e.min||10)*6e4);
      lines.push('BEGIN:VEVENT','UID:bd-'+now.getTime().toString(36)+'-'+i+'@blutdruck','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+st(e.start),'DTEND:'+st(end),'SUMMARY:'+esc(e.title));
      if(e.desc)lines.push('DESCRIPTION:'+esc(e.desc));if(e.url)lines.push('URL:'+e.url);if(e.every)lines.push('RRULE:FREQ=DAILY;INTERVAL='+e.every);
      lines.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(e.title),'TRIGGER:PT0M','END:VALARM','END:VEVENT')});
    lines.push('END:VCALENDAR');return lines.join('\r\n');
  }

  // Verschlüsselte Sicherung: PBKDF2 (310 000 Runden, SHA-256) → AES-GCM 256
  const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function key(pass,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
  async function encrypt(obj,pass){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pass,salt),new TextEncoder().encode(JSON.stringify(obj)));
    return {app:'blutdruck',enc:'aes-gcm-pbkdf2',iter:310000,salt:b64(salt),iv:b64(iv),data:b64(data),saved:new Date().toISOString()}}
  async function decrypt(box,pass){try{const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(box.iv)},await key(pass,unb64(box.salt)),unb64(box.data));return JSON.parse(new TextDecoder().decode(plain))}catch{throw Error('Das Passwort passt nicht zu dieser Datei.')}}

  // Zwei Datenstände zusammenführen, ohne etwas zu verlieren
  function merge(local,remote){
    const byId=new Map(local.readings.map(r=>[r.id,r])),added=[];
    const near=r=>local.readings.some(x=>x.sys===r.sys&&x.dia===r.dia&&Math.abs(new Date(x.ts)-new Date(r.ts))<5*6e4);
    for(const r of remote.readings||[]){if(!r||!r.id||!r.ts||!+r.sys)continue;const l=byId.get(r.id);
      if(l){if((r.upd||'')>(l.upd||''))byId.set(r.id,r)}else if(!near(r)){byId.set(r.id,r);added.push(r)}}
    const intakes=new Map(local.intakes.map(i=>[i.date,{...(i.meds||{})}]));let pills=0;
    for(const i of remote.intakes||[]){if(!i?.date||!i.meds)continue;const m=intakes.get(i.date)||{};for(const [id,ts] of Object.entries(i.meds))if(!m[id]){m[id]=ts;pills++}intakes.set(i.date,m)}
    const meds=[...local.prefs.meds||[]];for(const m of remote.prefs?.meds||[])if(!meds.some(x=>x.id===m.id))meds.push(m);
    return {readings:[...byId.values()],intakes:[...intakes].map(([date,meds])=>({date,meds})),meds,added:added.length,pills};
  }
  return {TAGS,tagInfo,tagText,trend,tagEffects,slots,longestRun,achievements,csv,ics,encrypt,decrypt,merge};
})();
