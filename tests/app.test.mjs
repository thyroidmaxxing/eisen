// Alle Abläufe im echten Browser. Start: npm test
import { test, before, after, beforeEach, afterEach } from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { starten, fehlend, ersatz } from './server.mjs';
const { chromium } = (await import(process.env.PLAYWRIGHT || 'playwright')).default;
let srv, br, ctx, p, fehler;
before(async () => { srv = await starten(); br = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}) });
after(async () => { await br.close(); srv.zu() });
beforeEach(async () => { fehlend.clear(); await neu() });
afterEach(async () => { await ctx.close(); assert.deepEqual(fehler, [], 'Fehler auf der Seite') });

async function neu(breite = 393) {
  ctx = await br.newContext({ viewport: { width: breite, height: 852 }, acceptDownloads: true, serviceWorkers: 'block' });
  p = await ctx.newPage(); p.setDefaultTimeout(6000); fehler = []; p.on('pageerror', e => fehler.push(e.message)); await laden();
}
async function laden() { await p.goto(srv.url, { waitUntil: 'load' }); await p.waitForFunction(() => typeof S !== 'undefined' && S && document.querySelector('#main').innerHTML && BIOPEN !== null) }
// Erfundener Bestand: Tag A und B teilen sich „Presse“ (verschiedene Geräte) und „Heben“ (freie Gewichte)
async function bestand(extra) {
  await p.evaluate(async () => {
    const s = (a, b) => ({ min: a, max: b, rir: '1' }), ex = (n, setup, m = 'Quad') => ({ id: uid(), name: n, muscle: m, setup, rest: 90, inc: null, sets: [s(6, 10), s(8, 12)] });
    S.plan = { rotation: ['A', 'B', 'Off'], days: [{ name: 'A', ex: [ex('Presse', 'Sitz 2'), ex('Heben', '')] }, { name: 'B', ex: [ex('Presse', 'Sitz 7'), ex('Heben', ''), ex('Rudern', '', 'Lat')] }] };
    const e = (n, w, r) => ({ name: n, sets: [{ w, r, rir: 1 }, { w: w - 5, r: r + 1, rir: 1 }] }), d = n => addDays(todayStr(), -n);
    S.sessions = [{ id: 's1', date: d(9), day: 'A', cycle: 1, week: 2, mode: 'normal', ex: [e('Presse', 50, 8), e('Heben', 100, 8)] },
      { id: 's2', date: d(6), day: 'B', cycle: 1, week: 2, mode: 'normal', ex: [e('Presse', 80, 8), e('Heben', 105, 8), e('Rudern', 60, 8), e('Altübung', 20, 10)] }];
    S.cycle = { n: 1, week: 3, len: 6, intro: false, deload: true, start: d(20), hist: [] };
    for (let i = 0; i < 20; i++) S.days[d(i)] = { w: String(80 + i % 3), kcal: '2500', hr1: '60' };
    delete S.settings.ownV; S.planV = 99; S.active = null; await DB.set('state', S);
  });
  if (extra) await p.evaluate(async f => { (0, eval)('(' + f + ')')(); await DB.set('state', S) }, extra.toString());
  await laden();
}
const start = t => p.evaluate(x => { go('training'); startWorkout(x) }, t);
const satz = async (ei, si, w, r) => { await p.fill(`[data-set="${ei},${si},w"]`, String(w)); await p.fill(`[data-set="${ei},${si},r"]`, String(r)); await p.click(`[data-a="done"][data-ei="${ei}"][data-si="${si}"]`) };
const beenden = async () => { await p.click('[data-a="finish"]'); if (await p.$('[data-pa="ask-ok"]')) await p.click('[data-pa="ask-ok"]'); await p.waitForFunction(() => !S.active) };
const vorschlag = (tag, name) => p.evaluate(([t, n]) => mkEx(planExIn(t, n), t, 'normal').sets.map(x => x.w), [tag, name]);
const text = sel => p.$eval(sel, e => e.innerText.replace(/\s+/g, ' '));

