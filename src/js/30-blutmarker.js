/* ---------- Referenzbereiche ----------
   Orientierungswerte für erwachsene Männer. Labore rechnen mit eigenen Bereichen,
   verbindlich ist immer der Befund. Die Werte sind in den Einstellungen änderbar. */
const REF={
 'TSH':[0.5,2.5],'fT3':[3,4.2],'fT4':[1.1,1.6],'TPO-AK':[null,10],'Tg-AK':[null,20],
 'Testosteron gesamt':[550,1000],'SHBG':[20,45],'Albumin':[4.2,5],
 'Estradiol':[20,35],'Progesteron':[0.1,0.5],'LH':[2,7],'FSH':[2,8],
 'Prolaktin':[null,10],'DHEA-S':[250,449],
 'Ferritin':[50,150],'Eisen (Serum)':[70,140],'Transferrin':[220,330],
 'Transferrinsättigung':[25,40],'Löslicher Transferrinrezeptor':[null,1.5],
 'Hämatokrit':[42,50],'Hämoglobin':[14,17],
 'Glukose nüchtern':[75,90],'Insulin nüchtern':[2,6],'HOMA-Index':[null,1],'HbA1c':[4.8,5.3],
 'ApoB':[null,80],'LDL':[null,100],'HDL':[50,null],'Triglyceride':[null,90],
 'Homocystein':[5,9],'hs-CRP':[null,1],'GGT':[null,25],
 'Kreatinin':[0.7,1.2],'Cystatin C':[null,0.85],
 'eGFR (Cystatin C)':[100,null],'eGFR (Kreatinin)':[90,null],
 'CK':[39,308],'hs-Troponin T':[null,6],'NT-proBNP':[null,50],
 'Gesamtcholesterin':[null,180],'Non-HDL':[null,110],'Freies Testosteron (Vermeulen)':[0.09,0.178],'Reverse T3':[0.08,0.23],'Erythrozyten':[4.1,5.7],'MCV':[81,99],'Leukozyten':[3.7,10.1],'Thrombozyten':[150,361],
 'Vitamin D (25-OH)':[40,60],'Calcium':[2.2,2.5],'Vitamin A (Retinol)':[400,800],'Kupfer':[80,130]};
/* Der Laborbereich daneben. Ausserhalb davon faerbt die App kraeftiger,
   weil das dann kein Zielwert mehr ist, sondern ein Befund. */
const REFLAB={
 'TSH':[0.4,4],'fT3':[2.3,4.2],'fT4':[0.8,1.8],'TPO-AK':[null,34],'Tg-AK':[null,115],
 'Testosteron gesamt':[300,1000],'SHBG':[18,54],'Albumin':[3.5,5.2],
 'Estradiol':[10,40],'Progesteron':[0.1,0.5],'LH':[1.7,8.6],'FSH':[1.5,12.4],
 'Prolaktin':[4,15],'DHEA-S':[160,449],
 'Ferritin':[30,400],'Eisen (Serum)':[59,158],'Transferrin':[200,360],
 'Transferrinsättigung':[16,45],'Löslicher Transferrinrezeptor':[0.76,1.76],
 'Hämatokrit':[40,52],'Hämoglobin':[13.5,17.5],
 'Glukose nüchtern':[70,99],'Insulin nüchtern':[2,25],'HOMA-Index':[null,2],'HbA1c':[4,5.6],
 'ApoB':[null,100],'LDL':[null,116],'HDL':[40,null],'Triglyceride':[null,150],
 'Homocystein':[5,12],'hs-CRP':[null,3],'GGT':[10,71],
 'Kreatinin':[0.7,1.2],'Cystatin C':[0.5,0.96],
 'eGFR (Cystatin C)':[90,null],'eGFR (Kreatinin)':[90,null],
 'CK':[39,308],'hs-Troponin T':[null,14],'NT-proBNP':[null,125],
 'Gesamtcholesterin':[null,200],'Non-HDL':[null,145],'Freies Testosteron (Vermeulen)':[0.057,0.178],'Reverse T3':[0.08,0.23],'Erythrozyten':[4.1,5.7],'MCV':[81,99],'Leukozyten':[3.7,10.1],'Thrombozyten':[150,361],
 'Vitamin D (25-OH)':[30,70],'Calcium':[2.1,2.6],'Vitamin A (Retinol)':[300,900],'Kupfer':[70,140],
 'GOT (AST)':[null,50],'GPT (ALT)':[null,50],'Alkalische Phosphatase':[40,129],'Bilirubin':[null,1.1],
 'LDH':[135,250],'Natrium':[135,145],'Kalium':[3.5,5.1],'Magnesium':[0.7,1.05],
 'Harnstoff':[17,43],'Harnsäure':[3.4,7],'Gesamteiweiß':[6.4,8.3],
 'Vitamin B12':[191,663],'Folsäure':[4.6,18.7],'BSG':[null,10],'CRP':[null,5],
 'Retikulozyten':[5,16],'MCH':[27,34],'MCHC':[32,36],
 'Neutrophile':[42,76],'Lymphozyten':[18,45],'Monozyten':[3,10],'Eosinophile':[1,7],'Basophile':[null,2],
 'Freier Androgen-Index':[35,93],'Freies Testosteron (ELISA)':[7,22.7],'DHT':[26.7,69.5]};
