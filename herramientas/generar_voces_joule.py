"""Graba de antemano la voz de Joule para todas las respuestas fijas (gratis, sin nube).
Uso:  python3 herramientas/generar_voces_joule.py
Requiere: pip install piper-tts ; ffmpeg ; node. Descarga la voz es_MX-ald-medium (hombre, México)."""
import json, re, subprocess, unicodedata, pathlib, urllib.request, wave, sys
RAIZ = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'videollamada'
SAL = RAIZ / 'voces'; SAL.mkdir(exist_ok=True)
MOD = pathlib.Path('/tmp/piper'); MOD.mkdir(exist_ok=True)
BASE = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_MX/ald/medium/es_MX-ald-medium.onnx'
for ext in ('', '.json'):
    f = MOD / ('voz.onnx' + ext)
    if not f.exists(): urllib.request.urlretrieve(BASE + ext, f)

# --- textos: base de conocimiento + botones + saludo + "no sé" (se extraen con node para no equivocarse)
js = r'''
global.window={}; require(process.argv[1]+'/conocimiento.js');
const s=require('fs').readFileSync(process.argv[1]+'/index.html','utf8');
const T=new Set(); window.BASE_JOULE.forEach(x=>x.r.forEach(r=>T.add(r)));
for(const m of s.matchAll(/t:'([^']+)'\}/g)) T.add(m[1]);
const sal=s.match(/const SALUDO_INICIAL='([^']+)'/); if(sal) T.add(sal[1]);
const ns=s.slice(s.indexOf('const NO_SE'), s.indexOf('];', s.indexOf('const NO_SE'))); for(const m of ns.matchAll(/'([^']{20,})'/g)) T.add(m[1]);
console.log(JSON.stringify([...T]));'''
textos = json.loads(subprocess.check_output(['node', '-e', js, str(RAIZ)]))

def norm(t):  # igual que norm() de la app
    t = unicodedata.normalize('NFD', t.lower()); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = re.sub(r'[¿?¡!.,;:]', ' ', t); return re.sub(r'\s+', ' ', t).strip()
def codigo(t):
    h = 5381
    for ch in norm(t):
        h = ((h << 5) + h + ord(ch)) & 0xFFFFFFFF   # JS usa charCodeAt (UTF-16); sin acentos todo es BMP
    n, s, d = h, '', '0123456789abcdefghijklmnopqrstuvwxyz'
    while True:
        s = d[n % 36] + s; n //= 36
        if not n: break
    return s

from piper import PiperVoice
voz = PiperVoice.load(str(MOD / 'voz.onnx'))
lista = {}
for i, t in enumerate(textos):
    c = codigo(t); mp3 = SAL / f'{c}.mp3'
    if not mp3.exists():
        wav = MOD / 'tmp.wav'
        with wave.open(str(wav), 'wb') as w:
            try:
                from piper import SynthesisConfig
                voz.synthesize_wav(t, w, syn_config=SynthesisConfig(length_scale=1.12, noise_scale=0.6))
            except ImportError:
                voz.synthesize(t, w, length_scale=1.12)
        sr = voz.config.sample_rate
        # un poco más grave y cálida (señor mayor)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-af', f'asetrate={int(sr*0.93)},aresample=24000,atempo=1.03,bass=g=3,lowpass=f=6000', '-ac', '1', '-b:a', '40k', str(mp3)], check=True)
    lista[c] = mp3.name
    print(f'{i+1}/{len(textos)} {c}', t[:50])
(SAL / 'lista.json').write_text(json.dumps(lista, indent=0))
print('Listo:', len(lista), 'voces en', SAL)
