/* das gewählte Segment in den sichtbaren Bereich schieben */
const _render=render;
render=function(){_render.apply(null,arguments);
 try{paintStreak()}catch(e){}
 try{markAllSets()}catch(e){}
 try{document.querySelectorAll('.seg button.on').forEach(b=>{
  const s=b.parentElement,l=b.offsetLeft,r=l+b.offsetWidth;
  if(l<s.scrollLeft||r>s.scrollLeft+s.clientWidth)
   s.scrollTo({left:Math.max(0,l-16),behavior:'instant'})})}catch(e){}
};

/* ---------- Start ---------- */
