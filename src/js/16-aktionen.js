/* ---------- Aktionen ---------- */
async function act(a,ds,el){const A=S.active;switch(a){
 case 'tab':go(ds.t);break;
 case 'gear':go('mehr');break;
 case 'dprev':ui.date=addDays(ui.date,-1);render();break;
 case 'dnext':ui.date=addDays(ui.date,1);render();break;
 case 'dtoday':ui.date=todayStr();render();break;
 case 'supp':case 'tag':{const r=dayRec(ui.date),k=a==='supp'?'supps':'tags';r[k]=r[k]||[];const i=r[k].indexOf(ds.v);if(i<0)r[k].push(ds.v);else r[k].splice(i,1);save();el.classList.toggle('on');break}
 case 'suppall':dayRec(ui.date).supps=[...S.settings.supps];save();render();break;
 case 'addtag':{const v=$('#newtag').value.trim();if(!v)return;if(!S.settings.tags.includes(v))S.settings.tags.push(v);const r=dayRec(ui.date);r.tags=r.tags||[];if(!r.tags.includes(v))r.tags.push(v);save();render();break}
 case 'stool':{const r=dayRec(ui.date);r.stool=Math.max(0,(num(r.stool)||0)+(+ds.d));save();render();break}
 case 'abs':{const r=dayRec(ui.date);r.abs=!r.abs;save();el.classList.toggle('on');break}
 case 'gohealth':ui.health=ds.v;go('health');break;
 case 'start':startWorkout(ds.day);break;
 case 'pre':{const i=A.pre.indexOf(ds.v);if(i<0)A.pre.push(ds.v);else A.pre.splice(i,1);save();el.classList.toggle('on');break}
 case 'done':doneSet(+ds.ei,+ds.si);break;
 case 'exmenu':exMenu(+ds.ei);break;
 case 'ex-setup':{const e=A.ex[+ds.ei],v=await askP('Einstellung, z. B. Sitz 4, Füße 5',e.setup||'');if(v==null)return;e.setup=v.trim();const pe=planExIn(e.from||A.day,e.name);if(pe)pe.setup=e.setup;save();closeSheet();break}
 case 'ex-swap':pickSheet('swap',+ds.ei);break;
 case 'ex-addset':{const e=A.ex[+ds.ei];e.specs.push({...last(e.specs)});const ls=last(e.sets);e.sets.push({w:ls?ls.w:'',r:'',rir:'',done:false,up:false,low:false});save();closeSheet();break}
 case 'ex-delset':{const e=A.ex[+ds.ei];if(e.sets.length>1){e.sets.pop();if(e.specs.length>e.sets.length)e.specs.pop()}save();closeSheet();break}
 case 'ex-rest':{const e=A.ex[+ds.ei],v=parseInt(await askP('Pause in Sekunden',e.rest));if(!v)return;e.rest=v;const pe=planExIn(e.from||A.day,e.name);if(pe)pe.rest=v;save();closeSheet();break}
 case 'ex-up':{const i=+ds.ei;if(i>0)[A.ex[i-1],A.ex[i]]=[A.ex[i],A.ex[i-1]];save();closeSheet();break}
 case 'ex-del':if(await askC('Übung für heute entfernen?')){A.ex.splice(+ds.ei,1);save()}closeSheet();break;
 case 'addex':pickSheet('add');break;
 case 'finish':finish();break;
 case 'discard':if(await askC('Einheit verwerfen? Alle Sätze von heute gehen verloren.')){S.active=null;relWake();stopTimer();save();render()}break;
 case 'tplus':if(T.done)startRest(15);else{T.end+=15e3;T.dur+=15;tick()}break;
 case 'tminus':T.end-=15e3;tick();break;
 case 'tskip':stopTimer();break;
 case 'sess':sessSheet(ds.id);break;
 case 'sessdel':if(await askC('Diese Einheit endgültig löschen?')){S.sessions=S.sessions.filter(s=>s.id!==ds.id);save();closeSheet()}break;
 case 'close':closeSheet();break;
 case 'cycnum':{const v=parseInt(await askP('Nummer des aktuellen Zyklus',S.cycle.n));if(v>0){S.cycle.n=v;save();render()}break}
 case 'wk':{const c=S.cycle;c.week=Math.min(c.len,Math.max(1,c.week+(+ds.d)));save();render();break}
 case 'newcyc':if(await askC(`Zyklus ${S.cycle.n} abschließen und Zyklus ${S.cycle.n+1} starten?`)){newCycle();render();toast(`Zyklus ${S.cycle.n} gestartet`)}break;
 case 'ctog':S.cycle[ds.k]=!S.cycle[ds.k];save();render();break;
 case 'pday':ui.openDay=ui.openDay===+ds.di?null:+ds.di;render();break;
 case 'editex':openEditor(+ds.di,+ds.ei);break;
 case 'newex':pickSheet('plan',+ds.di);break;
 case 'mvex':{const d=S.plan.days[+ds.di],i=+ds.ei,j=i+(+ds.d);if(j>=0&&j<d.ex.length){[d.ex[i],d.ex[j]]=[d.ex[j],d.ex[i]];save();render()}break}
 case 'renday':{const d=S.plan.days[+ds.di],v=await askP('Neuer Name',d.name);if(!v||!v.trim())return;const o=d.name,n=v.trim();d.name=n;S.plan.rotation=S.plan.rotation.map(x=>x===o?n:x);S.sessions.forEach(s=>{if(s.day===o)s.day=n;s.ex.forEach(x=>{if(x.from===o)x.from=n})});save();render();break}
 case 'delday':{const d=S.plan.days[+ds.di];if(await askC(`Trainingstag ${d.name} löschen? Gespeicherte Einheiten bleiben erhalten.`)){S.plan.days.splice(+ds.di,1);S.plan.rotation=S.plan.rotation.filter(x=>x!==d.name);ui.openDay=null;save();render()}break}
 case 'newday':{const v=await askP('Name des Trainingstags');if(!v||!v.trim())return;S.plan.days.push({name:v.trim(),ex:[]});S.plan.rotation.push(v.trim());ui.openDay=S.plan.days.length-1;save();render();break}
 case 'edaddset':{const e=ui.edit.e;e.sets.push({...(last(e.sets)||{min:8,max:12,rir:'1'})});$('#sheetc').innerHTML=edHtml();break}
 case 'eddelset':ui.edit.e.sets.splice(+ds.i,1);$('#sheetc').innerHTML=edHtml();break;
 case 'edsave':edSave();break;
 case 'eddel':if(await askC('Übung aus dem Plan löschen?')){S.plan.days[ui.edit.di].ex.splice(ui.edit.ei,1);save();closeSheet()}break;
 case 'seg':ui[ds.k]=ds.v;render();break;
 case 'range':ui.range=ds.v;render();break;
 case 'phadd':{const f=ui.phform;if(!f.date)return toast('Datum fehlt');S.phases.push({type:f.type,start:f.date});save();render();toast('Phase gespeichert');break}
 case 'phdel':if(await askC('Phase löschen?')){S.phases.splice(+ds.i,1);save();render()}break;
 case 'mbsave':saveMB(ds.k,ds.f,ds.k==='blood'?'Blutbild':'Messung');break;
 case 'mdel':if(await askC('Messung löschen?')){S.measures.splice(+ds.i,1);save();render()}break;
 case 'bdel':if(await askC('Blutbild löschen?')){S.blood.splice(+ds.i,1);save();render()}break;
 case 'tolpick':ui.tform.rate=ds.v;render();break;
 case 'toladd':{const f=ui.tform;if(!f.name.trim())return toast('Name fehlt');S.tolerance.push({name:f.name.trim(),rate:f.rate,note:f.note.trim(),date:todayStr()});ui.tform={name:'',rate:'gut',note:''};save();render();break}
 case 'tolrate':{const t=S.tolerance[+ds.i];t.rate=RORD[(RORD.indexOf(t.rate)+1)%3];save();render();break}
 case 'toldel':if(await askC('Eintrag löschen?')){S.tolerance.splice(+ds.i,1);save();render()}break;
 case 'backup':exportBackup();break;
 case 'imp':$('#imp').click();break;
 case 'impmerge':merge(ui.pendingImport);ui.pendingImport=null;await phImport();await histImport(false);save();closeSheet();toast('Daten zusammengeführt');break;
 case 'impreplace':if(await askC('Alle Daten auf diesem Gerät durch die Datei ersetzen?')){S=migrate(ui.pendingImport);ui.pendingImport=null;ankMigrate();mrMigrate();gearFix();ownMigrate();await phImport();await histImport(true);save();closeSheet();toast('Daten geladen')}break;
 case 'persist':if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(()=>persistStatus());break;
 case 'reset':if(await askC('Wirklich alle Daten löschen?')&&await askC('Sicher? Ohne Backup ist alles weg.')){S=fresh();HIST=null;HISTFEST=false;histChanged();if(DB.db)await DB.set('hist',null);save();go('heute')}break;
}}

