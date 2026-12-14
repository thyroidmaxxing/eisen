"""Geräteversion wird beim Speichern einer Einheit mitgeschrieben.

Fehler seit der Einführung der Geräteversionen: finish() hat die Version nicht in
die Einheit übernommen. lastPerf sucht aber nach Einheiten mit genau dieser Version.
Sobald eine Übung im Plan eine Version trägt, fand die App deshalb nie wieder
Vorwerte, und das Gewicht blieb leer. Behoben wird das in finish(). Eine einmalige
Reparatur ordnet bestehende Einheiten desselben Trainingstags der Version zu, die
die Übung im Plan hat.
Aufruf: python3 build-2026-12-14.py <repo> <ausgabe-ordner>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mkart import art

REPO, OUT = sys.argv[1], sys.argv[2]
s = open(os.path.join(REPO, 'index.html')).read()

def rep(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, ('Anker %d mal statt %d' % (n, cnt), a[:120])
    s = s.replace(a, b)

rep("ex:a.ex.map(e=>({name:e.name,sets:e.sets.filter(s=>s.done)",
    "ex:a.ex.map(e=>({name:e.name,...(e.gear?{gear:e.gear}:{}),sets:e.sets.filter(s=>s.done)")

MOD = r"""
/* ---------- Reparatur Geräteversion (14.12.2026) ----------
   Einheiten wurden ohne Geräteversion gespeichert. Für jede Übung, die im Plan
   eine Version trägt, bekommen die Einheiten desselben Trainingstags diese Version,
   damit Vorwerte und Kraftverlauf wieder greifen. Läuft einmal. */
function gearFix(){
 if(!S||!S.settings||S.settings.gearFix)return false;
 let n=0;
 (S.plan.days||[]).forEach(d=>(d.ex||[]).forEach(e=>{const g=String(e.gear||'').trim();if(!g)return;
  (S.sessions||[]).forEach(s=>{if(s.day!==d.name)return;(s.ex||[]).forEach(x=>{if(x.name===e.name&&!x.gear){x.gear=g;n++}})})}));
 S.settings.gearFix=n?('repariert '+n):'ok';
 return true;
}
"""
rep('\n(async()=>{await DB.open();await loadHist();', MOD + '\n(async()=>{await DB.open();await loadHist();')
rep(" try{if(mrMigrate())DB.set('state',S)}catch(e){}",
    " try{if(mrMigrate())DB.set('state',S)}catch(e){}\n try{if(gearFix())DB.set('state',S)}catch(e){}")
rep("ankMigrate();mrMigrate();await phImport();", "ankMigrate();mrMigrate();gearFix();await phImport();")

os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'index.html'), 'w').write(s)
open(os.path.join(OUT, 'art.html'), 'w').write(art(s))
sw = open(os.path.join(REPO, 'sw.js')).read()
assert "const V='eisen-v20';" in sw
open(os.path.join(OUT, 'sw.js'), 'w').write(sw.replace("const V='eisen-v20';", "const V='eisen-v21';"))
print('index.html %d bytes' % len(s))
