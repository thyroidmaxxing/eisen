/* ==================== Knöchel, Fotos und Medikamente ====================
   Knöchel: Skala 0 bis 3 abends, Morgen-Check, Umfang morgens und abends.
   Medikamente: Plan in Versionen mit Startdatum, tägliches Abhaken, Abweichungen.
   Alles liegt in S und damit im JSON-Backup. Im Code steht kein persönlicher Plan. */

/* ---------- Knöchel-Skala ---------- */
const ANK=[
 {k:0,t:'nichts',d:'Nichts, keine Sockenränder.',c:'ok'},
 {k:1,t:'Sockenrand',d:'Leichte Sockenränder, keine Delle.',c:'ok'},
 {k:2,t:'Delle kurz',d:'Deutliche Sockenränder, leichte Delle, verschwindet in unter 10 Sekunden.',c:'warn'},
 {k:3,t:'Delle tief',d:'Tiefe Delle, bleibt länger, sichtbar dicker.',c:'bad'}];
const ANKF=['Knöchel rechts morgens','Knöchel rechts abends'];
function ankMigrate(){
 if(!S||!S.settings||S.settings.ankV)return false;
 ANKF.forEach(f=>{if(!S.settings.mfields.includes(f))S.settings.mfields.push(f)});
 if(!S.meds)S.meds={v:[]};
 S.settings.ankV=1;return true;
}
function ankVal(d){const r=S.days[d];return r?num(r.ankle):null}
function ankWarn(d){
 const r=S.days[d]||{},out=[];
 if(num(r.ankleAM)===1)out.push('Morgens sichtbare Schwellung');
 if(ankVal(d)===3&&ankVal(addDays(d,-1))===3)out.push('Zwei Tage in Folge Stufe 3');
 return out;
}
function ankWarnBox(list,d){
 if(!list.length)return '';
 return `<div class="kwarn"><b>${esc(list.join(' und '))}${d?`, ${d===todayStr()?'heute':fD(d)}`:''}</b>
  <span>Lass das ärztlich anschauen. Nicht abwarten, wenn nur eine Seite dick ist und die Wade schmerzt,
  wenn du kurzatmig bist oder das Gewicht in zwei bis drei Tagen um mehr als ein Kilo steigt.</span></div>`;
}
function ankWarnTop(d){
 let w=ankWarn(d),wd=d;
 if(!w.length&&d===todayStr()){wd=addDays(d,-1);w=ankWarn(wd)}
 return ankWarnBox(w,wd);
}
function ankleSection(d){
 const r=S.days[d]||{},v=num(r.ankle),am=num(r.ankleAM),sel=ANK.find(x=>x.k===v);
 return `<section class="sec" id="anksec"><h3>Knöchel</h3>
  <div class="card list"><div class="srow"><span>Morgens Schwellung sichtbar?</span><div class="chips">
   <button class="chip ${am===0?'on':''}" data-pm="ankam" data-v="0">Nein</button>
   <button class="chip ${am===1?'on':''}" data-pm="ankam" data-v="1">Ja</button></div></div></div>
  <h3 class="mt16">Abends, Skala 0 bis 3</h3>
  <div class="stgrid">${ANK.map(x=>`<button class="stb ${v===x.k?'on '+x.c:''}" data-pm="ank" data-v="${x.k}"
   aria-label="Stufe ${x.k}, ${esc(x.d)}"><b class="ankn">${x.k}</b><span>${x.t}</span></button>`).join('')}</div>
  ${sel?`<p class="stdesc ${sel.c}">${esc(sel.d)}</p>`:''}
  <p class="hint">Drucktest: 5 s mit dem Daumen über dem Knöchel drücken, loslassen, schauen ob eine Delle bleibt.</p></section>`;
}
/* Mittwoch und Samstag: Umfang und Fotos */
function kwDue(d){return satDue(d)}