test('index.html passt zu src/', () => { execFileSync('python3', [path.join(import.meta.dirname, '..', 'build.py'), '--pruefen']) });

test('Gewichte sind bei der nächsten Einheit wieder da, auch mit Geräteversion', async () => {
  await bestand(() => { S.plan.days[0].ex[0].gear = 'neu' });
  await start('A'); await satz(0, 0, 55, 8); await satz(1, 0, 102.5, 8); await beenden();
  assert.equal((await vorschlag('A', 'Presse'))[0], '55'); assert.equal((await vorschlag('A', 'Heben'))[0], '102,5');
  await p.waitForTimeout(400); await laden(); assert.equal((await vorschlag('A', 'Presse'))[0], '55', 'auch nach dem Neuladen');
});

test('Anderes Gerät je Tag: Vorschlag, Kraftverlauf und Bestwert getrennt', async () => {
  await bestand(); assert.deepEqual(await p.evaluate(() => [isOwn('Presse'), isOwn('Heben')]), [true, false]);
  assert.equal((await vorschlag('A', 'Presse'))[0], '50'); assert.equal((await vorschlag('B', 'Presse'))[0], '80');
  await p.evaluate(() => { ui.prog = 'kraft'; go('progress') });
  const o = await p.$$eval('select[data-sel="ex"] option', x => x.map(y => y.textContent));
  assert.ok(o.includes('Presse · A') && o.includes('Presse · B') && !o.includes('Presse') && o.includes('Heben'), o.join());
  await p.selectOption('select[data-sel="ex"]', 'Presse · A'); assert.match(await text('.kv'), /63,3/);
  await p.evaluate(() => { S.sessions = S.sessions.filter(s => s.day !== 'A') }); assert.equal((await vorschlag('A', 'Presse'))[0], '', 'kein Gewicht vom fremden Gerät');
});

test('Gerät je Tag im Plan-Editor umstellen', async () => {
  await bestand(); await p.evaluate(() => { go('plan'); openEditor(0, 0) });
  await p.selectOption('[data-ed="own"]', ''); await p.click('[data-a="edsave"]');
  assert.equal(await p.evaluate(() => isOwn('Presse')), false);
  await p.evaluate(() => openEditor(1, 1)); await p.selectOption('[data-ed="own"]', '1'); await p.click('[data-a="edsave"]');
  assert.deepEqual(await p.evaluate(() => [isOwn('Heben'), !!S.plan.days[0].ex[1].own]), [true, true]);
});

test('Übung aus der Liste hinzufügen und tauschen', async () => {
  await bestand(); await start('A'); await p.click('[data-a="addex"]'); await p.click('[data-pt="pktab"][data-v="own"]');
  const l = await text('#pkl'); assert.match(l, /Rudern/); assert.match(l, /Altübung/); assert.match(l, /Gerät von B/); assert.doesNotMatch(l, /Heben/);
  await p.fill('#pkq', 'rud'); await p.click('[data-pt="pick"][data-n="Rudern"]');
  assert.deepEqual(await p.evaluate(() => { const e = last(S.active.ex); return [e.name, e.from, e.sets[0].w, e.muscle] }), ['Rudern', 'B', '60', 'Lat']);
  await p.click('[data-a="addex"]'); await p.fill('#pkq', 'Ganz neu'); await p.click('[data-pt="pick"][data-n="Ganz neu"]');
  assert.equal(await p.evaluate(() => last(S.active.ex).name), 'Ganz neu');
  await p.click('[data-a="exmenu"][data-ei="1"]'); await p.click('[data-a="ex-swap"]'); await p.click('.pkc .chip.on'); await p.fill('#pkq', 'altüb'); await p.click('[data-pt="pick"][data-n="Altübung"]');
  assert.deepEqual(await p.evaluate(() => [S.active.ex[1].name, S.active.ex[1].sets[0].w]), ['Altübung', '22,5'], 'oberes Ende erreicht, also Steigerung');
});

