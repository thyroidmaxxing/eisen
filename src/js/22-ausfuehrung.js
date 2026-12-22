/* ---------- Ausführung erzwingen ----------
   Der Zielbereich ist keine Empfehlung mehr, sondern wird beim Eintragen geprüft.
   Landest du darunter, rechnet die App die passende Last aus und bietet sie an. */
function specOf(ei,si){const e=S.active&&S.active.ex[ei];if(!e)return null;return e.specs[si]||last(e.specs)}
function corrLoad(w,r,sp,inc){
 inc=inc||2.5;
 const mid=(sp.min+sp.max)/2,e1=w*(1+r/30);
 let t=Math.round(e1/(1+mid/30)/inc)*inc;
 if(t>=w)t=w-inc;
 const floor=Math.round(w*0.8/inc)*inc;   /* höchstens ein Fünftel auf einmal runter */
 if(t<floor)t=floor;
 return t>0?rnd(t):null;
}
function hitStats(a){
 let hit=0,miss=0,over=0;
 (a.ex||[]).forEach(e=>e.sets.forEach((s,i)=>{
  if(!s.done)return;
  const sp=e.specs[i]||last(e.specs),r=num(s.r);
  if(!sp||r==null)return;
  if(r<sp.min)miss++;else if(r>sp.max)over++;else hit++;
 }));
 return {hit:hit,miss:miss,over:over,tot:hit+miss+over};
}
function hitLine(a){
 const h=hitStats(a);
 if(!h.tot)return '';
 return `<p class="hitline ${h.miss>h.hit?'bad':''}">Im Ziel <b>${h.hit}</b> von ${h.tot}`+
  (h.miss?`, ${h.miss} zu schwer`:'')+(h.over?`, ${h.over} zu leicht`:'')+`</p>`;
}
function markSet(ei,si){
 if(!S.active)return;
 const inp=document.querySelector(`[data-set="${ei},${si},r"]`);
 if(!inp)return;
 const row=inp.closest('.set'),sp=specOf(ei,si);
 if(!row||!sp)return;
 const lab=inp.parentElement;
 lab.classList.remove('hit','miss','over');
 const nx=row.nextElementSibling;
 if(nx&&nx.classList.contains('fixline'))nx.remove();
 const r=num(inp.value);
 if(inp.value===''||r==null)return;
 if(r>sp.max){lab.classList.add('over');return}
 if(r>=sp.min){lab.classList.add('hit');return}
 lab.classList.add('miss');
 const e=S.active.ex[ei],w=num(e.sets[si].w),inc=num(e.inc)||num(S.settings.inc)||2.5;
 let btn='';
 if(w!=null){
  const t=corrLoad(w,r,sp,inc);
  if(t&&t<w)btn=`<button data-pa="fixload" data-v="${ei},${si},${t}">${dv(t)} kg übernehmen</button>`;
 }
 row.insertAdjacentHTML('afterend',
  `<div class="fixline"><span>${r} statt ${sp.min} bis ${sp.max}, die Last ist zu hoch</span>${btn}</div>`);
}
function markAllSets(){
 if(!S||!S.active)return;
 S.active.ex.forEach((e,ei)=>e.sets.forEach((s,si)=>markSet(ei,si)));
}
document.addEventListener('input',e=>{
 const ds=e.target.dataset;
 if(ds&&ds.set&&/,r$/.test(ds.set)&&S&&S.active){
  const parts=ds.set.split(',');
  markSet(+parts[0],+parts[1]);
 }
});
