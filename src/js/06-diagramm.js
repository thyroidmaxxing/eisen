/* ---------- Diagramm ---------- */
function chartSVG(sets,opt={}){const all=sets.flatMap(s=>s.pts);if(all.length<2)return `<p class="empty">${opt.empty||'Noch zu wenig Daten für einen Verlauf.'}</p>`;
 const W=360,H=opt.h||200,pl=40,pr=(opt.ov||opt.r)?40:10,pt=10,pb=24;let t0=Infinity,t1=-Infinity,v0=Infinity,v1=-Infinity;
 all.forEach(([d,v])=>{const t=tms(d);if(t<t0)t0=t;if(t>t1)t1=t;if(v<v0)v0=v;if(v>v1)v1=v});
 if(t1===t0)t1=t0+864e5;const pad=(v1-v0)*.08||Math.abs(v1)*.05||1;v0-=pad;v1+=pad;if(opt.y0!=null)v0=Math.min(v0,opt.y0);if(opt.y1!=null)v1=Math.max(v1,opt.y1);
 const X=t=>+(pl+(t-t0)/(t1-t0)*(W-pl-pr)).toFixed(1),Y=v=>+(pt+(1-(v-v0)/(v1-v0))*(H-pt-pb)).toFixed(1);
 const span=v1-v0,dec=opt.dec??(span<3?2:span<30?1:0);let g='';
 (opt.bands||[]).forEach(b=>{const a=Math.max(tms(b.from),t0),z=Math.min(tms(b.to),t1);if(z>a)g+=`<rect x="${X(a)}" y="${pt}" width="${(X(z)-X(a)).toFixed(1)}" height="${H-pt-pb}" fill="${b.color}" opacity=".16"/>`});
 for(const v of (opt.ticks||[0,1,2,3].map(i=>v0+span*i/3))){const y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#2E353C"/><text x="${pl-6}" y="${y+4}" text-anchor="end" class="ax">${v.toLocaleString('de-DE',{minimumFractionDigits:dec,maximumFractionDigits:dec})}</text>`}
 const ds=(t1-t0)/864e5,fx=t=>{const d=new Date(t);return ds<200?`${p2(d.getDate())}.${p2(d.getMonth()+1)}.`:`${p2(d.getMonth()+1)}/${String(d.getFullYear()).slice(2)}`};
 g+=`<text x="${pl}" y="${H-6}" class="ax">${fx(t0)}</text><text x="${W-pr}" y="${H-6}" text-anchor="end" class="ax">${fx(t1)}</text>`;
 sets.forEach(s=>{if(s.dots&&s.pts.length<=600)s.pts.forEach(([d,v])=>{g+=`<circle cx="${X(tms(d))}" cy="${Y(v)}" r="${s.r||2}" ${s.hollow?`style="fill:var(--s1)" stroke="${s.color}" stroke-width="1.8"`:`fill="${s.color}" opacity="${s.op||.5}"`}/>`});
  if(s.line!==false&&s.pts.length>1)g+=`<path d="${s.pts.map(([d,v],i)=>(i?'L':'M')+X(tms(d))+','+Y(v)).join('')}" fill="none" stroke="${s.color}" stroke-width="${s.w||2}" stroke-linejoin="round" stroke-linecap="round"/>`});
 if(opt.r&&opt.r.pts){const rp=opt.r.pts.filter(([d])=>{const t=tms(d);return t>=t0&&t<=t1});
  if(rp.length>1){let r0=Math.min(...rp.map(x=>x[1])),r1=Math.max(...rp.map(x=>x[1]));const lo=r0,hi=r1,rpad=(r1-r0)*.12||.5;r0-=rpad;r1+=rpad;
   const Y3=v=>+(pt+(1-(v-r0)/(r1-r0))*(H-pt-pb)).toFixed(1),rc=opt.r.color||'#3B7BDB',rd=opt.r.dec??1;
   g+=`<path d="${rp.map(([d,v],i)=>(i?'L':'M')+X(tms(d))+','+Y3(v)).join('')}" fill="none" stroke="${rc}" stroke-width="1.8" opacity=".9"/>`;
   g+=`<text x="${W-pr+5}" y="${Y3(hi)+4}" class="ax" style="fill:${rc}">${fmt(hi,rd)}</text><text x="${W-pr+5}" y="${Y3(lo)+4}" class="ax" style="fill:${rc}">${fmt(lo,rd)}</text>${opt.r.unit?`<text x="${W-pr+5}" y="${pt+4}" class="ax" style="fill:${rc}">${opt.r.unit}</text>`:''}`}}
 if(opt.ov&&opt.ov.steps&&opt.ov.steps.length){const st=opt.ov.steps,dt=opt.ov.dots||[],oc=opt.ov.color||'#FF5A1F';
  const at=t=>{let v=0;st.forEach(([d,u])=>{if(tms(d)<=t)v=u});return v};
  const top=Math.max(at(t0),...st.filter(x=>tms(x[0])>t0&&tms(x[0])<=t1).map(x=>x[1]),...dt.filter(x=>tms(x[0])>=t0&&tms(x[0])<=t1).map(x=>x[1]),1),mx=top*1.15;
  const Y2=v=>+(pt+(1-v/mx)*(H-pt-pb)).toFixed(1);
  let p='M'+X(t0)+','+Y2(at(t0));st.forEach(([d,u])=>{const t=tms(d);if(t>t0&&t<=t1)p+='H'+X(t)+'V'+Y2(u)});p+='H'+X(t1);
  g+=`<path d="${p}" fill="none" stroke="${oc}" stroke-width="2" stroke-dasharray="5 3"/>`;
  dt.forEach(([d,u])=>{const t=tms(d);if(t>=t0&&t<=t1)g+=`<circle cx="${X(t)}" cy="${Y2(u)}" r="2.4" fill="${oc}"/>`});
  g+=`<text x="${W-pr+5}" y="${Y2(top)+4}" class="ax ov">${fmt(top,top%1?1:0)}</text><text x="${W-pr+5}" y="${Y2(0)+4}" class="ax ov">0</text><text x="${W-pr+5}" y="${pt+4}" class="ax ov">µg</text>`}
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label||'Verlauf')}">${g}</svg>`}
function segs(k,items){return `<div class="seg">${items.map(([v,l])=>`<button class="${ui[k]===v?'on':''}" data-a="seg" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`}
function ranges(){return `<div class="seg sm">${['1M','3M','1J','Alles'].map(l=>`<button class="${ui.range===l?'on':''}" data-a="range" data-v="${l}">${l}</button>`).join('')}</div>`}
function cutoff(){const m={'1M':30,'3M':91,'1J':365,'Alles':0}[ui.range];return m?addDays(todayStr(),-m):'0000'}
