/* ---------- Bereitschaft ----------
   Vergleicht Puls, Temperatur und Schlaf mit der eigenen Basis der letzten 30 Tage
   und den Gewichtstrend mit dem, was pro Woche sinnvoll ist. Keine Diagnose,
   nur deine Zahlen gegen deine Zahlen. */
function medOf(a){if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;
 return s.length%2?s[m]:(s[m-1]+s[m])/2}
function baseOf(f,d,win){const a=[];
 for(let i=1;i<=win;i++){const r=S.days[addDays(d,-i)],v=r?num(r[f]):null;if(v!=null)a.push(v)}
 return {n:a.length,med:medOf(a)}}
function wRate(d){const a=rng(d,0,6,'w'),b=rng(d,7,13,'w');
 if(a.length<4||b.length<4)return null;
 const x=avg(a),y=avg(b);
 return {kg:x-y,pct:(x-y)/y*100}}
const RDOT={gut:C.grn,achtung:C.yel,stop:C.red};
const RTXT={gut:'Alles im Rahmen',achtung:'Achtung',stop:'Heute zurückstecken'};
function readiness(d){
 const r=S.days[d]||{},it=[];
 const hr=num(r.hr1),bh=baseOf('hr1',d,30);
 if(hr!=null&&bh.n>=7){const x=hr-bh.med;
  it.push({l:'Ruhepuls morgens',v:fmt(hr,0)+' bpm',b:'Basis '+fmt(bh.med,0),
   s:x>=8?'stop':x>=4?'achtung':'gut',
   t:x>=8?'Deutlich über deiner Basis. Das ist der klarste Hinweis auf Erholungsrückstand oder einen beginnenden Infekt.'
    :x>=4?'Leicht erhöht. Ein Tag ist nichts, zwei in Folge heißen weniger Umfang.'
    :'Im Rahmen.'})}
 const t=num(r.t1),bt=baseOf('t1',d,30);
 if(t!=null&&bt.n>=7){const x=t-bt.med;
  it.push({l:'Temperatur morgens',v:fmt(t,2)+' °C',b:'Basis '+fmt(bt.med,2),
   s:x>=.4?'stop':x<=-.3?'achtung':'gut',
   t:x>=.4?'Deutlich über deiner Basis. Heute nicht trainieren.'
    :x<=-.3?'Unter deiner Basis. Über mehrere Tage ist das bei dir meist ein Zeichen für zu lange zu wenig Energie.'
    :'Im Rahmen.'})}
 const sl=num(r.sleep);
 if(sl!=null)it.push({l:'Schlaf',v:fmt(sl,1)+' h',b:'',
  s:sl<5?'stop':sl<6.5?'achtung':'gut',
  t:sl<5?'Zu wenig. Top-Sätze heute streichen, Rückensätze normal.'
   :sl<6.5?'Knapp. Last halten statt steigern.':'Reicht.'});
 const w=wRate(d);
 if(w){const p=w.pct;
  it.push({l:'Gewichtstrend',v:sg(w.kg,2)+' kg pro Woche',b:sg(p,2)+' % pro Woche',
   s:(p>.75||p<-1)?'stop':(p>.5||p<-.5)?'achtung':'gut',
   t:p>.75?'Zunahme zu schnell. Ab etwa einem halben Prozent pro Woche ist der Zuwachs überwiegend Fett. Kalorien runter.'
    :p>.5?'Am oberen Rand. Mehr als ein halbes Prozent pro Woche bringt dir kaum mehr Muskel, nur mehr Fett.'
    :p<-1?'Abnahme zu schnell. Bei dieser Rate geht Muskel mit.'
    :p<-.5?'Zügige Abnahme. Für ein paar Wochen vertretbar, nicht dauerhaft.'
    :'Im Rahmen.'})}
 if(it.length<2)return null;
 return {s:it.some(x=>x.s==='stop')?'stop':it.some(x=>x.s==='achtung')?'achtung':'gut',items:it};
}
function readyCard(d){
 const R=readiness(d);
 if(!R)return '';
 const open=ui.rdet==null?R.s!=='gut':ui.rdet,bad=R.items.filter(x=>x.s!=='gut');
 return `<div class="ready ${R.s}"><div class="rh">${dot(RDOT[R.s],'lg')}<b>${RTXT[R.s]}</b>
  <button class="ib sm" data-pa="rdet" aria-label="Details">${open?'▴':'▾'}</button></div>
  ${!open&&bad.length?`<p class="rsum">${bad.map(x=>esc(x.l)).join(', ')}</p>`:''}
  ${open?`<div class="rlist">${R.items.map(x=>`<div class="ri ${x.s}">${dot(RDOT[x.s])}
   <span class="grow"><b>${esc(x.l)}</b><small>${esc(x.v)}${x.b?' · '+esc(x.b):''}</small>
   <em>${esc(x.t)}</em></span></div>`).join('')}</div>`:''}</div>`;
}
