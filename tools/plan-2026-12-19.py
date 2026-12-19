"""Planupdate v6: Nackenextension und Nackenflexion liegend zusätzlich ans Ende von Pull,
je 2 Sätze wie auf Legs 2. Nur das Hinzufügen, damit spätere eigene Änderungen am Plan
nicht von alten Schritten überschrieben werden.
Aufruf: python3 tools/plan-2026-12-19.py <repo>"""
import json, os, sys
REPO = sys.argv[1]
seed = json.load(open(os.path.join(REPO, 'data/seed.json')))
st = seed.get('s', seed); st = st.get('state', st)
neck = []
for d in st['plan']['days']:
    if d['name'] == 'Legs 2':
        for e in d['ex']:
            if e['name'] in ('Nackenextension liegend', 'Nackenflexion liegend'):
                x = {k: v for k, v in e.items() if k != 'id'}
                assert len(x['sets']) == 2
                neck.append(x)
assert [e['name'] for e in neck] == ['Nackenextension liegend', 'Nackenflexion liegend']
upd = {'v': 6, 'name': 'Nacken auch auf Pull',
       'note': 'Nackenextension und Nackenflexion liegend kommen ans Ende von Pull, je 2 Sätze. Auf Legs 2 bleiben sie.',
       'add': [{'day': 'Pull', 'ex': neck}]}
json.dump(upd, open(os.path.join(REPO, 'data/plan-update.json'), 'w'), ensure_ascii=False, indent=1)
sw = open(os.path.join(REPO, 'sw.js')).read()
assert "const V='eisen-v21';" in sw
open(os.path.join(REPO, 'sw.js'), 'w').write(sw.replace("const V='eisen-v21';", "const V='eisen-v22';"))
print('ok')
