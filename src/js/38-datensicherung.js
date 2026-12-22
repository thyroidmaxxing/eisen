
/* ==================== Alter Verlauf und Umzug ====================
   Der Verlauf aus der Zeit vor der App lag nur in data/history.json neben der Seite.
   Er wird einmal in den Gerätespeicher übernommen und steckt seitdem in jedem Backup. */
let HISTFEST=false,BIOPEN=null;
const histOk=h=>!!(h&&typeof h==='object'&&Array.isArray(h.w)&&h.w.length);
const HISTKEYS=h=>Object.keys(h).filter(k=>Array.isArray(h[k]));
function histChanged(){Object.keys(HM).forEach(k=>delete HM[k])}
async function histSave(){
 HISTFEST=false;histChanged();
 if(!DB.db||!histOk(HIST))return false;
 await DB.set('hist',HIST);
 const b=await DB.get('hist');
 HISTFEST=histOk(b)&&HISTKEYS(HIST).every(k=>b[k]&&b[k].length===HIST[k].length);
 return HISTFEST;
}
function histMerge(a,b){
 if(!histOk(a))return b;if(!histOk(b))return a;
 const o={...a},days=new Set();
 HISTKEYS(b).forEach(k=>{const m=new Map(b[k]);(a[k]||[]).forEach(([d,v])=>m.set(d,v));o[k]=[...m].sort((x,y)=>x[0]<y[0]?-1:1)});
 HISTKEYS(o).forEach(k=>o[k].forEach(r=>days.add(r[0])));o.n=days.size;
 return o;
}
async function histImport(ersetzen){
 const h=ui.pendingHist;ui.pendingHist=null;if(!histOk(h))return;
 HIST=ersetzen?h:histMerge(HIST,h);await histSave();
}
function histCard(){
 const i=histInfo(),lb=S.settings.lastBackupHist,gh=!(typeof claude!=='undefined'&&claude.use);
 const zl=(ok,t,s)=>`<div class="srow"><span class="hck">${dot(ok?C.grn:C.yel)}<span>${t}<small>${s}</small></span></span></div>`;
 const a=HISTFEST,b=BIOPEN===0,c=!!lb;
 let h=`<section class="sec"><h3>Alter Verlauf und Befunde</h3><div class="card" id="umzug"><div class="card list" style="padding:0">`
  +zl(a,i?`${i.n.toLocaleString('de-DE')} Tage vor der App, ${fD(i.von)} bis ${fD(i.bis)}`:'Kein alter Verlauf gefunden',i?(a?'Fest auf diesem Gerät gespeichert':'Noch nicht fest gespeichert, bitte die App neu öffnen'):'Kommt mit einem Backup, das ihn enthält')
  +zl(b,b?'Alle mitgelieferten Blutbefunde übernommen':BIOPEN?`${BIOPEN} Blutbefunde noch nicht übernommen`:'Blutbefunde nicht geprüft',b?`${S.blood.length} Befunde in der App`:BIOPEN?'Unter Health, Medizin, Blutwerte auf „Übernehmen“ tippen':'Einmal mit Internet öffnen')
  +zl(c,c?`Backup mit altem Verlauf vom ${fD(lb)}`:'Noch kein Backup mit altem Verlauf',c?'Heb die Datei gut auf':'Oben auf „Backup sichern“ tippen')+'</div>';
 if(gh)h+=`<p class="hint">${a&&b&&c?'<b>Alles sicher.</b> Die öffentlichen Dateien können jetzt aus dem Repo gelöscht werden.':'Erst wenn alle drei Punkte grün sind, dürfen die öffentlichen Dateien aus dem Repo gelöscht werden.'}</p>`;
 return h+'</div></section>';
}
