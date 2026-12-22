
/* ==================== Training: Gerät je Tag, Auswahl, Bestleistung ==================== */

/* ---------- Eigenes Gerät je Trainingstag ----------
   Dieselbe Übung an zwei Tagen kann in zwei Studios stattfinden. Trägt sie im Plan
   own, laufen Vorschläge, Bestwerte und Kraftverlauf je Tag getrennt.
   Eine aus einem anderen Tag geliehene Übung merkt sich diesen Tag in from. */
let OWN=null;
function isOwn(name){
 if(!OWN){OWN=new Set();((S.plan&&S.plan.days)||[]).forEach(d=>(d.ex||[]).forEach(e=>{if(e.own)OWN.add(e.name)}))}
 return OWN.has(name);
}
const xDay=(s,x)=>x.from||s.day;
const perfKey=(s,x)=>x.name+(isOwn(x.name)?' · '+xDay(s,x):'');
const planTwice=name=>S.plan.days.filter(d=>d.ex.some(e=>e.name===name)).length>1;
function setOwn(name,v){S.plan.days.forEach(d=>d.ex.forEach(e=>{if(e.name===name){if(v)e.own=1;else delete e.own}}));OWN=null}
/* Einmalig: steht dieselbe Übung an mehreren Tagen mit verschiedener Einstellung im Plan,
   sind es verschiedene Geräte. */
function ownMigrate(){
 if(!S||!S.settings||S.settings.ownV)return false;
 const m={};
 S.plan.days.forEach(d=>d.ex.forEach(e=>{const t=String(e.setup||'').trim();if(t)(m[e.name]=m[e.name]||new Set()).add(t)}));
 Object.keys(m).forEach(n=>{if(m[n].size>1&&planTwice(n))setOwn(n,1)});
 S.settings.ownV=1;return true;
}

/* ---------- Bestleistung ----------
   Bis 12 Wiederholungen zählt das geschätzte 1RM. Darüber taugt die Schätzung nichts,
   dort zählt ein Satz, den kein früherer mit mindestens dieser Last erreicht hat. */
function prHist(e,day,skip){
 const own=isOwn(e.name),out=[];
 S.sessions.forEach(s=>{if(s.id===skip)return;(s.ex||[]).forEach(x=>{
  if(x.name!==e.name||(x.gear||'')!==(e.gear||'')||(own&&xDay(s,x)!==day))return;
  x.sets.forEach(t=>{const w=num(t.w),r=num(t.r);if(w>0&&r>0)out.push([w,r])})})});
 return out;
}
function isPR(hist,w,r){
 if(!(w>0)||!(r>0)||!hist.length)return false;
 const lo=hist.filter(h=>h[1]<=12);
 if(r<=12&&lo.length)return w*(1+r/30)>Math.max(...lo.map(h=>h[0]*(1+h[1]/30)))+.01;
 return !hist.some(h=>h[0]>=w&&h[1]>=r);
}
function prSets(e,day,skip){
 const h=prHist(e,day,skip);
 return e.sets.map(s=>{if(s.done===false)return false;const w=num(s.w),r=num(s.r),p=isPR(h,w,r);if(w>0&&r>0&&h.length)h.push([w,r]);return p});
}
function prList(a){
 const o=[];
 a.ex.forEach(e=>{const p=prSets(e,e.from||a.day,a.id);let b=null;
  p.forEach((x,i)=>{if(x)b=e.sets[i]});if(b)o.push(`${e.name}, ${dv(b.w)} kg × ${b.r}`)});
 return o;
}

