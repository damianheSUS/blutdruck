'use strict';
// Apple-Health-Import. Zwei Wege, beide ohne Server:
// 1. Die Health-Exportdatei (export.zip oder export.xml) wird im Browser gelesen, Stück für Stück, auch wenn sie groß ist.
// 2. Ein Kurzbefehl kopiert die letzten Werte als Text in die Zwischenablage (oder öffnet die App mit #hk=…).
// Messungen, die innerhalb von 10 Minuten aufeinander folgen, gelten als eine Sitzung:
// ab 3 Werten zählt der Mittelwert aus 2. und 3. Messung (wie bei der geführten Messung), bei 2 Werten der zweite.
const Health=(()=>{
  const SYS='HKQuantityTypeIdentifierBloodPressureSystolic',DIA='HKQuantityTypeIdentifierBloodPressureDiastolic',HR='HKQuantityTypeIdentifierHeartRate';

  // ---------- Datei lesen ----------
  async function textStream(file){
    const head=new Uint8Array(await file.slice(0,4).arrayBuffer());
    if(head[0]===0x50&&head[1]===0x4b)return zipEntryStream(file,/(^|\/)export\.xml$/);
    return file.stream().pipeThrough(new TextDecoderStream());
  }
  async function zipEntryStream(file,re){
    if(typeof DecompressionStream==='undefined')throw Error('Dieser Browser kann ZIP-Dateien nicht entpacken. Bitte die Datei export.xml auswählen.');
    const tailLen=Math.min(file.size,66000),tail=new DataView(await file.slice(file.size-tailLen).arrayBuffer());
    let eocd=-1;for(let i=tailLen-22;i>=0;i--)if(tail.getUint32(i,true)===0x06054b50){eocd=i;break}
    if(eocd<0)throw Error('Die ZIP-Datei ist beschädigt.');
    let cdSize=tail.getUint32(eocd+12,true),cdOff=tail.getUint32(eocd+16,true);
    if(cdOff===0xffffffff){// ZIP64
      const loc=eocd-20;if(loc>=0&&tail.getUint32(loc,true)===0x07064b50){const z=Number(tail.getBigUint64(loc+8,true)),zv=new DataView(await file.slice(z,z+56).arrayBuffer());cdSize=Number(zv.getBigUint64(40,true));cdOff=Number(zv.getBigUint64(48,true))}}
    const cd=new DataView(await file.slice(cdOff,cdOff+cdSize).arrayBuffer()),td=new TextDecoder();
    for(let p=0;p+46<=cd.byteLength&&cd.getUint32(p,true)===0x02014b50;){
      const method=cd.getUint16(p+10,true),nl=cd.getUint16(p+28,true),xl=cd.getUint16(p+30,true),cl=cd.getUint16(p+32,true);
      let csize=cd.getUint32(p+20,true),usize=cd.getUint32(p+24,true),off=cd.getUint32(p+42,true);
      const name=td.decode(new Uint8Array(cd.buffer,p+46,nl));
      if(re.test(name)){
        for(let e=p+46+nl;e<p+46+nl+xl;){const id=cd.getUint16(e,true),sz=cd.getUint16(e+2,true);if(id===1){let q=e+4;if(usize===0xffffffff){usize=Number(cd.getBigUint64(q,true));q+=8}if(csize===0xffffffff){csize=Number(cd.getBigUint64(q,true));q+=8}if(off===0xffffffff)off=Number(cd.getBigUint64(q,true))}e+=4+sz}
        const lh=new DataView(await file.slice(off,off+30).arrayBuffer()),start=off+30+lh.getUint16(26,true)+lh.getUint16(28,true);
        const raw=file.slice(start,start+csize).stream();
        return (method===8?raw.pipeThrough(new DecompressionStream('deflate-raw')):raw).pipeThrough(new TextDecoderStream());
      }
      p+=46+nl+xl+cl;
    }
    throw Error('In der ZIP-Datei wurde keine export.xml gefunden.');
  }
  // Zeilenweise durch den Text, ohne alles in den Speicher zu laden
  async function eachLine(stream,fn,onProgress){
    const r=stream.getReader();let rest='',n=0;
    for(;;){const {value,done}=await r.read();if(done)break;n+=value.length;const parts=(rest+value).split('\n');rest=parts.pop();for(const l of parts)fn(l);onProgress?.(n)}
    if(rest)fn(rest);
  }
  const attr=(l,k)=>{const i=l.indexOf(' '+k+'="');if(i<0)return null;const s=i+k.length+3;return l.slice(s,l.indexOf('"',s))};
  // "2026-12-21 07:10:00 +0100" → Date
  const hkDate=s=>{const m=/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) ([+-]\d\d)(\d\d)$/.exec(s||'');return m?new Date(m[1]+'T'+m[2]+m[3]+':'+m[4]):new Date(s)};

  async function fromFile(file,onProgress){
    const bp=new Map();
    await eachLine(await textStream(file),l=>{if(l.indexOf('BloodPressure')<0||l.indexOf('<Record')<0)return;const t=attr(l,'type');if(t!==SYS&&t!==DIA)return;
      const k=attr(l,'startDate'),v=parseFloat(attr(l,'value'));if(!k||!(v>0))return;const e=bp.get(k)||{};e[t===SYS?'s':'d']=v;bp.set(k,e)},n=>onProgress?.(n,1));
    const pairs=[...bp].filter(([,e])=>e.s&&e.d);
    if(!pairs.length)return [];
    // Zweiter Durchgang: Puls mit genau demselben Zeitpunkt (so schreiben ihn Omron, Withings und Beurer)
    const want=new Set(pairs.map(([k])=>k));
    await eachLine(await textStream(file),l=>{if(l.indexOf('HeartRate"')<0||l.indexOf('<Record')<0)return;if(attr(l,'type')!==HR)return;const k=attr(l,'startDate');if(want.has(k)){const v=parseFloat(attr(l,'value'));if(v>0)bp.get(k).p=Math.round(v)}},n=>onProgress?.(n,2));
    return sessions(pairs.map(([k,e])=>({t:hkDate(k),s:Math.round(e.s),d:Math.round(e.d),p:e.p||null})));
  }

  // ---------- Kurzbefehl ----------
  // Zeilen wie "S|2026-12-21T07:10:00+01:00|124", "D|…|79", "P|…|66". Datum auch als "21.12.2026, 07:10".
  function parseDate(s){s=String(s).trim();let m=/^(\d{1,2})\.(\d{1,2})\.(\d{2,4}),?\s+(\d{1,2}):(\d\d)(?::(\d\d))?/.exec(s);
    if(m){const y=+m[3]<100?2000+ +m[3]:+m[3];return new Date(y,m[2]-1,m[1],m[4],m[5],m[6]||0)}
    const d=new Date(s.replace(/^(\d{4}-\d\d-\d\d) /,'$1T'));return d}
  function fromText(text){
    const by={S:[],D:[],P:[]};
    for(const line of String(text).split(/[\n;]+|\|\|/)){const p=line.split('|').map(x=>x.trim());if(p.length<3)continue;
      const k=p[0][0]?.toUpperCase(),t=parseDate(p[1]),v=parseFloat(String(p[2]).replace(',','.'));
      if(!by[k]||isNaN(t)||!(v>0))continue;by[k].push({t,v})}
    const near=(list,t,ms)=>list.find(x=>Math.abs(x.t-t)<=ms);
    const out=by.S.map(s=>{const d=near(by.D,s.t,60e3),p=near(by.P,s.t,120e3);return d?{t:s.t,s:Math.round(s.v),d:Math.round(d.v),p:p?Math.round(p.v):null}:null}).filter(Boolean);
    return sessions(out);
  }

  // ---------- Sitzungen bilden ----------
  function sessions(list){
    list.sort((a,b)=>a.t-b.t);const out=[];let cur=[];
    const flush=()=>{if(!cur.length)return;const pick=cur.length>=3?[cur[1],cur[2]]:cur.length===2?[cur[1]]:[cur[0]],avg=k=>{const v=pick.map(x=>x[k]).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null};
      const t=cur[cur.length>=3?2:cur.length-1].t;out.push({ts:t.toISOString(),slot:t.getHours()<14?'morgen':'abend',sys:avg('s'),dia:avg('d'),pulse:avg('p'),singles:cur.map(x=>[x.s,x.d,x.p]),note:'',source:'health'});cur=[]};
    for(const x of list){if(cur.length&&x.t-cur[cur.length-1].t>10*60e3)flush();cur.push(x)}flush();
    return out.filter(r=>r.sys>=60&&r.sys<=260&&r.dia>=30&&r.dia<=160);
  }
  // Schon vorhandene Messungen (±10 Minuten) werden nicht doppelt angelegt
  function onlyNew(found,existing){const ts=existing.map(r=>+new Date(r.ts));return found.filter(f=>{const t=+new Date(f.ts);return !ts.some(x=>Math.abs(x-t)<=10*60e3)})}
  return {fromFile,fromText,onlyNew};
})();
