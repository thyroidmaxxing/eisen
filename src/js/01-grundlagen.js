
'use strict';
const C={red:'#D6453D',blue:'#3B7BDB',yel:'#E7B431',grn:'#3FA05E',chalk:'#ECEAE4',mut:'#98A2AC',bg:'#1B1F23'};
const PLATE=[C.red,C.blue,C.yel,C.grn,C.chalk];
const PHC={'Diät':C.blue,'Reverse':C.yel,'Aufbau':C.grn,'Erhaltung':C.mut};
const RATE={gut:C.grn,mittel:C.yel,schlecht:C.red},RORD=['gut','mittel','schlecht'];
const NUMF='ui-rounded,-apple-system,system-ui,Roboto,sans-serif',SANSF='-apple-system,system-ui,Roboto,sans-serif';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const todayStr=()=>iso(new Date());
const pd=s=>new Date(s+'T12:00:00');
const tms=s=>pd(s).getTime();
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const daysBetween=(a,b)=>Math.round((tms(b)-tms(a))/864e5);
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const dv=v=>v==null||v===''?'':String(v).replace('.',',');
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const last=a=>a&&a.length?a[a.length-1]:null;
const rnd=x=>Math.round(x*100)/100;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmt=(n,d=1)=>n==null||!isFinite(n)?'–':n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const sg=(n,d=1)=>n==null||!isFinite(n)?'–':(n>0?'+':n<0?'−':'±')+fmt(Math.abs(n),d);
const p2=n=>String(n).padStart(2,'0');
const WDL=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const fD=s=>{const d=pd(s);return `${p2(d.getDate())}.${p2(d.getMonth()+1)}.${d.getFullYear()}`};
const fDs=s=>{const d=pd(s);return `${p2(d.getDate())}.${p2(d.getMonth()+1)}.`};
const e1rm=(w,r)=>{w=num(w);r=num(r);return w&&r?w*(1+r/30):null};
const dot=(c,cls='')=>`<i class="dot ${cls}" style="background-color:${c}"></i>`;
const chip=(v,on,a)=>`<button class="chip ${on?'on':''}" data-a="${a}" data-v="${esc(v)}">${esc(v)}</button>`;
const agoTxt=d=>{const n=daysBetween(d,todayStr());return n<=0?'heute':n===1?'gestern':`vor ${n} Tagen`};

/* Speicher: IndexedDB, Fallback im Arbeitsspeicher */
const DB={db:null,mem:null,
 open(){return new Promise(res=>{try{const r=indexedDB.open('eisen',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{DB.db=r.result;res()};r.onerror=()=>res()}catch(e){res()}})},
 get(k){return new Promise(res=>{if(!DB.db)return res(DB.mem);try{const q=DB.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)}catch(e){res(null)}})},
 set(k,v){return new Promise(res=>{if(!DB.db){DB.mem=v;return res()}try{const tx=DB.db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>res()}catch(e){res()}})}};
let saveT=null;
function save(){OWN=null;S._ts=Date.now();clearTimeout(saveT);saveT=setTimeout(()=>DB.set('state',S),300);if(typeof cloudSave==='function')cloudSave()}

