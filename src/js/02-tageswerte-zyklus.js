/* Tageswerte */
function rng(d,from,to,f){const a=[];for(let i=from;i<=to;i++){const r=S.days[addDays(d,-i)];const v=r?num(r[f]):null;if(v!=null)a.push(v)}return a}
function series(f){const m=new Map();
 if(HIST&&HIST[f])for(const r of HIST[f])m.set(r[0],r[1]);
 Object.keys(S.days).forEach(d=>{const v=num(S.days[d][f]);if(v!=null)m.set(d,v)});
 return [...m.entries()].sort((a,b)=>a[0]<b[0]?-1:1)}
function rolling(pts,win=7){const out=[];let j=0;for(let i=0;i<pts.length;i++){while(daysBetween(pts[j][0],pts[i][0])>=win)j++;out.push([pts[i][0],avg(pts.slice(j,i+1).map(x=>x[1]))])}return out}

/* Zyklus und Progression */
function weekMode(c){if(c.deload&&c.week>=c.len)return 'deload';if(c.intro&&c.week===1)return 'intro';return 'normal'}
const MODE={normal:'Normal',intro:'Intro-Woche',deload:'Deload'};
const MODETXT={normal:'Normale Woche. RIR-Ziele wie im Plan.',intro:'Intro-Woche. Alle RIR-Ziele +1, damit du reinkommst.',deload:'Deload. Halbes Volumen, Gewicht wie zuletzt, RIR 1-2.'};
function rirShow(r,mode){if(mode==='deload'){const a=String(r).split('-').map(x=>parseFloat(x)).filter(x=>!isNaN(x));return a.length&&Math.min(...a)>=1&&Math.max(...a)>=2?String(r):'1-2'}if(mode==='intro')return String(r).split('-').map(x=>(parseFloat(x)||0)+1).join('-');return String(r)}
function setsFor(e,mode){if(mode!=='deload')return e.sets;const n=e.sets.length,day=((S.plan&&S.plan.days)||[]).find(d=>(d.ex||[]).includes(e));let k=Math.ceil(n/2);if(day&&n%2){const vor=day.ex.slice(0,day.ex.indexOf(e)).filter(x=>x.sets.length%2).length;k=vor%2?Math.floor(n/2):Math.ceil(n/2)}return e.sets.slice(0,Math.max(1,k))}
function dayColor(n){const i=S.plan.days.findIndex(d=>d.name===n);return i<0?C.mut:PLATE[i%PLATE.length]}
const inkOn=c=>(c===C.yel||c===C.chalk)?C.bg:C.chalk;
function planExIn(day,name){const d=S.plan.days.find(x=>x.name===day);return d&&d.ex.find(e=>e.name===name)||null}function planEx(name,day){if(day){const e=planExIn(day,name);if(e)return e}for(const d of S.plan.days)for(const e of d.ex)if(e.name===name)return e;return null}
function lastPerf(name,day,gear){const g=gear||'';let any=null;for(let i=S.sessions.length-1;i>=0;i--){const s=S.sessions[i];if(s.mode==='deload')continue;const e=s.ex.find(x=>x.name===name&&x.sets.length&&(x.gear||'')===g);if(!e)continue;if(xDay(s,e)===day)return {s,e};if(!any)any={s,e}}return isOwn(name)?null:any}
function suggest(spec,ps,inc,prog){if(!ps||num(ps.w)==null)return null;const w=num(ps.w),r=num(ps.r),rir=num(ps.rir),rmin=parseFloat(spec.rir)||0;if(r!=null&&r>=spec.max&&(rir==null||rir>=rmin))return {w:rnd(w+inc),up:true};if(prog!=='reps'&&r!=null&&r<spec.min){const t=corrLoad(w,r,spec,inc);if(t&&t<w)return {w:t,low:true}}return {w,up:false,low:r!=null&&r<spec.min}}
function sugFor(mode,spec,ps,inc,prog){return mode==='deload'?(ps&&num(ps.w)!=null?{w:num(ps.w)}:null):suggest(spec,ps,inc,prog)}
function mkEx(e,day,mode){const specs=setsFor(e,mode),lp=lastPerf(e.name,day,e.gear),inc=num(e.inc)??num(S.settings.inc)??2.5;
 return {name:e.name,muscle:e.muscle||'',setup:e.setup||'',rest:e.rest||90,inc,prog:e.prog||'',gear:e.gear||'',specs:specs.map(s=>({min:s.min,max:s.max,rir:rirShow(s.rir,mode),base:s.rir})),last:lp?{date:lp.s.date,sets:lp.e.sets}:null,
  sets:specs.map((s,i)=>{const ps=lp?(lp.e.sets[i]||last(lp.e.sets)):null;const g=sugFor(mode,s,ps,inc,e.prog);return {w:g?dv(g.w):'',r:'',rir:'',done:false,up:!!(g&&g.up),low:!!(g&&g.low)}})}}
