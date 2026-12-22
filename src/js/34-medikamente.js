/* ---------- Medikamente ---------- */
const AMTS=['1/12','1/8','1/6','1/4','1/2','1','2','3'];
const ROUTES=['sublingual','geschluckt'];
const FORMS=['Tablette','Kapsel','Tropfen'];
const frac=a=>{if(a==null||a==='')return null;const m=String(a).match(/^(\d+)\/(\d+)$/);return m?(+m[1])/(+m[2]):num(a)};
const nowHM=()=>{const n=new Date();return p2(n.getHours())+':'+p2(n.getMinutes())};
const hmMin=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})/);return m?(+m[1])*60+(+m[2]):null};
function medVers(){return ((S.meds&&S.meds.v)||[]).slice().sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0)}
function medPlanFor(d){let p=null;medVers().forEach(v=>{if(v.from<=d)p=v});return p}
function doseUg(it,amt){const f=frac(amt),s=num(it&&it.str);
 if(f==null||s==null)return null;
 if(it.unit==='µg')return f*s;if(it.unit==='mg')return f*s*1000;return null}
function planUg(v){let s=0;if(v)v.items.forEach(it=>it.doses.forEach(x=>{const u=doseUg(it,x.amt);if(u!=null)s+=u}));return Math.round(s*1000)/1000}
function stueck(it,amt){const f=frac(amt),fm=it.form||'Tablette';
 if(f!=null&&f>1)return amt+' '+(fm==='Kapsel'?'Kapseln':fm==='Tablette'?'Tabletten':fm);
 return amt+' '+fm}
const fmtUg=u=>u==null?'':fmt(u,Math.abs(u-Math.round(u))<.005?0:1)+' µg';
function amtTxt(it,amt){const u=doseUg(it,amt);return stueck(it,amt)+(u!=null?' · '+fmtUg(u):'')}
function medRows(d){const v=medPlanFor(d);if(!v)return [];const out=[];
 v.items.forEach(it=>it.doses.forEach(x=>out.push({it,x})));
 return out.sort((a,b)=>(hmMin(a.x.t)??0)-(hmMin(b.x.t)??0))}
