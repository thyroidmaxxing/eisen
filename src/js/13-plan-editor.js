/* ---------- Plan-Editor ---------- */
function openEditor(di,ei){const e=ei==null?{name:'',muscle:'',setup:'',rest:90,inc:null,sets:[{min:8,max:12,rir:'1'},{min:8,max:12,rir:'1'}]}:S.plan.days[di].ex[ei];ui.edit={di,ei,e:JSON.parse(JSON.stringify(e))};openSheet(edHtml())}
async function edSave(){const e=ui.edit.e;e.name=String(e.name).trim();if(!e.name)return toast('Name fehlt');
 e.rest=parseInt(e.rest)||90;e.inc=num(e.inc);e.prog=e.prog==='reps'?'reps':'';e.gear=String(e.gear||'').trim();const own=!!e.own;if(!own)delete e.own;else e.own=1;e.sets=e.sets.map(s=>{const mi=parseInt(s.min)||1;return {min:mi,max:Math.max(mi,parseInt(s.max)||mi),rir:String(s.rir||'0').trim()}});if(!e.sets.length)return toast('Mindestens ein Satz');
 const day=S.plan.days[ui.edit.di];
 if(ui.edit.ei==null){e.id=uid();day.ex.push(e)}else{const old=day.ex[ui.edit.ei];
  if(old.name!==e.name&&S.sessions.some(s=>s.ex.some(x=>x.name===old.name))&&await askC(`Ist „${e.name}“ nur ein anderer Name für „${old.name}“? Dann laufen Verlauf und Vorschläge weiter. Bei „Abbrechen“ zählt sie als neue Übung, die alten Einträge bleiben erhalten.`,'Ja, dieselbe Übung')){const nur=isOwn(old.name);S.sessions.forEach(s=>s.ex.forEach(x=>{if(x.name===old.name&&(!nur||xDay(s,x)===day.name))x.name=e.name}))}
  day.ex[ui.edit.ei]=e}
 if(planTwice(e.name))setOwn(e.name,own);
 save();closeSheet();toast('Übung gespeichert')}
