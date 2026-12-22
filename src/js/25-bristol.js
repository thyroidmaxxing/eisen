/* ---------- Bristol-Skala ----------
   Eigene Zeichnungen, keine Fotos. Die Skala beschreibt die Passagezeit im Darm,
   sie ist kein Befund. Einzelne Tage sagen nichts, das Muster über Wochen schon. */
const STOOL=[
 {n:1,t:'Harte Kugeln',d:'Einzelne harte Kugeln, schwer abzusetzen. Deutlich verlangsamte Passage.',c:'bad'},
 {n:2,t:'Klumpig',d:'Wurstförmig, aber aus Klumpen zusammengesetzt. War zu lange im Darm.',c:'warn'},
 {n:3,t:'Rissig',d:'Wurstförmig mit Rissen an der Oberfläche. Im guten Bereich.',c:'ok'},
 {n:4,t:'Glatt',d:'Wurst- oder schlangenförmig, glatt und weich. Der Zielbereich.',c:'ok'},
 {n:5,t:'Weiche Stücke',d:'Weiche Stücke mit klaren Rändern, leicht abzusetzen. Noch im Rahmen, eher schnell.',c:'ok'},
 {n:6,t:'Breiig',d:'Flockige Stücke mit ausgefransten Rändern, breiig. Beschleunigte Passage.',c:'warn'},
 {n:7,t:'Flüssig',d:'Wässrig, keine festen Bestandteile. Durchfall.',c:'bad'}];
const STPATH={
 1:'<circle cx="11" cy="17" r="5.2"/><circle cx="24" cy="15" r="5.8"/><circle cx="37" cy="17.5" r="4.8"/>',
 2:'<path d="M7 16q0-6 7-6 3 0 5 1.6Q21 9 25 9t6 2.6Q33 10 36 10q7 0 7 6t-7 6q-3 0-5-1.6Q29 23 25 23t-6-2.6Q17 22 14 22q-7 0-7-6z"/>',
 3:'<rect x="6" y="11" width="36" height="11" rx="5.5"/><path d="M15 12.4v8.2M24 11.6v8.8M33 12.4v8.2" stroke="var(--s2)" stroke-width="1.7" fill="none"/>',
 4:'<path d="M8 20q6-9 16-4t16-4" fill="none" stroke-width="9" stroke-linecap="round" class="stline"/>',
 5:'<path d="M5 22q0-8.5 7-8.5t7 8.5z"/><path d="M20.5 22q0-6.5 5-6.5t5 6.5z"/><path d="M32 22q0-7.5 5.5-7.5T43 22z"/>',
 6:'<path d="M9 14.5l4-3.5 3 3 4-3 2.5 4 4.5-4 3 4 4-2.5 2.5 4.5-2.5 4-4 1.5-5-1-4 2-5-2-4 1-3.5-3z"/>',
 7:'<path d="M3 19.5q5.5-3.5 10.5-1t10.5-2 10.5 2T45 19.5v1q0 3.5-5 3.5H8q-5 0-5-3.5z"/>'};
const stoolSVG=n=>`<svg viewBox="0 0 48 32" class="stsvg" aria-hidden="true">${STPATH[n]}</svg>`;
const stoolOf=n=>STOOL.find(s=>s.n===n)||null;

function stoolPicker(r){
 const cur=num(r.stoolT),s=cur?stoolOf(cur):null;
 return `<div class="stgrid">${STOOL.map(x=>
  `<button class="stb ${cur===x.n?'on '+x.c:''}" data-pa="stype" data-v="${x.n}" aria-label="Typ ${x.n}, ${esc(x.t)}">
   ${stoolSVG(x.n)}<b>${x.n}</b><span>${esc(x.t)}</span></button>`).join('')}
  <button class="stb none ${cur?'':'on'}" data-pa="stype" data-v="0" aria-label="Kein Eintrag"><span class="dash">–</span><b>&nbsp;</b><span>kein Eintrag</span></button></div>
 ${s?`<p class="stdesc ${s.c}">${esc(s.d)}</p>`:''}`;
}

function stoolHist(){
 const days=[];
 for(let i=0;i<30;i++){const r=S.days[addDays(todayStr(),-i)],t=r&&num(r.stoolT);if(t)days.push(t)}
 if(days.length<3)return '';
 const cnt={},n=days.length;
 days.forEach(t=>{cnt[t]=(cnt[t]||0)+1});
 const ziel=days.filter(t=>t>=3&&t<=5).length;
 const bar=STOOL.filter(x=>cnt[x.n]).map(x=>
  `<i class="${x.c}" style="width:${(cnt[x.n]/n*100).toFixed(1)}%" title="Typ ${x.n}: ${cnt[x.n]}"></i>`).join('');
 return `<details class="card mt8"><summary>Letzte 30 Tage · ${Math.round(ziel/n*100)} % im Zielbereich</summary>
  <div class="stbar">${bar}</div>
  <table class="t mt8"><tr><th>Typ</th><th>Tage</th><th>Anteil</th></tr>
  ${STOOL.filter(x=>cnt[x.n]).map(x=>`<tr><td>${x.n} ${esc(x.t)}</td><td>${cnt[x.n]}</td><td>${Math.round(cnt[x.n]/n*100)} %</td></tr>`).join('')}</table>
  <p class="hint">Typ 3 bis 5 gilt als normal, 4 als Ziel. Gewertet werden ${n} Tage mit Eintrag.
  Einzelne Ausreißer bedeuten nichts, erst ein Muster über Wochen ist eine Aussage.</p></details>`;
}
