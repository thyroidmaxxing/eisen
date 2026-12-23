/* ---------- Plan-Editor ---------- */
function openEditor(di,ei){const e=ei==null?{name:'',muscle:'',setup:'',rest:90,inc:null,sets:[{min:8,max:12,rir:'1'},{min:8,max:12,rir:'1'}]}:S.plan.days[di].ex[ei];ui.edit={di,ei,e:JSON.parse(JSON.stringify(e))};openSheet(edHtml())}
/* Jede Rückfrage schließt das Blatt und leert ui.edit. Deshalb wird der Editor vorher
   gemerkt und bei „Abbrechen“ wieder geöffnet. */
function edBack(E){ui.edit=E;openSheet(edHtml())}
async function edDel(){
 const E=ui.edit,day=S.plan.days[E.di],n=day.ex[E.ei].name;
 if(!await askC(`„${n}“ aus ${day.name} löschen? Deine bisherigen Einträge bleiben erhalten.`,'Ja, löschen'))return edBack(E);
 day.ex.splice(E.ei,1);puToActive({del:[{day:day.name,ex:[n]}]});save();closeSheet();toast(n+' gelöscht');
}
/* Zwei verschiedene Einträge der Datenbank sind sicher zwei Übungen, da braucht es keine Rückfrage. */
function exAnders(a,b){const x=uebFind(a),y=uebFind(b);return !!(x&&y&&x!==y)}
/* Neuer Name im Editor: Einstellung und Gerät gehören zur alten Übung und gehen nicht mit. */
function edName(n){
 const {e,di,ei}=ui.edit,old=ei==null?null:S.plan.days[di].ex[ei];e.name=n;if(!old)return;
 const weg=exAnders(old.name,n);
 ['setup','gear','own'].forEach(k=>{if(weg){if(e[k]===old[k])delete e[k]}else if(!e[k]&&old[k])e[k]=old[k]});
}
async function edSave(){const E=ui.edit,e=E.e;e.name=String(e.name).trim();if(!e.name)return toast('Name fehlt');
 e.rest=parseInt(e.rest)||90;e.inc=num(e.inc);e.prog=e.prog==='reps'?'reps':'';e.gear=String(e.gear||'').trim();const own=!!e.own;if(!own)delete e.own;else e.own=1;e.sets=e.sets.map(s=>{const mi=parseInt(s.min)||1;return {min:mi,max:Math.max(mi,parseInt(s.max)||mi),rir:String(s.rir||'0').trim()}});if(!e.sets.length)return toast('Mindestens ein Satz');
 const day=S.plan.days[E.di];
 if((E.ei==null||day.ex[E.ei].name!==e.name)&&day.ex.some(x=>x.name===e.name))return toast(`${e.name} ist an diesem Tag schon im Plan`);
 if(E.ei==null){e.id=uid();day.ex.push(e);puToActive({add:[{day:day.name,ex:[e]}]})}
 else{const old=day.ex[E.ei];let gleich=true;
  if(old.name!==e.name){
   gleich=!exAnders(old.name,e.name);
   if(gleich&&S.sessions.some(s=>s.ex.some(x=>x.name===old.name))){
    gleich=await askC(`Ist „${e.name}“ nur ein anderer Name für „${old.name}“? Dann laufen Verlauf und Vorschläge weiter. Als neue Übung startet sie ohne Verlauf, die alten Einträge bleiben erhalten.`,'Ja, dieselbe Übung','Nein, neue Übung');
    if(gleich===null)return edBack(E);
    if(gleich){const nur=isOwn(old.name);S.sessions.forEach(s=>s.ex.forEach(x=>{if(x.name===old.name&&(!nur||xDay(s,x)===day.name))x.name=e.name}))}
   }
  }
  day.ex[E.ei]=e;if(old.name!==e.name)edActive(day.name,old.name,e,gleich)}
 if(planTwice(e.name))setOwn(e.name,own);
 save();closeSheet();toast('Übung gespeichert')}
/* Läuft dieser Tag gerade, zieht die Einheit nach. Abgehakte Sätze bleiben immer stehen. */
function edActive(day,alt,e,gleich){
 const A=S.active;if(!A||A.day!==day)return;
 const i=A.ex.findIndex(x=>x.name===alt&&(!x.from||x.from===day));if(i<0||A.ex.some(x=>x.name===e.name))return;
 if(gleich)A.ex[i].name=e.name;else if(!A.ex[i].sets.some(s=>s.done))A.ex[i]=mkEx(e,day,A.mode);
}
