/* ---------- Kalorienvorgabe ----------
   Der Verbrauch kommt aus deinen eigenen Zahlen: mittlere Zufuhr im Zeitraum
   gegen die Veränderung des 7-Tage-Gewichts, 7700 kcal je Kilogramm. */
const GOALS=[['-0.50','scharfe Diät'],['-0.35','Diät'],['-0.20','sanfte Diät'],
 ['0','Erhalt'],['0.15','langsamer Aufbau'],['0.30','Aufbau']];
function tdeeWin(win){
 const to=todayStr(),from=addDays(to,-(win-1));
 const wr=rolling(series('w'),7).filter(p=>p[0]>=from);
 const kc=series('kcal').filter(p=>p[0]>=from);
 if(wr.length<6||kc.length<5)return null;
 const n=daysBetween(wr[0][0],wr[wr.length-1][0]);
 if(n<7)return null;
 const dw=wr[wr.length-1][1]-wr[0][1],mean=avg(kc.map(x=>x[1]));
 return {win:win,n:n,logged:kc.length,mean:mean,rate:dw/n*7,
         tdee:mean-dw*7700/n,w:wr[wr.length-1][1]};
}
function targetFrom(rate,tdee,w){
 const kcal=Math.round((tdee+rate*7700/7)/10)*10;
 const p=Math.round(w*(S.settings.gP||2.2)),f=Math.round(w*(S.settings.gF||0.8));
 return {kcal:kcal,p:p,f:f,c:Math.max(0,Math.round((kcal-p*4-f*9)/4)),rate:rate};
}
function pVorgabe(){
 const wins=[14,28,56].map(tdeeWin).filter(Boolean);
 if(!wins.length)return `<p class="empty">Dafür braucht es mindestens zwei Wochen mit Gewicht und Kalorien an denselben Tagen. Trag im Tageslog beides ein, dann rechnet die App deinen Verbrauch selbst aus.</p>`;
 if(!ui.basis||!wins.some(x=>x.win===+ui.basis))ui.basis=String((wins.find(x=>x.win===28)||wins[wins.length-1]).win);
 const cur=wins.find(x=>x.win===+ui.basis)||wins[0],w=cur.w;
 if(!ui.goal)ui.goal=String((S.settings.target&&S.settings.target.rate)??'-0.35');
 const t=targetFrom(parseFloat(ui.goal),cur.tdee,w),saved=S.settings.target;
 const drift=wins.length>1?cur.tdee-wins[wins.length-1].tdee:null;
 let h=`<div class="card"><div class="kv">
   <div><small>Verbrauch, ${cur.win} Tage</small><b>${fmt(cur.tdee,0)} kcal</b></div>
   <div><small>Gewicht Ø 7 Tage</small><b>${fmt(w,1)} kg</b></div></div>
  <table class="t mt8"><thead><tr><th>Basis</th><th>Zufuhr</th><th>Gewicht</th><th>Verbrauch</th></tr></thead><tbody>
  ${wins.map(x=>`<tr${x.win===cur.win?' class="hi"':''}><td><button class="link" style="padding:0" data-pa="basis" data-v="${x.win}">${x.win} Tage</button><small>${x.logged} Tage erfasst</small></td>
    <td>${fmt(x.mean,0)}</td><td>${sg(x.rate,2)}<small>kg/Wo</small></td><td><b>${fmt(x.tdee,0)}</b></td></tr>`).join('')}
  </tbody></table>
  <p class="hint">Tippe einen Zeitraum an, um ihn als Basis zu nehmen. Vierzehn Tage reagieren schnell, schwanken aber stark, acht Wochen sind träge. Achtundzwanzig Tage sind der ruhigste Kompromiss.</p>
  ${drift!=null&&Math.abs(drift)>120?`<p class="hint">${drift<0?'Dein Verbrauch liegt rund '+fmt(-drift,0)+' kcal unter dem Wert von vor acht Wochen. Nach langer Diät ist das zu erwarten, teils weniger Körpermasse, teils Anpassung. Rechne nicht mit dem alten Wert weiter.':'Dein Verbrauch ist gegenüber vor acht Wochen um rund '+fmt(drift,0)+' kcal gestiegen.'}</p>`:''}</div>
  <section class="sec"><h3>Ziel</h3><div class="chips">${GOALS.map(([v,l])=>
   `<button class="chip ${ui.goal===v?'on':''}" data-pa="goal" data-v="${v}">${l}<i style="font-style:normal;opacity:.6"> ${v==='0'?'±0':sg(parseFloat(v),2)}</i></button>`).join('')}</div>
  <div class="card mt8"><div class="kv">
    <div><small>Vorgabe</small><b>${t.kcal} kcal</b></div>
    <div><small>Erwartet</small><b>${t.rate==0?'±0':sg(t.rate,2)} kg/Wo</b></div></div>
   <div class="trend"><div><small>Protein</small><b>${t.p}</b><em>g · ${fmt(S.settings.gP||2.2,1)} g/kg</em></div>
    <div><small>Fett</small><b>${t.f}</b><em>g · ${fmt(S.settings.gF||0.8,1)} g/kg</em></div>
    <div><small>Carbs</small><b>${t.c}</b><em>g</em></div></div>
   <div class="grid2 mt8">
    <label class="fld"><span>Protein g/kg</span><div class="in"><input type="number" step="0.1" inputmode="decimal" data-gset="gP" value="${S.settings.gP||2.2}"></div></label>
    <label class="fld"><span>Fett g/kg</span><div class="in"><input type="number" step="0.1" inputmode="decimal" data-gset="gF" value="${S.settings.gF||0.8}"></div></label></div>
   <button class="primary" data-pa="settarget" data-v="${ui.goal}">Als Vorgabe übernehmen</button>
   ${saved&&saved.kcal?`<p class="hint">Aktive Vorgabe: ${saved.kcal} kcal, ${saved.p} P / ${saved.f} F / ${saved.c} C, gesetzt am ${fD(saved.setAt)}.
     ${saved.basis?'Basis war ein Verbrauch von '+fmt(saved.basis,0)+' kcal über '+(saved.win||28)+' Tage.':''}</p>`:'<p class="hint">Noch keine Vorgabe gesetzt.</p>'}</div></section>
  <section class="sec"><h3>Wie das gerechnet wird</h3><div class="card">
   <p class="hint" style="margin-top:0">Verbrauch gleich mittlere Zufuhr im Zeitraum, verrechnet mit der Veränderung deines 7-Tage-Gewichts, ein Kilogramm entspricht 7700 kcal.
    Das misst deinen echten Verbrauch samt Schritten und Cardio, braucht aber ehrlich erfasste Tage. Lücken verzerren das Ergebnis.
    Fällt das Gewicht über zwei Wochen nicht wie erwartet, stell die Vorgabe nach, statt der Rechnung zu glauben.</p></div></section>`;
 return h;
}