function medLog(d){const r=S.days[d];return (r&&r.med)||{}}
function medRecalc(d){
 const r=dayRec(d),L=r.med||{},v=medPlanFor(d);let ug=0,any=false;
 if(v)v.items.forEach(it=>it.doses.forEach(x=>{const e=L[x.id];if(!e)return;any=true;
  if(e.s!=='ok')return;const u=doseUg(it,e.amt||x.amt);if(u!=null)ug+=u}));
 if(r.med&&!Object.keys(r.med).length)delete r.med;
 if(any&&v&&planUg(v)>0)r.medug=Math.round(ug*100)/100;else delete r.medug;
 if(!Object.keys(r).length)delete S.days[d];
}
function medDev(e,o){
 if(!e||e.s!=='ok')return false;
 const dt=Math.abs((hmMin(e.t)??0)-(hmMin(o.x.t)??0));
 return !!((e.amt&&e.amt!==o.x.amt)||(e.route&&e.route!==o.it.route)||e.note||dt>30);
}
function medDue(d){
 if(d!==todayStr())return '';
 const L=medLog(d),now=hmMin(nowHM()),open=medRows(d).filter(o=>!L[o.x.id]&&(hmMin(o.x.t)??0)<=now);
 if(!open.length)return '';
 return `<button class="note-line mdue" data-pm="mjump">Noch nicht abgehakt: ${open.map(o=>esc(o.it.name)+' '+o.x.t).join(', ')}</button>`;
}
function medSection(d){
 const rows=medRows(d);if(!rows.length)return '';
 const L=medLog(d),r=S.days[d]||{},isT=d===todayStr(),now=hmMin(nowHM()),v=medPlanFor(d),pu=planUg(v);
 const done=rows.filter(o=>L[o.x.id]).length;
 const nx=isT?rows.find(o=>!L[o.x.id]&&(hmMin(o.x.t)??0)>now):null;
 let h=`<section class="sec" id="medsec"><div class="sec-h"><h3>Medikamente</h3>
  <span class="mut">${pu?(r.medug!=null?fmtUg(r.medug)+' von '+fmtUg(pu):fmtUg(pu)+' geplant'):''}</span></div><div class="card list">`;
 rows.forEach(o=>{
  const {it,x}=o,e=L[x.id]||{},st=e.s||'',amt=e.amt||x.amt,route=e.route||it.route||'',t=e.t||x.t;
  const due=isT&&!st&&(hmMin(x.t)??0)<=now;
  const info=st==='ok'?`genommen ${esc(t)}${t!==x.t?` · Plan ${x.t}`:''}`:st==='skip'?`ausgelassen · Plan ${x.t}`:(due?`fällig seit ${x.t}`:`geplant ${x.t}`);
  h+=`<div class="mrow ${st}${due?' due':''}">
   <button class="mchk" data-pm="mtog" data-v="${x.id}" aria-label="${esc(it.name)} ${x.t} ${st==='ok'?'zurücknehmen':'abhaken'}">${st==='ok'?'✓':st==='skip'?'–':''}</button>
   <button class="mtx" data-pm="mdet" data-v="${x.id}"><b>${esc(it.name)} <em>${esc(amtTxt(it,amt))}</em></b>
    <small>${info}${route?' · '+esc(route):''}${e.note?' · '+esc(e.note):''}${medDev(e,o)?' · <i class="mdev">abweichend</i>':''}</small></button>
   <button class="ib sm" data-pm="mdet" data-v="${x.id}" aria-label="Abweichung oder Auslassen eintragen">⋯</button></div>`;
 });
 h+=`</div>${done<rows.length?'<button class="ghost" data-pm="mall">Alle wie geplant</button>':''}
  <p class="hint">${nx?`Nächste: ${esc(nx.it.name)} um ${nx.x.t}. `:''}Der Haken setzt ${isT?'die Uhrzeit von jetzt':'die geplante Uhrzeit'}. Abweichungen und Auslassen über ⋯.</p></section>`;
 return h;
}
function medDetSheet(d,id){
 const o=medRows(d).find(o=>o.x.id===id);if(!o)return;
 const e=medLog(d)[id]||{},{it,x}=o;ui.mdet={d,id};
 openSheet(`<div class="sh-h"><h2>${esc(it.name)}, ${x.t}</h2><button class="ib" data-pm="close" aria-label="Schließen">✕</button></div>
  <p class="mut" style="margin-top:0">Plan: ${esc(amtTxt(it,x.amt))}, ${esc(it.route||'')}, ${x.t}</p>
  <div class="grid2"><label class="lbl">Uhrzeit<input class="txt" type="time" id="mdt" value="${esc(e.t||x.t)}"></label>
  <label class="lbl">Menge<select class="txt" id="mda">${AMTS.map(a=>`<option ${(e.amt||x.amt)===a?'selected':''}>${a}</option>`).join('')}</select></label></div>
  <label class="lbl mt8">Einnahmeart<select class="txt" id="mdr">${ROUTES.map(r=>`<option ${(e.route||it.route)===r?'selected':''}>${r}</option>`).join('')}</select></label>
  <label class="lbl mt8">Notiz<input class="txt" id="mdn" value="${esc(e.note||'')}" placeholder="z. B. Milchprodukt vor 1,5 h"></label>
  <button class="primary" data-pm="msave">Als genommen speichern</button>
  <button class="ghost" data-pm="mskip">Ausgelassen</button>
  ${e.s?'<button class="link danger mt8" data-pm="mclr">Eintrag zurücksetzen</button>':''}`);
}

/* Planübersicht */
function medPlanTxt(v){
 if(!v)return '';
 const pu=planUg(v);
 return `<p class="mut" style="margin-top:0">${v.from>todayStr()?'Gilt ab':'Seit'} ${fD(v.from)}${pu?`, ${fmtUg(pu)} pro Tag`:''}</p>`
  +v.items.map(it=>`<div class="mplan"><b>${esc(it.name)}</b><small>${num(it.str)!=null?fmt(num(it.str),num(it.str)%1?1:0)+' '+esc(it.unit||'')+' je '+esc(it.form||'Tablette')+', ':''}${esc(it.route||'')}</small>
   ${it.doses.slice().sort((a,b)=>(hmMin(a.t)??0)-(hmMin(b.t)??0)).map(x=>`<span>${x.t} · ${esc(amtTxt(it,x.amt))}</span>`).join('')}</div>`).join('');
}
function medSettings(){
 const V=medVers(),cur=medPlanFor(todayStr())||last(V);
 return `<section class="sec"><h3>Medikamentenplan</h3><div class="card">
  ${cur?medPlanTxt(cur):'<p class="mut" style="margin-top:0">Noch kein Plan angelegt.</p>'}
  <button class="primary" data-pm="medplan">${V.length?'Plan ändern':'Plan anlegen'}</button>
  ${V.length?`<div class="mt16">${V.slice().reverse().map(v=>{const nx=V[V.indexOf(v)+1];
   const zr=v.from>todayStr()?`ab ${fD(v.from)}`:`${fD(v.from)} bis ${nx?fD(addDays(nx.from,-1)):'heute'}`;
   return `<div class="srow"><span>${zr}<small>${planUg(v)?fmtUg(planUg(v))+' pro Tag, ':''}${v.items.map(it=>esc(it.name)).join(', ')}</small></span>
    <button class="ib sm" data-pm="mvdel" data-v="${v.id}" aria-label="Version löschen">✕</button></div>`}).join('')}</div>
   <p class="hint">Bei einer Änderung bleibt der alte Plan mit seinem Zeitraum gespeichert. So ist jeder Tag der Dosis zugeordnet, die damals galt.</p>`:''}
 </div></section>`;
}

