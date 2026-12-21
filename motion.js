'use strict';
// Feinschliff wie bei teamtaler: flüssige Seitenwechsel (View Transitions), sanft hochzählende Werte, leichte Haptik.
// Alles respektiert „Bewegung reduzieren“ und fällt ohne Unterstützung still auf sofortiges Umschalten zurück.
const Motion=(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const calm=()=>reduce.matches;
  let running=null;
  document.documentElement.classList.add('boot');setTimeout(()=>document.documentElement.classList.remove('boot'),900);

  // Seitenwechsel: dir = forward, back oder fade
  function go(fn,dir='fade'){
    if(calm()||!document.startViewTransition||document.hidden){fn();return}
    if(running){try{running.skipTransition()}catch{}}
    const root=document.documentElement;root.dataset.nav=dir;
    try{
      running=document.startViewTransition(()=>{fn()});
      running.ready.catch(()=>{});running.finished.catch(()=>{}).finally(()=>{running=null;delete root.dataset.nav});
    }catch{delete root.dataset.nav;fn()}
  }

  // Werte wie „124/79“ zählen sanft von ihrem letzten Stand hoch
  const last=new Map();
  function counters(key){
    document.querySelectorAll('#content [data-count]').forEach((el,i)=>{
      const to=el.textContent.split('/').map(Number);if(to.some(isNaN))return;
      const k=key+':'+i,from=last.get(k)||to.map(v=>Math.round(v*.85));last.set(k,to);
      if(calm()||from.join()===to.join())return;
      const t0=performance.now(),dur=480,paint=p=>{el.textContent=to.map((v,j)=>Math.round(from[j]+(v-from[j])*p)).join('/')};
      const step=now=>{if(!el.isConnected)return;const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);paint(e);if(p<1)requestAnimationFrame(step)};
      paint(0);requestAnimationFrame(step);
    });
  }

  // Leichte Haptik: Android über vibrate, iPhone (Safari 18+) über einen versteckten Schalter
  let sw=null;
  function tap(strong=false){
    try{
      if(navigator.vibrate){navigator.vibrate(strong?[12,40,12]:10);return}
      if(!sw){const l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';l.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.append(l);sw=l}
      sw.click();
    }catch{}
  }
  return {go,counters,tap,calm};
})();