/* ---------- Events ---------- */
document.addEventListener('click',e=>{if(!S)return;if(e.target.id==='sheet')return closeSheet();const b=e.target.closest('[data-a]');if(!b)return;act(b.dataset.a,b.dataset,b)});
document.addEventListener('input',e=>{if(!S)return;const t=e.target,ds=t.dataset;if(!ds)return;
 if(ds.f&&t.tagName!=='BUTTON'){const r=dayRec(ui.date);if(t.value==='')delete r[ds.f];else r[ds.f]=t.value;if(!Object.keys(r).length)delete S.days[ui.date];save();
  if(['w','kcal','p','c','f'].includes(ds.f)){const c=$('#chk'),tr=$('#trend');if(c)c.innerHTML=checks(ui.date,S.days[ui.date]||{});if(tr)tr.innerHTML=trendHtml(ui.date)}}
 else if(ds.set){const [ei,si,f]=ds.set.split(',');S.active.ex[+ei].sets[+si][f]=t.value;save()}
 else if(ds.af){S.active[ds.af]=t.value;save()}
 else if(ds.hs){const [id,ei,si,f]=ds.hs.split(','),s=S.sessions.find(x=>x.id===id);if(s){s.ex[+ei].sets[+si][f]=num(t.value);save()}}
 else if(ds.ed){ui.edit.e[ds.ed]=t.value}
 else if(ds.eds){const [i,f]=ds.eds.split(',');ui.edit.e.sets[+i][f]=t.value}
 else if(ds.mb){ui[ds.mb].vals[ds.k]=t.value}
 else if(ds.form){const [o,k]=ds.form.split('.');ui[o][k]=t.value}});
