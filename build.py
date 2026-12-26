"""Składa src/ w jeden plik index.html (czcionki w środku) + manifest, ikony i tryb offline."""
import base64, hashlib, json, pathlib, subprocess, sys
R=pathlib.Path(__file__).parent; S=R/'src'; D=R
F=R/'node_modules/@fontsource-variable'
LAT="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
EXT="U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F"
import urllib.parse
def face(fam,f,rng,wdth=''):
    # podzbiór znaków, żeby plik był lekki
    out=R/'.cache'/f.name; out.parent.mkdir(exist_ok=True)
    if not out.exists():
        u='U+0020-007E,U+00A0-00FF,U+0100-017F,U+0218-021B,U+2013,U+2014,U+2019,U+201D,U+201E'
        subprocess.run([sys.executable,'-m','fontTools.subset',str(f),'--unicodes='+u,'--flavor=woff2','--layout-features=kern,liga,tnum,mark,mkmk,ccmp,locl','--output-file='+str(out)],check=True)
    b=base64.b64encode(out.read_bytes()).decode()
    return f'@font-face{{font-family:"{fam}";font-weight:100 900;{wdth}font-display:swap;src:url(data:font/woff2;base64,{b}) format("woff2");unicode-range:{rng}}}'
A=F/'anybody/files'; O=F/'onest/files'; W='font-stretch:50% 150%;'
fonts='\n'.join([face('Anybody',A/'anybody-latin-standard-normal.woff2',LAT,W),face('Anybody',A/'anybody-latin-ext-standard-normal.woff2',EXT,W),face('Onest',O/'onest-latin-wght-normal.woff2',LAT),face('Onest',O/'onest-latin-ext-wght-normal.woff2',EXT)])
h=(S/'index.html').read_text()
for k,v in {'/*FONTS*/':fonts,'/*CSS*/':(S/'style.css').read_text(),'/*DATA*/':(S/'data.js').read_text(),'/*ENGINE*/':(S/'engine.js').read_text(),'/*UI*/':(S/'ui.js').read_text()}.items(): h=h.replace(k,v)
(R/'preview.html').write_text(h.replace('<!--PWA-->\n',''))
h=h.replace('<!--PWA-->','<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">')
(D/'index.html').write_text(h)
(D/'manifest.webmanifest').write_text(json.dumps({"id":"kapsle","name":"Kapsle - losowanie pucharów","short_name":"Kapsle","description":"Losowanie i symulacja europejskich pucharów","lang":"pl","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#2336E0","theme_color":"#2336E0","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},ensure_ascii=False,indent=1))
ver=hashlib.sha1(h.encode()).hexdigest()[:10]
(D/'sw.js').write_text(f"""// Tryb offline: najpierw sieć (świeża wersja), a bez internetu kopia z telefonu
const V = 'kapsle-{ver}', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kapsle-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {{
    const net = fetch(e.request).then(r => {{ if (r.ok) {{ const c = r.clone(); caches.open(V).then(x => x.put('./', c)); }} return r; }});
    const slow = new Promise((_, no) => setTimeout(no, 3000));
    e.respondWith(Promise.race([net, slow]).catch(() => caches.match('./').then(r => r || net)));
  }} else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
}});
""")
print('index.html',round(len(h)/1024),'KB')
