/* ---------- Messungen und Blut speichern ---------- */
function saveMB(key,fk,label){const f=ui[fk],vals={};Object.entries(f.vals).forEach(([k,v])=>{const n=num(v);if(n!=null)vals[k]=n});
 if(!f.date)return toast('Datum fehlt');if(!Object.keys(vals).length)return toast('Keine Werte eingetragen');
 if(key==='measures'&&vals['Taille (Nabel)']==null&&Object.keys(vals).some(k=>!ANKF.includes(k))){const w=waistNear(f.date,3);if(w)vals['Taille (Nabel)']=w.v}
 const ex=S[key].find(x=>x.date===f.date);if(ex)Object.assign(ex.vals,vals);else S[key].push({date:f.date,vals});S[key].sort((a,b)=>a.date.localeCompare(b.date));
 ui[fk]={date:todayStr(),vals:{}};save();render();toast(`${label} gespeichert`)}
