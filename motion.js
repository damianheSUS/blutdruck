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
  // Gleitender Marker in der Tabbar
  function ink(){
    const bar=document.getElementById('tabbar');if(!bar||bar.hidden)return;
    let el=document.getElementById('tabInk');if(!el){el=document.createElement('i');el.id='tabInk';el.setAttribute('aria-hidden','true');bar.prepend(el)}
    const a=bar.querySelector('button.active');if(!a){el.style.opacity=0;return}
    const r=a.getBoundingClientRect(),b=bar.getBoundingClientRect(),w=Math.min(64,r.width-8);
    el.style.width=w+'px';el.style.transform=`translate(${r.left-b.left+(r.width-w)/2}px,${r.top-b.top+3}px)`;el.style.opacity=1;
  }
  addEventListener('resize',()=>ink());
  // Karten kommen nacheinander herein
  function stagger(root){if(calm())return;[...root.children].forEach((el,i)=>{el.style.setProperty('--i',i);el.classList.remove('enter');void el.offsetWidth;el.classList.add('enter')})}
  // Kleines Konfetti aus Punkten, z. B. beim Abhaken
  function burst(el,big=false){
    if(calm()||!el||!el.animate)return;
    const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,cs=getComputedStyle(document.documentElement);
    const colors=[cs.getPropertyValue('--brand'),cs.getPropertyValue('--warm'),cs.getPropertyValue('--ok'),'#ffd27a'].map(c=>c.trim()||'#888');
    const n=big?22:14,layer=document.createElement('div');layer.className='burst';document.body.append(layer);
    for(let i=0;i<n;i++){const d=document.createElement('i'),a=Math.PI*2*i/n+Math.random()*.5,dist=(big?70:42)+Math.random()*(big?60:30),sz=4+Math.random()*5;
      d.style.cssText=`left:${cx}px;top:${cy}px;width:${sz}px;height:${sz}px;background:${colors[i%colors.length]};border-radius:${i%3?'50%':'2px'}`;layer.append(d);
      d.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*dist}px),calc(-50% + ${Math.sin(a)*dist+18}px)) rotate(${Math.random()*360}deg) scale(1)`,opacity:0}],{duration:620+Math.random()*320,easing:'cubic-bezier(.15,.7,.3,1)',fill:'forwards'})}
    setTimeout(()=>layer.remove(),1100);
  }
  // Ergebnis „124/79“ zählt hoch
  function countUp(el){const to=el.textContent.split('/').map(Number);if(calm()||to.some(isNaN))return;const t0=performance.now(),dur=650;
    const step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,4);el.textContent=to.map(v=>Math.round(v*(.7+.3*e))).join('/');if(p<1)requestAnimationFrame(step)};el.textContent=to.map(v=>Math.round(v*.7)).join('/');requestAnimationFrame(step)}
  // Feiner Klick pro Schritt beim Wischen (gedrosselt)
  let tt=0;function tick(){const n=performance.now();if(n-tt<32)return;tt=n;try{if(navigator.vibrate){navigator.vibrate(5);return}}catch{}tap()}
  // Kurzes Aufploppen eines Elements
  function pop(el){if(calm()||!el?.animate)return;el.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:280,easing:'cubic-bezier(.3,1.6,.5,1)'})}
  // Zahlen rollen wie ein Zählwerk in Position (jede Ziffer ein eigener Streifen)
  function roll(root){
    root.querySelectorAll('[data-roll]').forEach((el,n)=>{const txt=el.textContent;if(calm()||!/\d/.test(txt))return;el.setAttribute('aria-label',txt);
      el.innerHTML=[...txt].map((ch,i)=>/\d/.test(ch)?`<span class="odo" aria-hidden="true"><span style="--d:${ch};--t:${(i*70+n*120)}ms">${'0123456789'.split('').map(x=>`<i>${x}</i>`).join('')}</span></span>`:`<span class="odo-s" aria-hidden="true">${ch}</span>`).join('');
      requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('rolled')))});
  }
  // Farbwelle aus einem Knopf heraus, danach geht es weiter
  function wipe(from,then){const r=from.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,el=document.createElement('div');el.className='wipe';document.body.append(el);
    const R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));tap(true);
    const a=el.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],{duration:420,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'});
    a.finished.then(()=>{then();el.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'}).finished.then(()=>el.remove())}).catch(()=>{el.remove();then()})}
  return {go,counters,roll,wipe,tap,tick,pop,calm,ink,stagger,burst,countUp};
})();
