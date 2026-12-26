import math,base64,pathlib
from playwright.sync_api import sync_playwright
f=base64.b64encode(pathlib.Path('.cache/anybody-latin-standard-normal.woff2').read_bytes()).decode()
pts='L'.join(f"{50+(47.4+2.3*math.cos(21*a))*math.cos(a):.1f} {50+(47.4+2.3*math.cos(21*a))*math.sin(a):.1f}" for a in [i/252*2*math.pi for i in range(252)])
def html(sz,scale): return f'''<style>@font-face{{font-family:A;font-weight:100 900;font-stretch:50% 150%;src:url(data:font/woff2;base64,{f})}}body{{margin:0;background:#2336E0;width:{sz}px;height:{sz}px;display:grid;place-items:center;overflow:hidden}}</style>
<svg width="{sz*scale}" height="{sz*scale}" viewBox="0 0 100 100"><path d="M{pts}z" fill="#E0AE00"/><circle cx="50" cy="50" r="42.2" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="6" pathLength="42" stroke-dasharray="1 1" stroke-dashoffset="-.5"/><circle cx="50" cy="50" r="39" fill="#FFD21F"/><circle cx="50" cy="50" r="35.500" fill="none" stroke="#0B1245" stroke-width="2.500"/><path d="M19 41A33 33 0 0 1 41 19" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/><text x="50.500" y="67.500" text-anchor="middle" style="font:900 49px A;font-stretch:115%" fill="#0B1245">K</text></svg>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,sz,sc in (('icon-192',192,.9),('icon-512',512,.9),('icon-maskable-512',512,.74),('apple-touch-icon',180,.86)):
        pg=b.new_page(viewport={'width':sz,'height':sz}); pg.set_content(html(sz,sc)); pg.wait_for_timeout(250); pg.screenshot(path=f'{n}.png')
    b.close()
