"""Graba las respuestas fijas de Joule con la voz que tenga la página (Azure Jorge si está configurada)
y las guarda en public/videollamada/voces/. No usa ninguna clave: se las pide a campusleaf.com.mx.
Uso: python3 herramientas/grabar_voces_desde_pagina.py"""
import json, base64, subprocess, pathlib, urllib.request, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
RAIZ = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'videollamada'; SAL = RAIZ / 'voces'; SAL.mkdir(exist_ok=True)
src = (pathlib.Path(__file__).parent / 'generar_voces_joule.py').read_text()
ns = {}; exec(src.split('from piper import')[0].split('MOD = ')[0], ns)   # rutas
exec('import re, unicodedata\n' + src[src.index('def norm'):src.index('from piper import')], ns)
js = src[src.index("js = r'''") + 9: src.index("'''\ntextos")]
textos = json.loads(subprocess.check_output(['node', '-e', js, str(RAIZ)]))
lista = json.loads((SAL / 'lista.json').read_text() or '{}')
for i, t in enumerate(textos):
    c = ns['codigo'](t)
    if c in lista and (SAL / lista[c]).exists(): continue
    req = urllib.request.Request('https://campusleaf.com.mx/api/joule/turno', data=json.dumps({'texto': 'x', 'inicio': t}).encode(), headers={'content-type': 'application/json'})
    d = json.load(urllib.request.urlopen(req, timeout=60))
    if not d.get('audio'): print('sin audio', d.get('motor'), d.get('error')); break
    (SAL / f'{c}.mp3').write_bytes(base64.b64decode(d['audio'])); lista[c] = f'{c}.mp3'
    (SAL / 'lista.json').write_text(json.dumps(lista, indent=0))
    print(f'{i+1}/{len(textos)}', d.get('motor'), t[:40]); time.sleep(0.3)
print('voces:', len(lista))
