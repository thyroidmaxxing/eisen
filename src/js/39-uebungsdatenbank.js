/* ---------- Übungsdatenbank ----------
   Eigene Sammlung gängiger Studioübungen, läuft offline mit.
   Zeile: Name|Zielmuskel|Gerät|Art|Suchwörter und andere Namen
   Gerät: L Langhantel, K Kurzhantel, M Maschine, S Seilzug, P Multipresse, G Körpergewicht, X Sonstiges
   Art:   A schwere Grundübung, B Mehrgelenk, I Isolation, R Wade und Bauch, F Nacken
   Aus der Art kommen Sätze, Bereiche und Pause als Startwert. */
const UEBDB_ROH=`
Bankdrücken Langhantel|mittlere Brust|L|A|bench press,flachbank,flachbankdrücken
Bankdrücken Kurzhantel|mittlere Brust|K|B|dumbbell bench press,flachbankdrücken kh
Bankdrücken Multipresse|mittlere Brust|P|B|smith machine bench press
Bankdrücken eng|Trizeps allgemein|L|B|close grip bench press,enges bankdrücken
Schrägbankdrücken Langhantel|obere Brust|L|A|incline bench press
Schrägbankdrücken Kurzhantel|obere Brust|K|B|incline dumbbell press
Schrägbankdrücken Multipresse|obere Brust|P|B|smith incline press,multipresse schrägbank,multipresse incline press
Schrägbankdrücken Maschine|obere Brust|M|B|incline chest press,incline machine press
Negativbankdrücken Langhantel|untere Brust|L|B|decline bench press
Negativbankdrücken Kurzhantel|untere Brust|K|B|decline dumbbell press
Negativdrücken Maschine|untere Brust|M|B|decline chest press
Brustpresse Maschine|mittlere Brust|M|B|chest press,brustpresse,machine flat press
Brustpresse einarmig|mittlere Brust|M|B|single arm chest press,unilateral
Brustpresse Seilzug|mittlere Brust|S|B|cable chest press
Schrägdrücken Seilzug|obere Brust|S|B|incline cable press
Butterfly Maschine|Brust Iso|M|I|pec deck,butterfly gerät,butterfly,pec fly
Negativ-Butterfly Seilzug|untere Brust|S|I|decline cable fly,negative butterfly,high to low fly
Fliegende Kurzhantel|Brust Iso|K|I|dumbbell fly,flys
Fliegende Schrägbank Kurzhantel|obere Brust|K|I|incline dumbbell fly
Kabelzug-Crossover Mitte|Brust Iso|S|I|cable crossover,cable fly
Kabelzug-Crossover von unten|obere Brust|S|I|low to high cable fly
Fliegende Seilzug auf Bank|Brust Iso|S|I|flat bench cable fly
Dips mit Vorlage|untere Brust|G|B|chest dips,barrendips brust
Dips Maschine|untere Brust|M|B|assisted dips,dip machine
Liegestütze|mittlere Brust|G|B|push ups,push up
Liegestütze erhöht|obere Brust|G|B|decline push up
Überzüge Kurzhantel|Brust Iso|K|I|dumbbell pullover
Klimmzüge Obergriff|Lat vertikal|G|B|pull ups,pull up
Klimmzüge Untergriff|Lat vertikal|G|B|chin ups,chin up
Klimmzüge neutraler Griff|Lat vertikal|G|B|neutral grip pull up
Klimmzüge Maschine|Lat vertikal|M|B|assisted pull up,klimmzughilfe
Latzug breit|Lat allgemein|S|B|lat pulldown,wide grip pull down,latziehen breit
Latzug eng|Lat vertikal|S|B|close grip pulldown,latziehen eng
Latzug neutraler Griff|Lat vertikal|S|B|neutral grip pull down,parallelgriff
Latzug Untergriff|Lat vertikal|S|B|reverse grip pulldown,underhand
Latzug einarmig|Lat vertikal|S|B|single arm lat pulldown,lat pull down einarmig
Latzug Maschine|Lat vertikal|M|B|plate loaded pulldown,high row machine
Iliac Pulldown|Lat vertikal|S|B|iliac pull down,unterer lat
Überzüge Maschine|Lat Iso|M|I|pullover machine,nautilus pullover
Überzüge Seilzug mit Seil|Lat Iso|S|I|rope pullover,cable pullover
Straight Arm Pulldown|Lat Iso|S|I|gestreckte arme,latdrücken
Rudern Langhantel Obergriff|Trapez|L|A|barbell row,bent over row,langhantelrudern,langhantelrudern schwer
Rudern Langhantel Untergriff|Trapez|L|A|yates row,underhand row,langhantelrudern untergriff
Pendlay Row|Trapez|L|A|rudern vom boden
Rudern Kurzhantel einarmig|Lat horizontal|K|B|one arm dumbbell row,kurzhantelrudern
Rudern Kurzhantel auf Schrägbank|Trapez|K|B|chest supported dumbbell row,incline row
Rudern Kabelzug sitzend eng|Lat horizontal|S|B|seated cable row,kabelrudern
Rudern Kabelzug sitzend breit|Trapez|S|B|wide grip cable row
Rudern Kabelzug einarmig|Lat horizontal|S|B|single arm cable row
Rudern Maschine brustgestützt|Lat horizontal|M|B|chest supported row,machine row,neutral grip machine row
Rudern Maschine einarmig|Lat horizontal|M|B|single arm machine row,maschinenrudern einarmig
T-Bar-Rudern|Trapez|L|A|t bar row,landmine row
T-Bar-Rudern brustgestützt|Trapez|M|B|chest supported t bar row
Meadows Row|Lat horizontal|L|B|landmine einarmig
Seal Row|Trapez|L|B|liegendes rudern
Rudern Multipresse|Trapez|P|B|smith machine row
Rudern umgekehrt|Trapez|G|B|inverted row,australian pull up
Kreuzheben|unterer Rücken|L|A|deadlift,conventional deadlift
Kreuzheben Sumo|Gesäß|L|A|sumo deadlift
Kreuzheben Trap-Bar|Quad|L|A|trap bar deadlift,hex bar
Rack Pulls|unterer Rücken|L|A|teilkreuzheben,block pull
Rückenstrecker|unterer Rücken|G|I|back extension,hyperextension,hyperextensions
Rückenstrecker Maschine|unterer Rücken|M|I|lower back machine
Good Mornings|unterer Rücken|L|B|good morning
Shrugs Kurzhantel|Trapez oben|K|I|dumbbell shrugs,schulterheben
Shrugs Langhantel|Trapez oben|L|I|barbell shrugs
Shrugs Maschine|Trapez oben|M|I|machine shrugs
Shrugs Seilzug|Trapez oben|S|I|cable shrugs
Shrugs Multipresse|Trapez oben|P|I|smith machine shrugs
Kelso Shrugs|Trapez|K|I|brustgestützte shrugs
Farmers Walk|Trapez oben|K|I|farmer walk,koffertragen
Schulterdrücken Langhantel stehend|vordere Schulter|L|A|overhead press,military press,ohp
Schulterdrücken Langhantel sitzend|vordere Schulter|L|A|seated barbell press
Schulterdrücken Kurzhantel|vordere Schulter|K|B|dumbbell shoulder press,schulterdrücken kh,kh schulterdrücken
Schulterdrücken Maschine|vordere Schulter|M|B|machine shoulder press
Schulterdrücken Multipresse|vordere Schulter|P|B|smith shoulder press
Schulterdrücken Seilzug|vordere Schulter|S|B|cable shoulder press
Arnold Press|vordere Schulter|K|B|arnold drücken
Landmine Press|vordere Schulter|L|B|landmine drücken
Frontheben Kurzhantel|vordere Schulter|K|I|front raise
Frontheben Seilzug|vordere Schulter|S|I|cable front raise
Seitheben Kurzhantel|seitliche Schulter|K|I|lateral raise,side raises,kh seitheben
Seitheben Kurzhantel sitzend|seitliche Schulter|K|I|seated lateral raise
Seitheben Schrägbank|seitliche Schulter|K|I|incline lateral raise,lying lateral raise
Seitheben Seilzug|seitliche Schulter|S|I|cable lateral raise
Seitheben Seilzug hinter dem Rücken|seitliche Schulter|S|I|behind the back cable raise
Seitheben Seilzug beidarmig|seitliche Schulter|S|I|crossover lateral raise,y raise
Seitheben Maschine|seitliche Schulter|M|I|machine lateral raise,machine side raises
Seitheben Maschine umgekehrt|seitliche Schulter|M|I|reverse seated lateral raise,seitheben maschine umgekehrt sitzend
Aufrechtes Rudern Langhantel|seitliche Schulter|L|B|upright row
Aufrechtes Rudern Seilzug|seitliche Schulter|S|B|cable upright row
Reverse Butterfly Maschine|hintere Schulter|M|I|rev. pec deck,reverse pec deck,rear delt machine,butterfly reverse
Reverse Fly Kurzhantel|hintere Schulter|K|I|vorgebeugtes seitheben,rear delt fly
Reverse Fly Schrägbank|hintere Schulter|K|I|incline rear delt fly
Reverse Fly Seilzug|hintere Schulter|S|I|cable rear delt fly,crossover hintere schulter
Reverse Fly Seilzug einarmig|hintere Schulter|S|I|single arm rear delt cable
Face Pulls|hintere Schulter|S|I|face pull
Rudern hintere Schulter|hintere Schulter|K|B|rear delt row
Außenrotation Seilzug|Rotatorenmanschette Schulter|S|F|external rotation
Innenrotation Seilzug|Rotatorenmanschette Schulter|S|F|internal rotation
Bizepscurls Langhantel|Bizeps|L|I|barbell curl,langhantelcurls
Bizepscurls SZ-Stange|Bizeps|L|I|ez bar curl,sz curls
Bizepscurls Kurzhantel|Bizeps|K|I|dumbbell curl,kurzhantelcurls
Bizepscurls Schrägbank|Bizeps langer Kopf|K|I|incline curl,incline dumbbell curl
Bizepscurls Seilzug|Bizeps|S|I|cable curl
Bizepscurls Seilzug SZ-Griff|Bizeps|S|I|sz cable curl
Bizepscurls Seilzug einarmig|Bizeps|S|I|single arm cable curl
Bayesian Curl|Bizeps langer Kopf|S|I|curl hinter dem körper,behind body cable curl
Bizepscurls Maschine|Bizeps|M|I|machine curl
Scottcurls SZ-Stange|Bizeps|L|I|preacher curl,larry scott
Scottcurls Kurzhantel|Bizeps|K|I|dumbbell preacher curl
Scottcurls Maschine|Bizeps|M|I|machine preacher curl
Konzentrationscurls|Bizeps|K|I|concentration curl
Spider Curls|Bizeps|K|I|spider curl
Drag Curls|Bizeps|L|I|drag curl
Hammercurls Kurzhantel|Brachialis|K|I|hammer curl,kh hammer curl
Hammercurls Seilzug|Brachialis|S|I|rope hammer curl
Hammercurls Schrägbank|Brachialis|K|I|incline hammer curl
Hammercurls Maschine|Brachialis|M|I|machine hammer curl
Reverse Curls|Brachialis|L|I|curls im obergriff
Trizepsdrücken Seil|Trizeps allgemein|S|I|rope pushdown,tricep pushdown
Trizepsdrücken Stange|Trizeps allgemein|S|I|bar pushdown,v bar pushdown
Trizepsdrücken einarmig|Trizeps allgemein|S|I|single arm pushdown
Trizepsdrücken Untergriff|Trizeps allgemein|S|I|reverse grip pushdown,trizepsdrücken seilzug untergriff
Trizepsdrücken über Kreuz|Trizeps allgemein|S|I|cross body triceps extension,crossover pushdown
Trizepsdrücken Maschine|Trizeps allgemein|M|I|triceps press machine
Trizeps über Kopf Seilzug|Trizeps langer Kopf|S|I|overhead cable extension,overhead triceps extension
Trizeps über Kopf Seilzug mit Bank|Trizeps langer Kopf|S|I|overhead triceps extension mit bank,overhead triceps ext. mit bank
Trizeps über Kopf Kurzhantel|Trizeps langer Kopf|K|I|dumbbell overhead extension
Trizeps über Kopf SZ-Stange|Trizeps langer Kopf|L|I|french press sitzend
Trizeps über Kopf Maschine|Trizeps langer Kopf|M|I|overhead extension machine
Katana Extension|Trizeps langer Kopf|S|I|katana triceps extension
Skull Crusher SZ-Stange|Trizeps allgemein|L|I|stirndrücken,lying triceps extension,french press liegend
Skull Crusher Kurzhantel|Trizeps allgemein|K|I|stirndrücken kurzhantel
JM Press|Trizeps allgemein|L|B|jm drücken
JM Press Multipresse|Trizeps allgemein|P|B|smith jm press
Trizeps-Kickbacks|Trizeps allgemein|K|I|kickback,triceps kickback
Trizeps-Kickbacks Seilzug|Trizeps allgemein|S|I|cable triceps kickback
Dips aufrecht|Trizeps allgemein|G|B|triceps dips,barrendips
Bankdips|Trizeps allgemein|G|B|bench dips
Unterarmcurls Langhantel|Unterarm Beuger|L|R|wrist curl,handgelenkbeugen
Unterarmcurls Kurzhantel|Unterarm Beuger|K|R|dumbbell wrist curl
Unterarmcurls Seilzug|Unterarm Beuger|S|R|cable wrist curl
Unterarmstrecken|Unterarm Strecker|K|R|reverse wrist curl,wrist extension
Griffkrafttrainer|Unterarm Beuger|X|R|gripper,handtrainer
Kniebeuge Langhantel|Quad|L|A|squat,back squat,kniebeugen
Kniebeuge High Bar|Quad|L|A|high bar squat
Kniebeuge Low Bar|Quad|L|A|low bar squat
Frontkniebeuge|Quad|L|A|front squat
Kniebeuge Multipresse|Quad|P|A|smith machine squat
Goblet Squat|Quad|K|B|kniebeuge kurzhantel
Box Squat|Quad|L|A|kastenkniebeuge
Hackenschmidt|Quad|M|A|hack squat,hacksquat maschine,hacksquat
Pendulum Squat|Quad|M|A|pendelkniebeuge,hack squat / pendulum
Belt Squat|Quad|M|A|gürtelkniebeuge
V-Squat|Quad|M|A|v squat machine
Beinpresse 45 Grad|Quad|M|A|leg press,beinpresse
Beinpresse horizontal|Quad|M|B|seated leg press
Beinpresse einbeinig|Quad|M|B|single leg press
Beinpresse Füße hoch|Gesäß|M|B|high foot leg press
Bulgarische Kniebeuge Kurzhantel|Quad|K|B|bulgarian split squat
Bulgarische Kniebeuge Multipresse|Quad|P|B|smith bulgarian split squat
Split Squat|Quad|K|B|ausfallschritt statisch
Ausfallschritte gehend|Quad|K|B|walking lunges,lunges
Ausfallschritte rückwärts|Quad|K|B|reverse lunge
Step-ups|Quad|K|B|step up,aufsteigen
Sissy Squat|Quad Iso|G|I|sissy kniebeuge
Beinstrecker|Quad Iso|M|I|leg extension,beinstrecken
Beinstrecker einbeinig|Quad Iso|M|I|single leg extension,single leg leg extension
Rumänisches Kreuzheben Langhantel|Hamstring Hinge|L|A|rdl,romanian deadlift
Rumänisches Kreuzheben Kurzhantel|Hamstring Hinge|K|B|dumbbell rdl
Rumänisches Kreuzheben Multipresse|Hamstring Hinge|P|B|smith rdl
Rumänisches Kreuzheben einbeinig|Hamstring Hinge|K|B|single leg rdl
Kreuzheben gestreckte Beine|Hamstring Hinge|L|A|stiff leg deadlift
Beinbeuger liegend|Hamstring Iso|M|I|lying leg curl,lying ham curl
Beinbeuger liegend einbeinig|Hamstring Iso|M|I|single leg lying curl
Beinbeuger sitzend|Hamstring Iso|M|I|seated leg curl,seated ham curl
Beinbeuger stehend|Hamstring Iso|M|I|standing leg curl
Beinbeuger Seilzug|Hamstring Iso|S|I|cable leg curl
Nordic Curls|Hamstring Iso|G|I|nordic hamstring curl
Glute-Ham-Raise|Hamstring Iso|G|I|ghr
Hip Thrust Langhantel|Gesäß|L|A|barbell hip thrust,beckenheben
Hip Thrust Maschine|Gesäß|M|B|hip thrust machine
Hip Thrust Multipresse|Gesäß|P|B|smith hip thrust
Glute Bridge|Gesäß|G|B|brücke
Glute Kickback Seilzug|Gesäß|S|I|cable kickback
Glute Kickback Maschine|Gesäß|M|I|glute machine,kickback maschine
Rückenstrecker mit Gesäßfokus|Gesäß|G|I|glute hyperextension,45 degree hip extension
Cable Pull-Through|Gesäß|S|B|pull through
Adduktorenmaschine|Adduktoren|M|I|seated adduction,hip adduction,adduktion
Adduktion Seilzug|Adduktoren|S|I|cable adduction
Abduktorenmaschine|Abduktoren|M|I|seated abduction,hip abduction,abduktion
Abduktion Seilzug|Abduktoren|S|I|cable abduction
Wadenheben stehend Maschine|Wade|M|R|standing calf raise,wadenheben stehend
Wadenheben sitzend|Wade|M|R|seated calf raise
Wadenheben an der Beinpresse|Wade|M|R|leg press calf raise,waden an der beinpresse
Wadenheben Multipresse|Wade|P|R|smith calf raise
Wadenheben einbeinig|Wade|K|R|single leg calf raise
Donkey Calf Raise|Wade|M|R|wadenheben vorgebeugt
Schienbeinheben|Wade vorne|X|R|tibialis raise,tibialis
Crunches|Bauch|G|R|crunch
Crunches Seilzug kniend|Bauch|S|R|cable crunch,cable crunches kniend
Crunches Seilzug stehend|Bauch|S|R|cable crunches stehend,crunches stehend seilzug
Crunches Maschine|Bauch|M|R|ab crunch machine,crunches sitzend
Crunches negativ|Bauch|G|R|decline crunch,decline sit up
Sit-ups|Bauch|G|R|sit up
Beinheben hängend|Bauch|G|R|hanging leg raise
Knieheben hängend|Bauch|G|R|hanging knee raise,knee raise
Beinheben am Turm|Bauch|G|R|captains chair
Beinheben liegend|Bauch|G|R|lying leg raise
Ab Wheel|Bauch|X|R|bauchroller,ab rollout
Dragon Flag|Bauch|G|R|drachenflagge
Russian Twist|Bauch seitlich|X|R|rumpfdrehen
Rumpfrotation Seilzug|Bauch seitlich|S|R|woodchopper,cable twist,holzhacker
Rumpfrotation Maschine|Bauch seitlich|M|R|torso rotation
Seitbeugen Kurzhantel|Bauch seitlich|K|R|side bend
Seitbeugen Seilzug|Bauch seitlich|S|R|cable side bend
Pallof Press|Bauch seitlich|S|R|anti rotation
Nackenextension liegend|Nacken hinten|X|F|neck extension,nackenstrecken
Nackenflexion liegend|Hals vorne|X|F|neck flexion,nackenbeugen
Nackenseitbeuge liegend|Nacken seitlich|X|F|lateral neck flexion
Nackenextension mit Kopfgeschirr|Nacken hinten|X|F|neck harness
Nackenmaschine|Nacken hinten|M|F|4 way neck,neck machine
`;
const UEBG={L:'Langhantel',K:'Kurzhantel',M:'Maschine',S:'Seilzug',P:'Multipresse',G:'Körpergewicht',X:'Sonstiges'};
const UEBART={A:{rest:180,s:[[5,8],[8,11]],rir:'1-2'},B:{rest:120,s:[[6,9],[9,12]],rir:'0-1'},I:{rest:90,s:[[8,11],[11,14]],rir:'0-1'},
 R:{rest:60,s:[[10,14],[12,16]],rir:'0-1',prog:'reps'},F:{rest:60,s:[[12,16],[15,20]],rir:'1-2',prog:'reps',inc:1.25}};
