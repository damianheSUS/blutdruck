'use strict';
// Lokale Datenhaltung in IndexedDB. Nichts verlässt das Gerät.
// readings: {id, ts, slot:'morgen'|'abend', sys, dia, pulse, singles:[[sys,dia,pulse],…], note}
// intakes:  {date:'JJJJ-MM-TT', ts}
// prefs:    ein Datensatz mit id 'prefs'
const Store=(()=>{
  const DB='blutdruck',VER=1;
  const DEFAULTS={name:'',birthYear:'',meds:null,targetSys:130,targetDia:80,restSec:300,pauseSec:60,every:1,device:'',palette:null,mode:'system',appointment:'',remind:'07:00',badges:null};
  let dbp=null;
  function open(){
    if(dbp)return dbp;
    dbp=new Promise((ok,bad)=>{const r=indexedDB.open(DB,VER);
      r.onupgradeneeded=()=>{const d=r.result;
        if(!d.objectStoreNames.contains('readings')){const s=d.createObjectStore('readings',{keyPath:'id'});s.createIndex('ts','ts')}
        if(!d.objectStoreNames.contains('intakes'))d.createObjectStore('intakes',{keyPath:'date'});
        if(!d.objectStoreNames.contains('prefs'))d.createObjectStore('prefs',{keyPath:'id'})};
      r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)});
    return dbp;
  }
  const req=r=>new Promise((ok,bad)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)});
  async function tx(store,mode,fn){const d=await open(),t=d.transaction(store,mode),s=t.objectStore(store),res=await fn(s);await new Promise((ok,bad)=>{t.oncomplete=ok;t.onerror=()=>bad(t.error);t.onabort=()=>bad(t.error)});return res}
  const all=store=>tx(store,'readonly',s=>req(s.getAll()));
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);

  async function readings(){return (await all('readings')).sort((a,b)=>a.ts<b.ts?-1:1)}
  async function addReading(r){const x={id:uid(),note:'',singles:[],...r};await tx('readings','readwrite',s=>req(s.put(x)));return x}
  async function updateReading(r){r.upd=new Date().toISOString();await tx('readings','readwrite',s=>req(s.put(r)));return r}
  async function deleteReading(id){await tx('readings','readwrite',s=>req(s.delete(id)))}
  async function intakes(){return all('intakes')}
  // Einnahmen pro Tag: {date, meds:{medId: Zeitpunkt}}. Ältere Einträge ({date, ts}) gelten für das erste Medikament.
  async function putIntake(date,meds){await tx('intakes','readwrite',s=>req(Object.keys(meds).length?s.put({date,meds}):s.delete(date)))}
  async function getPrefs(){const p=await tx('prefs','readonly',s=>req(s.get('prefs')));return {...DEFAULTS,...(p||{})}}
  async function setPrefs(p){const cur=await getPrefs();const x={...cur,...p,id:'prefs'};await tx('prefs','readwrite',s=>req(s.put(x)));return x}

  // Sicherung als JSON-Datei
  async function exportAll(){return {app:'blutdruck',version:1,exported:new Date().toISOString(),prefs:await getPrefs(),readings:await readings(),intakes:await intakes()}}
  async function importAll(data){
    if(!data||data.app!=='blutdruck'||!Array.isArray(data.readings))throw Error('Diese Datei ist keine Blutdruck-Sicherung.');
    const d=await open(),t=d.transaction(['readings','intakes','prefs'],'readwrite');
    t.objectStore('readings').clear();t.objectStore('intakes').clear();
    for(const r of data.readings)if(r&&r.id&&r.ts&&+r.sys&&+r.dia)t.objectStore('readings').put(r);
    for(const i of data.intakes||[])if(i&&i.date)t.objectStore('intakes').put(i);
    if(data.prefs)t.objectStore('prefs').put({...DEFAULTS,...data.prefs,id:'prefs'});
    await new Promise((ok,bad)=>{t.oncomplete=ok;t.onerror=()=>bad(t.error)});
  }
  // Zusammengeführte Daten schreiben (überschreibt gleiche IDs, löscht nichts)
  async function bulk({readings=[],intakes=[]}){const d=await open(),t=d.transaction(['readings','intakes'],'readwrite');
    for(const r of readings)t.objectStore('readings').put(r);for(const i of intakes)t.objectStore('intakes').put(i);
    await new Promise((ok,bad)=>{t.oncomplete=ok;t.onerror=()=>bad(t.error)})}
  async function wipe(){const d=await open(),t=d.transaction(['readings','intakes','prefs'],'readwrite');['readings','intakes','prefs'].forEach(n=>t.objectStore(n).clear());await new Promise(ok=>{t.oncomplete=ok})}
  return {readings,addReading,updateReading,deleteReading,intakes,putIntake,getPrefs,setPrefs,exportAll,importAll,bulk,wipe,DEFAULTS};
})();
