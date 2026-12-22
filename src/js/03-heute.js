/* ---------- Heute ---------- */
function backupBanner(){const lb=S.settings.lastBackup,n=S.settings.backupDays||7;if(!Object.keys(S.days).length&&!S.sessions.length)return '';const age=lb?daysBetween(lb,todayStr()):null;if(age!=null&&age<n)return '';
 return `<div class="banner"><div><b>${lb?`Letztes Backup vor ${age} Tagen`:'Noch kein Backup'}</b><span>${CLOUD==='an'?'Synchronisiert, ein Backup schützt zusätzlich vor eigenen Fehlern.':'Deine Daten liegen nur auf diesem Gerät.'}</span></div><button data-a="backup">Sichern</button></div>`}
function dueBanner(){let o='';const m=last(S.measures),b=last(S.blood);
 if(b&&S.settings.bloodEvery-daysBetween(b.date,todayStr())<=0)o+=`<button class="note-line" data-a="gohealth" data-v="blut">Blutbild: ${dueText(b.date,S.settings.bloodEvery)}</button>`;return o}
const elapsed=()=>`${Math.max(0,Math.floor((Date.now()-S.active.start)/6e4))} min`;
function fld(r,f,label,unit,mode='decimal'){return `<label class="fld"><span>${esc(label)}</span><div class="in"><input data-f="${f}" inputmode="${mode}" autocomplete="off" value="${esc(dv(r[f]))}"><i>${unit}</i></div></label>`}
function vHeute(){const d=ui.date,r=S.days[d]||{},L=S.settings.labels,units=S.plan.days.map(x=>x.name);
 let h='';
 if(S.active)h+=`<button class="livebar" data-a="tab" data-t="training" style="--dc:${dayColor(S.active.day)}">${dot(dayColor(S.active.day))}<span class="grow"><b>${esc(S.active.day)} läuft</b><small>seit ${elapsed()}</small></span><span>Weiter</span></button>`;
 h+=backupBanner()+dueBanner()+medDue(d)+kwDue(d)+ankWarnTop(d)+readyCard(d);
 h+=calCard()+weekStrip()+sparkCards();
 h+=`<div class="daynav"><button class="ib" data-a="dprev" aria-label="Vortag">‹</button><button class="dn-date" data-a="dtoday"><b>${d===todayStr()?'Heute':WDL[pd(d).getDay()]}</b><span>${fD(d)}</span></button><button class="ib" data-a="dnext" aria-label="Nächster Tag">›</button></div>`;
 h+=`<div class="trend" id="trend">${trendHtml(d)}</div>`;
 h+=`<section class="sec"><h3>Gewicht und Ernährung</h3><div class="grid2">${fld(r,'w','Gewicht','kg')}${fld(r,'kcal','Kalorien','kcal','numeric')}</div><div class="grid3 mt8">${fld(r,'p','Protein','g','numeric')}${fld(r,'c','Carbs','g','numeric')}${fld(r,'f','Fett','g','numeric')}</div><p class="hint" id="chk">${checks(d,r)}</p></section>`;
 h+=`<section class="sec"><h3>Temperatur, Puls und Blutdruck</h3><div class="grid2">${fld(r,'t1',L[0],'°C')}${fld(r,'hr1',L[2],'bpm','numeric')}</div><div class="grid2 mt8">${fld(r,'bps1','Blutdruck sys.','mmHg','numeric')}${fld(r,'bpd1','Blutdruck dia.','mmHg','numeric')}</div><details class="card mt8"${(r.t2!=null||r.hr2!=null||r.bps2!=null||r.bpd2!=null)?' open':''}><summary>Nachmittags</summary><div class="grid2">${fld(r,'t2',L[1],'°C')}${fld(r,'hr2',L[3],'bpm','numeric')}</div><div class="grid2 mt8">${fld(r,'bps2','Blutdruck sys.','mmHg','numeric')}${fld(r,'bpd2','Blutdruck dia.','mmHg','numeric')}</div></details></section>`;
 h+=medSection(d)+ankleSection(d);
 h+=`<section class="sec"><h3>Aktivität und Schlaf</h3><div class="grid3">${fld(r,'cardio','Cardio','min','numeric')}${fld(r,'steps','Schritte','','numeric')}${fld(r,'sleep','Schlaf','h')}</div></section>`;
 h+=`<section class="sec"><h3>Training und Verdauung</h3><div class="card list">
  <div class="srow"><span>Einheit</span><select class="txt w-auto" data-f="unit"><option value="">Keine</option>${units.map(u=>`<option ${r.unit===u?'selected':''}>${esc(u)}</option>`).join('')}${r.unit&&!units.includes(r.unit)?`<option selected>${esc(r.unit)}</option>`:''}</select></div>
  <div class="srow"><span>Bauchtraining</span><button class="tog ${r.abs?'on':''}" data-a="abs" aria-label="Bauchtraining"></button></div>
  <div class="srow"><span>Stuhlgang</span><div class="step"><button class="ib" data-a="stool" data-d="-1" aria-label="weniger">−</button><b>${num(r.stool)??0}</b><button class="ib" data-a="stool" data-d="1" aria-label="mehr">+</button></div></div></div><h3 class="mt16">Konsistenz nach Bristol-Skala</h3>${stoolPicker(r)}${stoolHist()}</section>`;
 h+=`<section class="sec"><details class="card"${(r.supps||[]).length?' open':''}><summary>Supplements${(r.supps||[]).length?` · ${(r.supps||[]).length}`:''}</summary><div class="chips mt8">${S.settings.supps.map(s=>chip(s,(r.supps||[]).includes(s),'supp')).join('')}</div><button class="link mt8" data-a="suppall">Alle abhaken</button></details></section>`;
 h+=`<section class="sec"><h3>Tags</h3><div class="chips">${S.settings.tags.map(s=>chip(s,(r.tags||[]).includes(s),'tag')).join('')}</div><div class="addrow"><input class="txt" id="newtag" placeholder="Neuer Tag"><button class="ib" data-a="addtag" aria-label="Tag hinzufügen">+</button></div></section>`;
 h+=`<section class="sec"><h3>Notiz</h3><textarea class="txt" rows="3" data-f="note" placeholder="Wie lief der Tag?">${esc(r.note||'')}</textarea></section>`;
 h+=cmpCard();
 return h}