const UEBGR=['Brust','Rücken','Schulter','Bizeps','Trizeps','Quadrizeps','Hamstring','Gesäß','Wade','Bauch','Nacken','Unterarm','Add/Abd'];
const UEBN=s=>String(s||'').toLowerCase().replace(/[^a-z0-9äöüß]+/g,' ').trim();
const UEBDB=UEBDB_ROH.trim().split('\n').map(z=>{const [n,m,g,t,a]=z.split('|');
 return {n,m,g,t,a:[n].concat(a?a.split(','):[]).map(UEBN),q:UEBN([n,m,UEBG[g],a].join(' '))}});
/* Ein Name kann auch ein anderer Name derselben Übung sein. Der eigentliche Name gewinnt. */
const UEBIX=new Map();
UEBDB.forEach(x=>UEBIX.set(x.a[0],x));
UEBDB.forEach(x=>x.a.forEach(k=>{if(!UEBIX.has(k))UEBIX.set(k,x)}));
const uebFind=n=>UEBIX.get(UEBN(n))||null;
function uebNeu(x){const a=UEBART[x.t];
 return {name:x.n,muscle:x.m,setup:'',rest:a.rest,inc:a.inc||null,prog:a.prog||'',gear:'',sets:a.s.map(([min,max])=>({min,max,rir:a.rir}))}}