/* Planeditor im Blatt */
function medEdNew(){
 const cur=last(medVers());
 const items=cur?JSON.parse(JSON.stringify(cur.items)):[{id:uid(),name:'',str:null,unit:'µg',form:'Tablette',route:'sublingual',doses:[{id:uid(),t:'08:00',amt:'1'}]}];
 ui.medEd={from:todayStr(),items,txt:''};
}
function medEdHtml(){
 const E=ui.medEd,tot={it:0};
 let h=`<div class="sh-h"><h2>Medikamentenplan</h2><button class="ib" data-pm="close" aria-label="Schließen">✕</button></div>
  <label class="lbl">Gültig ab<input class="txt" type="date" data-mx="from" value="${esc(E.from)}"></label>
  <p class="hint">Ein neues Datum legt eine neue Version an, der bisherige Plan bleibt mit seinem Zeitraum erhalten. Dasselbe Datum wie eine bestehende Version überschreibt diese.</p>`;
 E.items.forEach((it,i)=>{
  const sum=it.doses.reduce((s,x)=>{const u=doseUg(it,x.amt);return u==null?s:s+u},0);
  h+=`<div class="card mt16 medit">
   <div class="grid2"><label class="lbl">Name<input class="txt" data-mx="i.${i}.name" value="${esc(it.name)}" placeholder="z. B. T3"></label>
    <label class="lbl">Form<select class="txt" data-mx="i.${i}.form">${FORMS.map(f=>`<option ${it.form===f?'selected':''}>${f}</option>`).join('')}</select></label></div>
   <div class="grid2 mt8"><label class="lbl">Stärke je Stück<input class="txt" data-mx="i.${i}.str" inputmode="decimal" value="${esc(dv(it.str))}" placeholder="unbekannt"></label>
    <label class="lbl">Einheit<select class="txt" data-mx="i.${i}.unit">${[['µg','µg'],['mg','mg'],['','ohne']].map(([u,l])=>`<option value="${u}" ${(it.unit||'')===u?'selected':''}>${l}</option>`).join('')}</select></label></div>
   <label class="lbl mt8">Einnahmeart<select class="txt" data-mx="i.${i}.route">${ROUTES.map(r=>`<option ${it.route===r?'selected':''}>${r}</option>`).join('')}</select></label>
   <span class="lbl mt16">Einnahmen</span>
   ${it.doses.map((x,j)=>{const u=doseUg(it,x.amt);return `<div class="mdose">
    <input class="txt" type="time" data-mx="i.${i}.d.${j}.t" value="${esc(x.t)}" aria-label="Uhrzeit">
    <select class="txt" data-mx="i.${i}.d.${j}.amt" aria-label="Menge">${AMTS.map(a=>`<option ${x.amt===a?'selected':''}>${a}</option>`).join('')}</select>
    <span class="mug">${u!=null?fmtUg(u):''}</span>
    <button class="ib sm" data-pm="mxdd" data-v="${i}.${j}" aria-label="Einnahme entfernen">✕</button></div>`}).join('')}
   <button class="link mt8" data-pm="mxad" data-v="${i}">+ Einnahme</button>
   ${sum?`<p class="hint">Summe ${fmtUg(sum)} pro Tag.</p>`:''}
   <button class="link danger mt8" data-pm="mxdi" data-v="${i}">Medikament entfernen</button></div>`;
 });
 const all=E.items.reduce((s,it)=>s+it.doses.reduce((t,x)=>{const u=doseUg(it,x.amt);return u==null?t:t+u},0),0);
 h+=`<button class="ghost" data-pm="mxai">+ Medikament</button>
  ${all?`<p class="hint">Gesamt ${fmtUg(all)} pro Tag.</p>`:''}
  <details class="card mt16"><summary>Plan als Text einfügen</summary>
   <p class="hint">Eine Zeile pro Medikament: Name | Stärke und Form | Einnahmeart | Uhrzeit Menge, Uhrzeit Menge.
   Beispiel: <i>Name | 25 µg Tablette | sublingual | 08:00 1/2, 14:00 1/4</i> oder <i>Name | Kapsel | geschluckt | 08:00 2</i></p>
   <textarea class="txt mt8" rows="4" data-mx="txt">${esc(E.txt||'')}</textarea>
   <button class="ghost" data-pm="mxtxt">Text übernehmen</button></details>
  <button class="primary" data-pm="mxsave">Plan speichern</button>`;
 return h;
}
function medEdRender(){const c=$('#sheetc');if(!c)return;const y=c.scrollTop;c.innerHTML=medEdHtml();c.scrollTop=y}
function medEdSet(path,val){
 const E=ui.medEd;if(!E)return;
 if(path==='from'||path==='txt'){E[path]=val;return}
 const p=path.split('.');const it=E.items[+p[1]];if(!it)return;
 if(p[2]==='d'){const x=it.doses[+p[3]];if(x)x[p[4]]=val;return}
 it[p[2]]=p[2]==='str'?num(val):val;
}
function medParse(txt){
 const out=[];
 String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean).forEach(l=>{
  const q=l.split('|').map(x=>x.trim());if(q.length<4)return;
  const it={id:uid(),name:q[0],str:null,unit:'',form:'Tablette',route:/subl/i.test(q[2])?'sublingual':'geschluckt',doses:[]};
  const m=q[1].match(/^([\d.,]+)\s*(µg|ug|mcg|mg)\s*(\S+)?/i);
  if(m){it.str=num(m[1]);it.unit=/mg/i.test(m[2])?'mg':'µg';if(m[3])it.form=m[3]}else if(q[1])it.form=q[1];
  q[3].split(',').forEach(z=>{const k=z.trim().match(/^(\d{1,2}:\d{2})\s+(\S+)$/);
   if(k&&AMTS.includes(k[2]))it.doses.push({id:uid(),t:k[1].padStart(5,'0'),amt:k[2]})});
  if(it.name&&it.doses.length)out.push(it);
 });
 return out;
}
function medEdSave(){
 const E=ui.medEd;if(!E)return;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(E.from||''))return toast('Datum fehlt');
 const items=E.items.map(it=>({id:it.id||uid(),name:String(it.name||'').trim(),str:num(it.str),unit:it.unit||'',form:it.form||'Tablette',route:it.route||'geschluckt',
  doses:it.doses.filter(x=>hmMin(x.t)!=null&&frac(x.amt)!=null).map(x=>({id:x.id||uid(),t:x.t,amt:x.amt}))}))
  .filter(it=>it.name&&it.doses.length);
 if(!items.length)return toast('Mindestens ein Medikament mit Name und Einnahme');
 if(!S.meds)S.meds={v:[]};
 const ex=S.meds.v.find(v=>v.from===E.from);
 if(ex)ex.items=items;else S.meds.v.push({id:uid(),from:E.from,items});
 S.meds.v.sort((a,b)=>a.from<b.from?-1:1);
 Object.keys(S.days).forEach(d=>{if(S.days[d].med)medRecalc(d)});
 ui.medEd=null;save();closeSheet();toast(ex?'Plan ab '+fD(E.from)+' überschrieben':'Plan ab '+fD(E.from)+' gespeichert');
}

/* Dosis als Stufenlinie über anderen Verläufen */
function doseOv(){
 const V=medVers().filter(v=>planUg(v)>0);if(!V.length)return null;
 return {steps:V.map(v=>[v.from,planUg(v)]),dots:series('medug'),color:'#FF5A1F'};
}
function ovHint(k){
 if(!['hr1','t1','ankle'].includes(k)||!doseOv())return '';
 return '<p class="hint"><span class="ovk"></span> Orange gestrichelt: Gesamtdosis laut Plan, orange Punkte: abgehakte Tagessumme, beides in µg auf der rechten Achse.</p>';
}
const ANKY={y0:-.25,y1:3.25,ticks:[0,1,2,3],dec:0};
