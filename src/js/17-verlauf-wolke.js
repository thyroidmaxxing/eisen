/* ---------- Sheet-Historie, Fotos und Wolke ----------
   Historie liegt schreibgeschützt neben der App und wird nur gelesen.
   Fotos gehen in den Artefaktspeicher, sonst in die lokale Datenbank.
   Die Wolke meldet sich nur, wenn die Seite als Artefakt läuft. */
let HIST=null,AS=null,ADB=null,DL=null,PURL={},cloudT=null,CLOUD='aus',CLOUDMSG='',CLOUDTRY=0,SEEDED=false;

async function loadHist(){
 if(DB.db){const h=await DB.get('hist');if(histOk(h)){HIST=h;HISTFEST=true;return}}
 try{const r=await fetch('data/history.json',{cache:'force-cache'});if(r.ok){const h=await r.json();if(histOk(h)){HIST=h;await histSave();return}}}catch(e){}
 try{HIST=JSON.parse(localStorage.getItem('eisen.hist')||'null')}catch(e){}
}
function histInfo(){
 if(!HIST||!HIST.w)return null;
 return {n:HIST.n||HIST.w.length,von:HIST.w[0][0],bis:HIST.w[HIST.w.length-1][0]};
}
const withTimeout=(pr,ms)=>Promise.race([pr,new Promise(r=>setTimeout(()=>r(null),ms))]);

/* Erststart ohne Wolke, also auf GitHub Pages: der mitgelieferte Stand wird einmal
   übernommen. Nur wenn lokal wirklich nichts liegt, vorhandene Daten bleiben unberührt. */
async function seedLocal(st){
 if(typeof claude!=='undefined'&&claude.use)return false;
 if(st&&(Object.keys(st.days||{}).length||(st.sessions||[]).length))return false;
 try{
  const r=await fetch('data/seed.json',{cache:'force-cache'});
  if(!r.ok)return false;
  const d=await r.json();
  if(!d||!d.s)return false;
  S=migrate(d.s);
  S._ts=d.ts||Date.now();
  await DB.set('state',S);
  SEEDED=true;
  return true;
 }catch(e){return false}
}
async function cloudInit(){
 if(typeof claude==='undefined'||!claude.use){CLOUD='lokal';return}
 /* der Speicher meldet sich manchmal erst Sekunden nach dem Laden, darum mehrere Anläufe */
 for(const wait of [0,1500,4000,8000]){
  if(wait)await new Promise(r=>setTimeout(r,wait));
  CLOUDTRY++;
  try{ADB=await withTimeout(claude.use('db'),12000)}catch(e){ADB=null;CLOUDMSG=(e&&(e.code||e.message))||'Fehler'}
  if(ADB)break;
  if(!CLOUDMSG)CLOUDMSG='keine Antwort';
 }
 CLOUD=ADB?'an':'blockiert';
 /* Fotospeicher und Download werden erst später gebraucht, die bremsen den Start nicht */
 withTimeout(claude.use('assets'),15000).then(x=>{AS=x}).catch(()=>{});
 withTimeout(claude.use('downloads'),15000).then(x=>{DL=x}).catch(()=>{});
}
/* Schnappschuesse des Speichers sind eingefroren, darum immer eine eigene Kopie */
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
const docGet=async p=>{try{const s=await ADB.doc(p).get();return s.exists?clone(s.data()):null}catch(e){return null}};
const docSet=async(p,b)=>{try{await ADB.doc(p).set(b);return true}catch(e){return false}};
function byYear(list){const o={};(list||[]).forEach(x=>{const y=(x.date||'').slice(0,4);if(y)(o[y]=o[y]||[]).push(x)});return o}
async function cloudPull(){
 if(!ADB)return null;
 const main=await docGet('state/main');
 if(!main||!main.s)return null;
 const st=clone(main.s);st.sessions=[];
 for(const y of (main.years||[])){const d=await docGet('sess/'+y);if(d&&d.s)st.sessions.push(...d.s)}
 st.sessions.sort((a,b)=>a.date<b.date?-1:(a.date>b.date?1:0));
 return {st:st,ts:main.ts||0};
}
async function cloudPush(){
 if(!ADB||!S)return;
 const by=byYear(S.sessions),years=Object.keys(by).sort(),copy=Object.assign({},S);
 delete copy.sessions;
 const ts=S._ts||Date.now();
 if(!await docSet('state/main',{s:copy,years:years,ts:ts}))return;
 for(const y of years)await docSet('sess/'+y,{s:by[y],ts:ts});
}
function cloudSave(){if(!ADB)return;clearTimeout(cloudT);cloudT=setTimeout(cloudPush,1500)}
