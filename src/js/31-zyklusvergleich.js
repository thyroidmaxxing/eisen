/* ---------- Zyklusvergleich ---------- */
function cycList(){
 const by={};
 S.sessions.forEach(s=>{if(s.cycle==null)return;(by[s.cycle]=by[s.cycle]||[]).push(s)});
 const spec=planSpecMap();
 return Object.keys(by).map(Number).sort((a,b)=>a-b).map(n=>{
  const ss=by[n].slice().sort((a,b)=>a.date<b.date?-1:1);
  let sets=0,ton=0,rs=0,rn=0,hit=0,rated=0;
  ss.forEach(s=>(s.ex||[]).forEach(e=>{
   const pe=spec[xDay(s,e)+'|'+e.name],sp=pe&&pe.sets;
   (e.sets||[]).forEach((t,i)=>{
    const w=num(t.w),r=num(t.r),ri=num(t.rir);
    sets++;
    if(w!=null&&r!=null)ton+=w*r;
    if(ri!=null){rs+=ri;rn++}
    if(sp&&r!=null){const k=sp[i]||last(sp);
     if(k&&k.min!=null){rated++;if(r>=k.min&&r<=k.max)hit++}}
   })}));
  const von=ss[0].date,bis=last(ss).date;
  const wa=avg(rng(von,0,6,'w')),wb=avg(rng(bis,0,6,'w'));
  return {n,von,bis,eh:ss.length,sets,ton,
   rir:rn?rs/rn:null,quote:rated?Math.round(100*hit/rated):null,
   wa,wb,dw:(wa!=null&&wb!=null)?wb-wa:null,
   tage:daysBetween(von,bis)+1,ss};
 });
}
function cycBest(ss){
 const o={};
 ss.forEach(s=>{if(s.mode==='deload')return;
  (s.ex||[]).forEach(e=>{const k=perfKey(s,e)+(e.gear?' ('+e.gear+')':'');
   (e.sets||[]).forEach(t=>{const r=num(t.r);
    if(r==null||r<1||r>12)return;
    const v=e1rm(t.w,t.r);
    if(v&&(o[k]==null||v>o[k]))o[k]=v})})});
 return o;
}
function pZyklus(){
 const L=cycList();
 if(L.length<1)return '<p class="empty">Noch keine Einheiten mit Zyklusnummer.</p>';
 const R=[...L].reverse();
 let h=`<div class="card"><table class="t"><thead><tr><th>Zyklus</th><th>Einheiten</th>
  <th>im Ziel</th><th>Tonnage</th><th>Gewicht</th></tr></thead><tbody>
  ${R.map(c=>`<tr><td>${c.n}<small>${fDs(c.von)} bis ${fDs(c.bis)}</small></td>
   <td>${c.eh}<small>${c.sets} Sätze</small></td>
   <td class="${c.quote!=null&&c.quote<50?'hi':''}">${c.quote!=null?c.quote+' %':'\u2013'}
    <small>RIR ${c.rir!=null?fmt(c.rir,1):'\u2013'}</small></td>
   <td>${fmt(c.ton/1000,1)}<small>t</small></td>
   <td>${c.dw!=null?sg(c.dw,1):'–'}<small>${c.wb!=null?fmt(c.wb,1)+' kg':''}</small></td></tr>`).join('')}
  </tbody></table></div>`;
 h+=`<p class="hint">Die Trefferquote misst gegen den Plan, wie er heute aussieht.
  Hast du seitdem Bereiche geändert, verschiebt das ältere Zyklen leicht.</p>`;
 if(L.length>=2){
  const b=L[L.length-1],a=L[L.length-2];
  const ba=cycBest(a.ss),bb=cycBest(b.ss);
  const keys=Object.keys(bb).filter(k=>ba[k]!=null)
   .sort((x,y)=>(bb[y]-ba[y])/ba[y]-(bb[x]-ba[x])/ba[x]);
  h+=`<section class="sec"><h3>Zyklus ${a.n} gegen ${b.n}</h3>`;
  h+=keys.length?`<div class="card"><table class="t"><thead><tr><th>Übung</th>
   <th>${a.n}</th><th>${b.n}</th><th>Δ</th></tr></thead><tbody>
   ${keys.map(k=>{const d=(bb[k]-ba[k])/ba[k]*100;
    return `<tr><td>${esc(k)}<small>bestes 1RM in kg</small></td>
    <td>${fmt(ba[k],1)}</td><td>${fmt(bb[k],1)}</td>
    <td class="${d<-2?'hi':''}">${sg(d,1)}<small>%</small></td></tr>`}).join('')}
   </tbody></table></div>
   <p class="hint">Geschätztes 1RM aus dem besten Satz mit 1 bis 12 Wiederholungen,
   darüber wird die Schätzung unbrauchbar. Deloadwochen bleiben draußen.
   Übungen mit eigener Geräteversion stehen getrennt, weil die Lasten nicht vergleichbar sind.</p>`
   :'<p class="empty">Keine Übung kommt in beiden Zyklen vor.</p>';
  h+=`</section>`;
 }
 return h;
}