document.addEventListener('change',e=>{if(!S)return;const t=e.target,ds=t.dataset;
 if(ds.sel){ui[ds.sel]=t.value;render()}
 else if(ds.c){S.cycle[ds.c]=Math.max(1,parseInt(t.value)||6);S.cycle.week=Math.min(S.cycle.week,S.cycle.len);save();render()}
 else if(ds.rot!==undefined){S.plan.rotation=t.value.split(',').map(x=>x.trim()).filter(Boolean);save();render()}
 else if(ds.lbl!==undefined){S.settings.labels[+ds.lbl]=t.value.trim()||S.settings.labels[+ds.lbl];save()}
 else if(ds.setting){const v=num(t.value);if(v!=null&&v>0){S.settings[ds.setting]=v;save();toast('Gespeichert')}}
 else if(ds.list){const L=t.value.split('\n').map(x=>x.trim()).filter(Boolean);S.settings[ds.list]=ds.list==='markers'?L.map(l=>{const [n,u,r]=l.split('|').map(x=>x.trim());const o={n,u:u||''};if(r){const p=r.split(/\s*(?:bis|-|\u2013)\s*/);const a=num(p[0]),b=num(p[1]);if(/^ab\b/i.test(r)){o.lo=num(r.replace(/^ab\s*/i,''));o.hi=null}else if(/^bis\b/i.test(r)){o.lo=null;o.hi=num(r.replace(/^bis\s*/i,''))}else {o.lo=a;o.hi=b}}return o}):[...new Set(L)];save();toast('Gespeichert')}
 else if(t.id==='imp'&&t.files&&t.files[0]){readImport(t.files[0]);t.value=''}});
document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.hidden){clearTimeout(saveT);DB.set('state',S)}else{if(S.active)wake();if(!T.done&&T.end>Date.now())tick()}});
setInterval(()=>{const el=$('#elapsed');if(el&&S&&S.active)el.textContent=elapsed()},20000);

