/* ---------- Blutdruck ----------
   Eingabe wie beim Puls: morgens offen im Tageslog, nachmittags in der Klappe.
   In den Tageswerten laufen systolisch und diastolisch in einem Diagramm.
   Einordnung nach ESC 2024 für Heimmessung, Schnitt über 7 Tage. */
function tagMetrics(){
 const out=[];
 metrics().forEach(x=>{
  if(x[0]==='bps1')out.push(['bp1','Blutdruck morgens','mmHg',0]);
  else if(x[0]==='bps2')out.push(['bp2','Blutdruck nachmittags','mmHg',0]);
  else if(x[0]!=='bpd1'&&x[0]!=='bpd2')out.push(x);
 });
 return out;
}
function bpClass(s,d){
 if(s==null||d==null)return null;
 if(s>=135||d>=85)return {s:'stop',t:'im Bereich Bluthochdruck für Heimmessung, ab 135/85.'};
 if(s>=120||d>=70)return {s:'achtung',t:'erhöht nach ESC 2024, also zwischen 120/70 und 135/85. Das ist noch kein Bluthochdruck.'};
 return {s:'gut',t:'nicht erhöht, unter 120/70.'};
}
function pBP(M,m){
 const k=m[0]==='bp1'?'1':'2',sF='bps'+k,dF='bpd'+k,c=cutoff();
 const sA=series(sF),dA=series(dF);
 const a=(f,n)=>avg(rng(todayStr(),0,n-1,f));
 const pair=n=>{const x=a(sF,n),y=a(dF,n);return x!=null&&y!=null?Math.round(x)+'/'+Math.round(y):'–'};
 const n7=rng(todayStr(),0,6,sF).length,cl=n7>=3?bpClass(a(sF,7),a(dF,7)):null;
 return `<select class="txt" data-sel="metric">${M.map(x=>`<option value="${x[0]}" ${x[0]===m[0]?'selected':''}>${esc(x[1])}</option>`).join('')}</select>
  <div class="mt8">${ranges()}</div><div class="card"><div class="kv">
  <div><small>Ø 7 Tage</small><b>${pair(7)}</b></div><div><small>Ø 30 Tage</small><b>${pair(30)}</b></div>
  <div><small>Ø 90 Tage</small><b>${pair(90)}</b></div></div>
  ${chartSVG([{pts:sA.filter(p=>p[0]>=c),color:C.chalk,dots:true,line:false,op:.4},
   {pts:rolling(sA).filter(p=>p[0]>=c),color:C.chalk,w:2.2},
   {pts:dA.filter(p=>p[0]>=c),color:C.blue,dots:true,line:false,op:.4},
   {pts:rolling(dA).filter(p=>p[0]>=c),color:C.blue,w:2.2}],
   {label:m[1],empty:'Für einen Verlauf braucht es mindestens zwei Messungen.'})}
  <div class="legend"><span>${dot(C.chalk)}systolisch</span><span>${dot(C.blue)}diastolisch</span></div>
  ${cl?`<p class="hint">${dot(RDOT[cl.s])} Dein Schnitt der letzten 7 Tage ist ${esc(cl.t)}</p>`
   :'<p class="hint">Für eine Einordnung braucht es Messungen an mindestens drei der letzten sieben Tage.</p>'}
  <p class="hint">Vergleichbar wird es so: sitzend nach fünf Minuten Ruhe, Arm auf Herzhöhe, vor Kaffee und Training.
  Zweimal im Abstand von einer Minute messen und den Schnitt eintragen. Punkte sind Tageswerte, die Linien der 7-Tage-Schnitt.</p></div>`;
}
