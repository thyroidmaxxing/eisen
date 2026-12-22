/* ---------- Workout ---------- */
function startWorkout(day,bfdate){const d=S.plan.days.find(x=>x.name===day);if(!d)return;if(!d.ex.length)return toast('Dieser Tag hat noch keine Übungen');const c=S.cycle,mode=weekMode(c);
 S.active={id:uid(),date:(bfdate||todayStr()),back:!!(bfdate&&bfdate!==todayStr()),bdur:'',day,cycle:c.n,week:c.week,mode,start:Date.now(),pre:[],preNote:'',note:'',ex:d.ex.map(e=>mkEx(e,day,mode))};save();wake();render();scrollTo(0,0)}
function doneSet(ei,si){const e=S.active.ex[ei],s=e.sets[si];unlockAudio();
 if(!s.done){if(num(s.r)==null){toast('Erst die Wiederholungen eintragen');const el=document.querySelector(`[data-set="${ei},${si},r"]`);if(el)el.focus();return}s.done=true;startRest(e.rest);if(prSets(e,e.from||S.active.day,S.active.id)[si])toast(`★ Bestleistung: ${dv(s.w)} kg × ${s.r}`)}else s.done=false;save();render()}
async function finish(){const a=S.active;
 const sess={id:a.id,date:a.date,day:a.day,cycle:a.cycle,week:a.week,mode:a.mode,pre:a.pre,preNote:a.preNote||'',note:a.note||'',dur:a.back?(num(a.bdur)||0):Math.round((Date.now()-a.start)/6e4),
  ex:a.ex.map(e=>({name:e.name,...(e.gear?{gear:e.gear}:{}),...(e.from?{from:e.from}:{}),sets:e.sets.filter(s=>s.done).map(s=>({w:num(s.w),r:num(s.r),rir:num(s.rir)}))})).filter(e=>e.sets.length)};
 if(!sess.ex.length){if(await askC('Kein Satz abgehakt. Einheit verwerfen?')){S.active=null;relWake();stopTimer();save();render()}return}
 const open=a.ex.reduce((n,e)=>n+e.sets.filter(s=>!s.done).length,0);if(open&&!await askC(`${open} Sätze sind noch offen. Trotzdem beenden?`))return;
 const ups=[];if(a.mode!=='deload')a.ex.forEach(e=>e.sets.forEach((s,i)=>{const sp=e.specs[i]||last(e.specs);if(s.done&&num(s.r)>=sp.max&&(num(s.rir)==null||num(s.rir)>=(parseFloat(sp.base)||0))&&!ups.includes(e.name))ups.push(e.name)}));
 const prs=prList(a);
 S.sessions.push(sess);S.sessions.sort((x,y)=>x.date.localeCompare(y.date));
 const r=dayRec(a.date);r.unit=a.day;if(sess.ex.some(e=>/crunch|bauch|knee raise/i.test(e.name)))r.abs=true;
 S.active=null;relWake();stopTimer();save();weekCheck();render();
 const n=sess.ex.reduce((k,e)=>k+e.sets.length,0);
 openSheet(`<div class="sh-h"><h2>Einheit gespeichert</h2><button class="ib" data-a="close" aria-label="Schließen">✕</button></div><p>${n} Sätze in ${sess.dur} Minuten.</p>${prs.length?`<p><b>★ Neue Bestleistungen:</b><br>${prs.map(esc).join('<br>')}</p>`:''}${ups.length?`<p><b>Nächstes Mal mehr Gewicht:</b><br>${ups.map(esc).join('<br>')}</p>`:'<p class="mut">Keine Übung am oberen Ende der Range. Nächstes Mal gleiches Gewicht und mehr Wiederholungen.</p>'}<button class="primary" data-a="close">Fertig</button>`)}
