/* ---------- Woche auf einen Blick ---------- */
function planSpecMap(){
 const m={};
 S.plan.days.forEach(d=>d.ex.forEach(e=>{m[d.name+'|'+e.name]=e}));
 return m;
}
function rangeStats(list){
 const m=planSpecMap();let hit=0,tot=0,sets=0;
 list.forEach(s=>(s.ex||[]).forEach(e=>{
  const pe=m[xDay(s,e)+'|'+e.name],sp=pe&&pe.sets;
  (e.sets||[]).forEach((t,i)=>{
   sets++;
   if(!sp)return;
   const k=sp[i]||sp[sp.length-1],r=num(t.r);
   if(r==null)return;
   tot++;if(r>=k.min&&r<=k.max)hit++;
  });
 }));
 return {sets:sets,hit:hit,tot:tot,quote:tot?Math.round(100*hit/tot):null};
}
function weekStrip(){
 const c=S.cycle;
 const rot=[...new Set(S.plan.rotation.filter(x=>x!=='Off'&&S.plan.days.some(d=>d.name===x)))];
 if(!rot.length)return '';
 const wk=S.sessions.filter(s=>s.cycle===c.n&&s.week===c.week);
 const done=new Set(wk.map(s=>s.day));
 const nx=nextDay(),st=rangeStats(wk);
 const ls=S.sessions.length?S.sessions[S.sessions.length-1].date:null;
 const spät=ls&&daysBetween(ls,todayStr())>=4;
 return `<section class="sec" style="margin-top:14px"><div class="sec-h">
  <h3>Woche ${c.week} von ${c.len}</h3>
  <span class="mut">Zyklus ${c.n}${weekMode(c)==='deload'?', Deload-Woche':(weekMode(c)==='intro'?', Intro-Woche':'')}</span></div>
 <button class="row" data-a="tab" data-t="training" style="border-top:0;padding:0 0 10px">
  ${dot(dayColor(nx),'lg')}<span class="grow"><b>Nächste Einheit ${esc(nx||'')}</b>
  <small>${(S.plan.days.find(d=>d.name===nx)||{ex:[]}).ex.length} Übungen${ls?`, zuletzt ${agoTxt(ls)}`:''}</small></span>
  <span class="mut">Start</span></button>
 <div class="card"><div class="wkmeta">
   <span>Einheiten<b>${wk.length} / ${rot.length}</b></span>
   <span>Sätze<b>${st.sets}</b></span>
   <span>im Ziel<b class="${st.quote!=null&&st.quote<60?'warn':''}">${st.quote!=null?st.quote+' %':'–'}</b></span>
   <span>letzte<b class="${spät?'warn':''}">${ls?agoTxt(ls):'–'}</b></span>
  </div></div></section>`;
}

/* ---------- Volumen je Muskelgruppe ---------- */
const MGRP=[['Brust',/brust/i],['Unterarm',/unterarm/i],['Nacken',/nacken|hals /i],['Rücken',/lat|trapez|rücken|row/i],['Schulter',/schulter|delt/i],
 ['Bizeps',/bizeps|brachial/i],['Trizeps',/trizeps/i],['Quadrizeps',/quad/i],
 ['Hamstring',/hamstring|beuger/i],['Gesäß',/glute|gesäß|hip/i],['Wade',/wade|calf/i],
 ['Bauch',/bauch|abs|core/i],['Add/Abd',/adduktor|abduktor/i]];
function mgOf(m){for(const g of MGRP)if(g[1].test(m||''))return g[0];return 'Sonstige'}
function planVolume(){
 const v={};
 S.plan.days.forEach(d=>d.ex.forEach(e=>{
  const g=mgOf(e.muscle);v[g]=(v[g]||0)+e.sets.length;
 }));
 return v;
}
function weekKeys(n){
 const seen=[];
 for(let i=S.sessions.length-1;i>=0;i--){
  const s=S.sessions[i],k=s.cycle+'|'+s.week;
  if(!seen.includes(k))seen.push(k);
  if(seen.length>=n)break;
 }
 return seen.reverse();
}
function loggedVolume(key){
 const m=planSpecMap(),v={};
 S.sessions.filter(s=>s.cycle+'|'+s.week===key).forEach(s=>(s.ex||[]).forEach(e=>{
  const pe=m[xDay(s,e)+'|'+e.name];
  const g=mgOf(pe?pe.muscle:(uebFind(e.name)||{}).m||e.name);
  v[g]=(v[g]||0)+(e.sets||[]).length;
 }));
 return v;
}
function pVolumen(){
 const plan=planVolume(),keys=weekKeys(4);
 if(!Object.keys(plan).length)return '<p class="empty">Der Plan hat noch keine Übungen.</p>';
 const cols=keys.map(k=>({k:k,v:loggedVolume(k),lbl:'Z'+k.split('|')[0]+' W'+k.split('|')[1]}));
 const groups=Object.keys(plan).sort((a,b)=>plan[b]-plan[a]);
 const maxv=Math.max(...groups.map(g=>plan[g]));
 const letzte=cols.length?cols[cols.length-1].v:{};
 let h=`<p class="hint" style="margin-top:0">Sätze je Muskelgruppe. Der Plan ist eine volle Rotation über ${S.plan.rotation.length} Tage,
  die Spalten sind deine tatsächlich geloggten Wochen.</p>
 <div class="card"><table class="t"><thead><tr><th>Muskel</th><th>Plan</th>${cols.map(c=>`<th>${c.lbl}</th>`).join('')}</tr></thead><tbody>`;
 groups.forEach(g=>{
  const pv=plan[g],lv=letzte[g]||0;
  const cls=lv===0?'lo':(lv>pv*1.15?'hi':'');
  h+=`<tr><td>${esc(g)}<div class="vbar"><i class="${cls}" style="width:${Math.round(100*pv/maxv)}%"></i></div></td>
   <td><b>${pv}</b></td>${cols.map(c=>`<td class="${(c.v[g]||0)===0?'hi':''}">${c.v[g]||0}</td>`).join('')}</tr>`;
 });
 const sumP=groups.reduce((n,g)=>n+plan[g],0);
 h+=`<tr><td><b>Summe</b></td><td><b>${sumP}</b></td>${cols.map(c=>
  `<td><b>${Object.values(c.v).reduce((n,x)=>n+x,0)}</b></td>`).join('')}</tr></tbody></table></div>`;
 const st=rangeStats(S.sessions.filter(s=>cols.length&&s.cycle+'|'+s.week===cols[cols.length-1].k));
 h+=`<section class="sec"><h3>Qualität der letzten Woche</h3><div class="card"><div class="kv">
  <div><small>Sätze im Zielbereich</small><b>${st.quote!=null?st.quote+' %':'–'}</b></div>
  <div><small>Sätze gesamt</small><b>${st.sets}</b></div></div>
  <p class="hint">Volumen zählt nur, wenn die Sätze im vorgegebenen Wiederholungsbereich liegen.
   Sätze weit darunter kosten Erholung, ohne den Reiz zu liefern, für den sie geplant sind.</p></div></section>`;
 return h;
}