/* ---------- Vorschläge direkt am Namensfeld im Plan ----------
   Beim Antippen gängige Übungen, beim Tippen die besten Treffer. */
const UEBTOP=['Kniebeuge Langhantel','Bankdrücken Langhantel','Kreuzheben','Klimmzüge Obergriff','Schulterdrücken Kurzhantel','Rudern Kabelzug sitzend eng','Beinpresse 45 Grad','Latzug breit'];
function sugNames(q){
 const eigen=[...new Set(S.plan.days.flatMap(d=>d.ex.map(e=>e.name)).concat(S.sessions.flatMap(s=>s.ex.map(e=>e.name))))],mein=new Map();
 eigen.forEach(n=>{const x=uebFind(n);if(x&&!mein.has(x))mein.set(x,n)});
 const item=x=>({n:mein.get(x)||x.n,sub:x.m+' · '+UEBG[x.g]+(mein.has(x)&&UEBN(mein.get(x))!==x.a[0]?' · auch: '+x.n:'')});
 const w=UEBN(q).split(' ').filter(Boolean);
 if(!w.length)return UEBTOP.map(n=>item(uebFind(n)));
 const wert=(name,alles)=>{const N=UEBN(name),A=' '+alles;if(!w.every(k=>A.includes(k)))return 0;
  return N.startsWith(w.join(' '))?4:w.every(k=>(' '+N).includes(' '+k))?3:w.every(k=>A.includes(' '+k))?2:1};
 const out=UEBDB.map((x,i)=>({...item(x),i,w:Math.max(wert(x.n,x.q),mein.has(x)?wert(mein.get(x),x.q+' '+UEBN(mein.get(x))):0)}));
 eigen.forEach((n,i)=>{if(!uebFind(n)){const e=planEx(n);out.push({n,sub:(e&&e.muscle||'')+' · deine Übung',i,w:wert(n,UEBN(n+' '+(e&&e.muscle||'')))})}});
 return out.filter(x=>x.w).sort((a,b)=>b.w-a.w||a.i-b.i).slice(0,8);
}
function sugPaint(){
 const el=$('#edsug');if(!el||!ui.edit)return;
 const q=String(ui.edit.e.name||''),L=sugNames(q);
 el.innerHTML=L.length?`<div class="sug">${L.map(x=>`<button data-pt="sug" data-n="${esc(x.n)}"><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></button>`).join('')}</div>`
  :`<p class="hint">Nicht in der Datenbank. „${esc(q)}“ wird als eigene Übung angelegt.</p>`;
}
function sugTake(n){
 const e=ui.edit.e,pe=planEx(n),db=uebFind(n);edName(n);
 if(pe||db)e.muscle=pe?pe.muscle||'':db.m;
 if(ui.edit.ei==null&&(pe||db)){const v=JSON.parse(JSON.stringify(pe||uebNeu(db)));['sets','rest','prog','inc'].forEach(k=>{e[k]=v[k]})}
 const c=$('#sheetc'),y=c.scrollTop;c.innerHTML=edHtml();c.scrollTop=y;
}
['focusin','input'].forEach(t=>document.addEventListener(t,e=>{if(S&&ui.edit&&e.target.dataset&&e.target.dataset.ed==='name')sugPaint()}));
