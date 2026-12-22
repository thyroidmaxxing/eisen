/* ---------- Blutbild-Import ----------
   Ein Befund kommt als Datei neben der App an und wird per Banner übernommen.
   Ergänzt nur, was zum Datum noch nicht da ist. */
let BI=null;
async function bloodLoad(){
 try{
  const r=await fetch('data/blood-import.json',{cache:'no-cache'});
  if(!r.ok)return;
  const d=await r.json();
  const off=(d&&d.entries||[]).filter(e=>!(S.blood||[]).some(x=>x.date===e.date));
  BIOPEN=off.length;if(!off.length){if(ui.tab==='mehr')render();return}
  BI=off;render();
 }catch(e){}
}
function biBanner(){
 if(!BI||!BI.length)return '';
 const n=BI.reduce((a,e)=>a+Object.keys(e.vals||{}).length,0),k=BI.length;
 const kopf=k>1?`${k} Befunde liegen bereit`:`Blutbild vom ${fD(BI[0].date)} liegt bereit`;
 const zeit=k>1?` vom ${fD(BI[0].date)} bis ${fD(last(BI).date)}`:'';
 return `<div class="banner"><div><b>${kopf}</b>
  <span>${n} Werte${zeit}. Bereits erfasste Befunde bleiben unberührt.</span></div>
  <button data-pa="biok">Übernehmen</button>
  <button class="ib sm" data-pa="bino" aria-label="Später">✕</button></div>`;
}
function biApply(){
 if(!BI)return;
 let n=0;
 BI.forEach(e=>{
  if((S.blood||[]).some(x=>x.date===e.date))return;
  const o={date:e.date,vals:{}};
  Object.entries(e.vals||{}).forEach(([k,v])=>{const x=num(v);if(x!=null){o.vals[k]=x;n++}});
  if(e.note)o.note=e.note;
  S.blood.push(o);
 });
 S.blood.sort((a,b)=>a.date.localeCompare(b.date));
 const k=BI.length;BI=null;BIOPEN=0;save();render();
 toast(k>1?(k+' Befunde mit '+n+' Werten übernommen'):(n+' Werte übernommen'));
}
/* ---------- Planupdate ----------
   Neue Übungen kommen über eine mitgelieferte Datei dazu, nicht über einen Import.
   Ergänzt wird nur, was im Plan fehlt, bestehende Übungen und der Verlauf bleiben. */
let PU=null;
const puDay=n=>((S.plan&&S.plan.days)||[]).find(x=>x.name===n);
function puEx(day,name){const d=puDay(day);return d&&(d.ex||[]).find(y=>y.name===name)}
function puMissing(d){
 let add=0,del=0,upd=0;
 (d&&d.set||[]).forEach(b=>{const e=puEx(b.day,b.name);if(!e)return;
  if(Object.entries(b.fields||{}).some(([k,v])=>(e[k]??'')!==v))upd++});
 (d&&d.add||[]).forEach(b=>{const day=puDay(b.day);if(!day)return;
  (b.ex||[]).forEach(x=>{if(!(day.ex||[]).some(y=>y.name===x.name))add++})});
 (d&&d.del||[]).forEach(b=>{const day=puDay(b.day);if(!day)return;
  (b.ex||[]).forEach(nm=>{if((day.ex||[]).some(y=>y.name===nm))del++})});
 return {add,del,upd,n:add+del+upd};
}
function puTxt(d){const m=puMissing(d),p=[];
 if(m.add)p.push(m.add+(m.add>1?' Übungen kommen dazu':' Übung kommt dazu'));
 if(m.del)p.push(m.del+(m.del>1?' fallen weg':' fällt weg'));
 if(m.upd)p.push(m.upd+(m.upd>1?' Einstellungen werden korrigiert':' Einstellung wird korrigiert'));
 return p.join(', ')+'. Dein Verlauf bleibt vollständig erhalten.';
}
async function planLoad(){
 try{
  const r=await fetch('data/plan-update.json',{cache:'no-cache'});
  if(!r.ok)return;
  const d=await r.json();
  if(!d||!d.v||(num(S.planV)||0)>=d.v)return;
  if(!puMissing(d).n)return;
  PU=d;render();
 }catch(e){}
}
function puBanner(){
 if(!PU)return '';
 if(puLive())return `<div class="banner breit"><div><b>Planupdate: ${esc(PU.name||'')}</b>
  <span>${esc(PU.note||'')} Deine laufende Einheit ${esc(S.active.day)} ist betroffen.</span></div>
  <div class="bb"><button data-pa="puokl">Auch in die laufende Einheit</button><button class="zwei" data-pa="puok">Nur in den Plan</button></div></div>`;
 return `<div class="banner"><div><b>Planupdate: ${esc(PU.name||'')}</b>
  <span>${esc(PU.note||'')} ${esc(puTxt(PU))}</span></div>
  <button data-pa="puok">Übernehmen</button>
  <button class="ib sm" data-pa="puno" aria-label="Später">✕</button></div>`;
}
function puApply(live){
 if(!PU)return;
 let a=0,r=0;
 (PU.del||[]).forEach(b=>{const day=puDay(b.day);if(!day)return;
  (b.ex||[]).forEach(nm=>{const i=(day.ex||[]).findIndex(y=>y.name===nm);
   if(i>=0){day.ex.splice(i,1);r++}})});
 (PU.add||[]).forEach(b=>{const day=puDay(b.day);if(!day)return;
  (b.ex||[]).forEach(x=>{
   if((day.ex||[]).some(y=>y.name===x.name))return;
   const e=JSON.parse(JSON.stringify(x));e.id=uid();
   day.ex.push(e);a++})});
 let u=0;
 (PU.set||[]).forEach(b=>{const e=puEx(b.day,b.name);if(!e)return;
  let ch=0;Object.entries(b.fields||{}).forEach(([k,v])=>{if((e[k]??'')!==v){e[k]=v;ch=1}});u+=ch});
 const lv=live?puToActive(PU):0;
 S.planV=PU.v;PU=null;
 save();render();
 const tp=[];if(a)tp.push(a+' ergänzt');if(r)tp.push(r+' entfernt');if(u)tp.push(u+' korrigiert');
 if(lv)tp.push('laufende Einheit angepasst');
 toast(tp.join(', ')||'Plan ist aktuell');
}
