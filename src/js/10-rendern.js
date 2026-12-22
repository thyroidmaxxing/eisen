/* ---------- Rendern ---------- */
const TITLES={heute:'Tageslog',training:'Training',progress:'Progress',health:'Health',plan:'Plan und Zyklus',mehr:'Einstellungen'};
function render(){const y=scrollY;$('#main').innerHTML=({heute:vHeute,training:vTraining,progress:vProgress,health:vHealth,plan:vPlan,mehr:vMehr})[ui.tab]();$('#title').textContent=TITLES[ui.tab];
 document.querySelectorAll('#tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.t===ui.tab);if(b.dataset.t==='training')b.classList.toggle('live',!!S.active)});scrollTo(0,y);if(ui.tab==='mehr')persistStatus()}
function go(t){ui.tab=t;render();scrollTo(0,0)}
function openSheet(h){$('#sheetc').innerHTML=h;$('#sheet').classList.remove('hidden');$('#sheetc').scrollTop=0;document.body.classList.add('noscroll')}
function closeSheet(){$('#sheet').classList.add('hidden');document.body.classList.remove('noscroll');ui.edit=null;render()}
let toT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toT);toT=setTimeout(()=>t.classList.remove('show'),2400)}