/* die Wolke läuft nach dem ersten Zeichnen, damit nie ein leerer Bildschirm stehen bleibt */
function syncLater(hadLocal){
 if(typeof claude==='undefined'||!claude.use){CLOUD='lokal';return}
 (async()=>{
  await cloudInit();
  if(!ADB){CLOUD='blockiert';return render()}
  const r=await withTimeout(cloudPull(),15000);
  if(r===null){CLOUDMSG='Abfrage ohne Antwort'}
  else if(!r.st){CLOUDMSG='Speicher ist leer'}
  if(r&&r.st&&(!hadLocal||(r.ts||0)>(S._ts||0))){
   S=migrate(r.st);[ankMigrate,mrMigrate,gearFix,ownMigrate].forEach(f=>{try{f()}catch(e){}});DB.set('state',S);CLOUD='an';
   if(S.active&&!hadLocal)ui.tab='training';
   phHydrate();render();if(S.active)wake();
  }else if(r===null&&!hadLocal){CLOUD='blockiert';render()}
  else{CLOUD='an';if(hadLocal)cloudPush();else{DB.set('state',S);cloudPush()}render()}
 })().catch(e=>{CLOUD='blockiert';CLOUDMSG=(e&&(e.code||e.message))||'unbekannter Fehler';render()});
}

/* sagt es, wenn der Speicher nicht erreichbar war */
const _vHeute=vHeute;
vHeute=function(){
 let b='';
 if(CLOUD==='laden'&&!Object.keys(S.days).length)
  b=`<div class="banner"><div><b>Daten werden geladen</b>
   <span>Einen Moment, die App holt deinen Stand aus dem Speicher.</span></div></div>`;
 else if(CLOUD==='blockiert'&&!Object.keys(S.days).length)
  b=`<div class="banner"><div><b>Gespeicherte Daten nicht geladen</b>
   <span>Grund: ${esc(CLOUDMSG||'unbekannt')}, nach ${CLOUDTRY} Versuchen.
   Tipp auf Erneut, oder spiel dein Backup ein.</span></div>
   <button data-pa="retry">Erneut</button></div>
   <button class="ghost" data-pa="toimp">Backup einspielen</button>`;
 else if(CLOUD==='blockiert')
  b=`<div class="banner"><div><b>Nur auf diesem Gerät</b>
   <span>Der Speicher ist gerade nicht erreichbar, Änderungen bleiben lokal und gleichen sich später ab.</span></div></div>`;
 return b+_vHeute.apply(null,arguments);
};

/* Vorgabe unter dem Tageslog anzeigen */
const _macroMsg=macroMsg;
macroMsg=function(r){
 const base=_macroMsg(r),t=S.settings.target;
 if(!t||!t.kcal)return base;
 const k=num(r.kcal);
 let line;
 if(k==null)line=`Vorgabe ${t.kcal} kcal · ${t.p} P / ${t.f} F / ${t.c} C`;
 else{const d=Math.round(k-t.kcal);
  line=`Vorgabe ${t.kcal} kcal, heute ${d===0?'genau getroffen':sg(d,0)+' kcal'}`}
 return `<span class="mut">${line}</span>`+(base?'<br>'+base:'');
};