/* Standardplan: PPLOKUK aus dem Juni-Stand */
function X(name,muscle,spec,rest=90){const [g,rir]=spec.split('@');const sets=[];g.split(',').forEach(p=>{const m=p.trim().match(/(\d+)x(\d+)-(\d+)/);for(let i=0;i<+m[1];i++)sets.push({min:+m[2],max:+m[3],rir})});return {id:uid(),name,muscle,setup:'',rest,inc:null,sets}}
const ABS=()=>[X('Cable Crunches kniend','Bauch','3x8-12@0-1'),X('Cable Crunches stehend','Bauch','3x12-15@0-1')];
function defaultPlan(){return {rotation:['Push','Pull','Legs','Off','OK','Legs 2','Off'],days:[
 {name:'Push',ex:[X('Multipresse Incline Press','obere Brust','1x4-7,1x7-10@0-1'),X('Flachbankdrücken KH/LH','mittlere Brust','1x5-8,1x8-11@0-1'),X('KH Schulterdrücken','vordere Schulter','1x7-10,1x10-13@0-1'),X('Negative Butterfly','Brust Iso','1x10-13,1x13-16@0-1'),X('Machine Side Raises','seitliche Schulter','1x8-11,2x11-14@0'),X('Cross Body Triceps Extension','Trizeps allgemein','1x7-10,1x10-13@0'),X('Katana Triceps Extension','Trizeps langer Kopf','1x10-13,2x13-16@0'),...ABS()]},
 {name:'Pull',ex:[X('Neutral Grip Pull Down','Lat vertikal','1x6-9,1x9-12@0-1'),X('Neutral Grip Machine Row','Lat horizontal','1x7-10,1x10-13@0-1'),X('Chest Supported T-Bar Row','Trapez','1x5-8,2x8-11@0-1'),X('Wide Grip Pull Down','Lat allgemein','1x8-11,1x11-14@0-1'),X('Rev. Pec Deck','hintere Schulter','1x10-13,2x13-16@0'),X('Machine Preacher Curl','Bizeps','1x7-10,1x10-13@0'),X('KH Hammer Curl','Brachialis','1x9-12,2x12-15@0'),...ABS()]},
 {name:'Legs',ex:[X('Leg Extension','Quad Iso','1x7-10,1x10-13@0-1'),X('Hack Squat / Pendulum','Quad','1x4-7,1x7-10@1-2',180),X('Seated Ham Curl','Hamstring Iso','1x8-11,2x11-14@0-1'),X('Leg Press','Quad','1x8-11,1x11-14@1'),X('RDL','Hamstring Hinge','1x5-8,1x8-11@1-2'),X('Wadenheben stehend, Innenrotation','Wade','1x7-10,2x10-13@0'),...ABS()]},
 {name:'OK',ex:[X('KH Seitheben','seitliche Schulter','1x10-13,2x13-16@0'),X('Machine Flat Press','mittlere Brust','1x5-8,2x8-11@0-1'),X('Langhantelrudern schwer','Trapez','1x5-8,2x8-11@0-1'),X('Incline Cable Press','obere Brust','1x7-10,2x10-13@0-1'),X('Lat Pull Down einarmig','Lat vertikal','1x8-11,2x11-14@0-1'),X('SZ Cable Curl','Bizeps','1x8-11,2x11-14@0'),X('Overhead Triceps Ext. mit Bank','Trizeps langer Kopf','1x9-12,2x12-15@0'),...ABS()]},
 {name:'Legs 2',ex:[X('Lying Ham Curl','Hamstring Iso','1x7-10,2x10-13@0-1'),X('RDL','Hamstring Hinge','1x4-7,1x7-10@1-2'),X('Hackenschmidt','Quad','1x7-10,1x10-13@1'),X('Single Leg Leg Extension','Quad Iso','1x9-12,2x12-15@0'),X('Seated Adduction','Adduktoren','1x9-12,1x12-15@0'),X('Seated Abduction','Abduktoren','2x12-15@0'),X('Wadenheben sitzend, Außenrotation','Wade','1x10-13,2x13-16@0'),...ABS()]}]}}
const MK=[['TSH','mU/l'],['fT3','pg/ml'],['fT4','ng/dl'],['TPO-AK','IU/ml'],['Tg-AK','IU/ml'],['Testosteron gesamt','ng/dl'],['Testosteron frei','pg/ml'],['Estradiol','pg/ml'],['SHBG','nmol/l'],['LH','U/l'],['FSH','U/l'],['Prolaktin','ng/ml'],['DHEA-S','µg/dl'],['Cortisol morgens','µg/dl'],['Hämatokrit','%'],['Hämoglobin','g/dl'],['Ferritin','ng/ml'],['Vitamin D (25-OH)','ng/ml'],['HbA1c','%'],['Glukose nüchtern','mg/dl'],['LDL','mg/dl'],['HDL','mg/dl'],['Triglyceride','mg/dl'],['GOT (AST)','U/l'],['GPT (ALT)','U/l'],['GGT','U/l'],['Kreatinin','mg/dl'],['CK','U/l'],['Vitamin A (Retinol)','µg/l'],['Kupfer','µg/dl']];
function fresh(){return {v:1,days:{},photos:[],meds:{v:[]},sessions:[],measures:[],blood:[],tolerance:[],phases:[],active:null,plan:defaultPlan(),
 cycle:{n:18,week:1,len:6,intro:true,deload:true,start:todayStr(),hist:[]},
 settings:{inc:2.5,bkPhotos:false,backupDays:7,lastBackup:null,measureEvery:28,photoEvery:14,bloodEvery:90,
  labels:['Temp morgens','Temp nachmittags','Puls morgens','Puls nachmittags'],
  supps:['Kreatin','Vitamin D3','Magnesium','Omega-3','Elektrolyte','EAA'],
  tags:['Migräne','Kopfschmerzen','Schlecht geschlafen','Stress','Refeed','Energie hoch','Energie tief','Völlegefühl'],
  pre:['Nüchtern','Koffein','Pre-Stack','Nach Mahlzeit'],
  mfields:['Taille (Nabel)','Hüfte','Brust','Arm rechts','Oberschenkel rechts','Wade rechts','KFA %'],
  markers:MK.map(([n,u])=>({n,u}))}}}
function migrate(st){const f=fresh();for(const k in f)if(st[k]==null)st[k]=f[k];for(const k in f.settings)if(st.settings[k]==null)st.settings[k]=f.settings[k];for(const k in f.cycle)if(st.cycle[k]==null)st.cycle[k]=f.cycle[k];return st}

let S=null;
const ui={tab:'heute',date:todayStr(),prog:'gewicht',health:'koerper',range:'3M',ex:null,metric:'t1',tag:null,mf:null,bm:null,openDay:null,edit:null,
 mform:{date:todayStr(),vals:{}},bform:{date:todayStr(),vals:{}},tform:{name:'',rate:'gut',note:''},phform:{type:'Diät',date:todayStr()},pendingImport:null};
const dayRec=d=>S.days[d]||(S.days[d]={});
