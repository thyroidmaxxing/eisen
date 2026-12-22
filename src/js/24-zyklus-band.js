/* ---------- Woche und Zyklus als Band statt als Dialog ---------- */
function weekComplete(){
 const c=S.cycle;
 const need=[...new Set(S.plan.rotation.filter(x=>x!=='Off'&&S.plan.days.some(d=>d.name===x)))];
 if(!need.length)return null;
 const done=new Set(S.sessions.filter(s=>s.cycle===c.n&&s.week===c.week).map(s=>s.day));
 if(!need.every(d=>done.has(d)))return null;
 return c.week<c.len?'week':'cycle';
}
function weekBanner(){
 const c=S.cycle,w=weekComplete();
 if(w==='week')return `<div class="banner"><div><b>Woche ${c.week} ist komplett</b>
  <span>Alle Trainingstage dieser Woche sind durch.</span></div>
  <button data-pa="nextweek">Woche ${c.week+1}</button></div>`;
 if(w==='cycle')return `<div class="banner"><div><b>Zyklus ${c.n} ist komplett</b>
  <span>Alle ${c.len} Wochen sind durch.</span></div>
  <button data-pa="newcyc">Neuer Zyklus</button></div>`;
 return '';
}

/* ---------- Einheit nachtragen ---------- */
function bfSheet(){
 const days=S.plan.days.filter(d=>d.ex.length);
 openSheet(`<div class="sh-h"><h3>Einheit nachtragen</h3><button class="ib sm" data-pa="close">✕</button></div>
  <label class="lbl">Datum<input class="txt" type="date" id="bfdate" max="${todayStr()}" value="${todayStr()}"></label>
  <p class="hint">Welche Einheit war es?</p>
  <div class="menu">${days.map(d=>`<button data-pa="bfstart" data-v="${esc(d.name)}">${esc(d.name)}</button>`).join('')}</div>
  <p class="hint">Sie wird mit dem gewählten Datum gespeichert, die Stoppuhr läuft nicht mit.
   Die Dauer trägst du von Hand ein. Die Gewichtsvorschläge kommen aus der zuletzt gespeicherten Einheit dieses Tages.</p>`);
}