/* Marker, die nur in älteren Befunden vorkommen. Sie stehen nicht im Eingabeformular,
   bekommen aber Einheit und Laborbereich, damit Tabelle und Verlauf sie richtig zeigen. */
const MKARCH=[['GOT (AST)','U/l'],['GPT (ALT)','U/l'],['Alkalische Phosphatase','U/l'],['Bilirubin','mg/dl'],
 ['LDH','U/l'],['Natrium','mmol/l'],['Kalium','mmol/l'],['Magnesium','mmol/l'],
 ['Harnstoff','mg/dl'],['Harnsäure','mg/dl'],['Gesamteiweiß','g/dl'],
 ['Vitamin B12','pg/ml'],['Folsäure','ng/ml'],['BSG','mm/h'],['CRP','mg/l'],
 ['Retikulozyten','‰'],['MCH','pg'],['MCHC','g/dl'],
 ['Neutrophile','%'],['Lymphozyten','%'],['Monozyten','%'],['Eosinophile','%'],['Basophile','%'],
 ['Freier Androgen-Index',''],['Freies Testosteron (ELISA)','pg/ml'],['DHT','ng/dl']];
/* Reihenfolge für Tabelle und Auswahl: erst dein Panel, dann die Archivmarker */
function wOrd(a,MKs){const o=MKs.map(m=>m.n).concat(MKARCH.map(x=>x[0]));
 const ix=n=>{const i=o.indexOf(n);return i<0?999:i};
 return a.slice().sort((x,y)=>ix(x)-ix(y)||x.localeCompare(y,'de'))}
/* Panel-Umbau: vier raus, fünfzehn rein, nach Gruppen sortiert.
   Wird einmal angewandt, danach steht mkV und es passiert nichts mehr. */
