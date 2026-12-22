/* ---------- Reparatur Geräteversion (14.12.2026) ----------
   Einheiten wurden ohne Geräteversion gespeichert. Für jede Übung, die im Plan
   eine Version trägt, bekommen die Einheiten desselben Trainingstags diese Version,
   damit Vorwerte und Kraftverlauf wieder greifen. Läuft einmal. */
function gearFix(){
 if(!S||!S.settings||S.settings.gearFix)return false;
 let n=0;
 (S.plan.days||[]).forEach(d=>(d.ex||[]).forEach(e=>{const g=String(e.gear||'').trim();if(!g)return;
  (S.sessions||[]).forEach(s=>{if(s.day!==d.name)return;(s.ex||[]).forEach(x=>{if(x.name===e.name&&!x.gear){x.gear=g;n++}})})}));
 S.settings.gearFix=n?('repariert '+n):'ok';
 return true;
}

(async()=>{await DB.open();await loadHist();
 const st=await DB.get('state');S=st?migrate(st):fresh();
 if(!st&&typeof claude!=='undefined'&&claude.use)CLOUD='laden';
 await seedLocal(st);
 try{let ch=markerSync();if(refFill())ch=1;if(ch)DB.set('state',S)}catch(e){}
 try{if(ankMigrate())DB.set('state',S)}catch(e){}
 try{if(mrMigrate())DB.set('state',S)}catch(e){}
 try{if(gearFix())DB.set('state',S)}catch(e){}
 try{if(ownMigrate())DB.set('state',S)}catch(e){}
 syncLater(st);
 phHydrate();
 planLoad();
 bloodLoad();
if(S.active)ui.tab='training';render();if(S.active)wake();
 try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(p=>{if(!p&&navigator.storage.persist)navigator.storage.persist()})}catch(e){}
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})})();