test('Geliehene Übung zählt zum Gerät ihres Tages', async () => {
  await bestand(); await start('A'); await p.click('[data-a="addex"]'); await p.click('[data-pt="pktab"][data-v="own"]'); await p.click('[data-pt="pick"][data-n="Presse"][data-d="B"]');
  await satz(2, 0, 82.5, 8); await beenden();
  assert.equal((await vorschlag('B', 'Presse'))[0], '82,5'); assert.equal((await vorschlag('A', 'Presse'))[0], '50');
});

test('Bestleistung wird sofort angezeigt, schwächere Sätze nicht', async () => {
  await bestand(); await start('A');
  await satz(0, 0, 50, 8); assert.equal(await p.$$eval('.prline', x => x.length), 0, 'gleich stark ist kein Rekord');
  await satz(0, 1, 55, 8); assert.match(await text('.toast'), /Bestleistung: 55 kg × 8/); assert.equal(await p.$$eval('.set.pr', x => x.length), 1);
  await beenden(); assert.match(await text('#sheetc'), /Neue Bestleistungen: Presse, 55 kg × 8/);
});

test('Bestleistung über 12 Wiederholungen und ohne Vorwerte', async () => {
  assert.deepEqual(await p.evaluate(() => [isPR([[10, 15]], 10, 16), isPR([[10, 15]], 10, 15), isPR([[10, 15]], 5, 14), isPR([], 50, 8), isPR([[50, 8]], 45, 15)]), [true, false, false, false, true]);
});

test('Planupdate: in die laufende Einheit oder nur in den Plan', async () => {
  for (const live of [true, false]) {
    await bestand(() => { S.planV = 0 }); await p.waitForFunction(() => PU); await start('B'); await satz(0, 0, 80, 8);
    await p.click(`[data-pa="${live ? 'puokl' : 'puok'}"]`);
    assert.deepEqual(await p.evaluate(() => [S.active.ex.some(e => e.name === 'Halten'), !!planExIn('B', 'Halten'), S.active.ex[0].sets[0].done, S.planV]), [live, true, true, 90]);
  }
});

test('Planupdate stört eine nicht betroffene Einheit nicht', async () => {
  await bestand(() => { S.planV = 0 }); await p.waitForFunction(() => PU); await start('A');
  assert.equal(await p.$('.banner'), null);
});

test('Alter Verlauf bleibt, wenn die öffentliche Datei weg ist', async () => {
  assert.equal(await p.evaluate(() => HISTFEST), true);
  fehlend.add('history.json').add('seed.json').add('blood-import.json');
  await p.goto(srv.url, { waitUntil: 'load' }); await p.waitForFunction(() => typeof S !== 'undefined' && S);
  assert.deepEqual(await p.evaluate(() => [HIST.w.length, HISTFEST, series('w').length >= 120]), [120, true, true]);
});

test('Backup enthält den alten Verlauf, leeres Gerät bekommt alles zurück', async () => {
  await bestand(); await p.evaluate(() => { biApply(); navigator.canShare = undefined; go('mehr') });
  assert.match(await text('#umzug'), /Noch kein Backup mit altem Verlauf/);
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a="backup"]')]); const f = path.join(os.tmpdir(), 'eisen-test.json'); await d.saveAs(f);
  const b = JSON.parse(fs.readFileSync(f)); assert.equal(b.hist.w.length, 120); assert.equal(b.data.sessions.length, 2);
  assert.match(await text('#umzug'), /Alles sicher/);
  await ctx.close(); fehlend.add('history.json').add('blood-import.json'); fehler = [];
  ctx = await br.newContext({ serviceWorkers: 'block' }); p = await ctx.newPage(); p.on('pageerror', e => fehler.push(e.message));
  await p.goto(srv.url); await p.waitForFunction(() => typeof S !== 'undefined' && S && document.querySelector('#main').innerHTML);
  assert.equal(await p.evaluate(() => HIST), null); await p.evaluate(() => go('mehr')); await p.setInputFiles('#imp', f);
  await p.waitForSelector('[data-a="impreplace"]'); assert.match(await text('#sheetc'), /120 Tage alter Verlauf/);
  await p.click('[data-a="impreplace"]'); await p.click('[data-pa="ask-ok"]'); await p.waitForFunction(() => HISTFEST); await p.waitForTimeout(500);
  await p.reload(); await p.waitForFunction(() => typeof S !== 'undefined' && S && HIST);
  assert.deepEqual(await p.evaluate(() => [HIST.w.length, S.sessions.length, S.blood.length]), [120, 2, 1]);
});