const MKV=6;
const MKDROP=['Cortisol morgens','Testosteron frei','GOT (AST)','GPT (ALT)','CK-MB'];
const MKLIST=[
 ['TSH','mU/l'],['fT3','pg/ml'],['fT4','ng/dl'],['Reverse T3','ng/ml'],['TPO-AK','IU/ml'],['Tg-AK','IU/ml'],
 ['Testosteron gesamt','ng/dl'],['Freies Testosteron (Vermeulen)','µg/l'],['SHBG','nmol/l'],['Albumin','g/dl'],['Estradiol','pg/ml'],
 ['Progesteron','ng/ml'],['LH','U/l'],['FSH','U/l'],['Prolaktin','ng/ml'],['DHEA-S','µg/dl'],
 ['Ferritin','ng/ml'],['Eisen (Serum)','µg/dl'],['Transferrin','mg/dl'],
 ['Transferrinsättigung','%'],['Löslicher Transferrinrezeptor','mg/l'],
 ['Hämatokrit','%'],['Hämoglobin','g/dl'],['Erythrozyten','/pl'],['MCV','fl'],['Leukozyten','/nl'],['Thrombozyten','/nl'],
 ['Glukose nüchtern','mg/dl'],['Insulin nüchtern','µU/ml'],['HOMA-Index',''],['HbA1c','%'],
 ['ApoB','mg/dl'],['Gesamtcholesterin','mg/dl'],['LDL','mg/dl'],['HDL','mg/dl'],['Non-HDL','mg/dl'],['Triglyceride','mg/dl'],
 ['Homocystein','µmol/l'],['hs-CRP','mg/l'],
 ['GGT','U/l'],
 ['Kreatinin','mg/dl'],['Cystatin C','mg/l'],
 ['eGFR (Cystatin C)','ml/min'],['eGFR (Kreatinin)','ml/min'],
 ['CK','U/l'],['hs-Troponin T','ng/l'],['NT-proBNP','pg/ml'],
 ['Vitamin D (25-OH)','ng/ml'],['Calcium','mmol/l'],['Vitamin A (Retinol)','µg/l'],['Kupfer','µg/dl']];
function markerSync(){
 if((num(S.settings.mkV)||0)>=MKV)return 0;
 const old=S.settings.markers||[],by={};
 old.forEach(m=>{by[m.n]=m});
 const gl=(a,b)=>(a==null&&b==null)||(a!=null&&b!=null&&Math.abs(a-b)<1e-9);
 const eigenerBereich=(o,n)=>{const L=REFLAB[n];
  if(!L)return o.lo!==undefined||o.hi!==undefined;
  return !(gl(o.lo==null?null:o.lo,L[0])&&gl(o.hi==null?null:o.hi,L[1]))};
 const out=MKLIST.map(([n,u])=>{const o=by[n]||{};
  const m={n:n,u:o.u||u};
  if(eigenerBereich(o,n)){
   if(o.lo!==undefined)m.lo=o.lo;
   if(o.hi!==undefined)m.hi=o.hi;
  }
  return m});
 const eigen=old.filter(m=>!MKLIST.some(x=>x[0]===m.n)&&!MKDROP.includes(m.n));
 S.settings.markers=out.concat(eigen);
 S.settings.mkV=MKV;
 return 1;
}
/* Marker, die nach harten Einheiten regelmäßig erhöht sind */
const REFTRAIN=['CK','hs-CRP','Kreatinin','eGFR (Kreatinin)','GOT (AST)','GPT (ALT)','CK-MB'];
function refFill(){
 let n=0;
 (S.settings.markers||[]).forEach(m=>{
  if(m.lo!==undefined||m.hi!==undefined)return;
  const r=REF[m.n];if(!r)return;
  m.lo=r[0];m.hi=r[1];n++;
 });
 return n;
}
function refTxt(m){
 if(m.lo==null&&m.hi==null)return '';
 if(m.lo==null)return 'bis '+dv(m.hi);
 if(m.hi==null)return 'ab '+dv(m.lo);
 return dv(m.lo)+' bis '+dv(m.hi);
}
function refState(name,v){
 const m=(S.settings.markers||[]).find(x=>x.n===name)||{};
 const L=REFLAB[name];
 if(v==null||(!L&&m.lo==null&&m.hi==null))return '';
 if(L){
  if(L[0]!=null&&v<L[0])return 'hart-lo';
  if(L[1]!=null&&v>L[1])return 'hart-hi';
 }
 if(m.lo!=null&&v<m.lo)return 'ziel-lo';
 if(m.hi!=null&&v>m.hi)return 'ziel-hi';
 return 'in';
}
const REFMARK={'hart-lo':'\u25bc\u25bc','hart-hi':'\u25b2\u25b2',
 'ziel-lo':'\u25bc','ziel-hi':'\u25b2',in:''};
const REFHART=s=>s==='hart-lo'||s==='hart-hi';
