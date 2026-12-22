/* ---------- Health: Knöchel ---------- */
function hKnoechel(){
 ankMigrate();
 let h='';
 const wl=[];for(let i=0;i<14;i++){const d=addDays(todayStr(),-i),w=ankWarn(d);if(w.length)wl.push([d,w])}
 if(wl.length)h+=ankWarnBox(wl[0][1],wl[0][0])+(wl.length>1?`<p class="hint" style="margin-top:0">In den letzten 14 Tagen an ${wl.length} Tagen ein Warnhinweis.</p>`:'');
 const all=series('ankle'),wk={};
 all.forEach(([d,v])=>{const m=monday(d);(wk[m]=wk[m]||[]).push(v)});
 const c=cutoff(),wpts=Object.keys(wk).sort().map(m=>[addDays(m,3),avg(wk[m])]).filter(p=>p[0]>=c);
 h+=`<section class="sec" style="margin-top:6px"><h3>Skala im Wochenschnitt</h3>${ranges()}<div class="card">
  ${chartSVG([{pts:wpts,color:C.chalk,dots:true,r:3.4,op:1,w:2.2}],Object.assign({label:'Knöchel-Skala im Wochenschnitt',ov:doseOv(),
   empty:'Für den Wochenschnitt braucht es Einträge aus mindestens zwei Wochen.'},ANKY))}${ovHint('ankle')}</div>`;
 const W=[];for(let i=0;i<8;i++)W.push(addDays(monday(todayStr()),-7*i));
 const rows=W.map(m=>{const ds=daysIn(m,addDays(m,6)),v=ds.map(ankVal).filter(x=>x!=null);
  const am=ds.filter(d=>num((S.days[d]||{}).ankleAM)===1).length,s3=v.filter(x=>x===3).length;
  const mu=ds.map(d=>num((S.days[d]||{}).medug)).filter(x=>x!=null);
  return {m,n:v.length,a:avg(v),s3,am,mu:mu.length?avg(mu):null}}).filter(r=>r.n||r.am);
 if(rows.length)h+=`<div class="card mt8"><table class="t"><thead><tr><th>KW</th><th>Ø Skala</th><th>Stufe 3</th><th>morgens dick</th><th>Ø Dosis</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td>${isoWeek(r.m)}<small>${fDs(r.m)}</small></td><td>${fmt(r.a,1)}<small>${r.n} Tage</small></td>
   <td class="${r.s3?'ref-hart-hi':''}">${r.s3}</td><td class="${r.am?'ref-hart-hi':''}">${r.am}</td><td>${r.mu!=null?fmtUg(r.mu):'–'}</td></tr>`).join('')}</tbody></table></div>`;
 h+='</section>';
 /* Umfang */
 const kd=ui.kdate||todayStr(),me=S.measures.find(x=>x.date===kd),gv=f=>me&&me.vals[f]!=null?dv(me.vals[f]):'';
 const both=S.measures.filter(x=>x.vals[ANKF[0]]!=null&&x.vals[ANKF[1]]!=null).map(x=>({d:x.date,m:num(x.vals[ANKF[0]]),a:num(x.vals[ANKF[1]])}));
 const lastB=last(both);
 h+=`<section class="sec"><h3>Knöchelumfang rechts</h3><div class="card">
  <label class="lbl">Datum<input class="txt" type="date" data-ka="date" value="${kd}"></label>
  <div class="grid2 mt8"><label class="fld"><span>Morgens</span><div class="in"><input data-ka="${esc(ANKF[0])}" inputmode="decimal" autocomplete="off" value="${gv(ANKF[0])}"><i>cm</i></div></label>
   <label class="fld"><span>Abends</span><div class="in"><input data-ka="${esc(ANKF[1])}" inputmode="decimal" autocomplete="off" value="${gv(ANKF[1])}"><i>cm</i></div></label></div>
  <p class="hint">Schmalste Stelle über dem Knöchel, jedes Mal dieselbe Stelle, Maßband ohne Zug. Fester Termin ist das volle Maßband alle 4 Wochen, morgens direkt nach dem Aufstehen und abends vor dem Schlafen. Zwischendurch kannst du jederzeit messen.</p>
  ${lastB?`<div class="trend"><div><small>Abends − morgens</small><b>${sg(lastB.a-lastB.m,1)}</b><em>cm am ${fDs(lastB.d)}</em></div>
   <div><small>Morgens</small><b>${fmt(lastB.m,1)}</b><em>cm</em></div><div><small>Abends</small><b>${fmt(lastB.a,1)}</b><em>cm</em></div></div>`:''}
  ${both.length>1?chartSVG([{pts:both.map(x=>[x.d,x.a-x.m]),color:C.blue,dots:true,r:3.2,op:1,w:2.2}],{label:'Differenz abends minus morgens',h:160})
   +'<p class="hint">Differenz abends minus morgens in cm. Steigt sie über Wochen, sammelt sich tagsüber mehr Wasser in den Beinen.</p>'
   :'<p class="hint">Der Verlauf der Differenz erscheint ab zwei Tagen mit beiden Werten.</p>'}
  ${both.length?`<table class="t mt8"><thead><tr><th>Datum</th><th>morgens</th><th>abends</th><th>Differenz</th></tr></thead><tbody>
   ${both.slice(-8).reverse().map(x=>`<tr><td>${fD(x.d)}</td><td>${fmt(x.m,1)}</td><td>${fmt(x.a,1)}</td><td>${sg(x.a-x.m,1)}</td></tr>`).join('')}</tbody></table>`:''}
 </div></section>`;
 /* Fotos */
 const kp=(S.photos||[]).filter(p=>/^Knöchel/.test(p.pose)).length;
 h+=`<section class="sec"><h3>Fotos</h3><div class="card"><p class="mut" style="margin-top:0">Alle 2 Wochen samstags morgens: Körper vorne, seitlich und hinten, dazu beide Knöchel von der Seite. Nüchtern, gleiches Licht, gleicher Ort, gleicher Abstand.${kp?` Bisher ${kp} Knöchelfotos.`:''}</p>
  <button class="primary" data-pm="phk" data-v="Knöchel links seitlich">Knöchelfotos hinzufügen</button>
  ${kp?'<button class="ghost" data-pm="phv" data-v="Knöchel links seitlich">Vergleich ansehen</button>':''}</div></section>`;
 return h;
}

/* ---------- Health: Medikamente ---------- */
function hMed(){
 const V=medVers();
 if(!V.length)return `<p class="empty">Noch kein Medikamentenplan. Leg ihn hier oder in den Einstellungen an. Danach kannst du jeden Tag im Tageslog abhaken.</p><button class="ghost" data-pm="medplan">Plan anlegen</button>`;
 const cur=medPlanFor(todayStr())||last(V),t=todayStr(),now=hmMin(nowHM());
 let pl=0,ok=0,sk=0,dev=0;
 for(let i=0;i<14;i++){const d=addDays(t,-i),L=medLog(d);
  medRows(d).forEach(o=>{if(i===0&&(hmMin(o.x.t)??0)>now)return;pl++;const e=L[o.x.id];if(!e)return;if(e.s==='ok'){ok++;if(medDev(e,o))dev++}else sk++})}
 let h=`<section class="sec" style="margin-top:6px"><h3>Aktueller Plan</h3><div class="card">${medPlanTxt(cur)}<button class="ghost" data-pm="medplan">Plan ändern</button></div></section>`;
 h+=`<section class="sec"><h3>Letzte 14 Tage</h3><div class="trend" style="margin-top:0"><div><small>Abgehakt</small><b>${ok}</b><em>von ${pl} fälligen</em></div>
  <div><small>Ausgelassen</small><b>${sk}</b><em>Einnahmen</em></div><div><small>Abweichend</small><b>${dev}</b><em>Zeit, Menge, Art, Notiz</em></div></div></section>`;
 h+=`<section class="sec"><h3>Dosis über Ruhepuls, Temperatur und Knöchel</h3>${ranges()}`;
 const L=S.settings.labels,c=cutoff();
 [['hr1',L[2],{}],['t1',L[0],{}],['ankle','Knöchel-Skala',ANKY]].forEach(([k,l,o])=>{
  const all=series(k).filter(p=>p[0]>=c),ro=rolling(series(k)).filter(p=>p[0]>=c);
  h+=`<div class="card mt8"><b class="chl">${esc(l)}</b>${chartSVG([{pts:all,color:C.mut,dots:true,line:false},{pts:ro,color:C.chalk,w:2.2}],
   Object.assign({label:l,ov:doseOv(),h:170,empty:'Noch zu wenig Werte im Zeitraum.'},o))}</div>`});
 h+=`<p class="hint"><span class="ovk"></span> Orange gestrichelt: Gesamtdosis laut Plan, orange Punkte: abgehakte Tagessumme, beides in µg auf der rechten Achse. Weiße Linie: 7-Tage-Schnitt, graue Punkte: Tageswerte.</p></section>`;
 const lg=Object.keys(S.days).filter(d=>S.days[d].med).sort().slice(-10).reverse();
 if(lg.length)h+=`<section class="sec"><h3>Tagessummen</h3><div class="card list">${lg.map(d=>{const Lg=medLog(d),rows=medRows(d);
  const okN=rows.filter(o=>(Lg[o.x.id]||{}).s==='ok').length,skN=rows.filter(o=>(Lg[o.x.id]||{}).s==='skip').length;
  return `<button class="row" data-pa="dgo" data-v="${d}"><span class="grow"><b>${fD(d)}</b><small>${okN} von ${rows.length} genommen${skN?`, ${skN} ausgelassen`:''}</small></span><span class="mut">${fmtUg(num(S.days[d].medug))}</span></button>`}).join('')}</div></section>`;
 return h;
}

/* ---------- Fotos im Backup ---------- */
function blobToData(b){return new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>res(null);fr.readAsDataURL(b)})}
async function dataToBlob(u){const r=await fetch(u);return r.blob()}
async function phExport(){
 const out={};let n=0;
 for(const p of (S.photos||[])){
  try{let b=null;
   if(p.blobKey)b=await DB.get(p.blobKey);
   if(!b&&p.asset){const r=await fetch(phUrl(p));if(r.ok)b=await r.blob()}
   if(b){const u=await blobToData(b);if(u){out[p.id]=u;n++}}
  }catch(e){}
 }
 return n?out:null;
}
async function phImport(){
 const P=ui.pendingPhotos;ui.pendingPhotos=null;if(!P)return 0;let n=0;
 for(const p of (S.photos||[])){
  const u=P[p.id];if(!u)continue;
  try{
   const b=await dataToBlob(u);
   if(AS){if(!p.asset){const r=await AS.upload(b);p.asset=r.id;delete p.blobKey;n++}}
   else{const k='photo-'+p.id,have=await DB.get(k);if(!have){await DB.set(k,b);n++}p.blobKey=k;delete p.asset;PURL[p.id]=URL.createObjectURL(b)}
  }catch(e){}
 }
 phHydrate();return n;
}
function mergeExtra(src){
 const pid=new Set((S.photos||[]).map(p=>p.id));
 (src.photos||[]).forEach(p=>{if(!pid.has(p.id))S.photos.push(p)});
 S.photos.sort((a,b)=>a.date<b.date?-1:1);
 if(src.meds&&src.meds.v){if(!S.meds)S.meds={v:[]};const have=new Set(S.meds.v.map(v=>v.from));
  src.meds.v.forEach(v=>{if(!have.has(v.from))S.meds.v.push(v)});S.meds.v.sort((a,b)=>a.from<b.from?-1:1)}
}
function ankPhStats(A,B){
 const m=d=>S.measures.find(x=>x.date===d)||{vals:{}},ab=d=>num(m(d).vals[ANKF[1]]);
 const df=d=>{const x=num(m(d).vals[ANKF[0]]),y=ab(d);return x!=null&&y!=null?y-x:null};
 const pair=(a,b,k)=>a==null&&b==null?'–':`${a==null?'–':fmt(a,k)} → ${b==null?'–':fmt(b,k)}`;
 return `<div class="trend" style="margin-top:8px"><div><small>Skala</small><b class="pb">${pair(ankVal(A.date),ankVal(B.date),0)}</b><em>0 bis 3</em></div>
  <div><small>Umfang abends</small><b class="pb">${pair(ab(A.date),ab(B.date),1)}</b><em>cm</em></div>
  <div><small>Abends − morgens</small><b class="pb">${pair(df(A.date),df(B.date),1)}</b><em>cm</em></div></div>`;
}

/* ---------- Eingaben ---------- */
document.addEventListener('click',e=>{
 if(!S)return;const t=e.target.closest('[data-pm]');if(!t)return;
 const a=t.dataset.pm,v=t.dataset.v,d=ui.date||todayStr();
 if(a==='close'){ui.medEd=null;return closeSheet()}
 if(a==='ankam'){const r=dayRec(d),x=+v;if(num(r.ankleAM)===x)delete r.ankleAM;else r.ankleAM=x;if(!Object.keys(r).length)delete S.days[d];save();return render()}
 if(a==='ank'){const r=dayRec(d),x=+v;if(num(r.ankle)===x)delete r.ankle;else r.ankle=x;if(!Object.keys(r).length)delete S.days[d];save();return render()}
 if(a==='mtog'){const r=dayRec(d),L=r.med||(r.med={}),o=medRows(d).find(o=>o.x.id===v);if(!o)return;
  if(L[v]&&L[v].s==='ok')delete L[v];else L[v]={s:'ok',t:d===todayStr()?nowHM():o.x.t};
  medRecalc(d);save();return render()}
 if(a==='mall'){const r=dayRec(d),L=r.med||(r.med={});medRows(d).forEach(o=>{if(!L[o.x.id])L[o.x.id]={s:'ok',t:o.x.t}});
  medRecalc(d);save();render();return toast('Alle Einnahmen wie geplant abgehakt')}
 if(a==='mdet')return medDetSheet(d,v);
 if(a==='msave'||a==='mskip'){const M=ui.mdet;if(!M)return;const o=medRows(M.d).find(o=>o.x.id===M.id);if(!o)return;
  const r=dayRec(M.d),L=r.med||(r.med={}),note=($('#mdn')||{}).value||'';let en;
  if(a==='msave'){const amt=$('#mda').value,route=$('#mdr').value,tt=$('#mdt').value||o.x.t;
   en={s:'ok',t:tt};if(amt!==o.x.amt)en.amt=amt;if(route!==(o.it.route||''))en.route=route}
  else en={s:'skip'};
  if(note.trim())en.note=note.trim();
  L[M.id]=en;medRecalc(M.d);ui.mdet=null;save();return closeSheet()}
 if(a==='mclr'){const M=ui.mdet;if(!M)return;const r=dayRec(M.d);if(r.med)delete r.med[M.id];medRecalc(M.d);ui.mdet=null;save();return closeSheet()}
 if(a==='mjump'){const el=document.getElementById('medsec');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(a==='medplan'){medEdNew();return openSheet(medEdHtml())}
 if(a==='mxad'){const it=ui.medEd.items[+v];const lt=last(it.doses);it.doses.push({id:uid(),t:lt?lt.t:'08:00',amt:lt?lt.amt:'1'});return medEdRender()}
 if(a==='mxdd'){const [i,j]=v.split('.').map(Number);ui.medEd.items[i].doses.splice(j,1);return medEdRender()}
 if(a==='mxai'){ui.medEd.items.push({id:uid(),name:'',str:null,unit:'',form:'Kapsel',route:'geschluckt',doses:[{id:uid(),t:'08:00',amt:'1'}]});return medEdRender()}
 if(a==='mxdi'){ui.medEd.items.splice(+v,1);return medEdRender()}
 if(a==='mxtxt'){const it=medParse(ui.medEd.txt);if(!it.length)return toast('Keine Zeile erkannt');ui.medEd.items=it;ui.medEd.txt='';medEdRender();return toast(it.length+(it.length>1?' Medikamente':' Medikament')+' übernommen')}
 if(a==='mxsave')return medEdSave();
 if(a==='mvdel'){askC('Diese Planversion löschen? Tage in ihrem Zeitraum fallen dann auf die Version davor zurück.').then(ok=>{if(!ok)return;
  S.meds.v=S.meds.v.filter(x=>x.id!==v);Object.keys(S.days).forEach(x=>{if(S.days[x].med)medRecalc(x)});save();render()});return}
 if(a==='bkph'){S.settings.bkPhotos=!S.settings.bkPhotos;save();return render()}
 if(a==='phk'){ui.ppose=v;ui.pdate=todayStr();return phSheet()}
 if(a==='phv'){ui.prog='fotos';ui.ppose=v;ui.pa=null;ui.pb=null;return go('progress')}
});
document.addEventListener('input',e=>{
 if(!S)return;const t=e.target,ds=t.dataset;if(!ds)return;
 if(ds.mx){medEdSet(ds.mx,t.value);return}
 if(ds.ka&&ds.ka!=='date'){const d=ui.kdate||todayStr();let m=S.measures.find(x=>x.date===d);
  const v=num(t.value);
  if(!m){if(v==null)return;m={date:d,vals:{}};S.measures.push(m);S.measures.sort((a,b)=>a.date.localeCompare(b.date))}
  if(v==null)delete m.vals[ds.ka];else m.vals[ds.ka]=v;
  if(!Object.keys(m.vals).length)S.measures=S.measures.filter(x=>x!==m);
  save();return}
});
document.addEventListener('change',e=>{
 if(!S)return;const t=e.target,ds=t.dataset;if(!ds)return;
 if(ds.mx){medEdSet(ds.mx,t.value);if(t.tagName==='SELECT')medEdRender();return}
 if(ds.ka==='date'){ui.kdate=t.value||todayStr();return render()}
});
