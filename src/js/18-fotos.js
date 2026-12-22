/* ---------- Fotos ---------- */
const POSES_NEU=['Körper vorne','Körper seitlich','Körper hinten','Knöchel links seitlich','Knöchel rechts seitlich'];
const POSES_ALT=['Front entspannt','Front angespannt','Seite','Rücken','Beine'];
function poseList(){return POSES_NEU.concat(POSES_ALT.filter(p=>(S.photos||[]).some(x=>x.pose===p)))}
function phUrl(p){
 if(p.asset)return '/_blob/'+p.asset;
 if(PURL[p.id])return PURL[p.id];
 return '';
}
async function phHydrate(){
 let any=false;
 for(const p of (S.photos||[])){
  if(p.asset||PURL[p.id]||!p.blobKey)continue;
  const b=await DB.get(p.blobKey);
  if(b){PURL[p.id]=URL.createObjectURL(b);any=true}
 }
 if(any&&ui.tab==='progress'&&ui.prog==='fotos')render();
}
function shrink(file){
 return new Promise((res,rej)=>{
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const sc=Math.min(1,1080/Math.max(im.width,im.height));
   const c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);
   c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
   c.toBlob(b=>b?res(b):rej(new Error('encode')),'image/jpeg',.7)};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('decode'))};
  im.src=u;
 });
}
async function phAdd(files,date,pose){
 let ok=0,err='';
 for(const f of files){
  if(!/^image\//.test(f.type))continue;
  try{
   const blob=await shrink(f),id=uid(),rec={id:id,date:date,pose:pose};
   const d=S.days[date]||{},w=num(d.w);
   if(w!=null)rec.w=w;
   const mm=nearM?nearM(date):null;
   if(mm&&mm.vals&&mm.vals['KFA %']!=null)rec.kfa=num(mm.vals['KFA %']);
   if(AS){const r=await AS.upload(blob);rec.asset=r.id}
   else{const k='photo-'+id;await DB.set(k,blob);rec.blobKey=k;PURL[id]=URL.createObjectURL(blob)}
   S.photos.push(rec);ok++;
  }catch(e){err=(e&&e.code)||(e&&e.message)||'Fehler';break}
 }
 if(ok){S.photos.sort((a,b)=>a.date<b.date?-1:1);save();cloudSave()}
 toast(ok?(ok===1?'Foto gespeichert':ok+' Fotos gespeichert'):('Kein Foto gespeichert'+(err?', '+err:'')));
 render();
}
async function phDel(id){
 const p=(S.photos||[]).find(x=>x.id===id);
 if(!p)return;
 S.photos=S.photos.filter(x=>x.id!==id);
 if(ui.pa===id)ui.pa=null;
 if(ui.pb===id)ui.pb=null;
 if(p.blobKey)try{await DB.set(p.blobKey,null)}catch(e){}
 if(p.asset&&AS)try{await AS.delete(p.asset)}catch(e){}
 if(PURL[id]){try{URL.revokeObjectURL(PURL[id])}catch(e){}delete PURL[id]}
 save();cloudSave();toast('Foto gelöscht');render();
}
function phSheet(){
 openSheet(`<div class="sh-h"><h3>Fotos hinzufügen</h3><button class="ib sm" data-pa="close">✕</button></div>
  <label class="lbl">Datum<input class="txt" type="date" id="phdate" value="${ui.pdate||todayStr()}"></label>
  <div class="mt8"><span class="lbl">Pose</span><div class="chips mt8">${poseList().map(p=>
    `<button class="chip ${ (ui.ppose||poseList()[0])===p?'on':''}" data-pa="pose" data-v="${esc(p)}">${esc(p)}</button>`).join('')}</div></div>
  <label class="phdrop" for="phfile">Aus der Galerie oder Kamera wählen<input id="phfile" type="file" accept="image/*" multiple hidden></label>
  <p class="hint"><b>Morgens nüchtern, gleiches Licht, gleicher Ort, gleicher Abstand.</b> Bilder werden auf 1080 px an der langen Seite verkleinert und als JPEG mit Qualität 0,7 gespeichert. Gewicht und KFA des Tages werden automatisch mitgespeichert.
   ${AS?'Sie liegen im Artefaktspeicher und sind auf allen Geräten da.':'Sie liegen auf diesem Gerät. Ins Backup kommen sie nur, wenn in den Einstellungen „Fotos mitsichern“ an ist.'}</p>`);
}
function pFotos(){
 const ph=(S.photos||[]).slice().sort((a,b)=>a.date<b.date?-1:1);
 if(!ph.length)return `<p class="empty">Noch keine Fotos. Für einen Vergleich brauchst du zwei Termine in derselben Pose, gleiche Haltung, gleiches Licht, gleiche Tageszeit.</p>
  <button class="ghost" data-pa="sheet">Fotos hinzufügen</button>`;
 const poses=poseList().filter(p=>ph.some(x=>x.pose===p));
 if(!ui.ppose||!poses.includes(ui.ppose))ui.ppose=poses[0];
 const list=ph.filter(p=>p.pose===ui.ppose);
 if(!list.some(p=>p.id===ui.pa))ui.pa=list[0]?list[0].id:null;
 if(!list.some(p=>p.id===ui.pb)||ui.pb===ui.pa)ui.pb=list.length>1?list[list.length-1].id:null;
 const A=list.find(p=>p.id===ui.pa),B=list.find(p=>p.id===ui.pb);
 let h=segs('ppose',poses.map(p=>[p,p])).replace('data-a="seg" data-k="ppose"','data-pa="pseg" data-k="ppose"');
 if(A&&B){
  const cap=p=>`<em>${fD(p.date)}</em>${p.w!=null?fmt(p.w,1)+' kg':''}${p.kfa!=null?' · '+fmt(p.kfa,1)+' % KFA':''}`;
  const dd=Math.abs(daysBetween(A.date,B.date));
  const dw=(A.w!=null&&B.w!=null)?B.w-A.w:null;
  const dk=(A.kfa!=null&&B.kfa!=null)?B.kfa-A.kfa:null;
  const m1=nearM?nearM(A.date):null,m2=nearM?nearM(B.date):null;
  const g=(m,k)=>m&&m.vals&&m.vals[k]!=null?num(m.vals[k]):null;
  const da=(k)=>{const x=g(nearMk(A.date,k),k),y=g(nearMk(B.date,k),k);return x!=null&&y!=null?sg(y-x,1):'–'};
  h+=`<div class="card">
   ${ui.pwipe?`<div class="wipe"><img src="${phUrl(A)}" alt="Vorher ${esc(fD(A.date))}">
     <img id="wpb" src="${phUrl(B)}" alt="Nachher ${esc(fD(B.date))}" style="clip-path:inset(0 0 0 50%)"><span class="hl" id="wph"></span></div>
    <input class="wiperange" id="wpr" type="range" min="0" max="100" value="50" aria-label="Überblenden">`
   :`<div class="cmp">
     <figure><div class="fr"><img src="${phUrl(A)}" alt="Vorher ${esc(fD(A.date))}"></div><figcaption>${cap(A)}</figcaption></figure>
     <figure><div class="fr"><img src="${phUrl(B)}" alt="Nachher ${esc(fD(B.date))}"></div><figcaption>${cap(B)}</figcaption></figure></div>`}
   <div class="trend"><div><small>Abstand</small><b>${dd}</b><em>Tage, ${fmt(dd/7,1)} Wochen</em></div>
    <div><small>Gewicht</small><b>${dw==null?'–':sg(dw,1)}</b><em>kg</em></div>
    <div><small>KFA</small><b>${dk==null?da('KFA %'):sg(dk,1)}</b><em>%</em></div></div>
   ${/^Knöchel/.test(ui.ppose)?ankPhStats(A,B):`<div class="trend" style="margin-top:8px"><div><small>Arm rechts</small><b>${da('Arm rechts')}</b><em>cm</em></div>
    <div><small>Taille</small><b>${dWaist(A.date,B.date)}</b><em>cm</em></div>
    <div><small>Brust</small><b>${da('Brust')}</b><em>cm</em></div></div>`}
   <button class="link mt8" data-pa="wipe">${ui.pwipe?'Nebeneinander zeigen':'Überblenden'}</button></div>`;
 }else h+=`<p class="empty">Für diese Pose gibt es erst ein Foto. Ab dem zweiten vergleicht die App automatisch.</p>`;
 h+=`<div class="sec"><h3>Alle Fotos, ${esc(ui.ppose)}</h3><div class="phgrid">${list.slice().reverse().map(p=>
   `<button class="phc ${p.id===ui.pa?'a':''}${p.id===ui.pb?'b':''}" data-pa="pick" data-v="${p.id}">
     <img src="${phUrl(p)}" alt="${esc(p.pose+' '+fD(p.date))}" loading="lazy">
     ${p.id===ui.pa?'<i>Vorher</i>':''}${p.id===ui.pb?'<i>Nachher</i>':''}
     <span>${fDs(p.date)}${p.w!=null?'<br>'+fmt(p.w,1)+' kg':''}</span></button>`).join('')}</div>
  <p class="hint">Tippe ein Foto an, um Vorher zu setzen, tippe ein zweites für Nachher. Langes Antippen löscht.</p>
  <button class="ghost" data-pa="sheet">Fotos hinzufügen</button>
  ${A?`<button class="link danger mt8" data-pa="del" data-v="${A.id}">Vorher-Foto löschen</button>`:''}</div>`;
 return h;
}

/* eigene Klicks, damit der Dispatcher der App unberührt bleibt */
let phPress=null;
document.addEventListener('click',e=>{
 if(!S)return;
 const t=e.target.closest('[data-pa]');if(!t)return;
 const a=t.dataset.pa,v=t.dataset.v;
 if(a==='close')return closeSheet();
 if(a==='sheet'){ui.pdate=todayStr();return phSheet()}
 if(a==='pose'){ui.ppose=v;return phSheet()}
 if(a==='pseg'){ui.ppose=v;ui.pa=null;ui.pb=null;return render()}
 if(a==='wipe'){ui.pwipe=!ui.pwipe;return render()}
 if(a==='ask-ok'||a==='ask-okp'||a==='ask-no'){
  const f=ASK;ASK=null;
  let v=false;
  if(a==='ask-ok')v=true;
  if(a==='ask-okp'){const el=$('#askin');v=el?el.value:null}
  closeSheet();if(f)f(v);return;
 }
 if(a==='dgo'){ui.date=v;ui.tab='heute';return render()}
 if(a==='calmode'){ui.calm=ui.calm==='m'?'w':'m';return render()}
 if(a==='calnav'){ui.date=ui.calm==='m'?addMonths(ui.date||todayStr(),+v):addDays(ui.date||todayStr(),7*(+v));return render()}
 if(a==='calwk'){ui.calm='w';ui.date=v;return render()}
 if(a==='cmptog'){try{localStorage.setItem('eisen.cmp',cmpOpen()?'0':'1')}catch(e){}return render()}
 if(a==='cmpm'){ui.prog='tag';ui.metric=v==='__bp1'?'bp1':v==='__bp2'?'bp2':v;return go('progress')}
 if(a==='fixload'){
  const q=v.split(','),ei=+q[0],si=+q[1],w=parseFloat(q[2]);
  const e=S.active&&S.active.ex[ei];
  if(!e)return;
  let t=si;
  while(t<e.sets.length&&e.sets[t].done)t++;
  if(t>=e.sets.length)t=si;
  e.sets[t].w=dv(w);
  save();render();
  toast('Satz '+(t+1)+' auf '+dv(w)+' kg gesetzt');
  return;
 }
 if(a==='nextweek'){S.cycle.week++;save();cloudSave();return render()}
 if(a==='newcyc'){newCycle();render();return toast(`Zyklus ${S.cycle.n} gestartet`)}
 if(a==='bfsheet')return bfSheet();
 if(a==='bfstart'){
  const dt=($('#bfdate')&&$('#bfdate').value)||todayStr();
  closeSheet();
  if(S.active)return toast('Beende erst die laufende Einheit');
  startWorkout(v,dt);return;
 }
 if(a==='gear'){
  const ei=+v,e=S.active&&S.active.ex[ei];
  if(!e)return;
  closeSheet();
  askP('Neue Geräteversion für „'+e.name+'“, z. B. ab '+(new Date().getMonth()+1)+'/'+new Date().getFullYear()+'. Vorschläge starten danach bei null, weil es für das neue Gerät noch keine Werte gibt.',e.gear||'').then(val=>{
   if(val==null)return;
   const g=String(val).trim();
   e.gear=g;
   const pe=planExIn(e.from||S.active.day,e.name);if(pe)pe.gear=g;
   const lp=lastPerf(e.name,e.from||S.active.day,g);
   e.last=lp?{date:lp.s.date,sets:lp.e.sets}:null;
   e.sets.forEach((s,i)=>{if(s.done)return;
    const sp=e.specs[i]||last(e.specs);
    const ps=lp?(lp.e.sets[i]||last(lp.e.sets)):null;
    const gg=sugFor(S.active.mode,{min:sp.min,max:sp.max,rir:sp.base??sp.rir},ps,e.inc,e.prog);
    s.w=gg?dv(gg.w):'';s.up=!!(gg&&gg.up);s.low=!!(gg&&gg.low)});
   save();render();
   toast(g?('Version „'+g+'“ gesetzt'):'Version entfernt');
  });
  return;
 }
 if(a==='rdet'){ui.rdet=!(ui.rdet==null?true:ui.rdet);return render()}
 if(a==='stype'){
  const t=+v,r=dayRec(ui.date);
  if(!t||num(r.stoolT)===t)delete r.stoolT;else r.stoolT=t;
  if(!Object.keys(r).length)delete S.days[ui.date];
  save();return render();
 }
 if(a==='biok')return biApply();
 if(a==='bino'){BI=null;return render()}
 if(a==='puok')return puApply(false);
 if(a==='puokl')return puApply(true);
 if(a==='puno'){PU=null;return render()}
 if(a==='toimp')return go('mehr');
 if(a==='retry'){CLOUD='laden';CLOUDMSG='';ADB=null;render();return syncLater(!!Object.keys(S.days).length)}
 if(a==='goal'){ui.goal=v;return render()}
 if(a==='basis'){ui.basis=v;return render()}
 if(a==='settarget'){
  const c=tdeeWin(+(ui.basis||28));if(!c)return;
  const t=targetFrom(parseFloat(v),c.tdee,c.w);
  t.setAt=todayStr();t.basis=Math.round(c.tdee);t.win=c.win;
  S.settings.target=t;save();cloudSave();
  toast('Vorgabe '+t.kcal+' kcal gesetzt');return render();
 }
 if(a==='del')return phDel(v);
 if(a==='pick'){
  if(!ui.pa||ui.pa===v)ui.pa=v;
  else if(ui.pb===v)ui.pb=null;
  else ui.pb=v;
  return render();
 }
});
document.addEventListener('change',e=>{
 if(!S)return;
 if(e.target.dataset&&e.target.dataset.bf&&S.active){
  const k=e.target.dataset.bf;
  if(k==='date'){S.active.date=e.target.value||S.active.date;S.active.back=S.active.date!==todayStr();
   save();setTimeout(render,0)}
  else {S.active.bdur=e.target.value;save()}
  return;
 }
 if(e.target.dataset&&e.target.dataset.gset){
  const v=num(e.target.value);
  if(v!=null&&v>0&&v<6){S.settings[e.target.dataset.gset]=v;save();cloudSave();setTimeout(render,0)}
  return;
 }
 if(e.target.id==='phfile'&&e.target.files&&e.target.files.length){
  const d=($('#phdate')&&$('#phdate').value)||todayStr(),p=ui.ppose||poseList()[0];
  const files=[...e.target.files];e.target.value='';
  closeSheet();phAdd(files,d,p);
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='wpr'){
  const b=$('#wpb'),l=$('#wph');
  if(b)b.style.clipPath='inset(0 0 0 '+e.target.value+'%)';
  if(l)l.style.left=e.target.value+'%';
 }
});
document.addEventListener('pointerdown',e=>{
 const t=e.target.closest('.phc[data-pa="pick"]');if(!t)return;
 clearTimeout(phPress);phPress=setTimeout(()=>phDel(t.dataset.v),750);
});
['pointerup','pointercancel','pointermove','scroll'].forEach(ev=>
 document.addEventListener(ev,()=>clearTimeout(phPress),{passive:true}));