function swapEx(ei,name,src){const a=S.active,e=a.ex[ei],day=src||a.day,pe=planEx(name,day);e.name=name;if(day!==a.day)e.from=day;else delete e.from;e.setup=pe?pe.setup||'':'';e.prog=pe?pe.prog||'':'';e.gear=pe?pe.gear||'':'';e.inc=pe&&num(pe.inc)!=null?num(pe.inc):e.inc;if(pe&&pe.muscle)e.muscle=pe.muscle;const lp=lastPerf(name,day,pe&&pe.gear);e.last=lp?{date:lp.s.date,sets:lp.e.sets}:null;
 e.sets.forEach((s,i)=>{if(s.done)return;const sp=e.specs[i]||last(e.specs);const ps=lp?(lp.e.sets[i]||last(lp.e.sets)):null;const g=sugFor(a.mode,{min:sp.min,max:sp.max,rir:sp.base??sp.rir},ps,e.inc,e.prog);s.w=g?dv(g.w):'';s.up=!!(g&&g.up);s.low=!!(g&&g.low)})}
function nextDay(){const rot=S.plan.rotation.filter(x=>x!=='Off'&&S.plan.days.some(d=>d.name===x));if(!rot.length)return S.plan.days[0]?S.plan.days[0].name:null;let ls=null;for(let i=S.sessions.length-1;i>=0;i--)if(rot.includes(S.sessions[i].day)){ls=S.sessions[i];break}if(!ls)return rot[0];return rot[(rot.indexOf(ls.day)+1)%rot.length]}
function lastSessOf(n){for(let i=S.sessions.length-1;i>=0;i--)if(S.sessions[i].day===n)return S.sessions[i];return null}
function newCycle(){const c=S.cycle;c.hist.push({n:c.n,start:c.start,end:todayStr()});c.n++;c.week=1;c.start=todayStr();save()}
function weekCheck(){/* ersetzt durch das Band in vTraining */}

/* Checks im Tageslog */
function macroMsg(r){const k=num(r.kcal),p=num(r.p),c=num(r.c),f=num(r.f);if(p==null||c==null||f==null)return '';const calc=Math.round(4*p+4*c+9*f);if(k==null)return `Makros ergeben ${calc} kcal.`;if(Math.abs(calc-k)/k>.12)return `<span class="warn">Makros ergeben ${calc} kcal, eingetragen sind ${k}.</span> Tippfehler oder Fett und Carbs vertauscht?`;return ''}
function wMsg(d,r){const w=num(r.w);if(w==null)return '';const prev=rng(d,1,7,'w');if(prev.length<3)return '';const a=avg(prev);if(Math.abs(w-a)>2.5)return `<span class="warn">${sg(w-a,1)} kg zum Schnitt der letzten 7 Tage.</span> Tippfehler?`;return ''}
function checks(d,r){return [macroMsg(r),wMsg(d,r)].filter(Boolean).join('<br>')}
function trendHtml(d){const wk=avg(rng(d,0,6,'w')),pw=avg(rng(d,7,13,'w')),kc=avg(rng(d,0,6,'kcal'));const rate=wk!=null&&pw!=null?wk-pw:null;
 return `<div><small>Ø Gewicht 7 Tage</small><b>${fmt(wk,1)}</b><em>kg</em></div><div><small>Trend</small><b>${sg(rate,2)}</b><em>${rate!=null?`kg pro Woche, ${sg(rate/pw*100,1)} %`:'kg pro Woche'}</em></div><div><small>Ø Kalorien 7 Tage</small><b>${kc!=null?Math.round(kc).toLocaleString('de-DE'):'–'}</b><em>kcal</em></div>`}
function dueText(d,every){const left=every-daysBetween(d,todayStr());return left>0?`Nächste in ${left} ${left===1?'Tag':'Tagen'}.`:left===0?'Heute fällig.':`Fällig seit ${-left} ${left===-1?'Tag':'Tagen'}.`}
