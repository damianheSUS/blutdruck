'use strict';
// Farbpaletten wie bei teamtaler: drei Hauptfarben und die Material-Farbtafel (19 Farbtöne × 10 Abstufungen).
// Die Einstellung liegt nur auf diesem Gerät.
const Theme=(()=>{
  const hsl=(h,s,l)=>`hsl(${h} ${s}% ${l}%)`;
  const SHADES=[50,100,200,300,400,500,600,700,800,900];
  function hslOf(x){
    const n=parseInt(x,16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),c=mx-mn,L=(mx+mn)/2;
    let H=!c?0:mx===r?((g-b)/c)%6:mx===g?(b-r)/c+2:(r-g)/c+4;H=Math.round((H*60+360)%360);
    const lin=u=>u<=.04045?u/12.92:((u+.055)/1.055)**2.4,Y=.2126*lin(r)+.7152*lin(g)+.0722*lin(b);
    return {H,S:c?Math.round(c/(1-Math.abs(2*L-1))*100):0,L:L*100,C:c*100,Y};
  }
  // Jede Abstufung bekommt ihre eigene Kopfkarte aus genau dieser Farbe.
  // Knöpfe nehmen die Farbe selbst (700–900) oder die 800er-Abstufung desselben Farbtons, damit weiße Schrift lesbar bleibt.
  function fromHex(key,name,x,hue,shade,ref){
    const o=hslOf(x),{H,S,L,C}=o,bold=1.05/(o.Y+.05)>=3,k=shade>=700?o:hslOf(ref),yellow=k.H>=40&&k.H<=175;
    const hero=bold?[hsl(H,S,Math.max(6,Math.round(L*0.72))),'#'+x]:[hsl(H,S,Math.min(98,Math.round(L+7))),'#'+x];
    const Sd=Math.round(Math.min(S,C*1.6)),Ld=Math.min(L,38),heroDark=[hsl(H,Sd,Math.max(8,Math.round(Ld*0.55))),hsl(H,Sd,Math.round(Math.max(18,Ld)))];
    return {key,name,hue,hex:'#'+x,hero,heroDark,heroInk:bold?'#ffffff':hsl(H,Math.round(Math.min(60,S)),14),h:H,h2:H,s:Math.round(Math.min(80,k.S)),l:Math.round(Math.max(12,Math.min(k.L,yellow?34:42))),f:Math.min(1,C/18),bold};
  }
  const PALETTES=[
    {key:'blaugruen',name:'Blaugrün',h:178,h2:170,s:72,l:20,bold:true},
    {key:'violett',name:'Violett',h:252,h2:240,s:67,l:26,bold:true},
    {key:'nachtblau',name:'Nachtblau',h:222,h2:214,s:66,l:30,bold:true},
    ...[
    ['red','Rot','ffebee ffcdd2 ef9a9a e57373 ef5350 f44336 e53935 d32f2f c62828 b71c1c'],
    ['pink','Pink','fce4ec f8bbd0 f48fb1 f06292 ec407a e91e63 d81b60 c2185b ad1457 880e4f'],
    ['purple','Lila','f3e5f5 e1bee7 ce93d8 ba68c8 ab47bc 9c27b0 8e24aa 7b1fa2 6a1b9a 4a148c'],
    ['deep-purple','Dunkellila','ede7f6 d1c4e9 b39ddb 9575cd 7e57c2 673ab7 5e35b1 512da8 4527a0 311b92'],
    ['indigo','Indigo','e8eaf6 c5cae9 9fa8da 7986cb 5c6bc0 3f51b5 3949ab 303f9f 283593 1a237e'],
    ['blue','Blau','e3f2fd bbdefb 90caf9 64b5f6 42a5f5 2196f3 1e88e5 1976d2 1565c0 0d47a1'],
    ['light-blue','Hellblau','e1f5fe b3e5fc 81d4fa 4fc3f7 29b6f6 03a9f4 039be5 0288d1 0277bd 01579b'],
    ['cyan','Cyan','e0f7fa b2ebf2 80deea 4dd0e1 26c6da 00bcd4 00acc1 0097a7 00838f 006064'],
    ['teal','Petrol','e0f2f1 b2dfdb 80cbc4 4db6ac 26a69a 009688 00897b 00796b 00695c 004d40'],
    ['green','Grün','e8f5e9 c8e6c9 a5d6a7 81c784 66bb6a 4caf50 43a047 388e3c 2e7d32 1b5e20'],
    ['light-green','Hellgrün','f1f8e9 dcedc8 c5e1a5 aed581 9ccc65 8bc34a 7cb342 689f38 558b2f 33691e'],
    ['lime','Limette','f9fbe7 f0f4c3 e6ee9c dce775 d4e157 cddc39 c0ca33 afb42b 9e9d24 827717'],
    ['yellow','Gelb','fffde7 fff9c4 fff59d fff176 ffee58 ffeb3b fdd835 fbc02d f9a825 f57f17'],
    ['amber','Bernstein','fff8e1 ffecb3 ffe082 ffd54f ffca28 ffc107 ffb300 ffa000 ff8f00 ff6f00'],
    ['orange','Orange','fff3e0 ffe0b2 ffcc80 ffb74d ffa726 ff9800 fb8c00 f57c00 ef6c00 e65100'],
    ['deep-orange','Dunkelorange','fbe9e7 ffccbc ffab91 ff8a65 ff7043 ff5722 f4511e e64a19 d84315 bf360c'],
    ['brown','Braun','efebe9 d7ccc8 bcaaa4 a1887f 8d6e63 795548 6d4c41 5d4037 4e342e 3e2723'],
    ['grey','Grau','fafafa f5f5f5 eeeeee e0e0e0 bdbdbd 9e9e9e 757575 616161 424242 212121'],
    ['blue-grey','Blaugrau','eceff1 cfd8dc b0bec5 90a4ae 78909c 607d8b 546e7a 455a64 37474f 263238']
    ].flatMap(([k,n,x])=>x.split(' ').map((c,i)=>fromHex(k+'-'+SHADES[i],n+' '+SHADES[i],c,n,SHADES[i],x.split(' ')[8])))
  ];
  const DEFAULT='blaugruen';
  let current={palette:DEFAULT,mode:'system'};
  const mq=window.matchMedia?.('(prefers-color-scheme: dark)');
  function hex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
  function tokens(p,dark){
    const t=tokens0(p,dark);
    if(p.hero){const g=dark?p.heroDark:p.hero;t['--hero-a']=g[0];t['--hero-b']=g[1];t['--hero-ink']=dark?'#ffffff':p.heroInk;t['--hero-glow']=dark||p.bold?`hsla(${p.h},${Math.round(85*(p.f??1))}%,72%,.35)`:'rgba(255,255,255,.7)'}
    return t;
  }
  function tokens0(p,dark){
    const {h,h2,s,l}=p,F=p.f??1,T=(hh,ss,ll)=>hsl(hh,Math.round(ss*F),ll);
    if(dark)return {'--warn':'#f0a548','--warn-soft':'#2c2214','--ok':'#5fd39b','--ok-soft':'#16291f','--danger':'#f07b6d','--danger-soft':'#2e1a18','--shadow':'0 1px 2px rgba(0,0,0,.3)','--bg':T(h,18,7),'--surface':T(h,16,11),'--surface-2':T(h,15,14),'--ink':T(h,25,94),'--muted':T(h,10,66),'--line':T(h,14,20),
      '--brand':T(h,p.bold?70:72,p.bold?78:76),'--brand-ink':T(h,40,12),'--brand-soft':T(h,28,20),
      '--hero-a':T(h,34,17),'--hero-b':T(h2,36,26),'--hero-ink':'#ffffff','--hero-glow':`hsla(${h2},${Math.round(80*F)}%,75%,.28)`};
    const base={'--warn':'#b45309','--warn-soft':'#fdf3e2','--ok':'#1f7a4d','--ok-soft':'#e5f5ec','--danger':'#c0392b','--danger-soft':'#fbeceb','--shadow':'0 1px 2px rgba(60,40,20,.04),0 10px 30px -8px rgba(60,40,20,.12)','--surface':'#fffdfa'};
    if(p.bold)return {...base,'--bg':`color-mix(in oklab,#f6efe6 72%,${T(h,40,92)})`,'--surface-2':`color-mix(in oklab,#fbf6ef 70%,${T(h,34,96)})`,'--ink':T(h,40,12),'--muted':`color-mix(in oklab,#6b5d52 60%,${T(h,10,40)})`,'--line':`color-mix(in oklab,#ece3d8 70%,${T(h,26,89)})`,
      '--brand':hsl(h,s,l),'--brand-ink':'#ffffff','--brand-soft':T(h,55,94),
      '--hero-a':T(h,70,20),'--hero-b':T(h2,60,41),'--hero-ink':'#ffffff','--hero-glow':'rgba(140,220,255,.35)'};
    return {...base,'--bg':`color-mix(in oklab,#f6efe6 70%,${T(h,42,92)})`,'--surface-2':`color-mix(in oklab,#fbf6ef 70%,${T(h,40,96)})`,'--ink':T(h,35,13),'--muted':`color-mix(in oklab,#6b5d52 60%,${T(h,10,40)})`,'--line':`color-mix(in oklab,#ece3d8 70%,${T(h,30,89)})`,
      '--brand':hsl(h,s,l),'--brand-ink':'#ffffff','--brand-soft':T(h,62,94),
      '--hero-a':T(h,78,88),'--hero-b':T(h2,74,90),'--hero-ink':T(h,45,16),'--hero-glow':'rgba(255,255,255,.7)'};
  }
  const find=k=>PALETTES.find(p=>p.key===k)||PALETTES.find(p=>p.key===DEFAULT);
  const isDark=()=>current.mode==='dark'||(current.mode==='system'&&mq?.matches);
  function apply(){
    const p=find(current.palette),dark=isDark(),root=document.documentElement,t=tokens(p,dark);
    for(const [k,v] of Object.entries(t))root.style.setProperty(k,v);
    root.toggleAttribute('data-dark',dark);root.dataset.palette=p.key;root.style.colorScheme=dark?'dark':'light';
    root.toggleAttribute('data-hero-light',!dark&&!p.bold);
    icons();
    document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',dark?getComputedStyle(root).getPropertyValue('--bg').trim()||'#111':'#f4ede4'));
  }
  // App-Symbol in der gewählten Farbe (Home-Bildschirm, Tab, installierte App)
  function drawIcon(size,full){
    const p=find(current.palette),t=tokens(p,false),c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');
    if(!full){const r=size*.23;x.beginPath();x.roundRect?x.roundRect(0,0,size,size,r):x.rect(0,0,size,size);x.clip()}
    const g=x.createLinearGradient(0,0,size,size);g.addColorStop(0,t['--hero-a']);g.addColorStop(1,t['--hero-b']);x.fillStyle=g;x.fillRect(0,0,size,size);
    const w=x.createRadialGradient(0,size,0,0,size,size*.85);w.addColorStop(0,'rgba(243,167,124,.45)');w.addColorStop(1,'rgba(243,167,124,0)');x.fillStyle=w;x.fillRect(0,0,size,size);
    const pad=full?.24:.17,sc=size*(1-2*pad)/24,o=size*pad;
    x.strokeStyle=t['--hero-ink']||'#fff';x.lineWidth=sc*2.1;x.lineCap='round';x.lineJoin='round';x.beginPath();
    [[3,12],[7,12],[9,7],[13,17],[15,12],[21,12]].forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](o+a*sc,o+b*sc));x.stroke();
    return c.toDataURL('image/png');
  }
  let iconKey='',manifestUrl=null;
  async function icons(){
    const k=current.palette;if(k===iconKey)return;iconKey=k;
    try{
      const touch=drawIcon(180,true),fav=drawIcon(96,false);
      document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href',touch);
      document.querySelector('link[rel="icon"]')?.setAttribute('href',fav);
      const link=document.querySelector('link[rel="manifest"]');if(!link)return;
      const base=await (await fetch('manifest.webmanifest')).json(),root=new URL('./',location.href).href;
      const m={...base,id:root,start_url:root,scope:root,theme_color:'#f4ede4',icons:[{src:drawIcon(192,false),sizes:'192x192',type:'image/png'},{src:drawIcon(512,false),sizes:'512x512',type:'image/png'},{src:drawIcon(512,true),sizes:'512x512',type:'image/png',purpose:'maskable'}]};
      if(manifestUrl)URL.revokeObjectURL(manifestUrl);manifestUrl=URL.createObjectURL(new Blob([JSON.stringify(m)],{type:'application/manifest+json'}));link.href=manifestUrl;
    }catch{}
  }
  function cache(){try{localStorage.setItem('bd-theme',JSON.stringify(current))}catch{}}
  // Sofort mit der zuletzt bekannten Palette starten (kein Aufblitzen), dann echte Einstellungen laden.
  try{const c=JSON.parse(localStorage.getItem('bd-theme')||'null');if(c)Object.assign(current,c)}catch{}
  apply();mq?.addEventListener?.('change',()=>current.mode==='system'&&apply());
  async function init(){try{const p=await Store.getPrefs();current={palette:p.palette||DEFAULT,mode:p.mode||'system'};cache();apply()}catch{}}
  async function set(p){current={...current,...p};await Store.setPrefs({palette:current.palette,mode:current.mode});cache();apply()}
  // Farben für den PDF-Bericht (immer hell, damit er gut druckt)
  function pdfColors(){const p=find(current.palette),F=p.f??1;return {brand:hex(p.h,p.s,p.bold?p.l:Math.min(p.l,40)),soft:hex(p.h,Math.round(40*F),93)}}
  const swatch=p=>{if(p.hex)return p.hex;const t=tokens(p,false);return `linear-gradient(135deg,${t['--hero-a']},${t['--hero-b']})`};
  return {drawIcon,PALETTES,find,init,set,get:()=>({...current}),apply,pdfColors,swatch,tokens,isDark};
})();
