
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

/* ---------- Übung wählen ----------
   Datenbank und eigene Übungen in einem Blatt, für die laufende Einheit und den Plan.
   Kennt die App eine Übung schon unter deinem Namen, nimmt sie diesen, damit
   Vorschläge und Kraftverlauf weiterlaufen. */
function pickOwn(){
 const P=ui.pick,A=S.active,plan=P.mode==='plan'||P.mode==='name';
 const day=plan?S.plan.days[P.di]:S.plan.days.find(d=>d.name===A.day),dn=plan?day.name:A.day;
 const inA=new Set(plan?day.ex.map(e=>e.name+'|'+dn):A.ex.map(e=>e.name+'|'+(e.from||dn))),namen=new Set((plan?day.ex:A.ex).map(e=>e.name));
 const seen=new Set(),out=[];
 const add=(d,g)=>d.ex.forEach(e=>{const own=isOwn(e.name)&&!plan;
  if(own?inA.has(e.name+'|'+d.name):namen.has(e.name))return;
  const k=own?e.name+'|'+d.name:e.name;if(seen.has(k))return;seen.add(k);
  out.push({n:e.name,d:d.name,g,m:e.muscle||'',x:uebFind(e.name),sub:[e.muscle,own?'Gerät von '+d.name:'',e.sets.length+' Sätze'].filter(Boolean).join(', ')})});
 if(day&&!plan)add(day,'Fehlt in dieser Einheit');
 S.plan.days.forEach(d=>{if(d!==day)add(d,'Aus '+d.name)});
 const pl=new Set(S.plan.days.flatMap(d=>d.ex.map(e=>e.name))),old=new Map();
 S.sessions.forEach(s=>s.ex.forEach(e=>{if(!pl.has(e.name))old.set(e.name,s.date)}));
 [...old].sort((a,b)=>a[1]<b[1]?1:-1).forEach(([n,d])=>{if(!namen.has(n)){const x=uebFind(n);out.push({n,d:'',g:'Früher trainiert',m:x?x.m:'',x,sub:'zuletzt '+agoTxt(d)})}});
 return {out,namen};
}
function pickList(){
 const P=ui.pick,{out,namen}=pickOwn(),w=UEBN(P.q).split(' ').filter(Boolean);
 const pass=(t,m,g)=>w.every(k=>t.includes(k))&&(!P.g||mgOf(m)===P.g)&&(!P.eq||g===P.eq);
 const own=out.filter(x=>pass(UEBN(x.n+' '+x.sub+' '+(x.x?x.x.q:'')),x.m||x.n,x.x?x.x.g:''));
 const row=(n,d,sub,da)=>`<button class="row" data-pt="pick" data-n="${esc(n)}" data-d="${esc(d)}" ${da?'disabled':''}><span class="grow"><b>${esc(n)}</b><small>${esc(sub)}</small></span>${da?'<span class="mut">schon drin</span>':''}</button>`;
 let h='',g='';const kopf=t=>{if(t!==g){g=t;h+=`<h3 class="pkg">${esc(t)}</h3>`}};
 const eigen=P.tab==='own'?own:w.length?own:own.filter(x=>x.g==='Fehlt in dieser Einheit');
 eigen.forEach(x=>{kopf(P.tab==='own'||!w.length?x.g:'Deine Übungen');h+=row(x.n,x.d,x.sub)});
 let n=0;
 if(P.tab!=='own'){
  const mein=new Map();[...namen].forEach(k=>{const x=uebFind(k);if(x&&!mein.has(x))mein.set(x,{n:k,drin:1})});
  out.forEach(o=>{if(o.x&&!mein.has(o.x))mein.set(o.x,{n:o.n,d:o.d})});
  const zeig=new Set(eigen.map(x=>x.n));
  UEBGR.forEach(gr=>UEBDB.forEach(x=>{if(mgOf(x.m)!==gr||!pass(x.q+(mein.has(x)?' '+UEBN(mein.get(x).n):''),x.m,x.g))return;
   const o=mein.get(x);if(o&&zeig.has(o.n))return;n++;kopf(gr);
   h+=row(o?o.n:x.n,o?o.d||'':'',[x.m,UEBG[x.g],o?(UEBN(o.n)!==UEBN(x.n)?'auch: '+x.n:'kennst du schon'):''].filter(Boolean).join(' · '),o&&o.drin)}));
 }
 const f=String(P.q||'').trim();
 if(f&&!uebFind(f)&&!own.some(x=>UEBN(x.n)===UEBN(f))&&![...namen].some(x=>UEBN(x)===UEBN(f)))h+=`<button class="ghost" data-pt="pick" data-n="${esc(f)}" data-d="">„${esc(f)}“ als eigene Übung anlegen</button>`;
 return h||`<p class="empty">Nichts gefunden. ${P.g||P.eq?'Nimm einen Filter heraus oder gib':'Gib'} oben einen Namen ein, um eine eigene Übung anzulegen.</p>`;
}
function pickChips(){
 const P=ui.pick,c=(k,v,l)=>`<button class="chip ${P[k]===v?'on':''}" data-pt="pkf" data-k="${k}" data-v="${esc(v)}">${esc(l)}</button>`;
 return `<div class="grp" style="grid-template-columns:1fr 1fr"><button class="${P.tab!=='own'?'on':''}" data-pt="pktab" data-v="db">Datenbank</button><button class="${P.tab==='own'?'on':''}" data-pt="pktab" data-v="own">Meine Übungen</button></div>
  <div class="pkc">${UEBGR.map(g=>c('g',g,g)).join('')}</div><div class="pkc">${Object.entries(UEBG).map(([k,l])=>c('eq',k,l)).join('')}</div>`;
}
function pickPaint(){
 const c=$('#pkf'),y=[...c.querySelectorAll('.pkc')].map(x=>x.scrollLeft);c.innerHTML=pickChips();
 c.querySelectorAll('.pkc').forEach((x,i)=>{x.scrollLeft=y[i]||0});$('#pkl').innerHTML=pickList();
}
function pickSheet(mode,i){
 const alt=mode==='swap'?S.active.ex[i]:mode==='name'?ui.edit.e:null,di=mode==='name'?ui.edit.di:i;
 ui.pick={mode,ei:i,di,tab:'db',g:'',eq:'',q:''};
 if(alt){const g=mgOf(alt.muscle||(uebFind(alt.name)||{}).m||'');if(UEBGR.includes(g))ui.pick.g=g}
 const t={add:'Übung hinzufügen',swap:'Übung tauschen',plan:'Übung in den Plan',name:'Andere Übung wählen'}[mode];
 openSheet(`<div class="sh-h"><h2>${t}</h2><button class="ib" ${mode==='name'?'data-pt="pkback"':'data-a="close"'} aria-label="Schließen">✕</button></div>
  ${alt&&alt.name?`<p class="mut" style="margin-top:0">Statt ${esc(alt.name)}</p>`:''}
  <input class="txt" id="pkq" type="search" placeholder="Suchen, z. B. Rudern oder leg press" autocomplete="off"><div id="pkf"></div><div id="pkl"></div>`);
 pickPaint();
 const on=$('#pkf .chip.on');if(on)on.parentElement.scrollLeft=on.offsetLeft-on.parentElement.offsetLeft-12;
}
function pickDo(n,day){
 const P=ui.pick,A=S.active,db=uebFind(n);
 if(P.mode==='plan'||P.mode==='name'){
  const pe=day?planExIn(day,n):planEx(n),v=pe?JSON.parse(JSON.stringify(pe)):db?uebNeu(db):null;
  if(P.mode==='name'){ui.edit.e.name=n;if(v)ui.edit.e.muscle=v.muscle;return openSheet(edHtml())}
  openEditor(P.di,null);const e=ui.edit.e;e.name=n;
  if(v){delete v.id;delete v.gear;v.setup=pe&&!isOwn(n)?v.setup:'';Object.assign(e,v,{name:n})}
  return openSheet(edHtml());
 }
 if(!A)return;
 const src=day||A.day,pe=planEx(n,src);
 if(P.mode==='swap'){swapEx(P.ei,n,src);if(!pe&&db)A.ex[P.ei].muscle=db.m;save();closeSheet();return toast('Getauscht gegen '+n)}
 const e=mkEx(pe||(db?{...uebNeu(db),name:n}:{name:n,muscle:'',setup:'',rest:90,inc:null,sets:[{min:8,max:12,rir:'1'},{min:8,max:12,rir:'1'}]}),src,A.mode);if(src!==A.day)e.from=src;
 A.ex.push(e);save();closeSheet();toast(n+' hinzugefügt');
}
document.addEventListener('click',e=>{
 if(!S)return;const t=e.target.closest('[data-pt]');if(!t)return;
 if(t.dataset.pt==='pick')return pickDo(t.dataset.n,t.dataset.d);
 if(t.dataset.pt==='pkf'){const P=ui.pick,k=t.dataset.k;P[k]=P[k]===t.dataset.v?'':t.dataset.v;return pickPaint()}
 if(t.dataset.pt==='pktab'){ui.pick.tab=t.dataset.v;return pickPaint()}
 if(t.dataset.pt==='pkname')return pickSheet('name',ui.edit.ei);
 if(t.dataset.pt==='sug')return sugTake(t.dataset.n);
 if(t.dataset.pt==='pkback')return openSheet(edHtml());
 if(t.dataset.pt==='grp'){const G=NAV[t.dataset.k].find(g=>g.k===t.dataset.v);
  if(G&&!G.s.some(x=>x[0]===ui[t.dataset.k]))ui[t.dataset.k]=(ui.navLast||{})[t.dataset.k+G.k]||G.s[0][0];render();scrollTo(0,0)}
});
document.addEventListener('input',e=>{if(e.target.id==='pkq'){ui.pick.q=e.target.value;$('#pkl').innerHTML=pickList()}});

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
