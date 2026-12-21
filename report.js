'use strict';
// PDF-Bericht für den Arzt: ruhig, eine Schrift (Inter), dünne Linien, auch in Graustufen lesbar.
// Seite 1: Kopf, vier Kennzahlen, Verlauf mit Zielbereich. Danach eine Zeile pro Tag.
const Report=(()=>{
  let libP=null;const fontCache={};
  const addScript=src=>new Promise((ok,bad)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>bad(Error('load '+src));document.head.append(s)});
  function lib(){if(window.jspdf?.jsPDF?.API?.autoTable)return Promise.resolve();return libP||(libP=addScript('vendor/jspdf.umd.min.js').then(()=>addScript('vendor/jspdf.plugin.autotable.min.js')).catch(e=>{libP=null;throw e}))}
  async function font(name){
    if(fontCache[name])return fontCache[name];
    const buf=new Uint8Array(await (await fetch('vendor/inter/'+name+'.ttf')).arrayBuffer());let s='';
    for(let i=0;i<buf.length;i+=0x8000)s+=String.fromCharCode.apply(null,buf.subarray(i,i+0x8000));
    return fontCache[name]=btoa(s);
  }
  const INK='#14122b',MUTED='#5f5d7a',LINE='#e3e3ec',BAND='#ececf2',SOFTINK='#8d8ba3';
  const pad=n=>String(n).padStart(2,'0');
  const key=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
  const dm=d=>pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.';
  const dmy=d=>dm(d)+d.getFullYear();
  const wd=d=>['So','Mo','Di','Mi','Do','Fr','Sa'][d.getDay()];
  const hm=ts=>{const d=new Date(ts);return pad(d.getHours())+':'+pad(d.getMinutes())};
  const avg=a=>a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null;
  const av=rs=>rs.length?avg(rs.map(r=>r.sys))+'/'+avg(rs.map(r=>r.dia)):'–';

  async function build({prefs,readings,intakes,taken,from,to,colors}){
    const meds=prefs.meds||[];
    await lib();
    const {jsPDF}=window.jspdf,doc=new jsPDF({unit:'mm',format:'a4',compress:true});
    let F='helvetica';
    try{for(const [n,st] of [['Inter-Regular','normal'],['Inter-SemiBold','semibold'],['Inter-Bold','bold']]){doc.addFileToVFS(n+'.ttf',await font(n));doc.addFont(n+'.ttf','Inter',st)}F='Inter'}catch(e){console.warn('Inter fehlt, nutze Helvetica',e)}
    const W=210,M=16,CW=W-2*M,BRAND=colors?.brand||'#2a166f';
    const txt=(s,x,y,{size=9,style='normal',color=INK,align='left',cs=0}={})=>{doc.setFont(F,F==='Inter'||style!=='semibold'?style:'bold');doc.setFontSize(size);doc.setTextColor(color);doc.setCharSpace(cs);doc.text(String(s),x,y,{align});doc.setCharSpace(0)};
    const ts=+prefs.targetSys,td=+prefs.targetDia,ok=r=>r.sys<ts&&r.dia<td;

    const end=new Date(to);end.setDate(end.getDate()+1);
    const rs=readings.filter(r=>{const d=new Date(r.ts);return d>=from&&d<end});
    const days=Math.round((to-from)/864e5)+1;
    const dayMap=new Map();for(const r of rs){const k=key(r.ts);if(!dayMap.has(k))dayMap.set(k,{m:[],a:[]});dayMap.get(k)[r.slot==='abend'?'a':'m'].push(r)}
    const morn=[...dayMap.values()].map(d=>d.m.at(-1)).filter(Boolean),eve=[...dayMap.values()].map(d=>d.a.at(-1)).filter(Boolean);
    let took=0;for(let x=new Date(from);x<=to;x.setDate(x.getDate()+1))if(intakes.has(key(x)))took++;

    // ---------- Kopf ----------
    let y=19;
    txt('BLUTDRUCK-BERICHT · HEIMMESSUNG',M,y,{size:7.5,style:'bold',color:BRAND,cs:.35});
    txt(prefs.name||'Blutdruck-Protokoll',M,y+9,{size:20,style:'bold'});
    txt([prefs.birthYear?'Jahrgang '+prefs.birthYear:'',dmy(from)+' – '+dmy(to)+' · '+days+(days===1?' Tag':' Tage')].filter(Boolean).join(' · '),M,y+15.5,{size:9.5,color:MUTED});
    const right=[...meds.slice(0,3).map(m=>[[m.name,m.dose].filter(Boolean).join(' ')+', täglich '+m.time,'bold']),[meds.length?(meds.length>1?'Alle Medikamente an ':'Einnahme an ')+took+' von '+days+' Tagen':'','normal'],[prefs.device?prefs.device:'Oberarm, sitzend','normal'],[meds.some(m=>m.time==='morgens')?'Morgens vor der Tablette gemessen':'Morgens gemessen','normal']].filter(l=>l[0]);
    right.forEach(([s,st],i)=>txt(s,W-M,y+.5+i*4.6,{size:8.6,style:st,color:st==='bold'?INK:MUTED,align:'right'}));
    y=Math.max(y+20,y+.5+right.length*4.6);
    doc.setDrawColor(INK);doc.setLineWidth(.6);doc.line(M,y,W-M,y);

    // ---------- Kennzahlen ----------
    y+=6;const gap=4,bw=(CW-3*gap)/4,bh=22;
    const all=rs.slice(),hi=all.reduce((a,r)=>!a||r.sys>a.sys||(r.sys===a.sys&&r.dia>a.dia)?r:a,null);
    const kpis=[
      ['Ø morgens',av(morn),morn.length?morn.length+' Morgenwerte':'keine Werte'],
      ['Ø abends',av(eve),eve.length?eve.length+' Abendwerte':'nicht gemessen'],
      ['Im Zielbereich',all.length?Math.round(all.filter(ok).length/all.length*100)+' %':'–',all.filter(ok).length+' von '+all.length+' · unter '+ts+'/'+td],
      ['Höchster Wert',hi?hi.sys+'/'+hi.dia:'–',hi?'am '+dm(new Date(hi.ts))+' '+(hi.slot==='abend'?'abends':'morgens'):'']
    ];
    kpis.forEach(([l,v,s],i)=>{const x=M+i*(bw+gap);doc.setDrawColor(LINE);doc.setLineWidth(.25);doc.roundedRect(x,y,bw,bh,2.6,2.6,'S');
      txt(l,x+4,y+5.6,{size:7.6,color:MUTED});txt(v,x+4,y+13.4,{size:16,style:'bold'});txt(s,x+4,y+18.6,{size:6.8,color:MUTED})});
    y+=bh+10;

    // ---------- Verlauf ----------
    txt('Verlauf',M,y,{size:11,style:'bold'});
    // Legende rechts
    let lx=W-M;const leg=(label,draw)=>{doc.setFont(F,'normal');doc.setFontSize(7.6);const w=doc.getTextWidth(label);lx-=w;txt(label,lx,y,{size:7.6,color:MUTED});lx-=5;draw(lx+1.8,y-1.1);lx-=5};
    leg('Zielbereich',(x,cy)=>{doc.setFillColor(BAND);doc.rect(x-2.4,cy-1.4,4.8,2.8,'F')});
    leg('abends',(x,cy)=>{doc.setDrawColor(INK);doc.setFillColor('#ffffff');doc.setLineWidth(.3);doc.circle(x,cy,.95,'FD')});
    leg('morgens',(x,cy)=>{doc.setFillColor(INK);doc.circle(x,cy,1,'F')});
    leg('diastolisch',(x,cy)=>{doc.setDrawColor(SOFTINK);doc.setLineWidth(.35);doc.setLineDashPattern([.8,.8],0);doc.line(x-2.4,cy,x+2.4,cy);doc.setLineDashPattern([],0)});
    leg('systolisch',(x,cy)=>{doc.setDrawColor(INK);doc.setLineWidth(.45);doc.line(x-2.4,cy,x+2.4,cy)});
    y+=4;
    const cx0=M+9,cx1=W-M,cy0=y+2,cy1=y+66;
    let lo=60,hiV=150;for(const r of rs){lo=Math.min(lo,Math.floor((r.dia-5)/10)*10);hiV=Math.max(hiV,Math.ceil((r.sys+5)/10)*10)}
    const Y=v=>cy0+(hiV-v)/(hiV-lo)*(cy1-cy0),X=t=>{const d=new Date(t),di=(new Date(d.getFullYear(),d.getMonth(),d.getDate())-from)/864e5,f=(d.getHours()+d.getMinutes()/60)/24;return cx0+(days===1?f:(di+f)/days)*(cx1-cx0)};
    const step=hiV-lo>120?30:hiV-lo>80?20:15;
    doc.setLineWidth(.15);doc.setDrawColor('#efeff4');
    for(let v=Math.ceil(lo/step)*step;v<=hiV;v+=step){doc.line(cx0,Y(v),cx1,Y(v));txt(v,cx0-2.5,Y(v)+1,{size:7,color:MUTED,align:'right'})}
    doc.setFillColor(BAND);doc.rect(cx0,Y(ts),cx1-cx0,Y(ts-10)-Y(ts),'F');doc.rect(cx0,Y(td),cx1-cx0,Y(td-10)-Y(td),'F');
    const mrs=rs.filter(r=>r.slot!=='abend'),small=days>45;
    const poly=(pts,color,w,dash)=>{if(pts.length<2)return;doc.setDrawColor(color);doc.setLineWidth(w);if(dash)doc.setLineDashPattern(dash,0);for(let i=1;i<pts.length;i++)doc.line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]);doc.setLineDashPattern([],0)};
    poly(mrs.map(r=>[X(r.ts),Y(r.dia)]),SOFTINK,.35,[.8,.8]);
    poly(mrs.map(r=>[X(r.ts),Y(r.sys)]),INK,.45);
    for(const r of rs){const x=X(r.ts),eveR=r.slot==='abend';
      for(const [v,c,rad] of [[r.dia,SOFTINK,small?.55:.8],[r.sys,INK,small?.7:1.05]]){doc.setLineWidth(.3);doc.setDrawColor(c);if(eveR){doc.setFillColor('#ffffff');doc.circle(x,Y(v),rad,'FD')}else{doc.setFillColor(c);doc.circle(x,Y(v),rad,'F')}}}
    // x-Achse: bis zu 6 Daten
    const ticks=Math.min(6,days);for(let i=0;i<ticks;i++){const di=ticks===1?0:Math.round(i*(days-1)/(ticks-1)),d=new Date(from);d.setDate(d.getDate()+di);d.setHours(12);txt(dm(d),X(d),cy1+5,{size:7,color:MUTED,align:i===0&&days>1?'left':i===ticks-1&&days>1?'right':'center'})}
    y=cy1+15;

    // ---------- Tabelle ----------
    txt('Tageswerte',M,y,{size:11,style:'bold'});
    const per=meds.length>1&&meds.length<=3;
    const pk=k=>intakes.has(k)?'ja':taken?.get(k)&&meds.some(m=>taken.get(k)[m.id])?'teilweise':'–';
    const keys=[...new Set([...dayMap.keys()])].sort().reverse();
    const cell=r=>r?r.sys+'/'+r.dia:'–';
    const body=keys.map(k=>{const d=dayMap.get(k),m=d.m.at(-1),a=d.a.at(-1),dt=new Date(k+'T12:00');
      return {k,m,a,row:[wd(dt)+' '+dmy(dt),m?hm(m.ts):'',cell(m),m?.pulse||'',a?hm(a.ts):'',a?cell(a):'',a?.pulse||'',...(per?meds.map(m=>taken?.get(k)?.[m.id]?'ja':'–'):[meds.length?pk(k):'']),[...d.m,...d.a].map(r=>[typeof Insights!=='undefined'?Insights.tagText(r.tags):'',r.note].filter(Boolean).join(', ')).filter(Boolean).join('; ')]}});
    doc.autoTable({
      startY:y+3,margin:{left:M,right:M,bottom:18,top:16},
      head:[['Datum','Morgens','','Puls','Abends','','Puls',...(per?meds.map(m=>m.name):[meds.length===1?meds[0].name:'Tabletten']),'Notiz']],
      body:body.map(b=>b.row),
      theme:'plain',
      styles:{font:F,fontSize:8.4,textColor:INK,cellPadding:{top:1.7,bottom:1.7,left:1.6,right:1.6},lineColor:LINE,lineWidth:{bottom:.15},valign:'middle'},
      headStyles:{fontSize:6.8,fontStyle:'bold',textColor:MUTED,lineWidth:{bottom:.35},lineColor:INK},
      columnStyles:{0:{cellWidth:24},1:{cellWidth:17.5,textColor:MUTED},2:{cellWidth:15},3:{cellWidth:11},4:{cellWidth:17.5,textColor:MUTED},5:{cellWidth:15},6:{cellWidth:11},...Object.fromEntries((per?meds:[0]).map((_,i)=>[7+i,{cellWidth:per?17:19}])),[8+(per?meds.length-1:0)]:{cellWidth:'auto',textColor:MUTED,fontSize:7.6}},
      didParseCell:h=>{if(h.section==='head'){h.cell.text=h.cell.text.map(t=>t.toUpperCase());return}
        const b=body[h.row.index];if(!b)return;
        if(h.column.index===2&&b.m&&!ok(b.m))h.cell.styles.fontStyle='bold';
        if(h.column.index===5&&b.a&&!ok(b.a))h.cell.styles.fontStyle='bold';
      },
    });
    const ty=doc.lastAutoTable.finalY+4;
    if(ty<280)txt('Fett: Wert über dem Zielbereich (ab '+ts+'/'+td+' mmHg). Morgens zählt der letzte Morgenwert des Tages.',M,ty,{size:7,color:MUTED});

    // ---------- Fußzeile ----------
    const n=doc.getNumberOfPages(),made=dmy(new Date());
    for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(LINE);doc.setLineWidth(.2);doc.line(M,284,W-M,284);
      txt('Heimmessung, sitzend, Oberarm. Geführter Wert = Mittelwert aus 2. und 3. Messung.',M,289,{size:7,color:MUTED});
      txt('Erstellt am '+made+' · Seite '+i+' von '+n,W-M,289,{size:7,color:MUTED,align:'right'})}
    doc.setProperties({title:'Blutdruck-Bericht '+dmy(from)+' – '+dmy(to),subject:'Heimmessung',creator:'Blutdruck'});
    return doc;
  }
  function fileName(p,from,to){const n=(p.name||'').trim().replace(/[^\p{L}\p{N} _-]/gu,'').replace(/\s+/g,'-');return ['Blutdruck',n,key(from),'bis',key(to)].filter(Boolean).join('_').replace(/_bis_/,'-bis-')+'.pdf'}
  async function share(opts){
    const doc=await build(opts),blob=doc.output('blob'),name=fileName(opts.prefs,opts.from,opts.to),f=new File([blob],name,{type:'application/pdf'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Blutdruck-Bericht'});return 'shared'}catch(e){if(e.name==='AbortError')return 'aborted'}}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return 'downloaded';
  }
  return {build,share};
})();
