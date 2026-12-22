#!/usr/bin/env python3
"""Baut aus src/ die App.

    python3 build.py            schreibt index.html (GitHub Pages)
    python3 build.py --art X    schreibt zusätzlich die Fassung für das Claude-Artefakt
    python3 build.py --pruefen  prüft nur, ob index.html zu src/ passt

Die Module in src/js werden in der Reihenfolge ihrer Nummer aneinandergehängt.
Alle teilen sich einen Gültigkeitsbereich, es gibt also keine Importe."""
import glob, os, sys
R = os.path.dirname(os.path.abspath(__file__))
def rd(p): return open(os.path.join(R, 'src', p), encoding='utf-8').read()
def js(): return '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(R, 'src/js/*.js'))))
def css(): return '\n'.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(R, 'src/css/*.css'))))
def seite():
    return (rd('kopf.html') + '<style>\n' + css() + '\n</style>\n</head>\n<body>' + rd('koerper.html')
            + '\n<script>\n' + js() + '\n</script>\n</body>\n</html>\n')
def artefakt():
    c = css(); alt = '--sat:env(safe-area-inset-top,0px)}'
    assert alt in c
    return ('<!DOCTYPE html>\n<html lang="de">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Eisen</title>\n'
            '<meta name="claude:search" content="Persönliche Trainings- und Gesundheits-App fürs Handy mit Tageslog, Trainingsplan, Verlaufsdiagrammen und Messwerten. Man trägt Gewicht, Ernährung, Puls und Trainingssätze ein und sieht Fortschritt und Wochenschnitte. Dunkle mobile Oberfläche mit Reitern unten, ähnlich einem Fitness-Tracker.">\n'
            '<style>\n' + c.replace(alt, '--sat:0px}') + '\n</style>\n' + rd('koerper.html') + '\n<script>\n' + js() + '\n</script>\n</html>\n')
if __name__ == '__main__':
    ziel = os.path.join(R, 'index.html'); neu = seite()
    if '--pruefen' in sys.argv:
        ok = open(ziel, encoding='utf-8').read() == neu
        print('index.html passt zu src/' if ok else 'index.html ist veraltet, bitte build.py laufen lassen'); sys.exit(not ok)
    open(ziel, 'w', encoding='utf-8').write(neu)
    if '--art' in sys.argv: open(sys.argv[sys.argv.index('--art') + 1], 'w', encoding='utf-8').write(artefakt())
    print('index.html', len(neu.encode()), 'Bytes')
