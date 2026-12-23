/* ---------- Abfragen im Blatt statt Browserdialog ----------
   Im Artefakt liefert confirm() immer nein und prompt() immer nichts,
   darum laufen alle Rückfragen über das Blatt der App. */
let ASK=null;
const _closeSheet=closeSheet;
closeSheet=function(){const f=ASK;ASK=null;_closeSheet.apply(null,arguments);if(f)f(null)};
function askC(msg,ok,no){
 return new Promise(res=>{ASK=res;
  openSheet(`<div class="sh-h"><h3>${esc(msg)}</h3></div>
   <button class="primary" data-pa="ask-ok">${esc(ok||'Ja')}</button>
   <button class="ghost" data-pa="ask-no">${esc(no||'Abbrechen')}</button>`)});
}
function askP(msg,val){
 return new Promise(res=>{ASK=res;
  openSheet(`<div class="sh-h"><h3>${esc(msg)}</h3></div>
   <input class="txt" id="askin" value="${esc(val==null?'':val)}">
   <button class="primary" data-pa="ask-okp">Übernehmen</button>
   <button class="ghost" data-pa="ask-no">Abbrechen</button>`);
  setTimeout(()=>{const el=$('#askin');if(el){el.focus();el.select()}},60)});
}