/* ---------- Übung aus der Liste wählen ---------- */
const PKNORM=s=>String(s||'').toLowerCase().replace(/[^a-z0-9äöüß]+/g,' ').trim();
function pickItems(){
 const A=S.active,inA=new Set(A.ex.map(e=>e.name+'|'+(e.from||A.day))),seen=new Set(),out=[];
 const add=(d,g)=>d.ex.forEach(e=>{if(inA.has(e.name+'|'+d.name))return;
  const k=isOwn(e.name)?e.name+'|'+d.name:e.name;if(seen.has(k))return;
  if(!isOwn(e.name)&&A.ex.some(x=>x.name===e.name))return;
  seen.add(k);out.push({n:e.name,d:d.name,g,sub:[e.muscle,isOwn(e.name)?'Gerät von '+d.name:'',e.sets.length+' Sätze'].filter(Boolean).join(', ')})});
 const today=S.plan.days.find(d=>d.name===A.day);
 if(today)add(today,'Fehlt in dieser Einheit');
 S.plan.days.forEach(d=>{if(d!==today)add(d,'Aus '+d.name)});
 const pl=new Set(S.plan.days.flatMap(d=>d.ex.map(e=>e.name))),old=new Map();
 S.sessions.forEach(s=>s.ex.forEach(e=>{if(!pl.has(e.name))old.set(e.name,s.date)}));
 [...old].sort((a,b)=>a[1]<b[1]?1:-1).forEach(([n,d])=>{if(!A.ex.some(x=>x.name===n))out.push({n,d:'',g:'Früher trainiert',sub:'zuletzt '+agoTxt(d)})});
 return out;
}
function pickList(q){
 const w=PKNORM(q).split(' ').filter(Boolean),it=pickItems().filter(x=>{const t=PKNORM(x.n+' '+x.sub);return w.every(k=>t.includes(k))});
 let g='',h='';
 it.forEach(x=>{if(x.g!==g){g=x.g;h+=`<h3 class="pkg">${esc(g)}</h3>`}
  h+=`<button class="row" data-pt="pick" data-n="${esc(x.n)}" data-d="${esc(x.d)}"><span class="grow"><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></span></button>`});
 const f=String(q||'').trim();
 if(f&&!it.some(x=>PKNORM(x.n)===PKNORM(f)))h+=`<button class="ghost" data-pt="pick" data-n="${esc(f)}" data-d="">„${esc(f)}“ als neue Übung anlegen</button>`;
 return h||'<p class="empty">Alle bekannten Übungen sind schon drin. Tipp einen Namen für eine neue.</p>';
}
function pickSheet(swap){
 ui.pickSwap=swap;
 openSheet(`<div class="sh-h"><h2>${swap==null?'Übung hinzufügen':'Übung tauschen'}</h2><button class="ib" data-a="close" aria-label="Schließen">✕</button></div>
  ${swap==null?'':`<p class="mut" style="margin-top:0">Statt ${esc(S.active.ex[swap].name)}</p>`}
  <input class="txt" id="pkq" placeholder="Suchen oder neuen Namen eingeben" autocomplete="off" autocapitalize="sentences"><div id="pkl">${pickList('')}</div>`);
}
function pickDo(n,day){
 const A=S.active;if(!A)return;
 const src=day||A.day;
 if(ui.pickSwap!=null){swapEx(ui.pickSwap,n,src);save();closeSheet();return toast('Getauscht gegen '+n)}
 const pe=planEx(n,src)||{name:n,muscle:'',setup:'',rest:90,inc:null,sets:[{min:8,max:12,rir:'1'},{min:8,max:12,rir:'1'}]};
 const e=mkEx(pe,src,A.mode);if(src!==A.day)e.from=src;
 A.ex.push(e);save();closeSheet();toast(n+' hinzugefügt');
}
document.addEventListener('click',e=>{
 if(!S)return;const t=e.target.closest('[data-pt]');if(!t)return;
 if(t.dataset.pt==='pick')pickDo(t.dataset.n,t.dataset.d);
 if(t.dataset.pt==='grp'){const G=NAV[t.dataset.k].find(g=>g.k===t.dataset.v);
  if(G&&!G.s.some(x=>x[0]===ui[t.dataset.k]))ui[t.dataset.k]=(ui.navLast||{})[t.dataset.k+G.k]||G.s[0][0];render();scrollTo(0,0)}
});
document.addEventListener('input',e=>{if(e.target.id==='pkq'){const l=$('#pkl');if(l)l.innerHTML=pickList(e.target.value)}});

/* ---------- Planupdate in die laufende Einheit ---------- */
function puLive(){
 const A=S.active;if(!A||!PU)return false;
 const on=n=>A.ex.find(e=>e.name===n);
 return (PU.add||[]).some(b=>b.day===A.day&&b.ex.some(x=>!on(x.name)))
  ||(PU.del||[]).some(b=>b.day===A.day&&b.ex.some(n=>on(n)&&!on(n).sets.some(s=>s.done)))
  ||(PU.set||[]).some(b=>b.day===A.day&&on(b.name)&&['setup','rest'].some(k=>b.fields[k]!=null&&on(b.name)[k]!==b.fields[k]));
}
function puToActive(u){
 const A=S.active;if(!A)return 0;let n=0;
 (u.del||[]).forEach(b=>{if(b.day!==A.day)return;b.ex.forEach(nm=>{const i=A.ex.findIndex(e=>e.name===nm);
  if(i>=0&&!A.ex[i].sets.some(s=>s.done)){A.ex.splice(i,1);n++}})});
 (u.add||[]).forEach(b=>{if(b.day!==A.day)return;b.ex.forEach(x=>{const pe=planExIn(A.day,x.name);
  if(pe&&!A.ex.some(e=>e.name===x.name)){A.ex.push(mkEx(pe,A.day,A.mode));n++}})});
 (u.set||[]).forEach(b=>{if(b.day!==A.day)return;const e=A.ex.find(x=>x.name===b.name);if(!e)return;
  ['setup','rest'].forEach(k=>{if(b.fields[k]!=null&&e[k]!==b.fields[k]){e[k]=b.fields[k];n++}})});
 return n;
}

/* ==================== Navigation in zwei Ebenen ====================
   Oben die Gruppe, darunter ihre Seiten. ui.prog und ui.health bleiben die Seite,
   dadurch funktionieren alle Sprungmarken unverändert. */
const NAV={
 prog:[{k:'checkin',l:'Check-in',s:[['checkin','Check-in']]},
  {k:'form',l:'Körper',s:[['gewicht','Gewicht'],['vorgabe','Kalorien'],['fotos','Fotos']]},
  {k:'training',l:'Training',s:[['kraft','Kraft'],['volumen','Volumen'],['zyklus','Zyklen']]},
  {k:'werte',l:'Werte',s:[['tag','Tageswerte'],['analyse','Tags und Pre-Workout']]}],
 health:[{k:'form',l:'Körper',s:[['koerper','Maße'],['knoechel','Knöchel']]},
  {k:'medizin',l:'Medizin',s:[['blut','Blutwerte'],['med','Medikamente']]},
  {k:'vert',l:'Verträglichkeit',s:[['vert','Verträglichkeit']]}]};
function nav2(key){
 const N=NAV[key];let G=N.find(g=>g.s.some(x=>x[0]===ui[key]));
 if(!G){G=N[0];ui[key]=G.s[0][0]}
 (ui.navLast=ui.navLast||{})[key+G.k]=ui[key];
 return `<div class="grp" role="tablist" style="grid-template-columns:repeat(${N.length},auto)">${N.map(g=>`<button role="tab" aria-selected="${g===G}" class="${g===G?'on':''}" data-pt="grp" data-k="${key}" data-v="${g.k}">${g.l}</button>`).join('')}</div>`
  +(G.s.length>1?segs(key,G.s).replace('class="seg"','class="seg sm sub"'):'');
}