test('Zusammenführen ergänzt den Verlauf und überschreibt nichts', async () => {
  assert.deepEqual(await p.evaluate(() => { const r = histMerge({ w: [['2024-01-02', 80]], n: 1 }, { w: [['2024-01-01', 70], ['2024-01-02', 99]], p: [['2024-01-05', 150]] }); return [r.w, r.p, r.n] }),
    [[['2024-01-01', 70], ['2024-01-02', 80]], [['2024-01-05', 150]], 3]);
});

test('Navigation: jede Seite erreichbar, nichts läuft seitlich heraus', async () => {
  await bestand(); const alt = { progress: ['checkin', 'gewicht', 'kraft', 'zyklus', 'tag', 'analyse', 'volumen', 'vorgabe', 'fotos'], health: ['koerper', 'knoechel', 'med', 'blut', 'vert'] };
  for (const b of [375, 440]) { await p.setViewportSize({ width: b, height: 812 });
    for (const [tab, k] of [['progress', 'prog'], ['health', 'health']]) {
      await p.click(`#tabs [data-t="${tab}"]`); const da = new Set(), n = await p.$$eval('.grp button', x => x.length); assert.equal(n, tab === 'progress' ? 4 : 3);
      for (let i = 0; i < n; i++) { await p.click(`.grp button:nth-child(${i + 1})`); const m = await p.$$eval('.seg.sub button', x => x.length);
        for (let j = 0; j < Math.max(1, m); j++) { if (m) await p.click(`.seg.sub button:nth-child(${j + 1})`); da.add(await p.evaluate(x => ui[x], k));
          assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${b}px ${tab} ${i}/${j}`) } }
      assert.deepEqual([...da].sort(), [...alt[tab]].sort()) } }
  await p.evaluate(() => { ui.prog = 'volumen'; go('progress') }); assert.equal(await text('.grp .on'), 'Training', 'Sprungmarken landen in der richtigen Gruppe');
});

test('Tageslog, Einstellungen und Plan öffnen, Eingabe wird gespeichert', async () => {
  await bestand(); for (const t of ['heute', 'training', 'plan', 'mehr']) await p.evaluate(x => go(x), t);
  await p.evaluate(() => go('heute')); await p.fill('input[data-f="w"]', '81,4'); await p.waitForTimeout(450); await laden();
  assert.equal(await p.evaluate(() => num(S.days[todayStr()].w)), 81.4);
});

test('Deload halbiert das Volumen und behält das Gewicht', async () => {
  await bestand(() => { S.cycle.week = 6 }); await start('A');
  assert.deepEqual(await p.evaluate(() => S.active.ex.map(e => [e.sets.length, e.sets[0].w])), [[1, '50'], [1, '100']]);
});

test('Neuer Zyklus über das Band aktualisiert die Anzeige', async () => {
  await bestand(() => { S.cycle.week = 6; S.sessions.forEach(s => { s.week = 6 }) }); await p.evaluate(() => go('training'));
  await p.click('[data-pa="newcyc"]'); assert.match(await text('.cycline'), /Zyklus 2 Woche 1/);
});

test('Übungsdatenbank: eindeutig, jede Übung hat Muskelgruppe und Startwerte', async () => {
  const r = await p.evaluate(() => { const n = UEBDB.map(x => x.a[0]); return { n: n.length, doppelt: n.length - new Set(n).size, ohne: UEBDB.filter(x => !UEBGR.includes(mgOf(x.m)) || !UEBG[x.g] || uebNeu(x).sets.length !== 2).map(x => x.n),
    g: ['Unterarmcurls Langhantel', 'Nackenflexion liegend', 'Kreuzheben', 'Face Pulls', 'Beinbeuger liegend'].map(k => mgOf(uebFind(k).m)) } });
  assert.ok(r.n >= 200); assert.equal(r.doppelt, 0); assert.deepEqual(r.ohne, []); assert.deepEqual(r.g, ['Unterarm', 'Nacken', 'Rücken', 'Schulter', 'Hamstring']);
});

test('Datenbank im Training: Filter, englische Suche, Startwerte', async () => {
  await bestand(); await start('A'); await p.click('[data-a="addex"]'); const alle = await p.$$eval('#pkl .row', x => x.length); assert.ok(alle > 200);
  await p.click('.chip[data-k="g"][data-v="Bizeps"]'); await p.click('.chip[data-k="eq"][data-v="K"]'); const l = await text('#pkl'); assert.match(l, /Hammercurls Kurzhantel/); assert.doesNotMatch(l, /Langhantel|Bankdrücken/);
  await p.click('.chip[data-k="g"][data-v="Bizeps"]'); await p.click('.chip[data-k="eq"][data-v="K"]'); await p.fill('#pkq', 'leg press'); await p.click('[data-pt="pick"][data-n="Beinpresse 45 Grad"]');
  assert.deepEqual(await p.evaluate(() => { const e = last(S.active.ex); return [e.name, e.muscle, e.rest, e.sets.length, e.specs[0].min] }), ['Beinpresse 45 Grad', 'Quad', 180, 2, 5]);
  await satz(2, 0, 200, 8); await beenden(); await p.click('#sheetc .primary'); await start('A'); await p.click('[data-a="addex"]'); await p.fill('#pkq', 'beinpresse 45'); await p.click('[data-pt="pick"]');
  assert.equal(await p.evaluate(() => last(S.active.ex).sets[0].w), '202,5', 'Gewicht wird beim nächsten Mal weitergeführt');
});

test('Datenbank nimmt deinen eigenen Namen, damit der Verlauf nicht zerfällt', async () => {
  await bestand(() => { S.plan.days[1].ex.push({ id: uid(), name: 'Leg Press', muscle: 'Quad', setup: 'Sitz 3', rest: 100, inc: null, sets: [{ min: 6, max: 8, rir: '1' }] }) });
  await start('A'); await p.click('[data-a="addex"]'); const z = '[data-pt="pick"][data-n="Leg Press"]'; assert.match(await text(z), /auch: Beinpresse 45 Grad/);
  assert.equal(await p.$('[data-n="Beinpresse 45 Grad"]'), null); await p.click(z); assert.deepEqual(await p.evaluate(() => [last(S.active.ex).setup, last(S.active.ex).from]), ['Sitz 3', 'B']);
});

test('Datenbank im Plan: neue Übung und bestehende ersetzen', async () => {
  await bestand(); await p.evaluate(() => { ui.openDay = 0; go('plan') }); await p.click('[data-a="newex"]'); await p.fill('#pkq', 'face pull'); await p.click('[data-pt="pick"]');
  assert.equal(await p.inputValue('[data-ed="muscle"]'), 'hintere Schulter'); await p.click('[data-a="edsave"]');
  assert.deepEqual(await p.evaluate(() => { const e = last(S.plan.days[0].ex); return [e.name, e.sets.length, !!e.id] }), ['Face Pulls', 2, true]);
  await p.click('[data-a="editex"][data-ei="2"]'); await p.click('[data-pt="pkname"]'); assert.equal(await text('.pkc .chip.on'), 'Schulter');
  await p.click('[data-pt="pkback"]'); assert.equal(await p.inputValue('[data-ed="name"]'), 'Face Pulls'); await p.click('[data-pt="pkname"]');
  await p.click('[data-pt="pick"][data-n="Reverse Fly Seilzug"]'); await p.click('[data-a="edsave"]');
  assert.deepEqual(await p.evaluate(() => S.plan.days[0].ex.map(e => e.name)), ['Presse', 'Heben', 'Reverse Fly Seilzug']);
});

test('Namensfeld im Plan schlägt Übungen vor und füllt den Rest aus', async () => {
  await bestand(); await p.evaluate(() => { go('plan'); openEditor(0, null) }); await p.click('[data-ed="name"]');
  assert.match(await text('.sug'), /Kniebeuge Langhantel.*Bankdrücken Langhantel/); assert.equal(await p.$$eval('.sug button', x => x.length), 8);
  await p.fill('[data-ed="name"]', 'knie'); assert.equal(await p.$eval('.sug button b', x => x.textContent), 'Kniebeuge Langhantel');
  await p.click('.sug button'); assert.equal(await p.inputValue('[data-ed="name"]'), 'Kniebeuge Langhantel'); assert.equal(await p.inputValue('[data-ed="muscle"]'), 'Quad'); assert.equal(await p.inputValue('[data-ed="rest"]'), '180');
  await p.click('[data-a="edsave"]'); assert.equal(await p.evaluate(() => last(S.plan.days[0].ex).name), 'Kniebeuge Langhantel');
  await p.evaluate(() => openEditor(0, 0)); await p.fill('[data-ed="name"]', 'xyz'); assert.match(await text('#edsug'), /eigene Übung/);
});

test('Neue Version erscheint von selbst, aber nicht mitten in der Einheit', async () => {
  await ctx.close(); fehler = []; ctx = await br.newContext(); p = await ctx.newPage(); p.on('pageerror', e => fehler.push(e.message));
  await laden(); await p.waitForFunction(() => navigator.serviceWorker.controller); await laden();
  const html = fs.readFileSync(path.join(import.meta.dirname, '..', 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(import.meta.dirname, '..', 'sw.js'), 'utf8');
  try {
    await p.evaluate(() => { go('training'); startWorkout(S.plan.days[0].name); S.settings.probe = 1; DB.set('state', S) });
    ersatz.set('/index.html', html.replace('<title>Eisen</title>', '<title>Eisen NEU</title>')); ersatz.set('/', ersatz.get('/index.html')); ersatz.set('/sw.js', sw.replace(/eisen-v\d+/, 'eisen-test'));
    await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); await p.waitForFunction(async () => (await caches.keys()).join() === 'eisen-test'); await p.waitForTimeout(500);
    assert.equal(await p.title(), 'Eisen', 'laufende Einheit wird nicht unterbrochen');
    await p.evaluate(() => { S.active = null; render(); document.dispatchEvent(new Event('visibilitychange')) });
    await p.waitForFunction(() => document.title === 'Eisen NEU' && typeof S !== 'undefined' && S); assert.equal(await p.evaluate(() => S.settings.probe), 1);
  } finally { ersatz.clear() }
});

const plan = t => p.evaluate(x => S.plan.days.find(d => d.name === x).ex.map(e => e.name), t), einheit = () => p.evaluate(() => S.active.ex.map(e => e.name));
const oeffnen = async ei => { await p.evaluate(() => { go('plan'); ui.openDay = 0; render() }); await p.click(`[data-a="editex"][data-di="0"][data-ei="${ei}"]`) };
const zeigt = sel => p.waitForSelector('#sheet:not(.hidden) ' + sel);

test('Übung aus dem Plan löschen, Abbrechen führt zurück in den Editor', async () => {
  await bestand(); await oeffnen(0); await p.fill('[data-ed="rest"]', '77'); await p.click('[data-a="eddel"]'); await p.click('[data-pa="ask-no"]');
  await zeigt('[data-a="eddel"]'); assert.equal(await p.inputValue('[data-ed="rest"]'), '77'); assert.deepEqual(await plan('A'), ['Presse', 'Heben']);
  await p.click('[data-a="eddel"]'); await p.click('[data-pa="ask-ok"]'); await p.waitForFunction(() => S.plan.days[0].ex.length === 1);
  assert.deepEqual(await plan('A'), ['Heben']); assert.deepEqual(await plan('B'), ['Presse', 'Heben', 'Rudern']); assert.equal(await p.evaluate(() => S.sessions[0].ex.length), 2);
  await p.waitForTimeout(400); await laden(); assert.deepEqual(await plan('A'), ['Heben'], 'auch nach dem Neuladen');
});

test('Übung im Plan durch eine andere ersetzen', async () => {
  await bestand(() => { S.plan.days[0].ex[0].name = 'Hackenschmidt'; S.sessions[0].ex[0].name = 'Hackenschmidt' });
  // Beide in der Datenbank: keine Rückfrage, Einstellung der alten Maschine geht nicht mit
  await oeffnen(0); await p.fill('[data-ed="name"]', 'Beinstrecker'); await p.click('.sug button'); assert.equal(await p.inputValue('[data-ed="setup"]'), '');
  await p.click('[data-a="edsave"]'); await p.waitForFunction(() => S.plan.days[0].ex[0].name === 'Beinstrecker'); assert.equal(await p.evaluate(() => S.sessions[0].ex[0].name), 'Hackenschmidt');
  // Eigener Name: Rückfrage mit allen drei Wegen
  for (const [weg, name, alt] of [['schliessen', 'Heben', 'Heben'], ['ask-no', 'Ziehen', 'Heben'], ['ask-ok', 'Ziehen', 'Ziehen']]) {
    await bestand(); await oeffnen(1); await p.fill('[data-ed="name"]', 'Ziehen'); await p.click('[data-a="edsave"]'); await zeigt('[data-pa="ask-ok"]');
    if (weg === 'schliessen') { await p.mouse.click(200, 20); await zeigt('[data-a="edsave"]'); assert.equal(await p.inputValue('[data-ed="name"]'), 'Ziehen') } else await p.click(`[data-pa="${weg}"]`);
    await p.waitForFunction(n => S.plan.days[0].ex[1].name === n, name); assert.equal(await p.evaluate(() => S.sessions[0].ex[1].name), alt, weg);
  }
});

test('Änderungen am Plan kommen in der laufenden Einheit an, erledigte Sätze bleiben', async () => {
  await bestand(); await start('A'); await satz(1, 0, 100, 8);
  await oeffnen(0); await p.click('[data-a="eddel"]'); await p.click('[data-pa="ask-ok"]'); await p.waitForFunction(() => S.active.ex.length === 1);
  await p.click('[data-a="newex"][data-di="0"]'); await p.fill('#pkq', 'beinstrecker'); await p.click('#pkl [data-pt="pick"]'); await p.click('[data-a="edsave"]'); assert.deepEqual(await einheit(), ['Heben', 'Beinstrecker']);
  await oeffnen(1); await p.fill('[data-ed="name"]', 'Hackenschmidt'); await p.click('.sug button'); await p.click('[data-a="edsave"]'); assert.deepEqual(await einheit(), ['Heben', 'Hackenschmidt']);
  await oeffnen(0); await p.click('[data-a="eddel"]'); await p.click('[data-pa="ask-ok"]'); await p.waitForFunction(() => S.plan.days[0].ex.length === 1); assert.deepEqual(await einheit(), ['Heben', 'Hackenschmidt']); assert.equal(await p.evaluate(() => S.active.ex[0].sets[0].done), true);
});
