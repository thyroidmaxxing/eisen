/* ---------- Kalenderwoche, Serie und Kennzahlkarten ---------- */
function monday(d){const x=pd(d),w=(x.getDay()+6)%7;return addDays(d,-w)}
function calStrip(){
 const base=ui.date||todayStr(),mo=monday(base);
 const WD=['Mo','Di','Mi','Do','Fr','Sa','So'];
 let h='<div class="cal">';
 for(let i=0;i<7;i++){
  const d=addDays(mo,i),r=S.days[d]||{},se=S.sessions.filter(s=>s.date===d);
  const dots=se.map(s=>`<i style="background:${dayColor(s.day)}"></i>`).join('')
   +((r.w!=null||r.kcal!=null)&&!se.length?'<i style="background:var(--dim)"></i>':'');
  h+=`<button class="cald ${d===todayStr()?'today':''}" data-a="dgo" data-v="${d}">
   ${WD[i]}<b>${pd(d).getDate()}</b><u>${dots}</u></button>`;
 }
 return h+'</div>';
}
function streakDays(){
 let n=0,d=todayStr();
 if(!S.days[d])d=addDays(d,-1);
 while(S.days[d]&&(S.days[d].w!=null||S.days[d].kcal!=null)){n++;d=addDays(d,-1)}
 return n;
}
function paintStreak(){
 const el=$('#streak');if(!el)return;
 const n=streakDays();
 el.hidden=n<2;
 el.innerHTML=`<i>&#128293;</i>${n}`;
}
/* Tonnage je Woche: Last mal Wiederholungen über alle Sätze */
function tonnageWeeks(n){
 const by={};
 S.sessions.forEach(s=>{
  const k=monday(s.date);
  let t=0;
  (s.ex||[]).forEach(e=>(e.sets||[]).forEach(x=>{
   const w=num(x.w),r=num(x.r);if(w!=null&&r!=null)t+=w*r;
  }));
  by[k]=(by[k]||0)+t;
 });
 return Object.keys(by).sort().slice(-n).map(k=>[k,by[k]]);
}
function bestE1Weeks(n){
 const by={};
 S.sessions.forEach(s=>(s.ex||[]).forEach(e=>{
  const t=(e.sets||[])[0];if(!t)return;
  const v=e1rm(t.w,t.r);if(!v)return;
  const k=s.day+'|'+e.name;
  (by[k]=by[k]||[]).push([monday(s.date),v]);
 }));
 let bk=null;
 for(const k in by)if(!bk||by[k].length>by[bk].length)bk=k;
 if(!bk)return {name:null,pts:[]};
 const wk={};
 by[bk].forEach(([w,v])=>{wk[w]=Math.max(wk[w]||0,v)});
 return {name:bk.split('|')[1],pts:Object.keys(wk).sort().slice(-n).map(k=>[k,wk[k]])};
}
function sparkSVG(pts,col){
 if(pts.length<2)return '<svg viewBox="0 0 100 30" preserveAspectRatio="none"></svg>';
 const v=pts.map(p=>p[1]),lo=Math.min(...v),hi=Math.max(...v),sp=hi-lo||1;
 const X=i=>i/(pts.length-1)*100;
 const Y=x=>28-((x-lo)/sp)*26;
 const d=pts.map((p,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
 const area=`${d} L100 30 L0 30 Z`;
 const id='g'+Math.random().toString(36).slice(2,7);
 return `<svg viewBox="0 0 100 30" preserveAspectRatio="none">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="${col}" stop-opacity=".45"/>
   <stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
  <path d="${area}" fill="url(#${id})"/>
  <path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
  <circle cx="${X(pts.length-1).toFixed(1)}" cy="${Y(v[v.length-1]).toFixed(1)}" r="2.6" fill="${col}" vector-effect="non-scaling-stroke"/></svg>`;
}
function sparkCards(){
 const acc=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#FF5A1F';
 const t=tonnageWeeks(8),k=bestE1Weeks(8);
 if(!t.length&&!k.pts.length)return '';
 const tl=t.length?t[t.length-1][1]:null;
 const tp=t.length>1?t[t.length-2][1]:null;
 const kl=k.pts.length?k.pts[k.pts.length-1][1]:null;
 const kp=k.pts.length>1?k.pts[k.pts.length-2][1]:null;
 const dl=(a,b)=>a!=null&&b!=null&&b!==0?` ${sg(100*(a-b)/b,0)} %`:'';
 return `<div class="spark">
  <div class="spcard"><small>Gesamtgewicht</small>
   <b>${tl!=null?fmt(tl/1000,1):'–'} <em>t</em></b>
   <em>Woche${dl(tl,tp)}</em>${sparkSVG(t,acc)}</div>
  <div class="spcard"><small>${esc(k.name||'Maximalkraft')}</small>
   <b>${kl!=null?fmt(kl,0):'–'} <em>kg</em></b>
   <em>bestes 1RM${dl(kl,kp)}</em>${sparkSVG(k.pts,acc)}</div></div>`;
}
