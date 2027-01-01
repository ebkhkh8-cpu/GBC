"""Рисует аватарку GBC (art/avatar.png) и иконку приложения."""
import pathlib, random
from playwright.sync_api import sync_playwright
random.seed(7); root = pathlib.Path(__file__).resolve().parent.parent
P = lambda pts, c: f'<polygon points="{pts}" fill="{c}" stroke="{c}" stroke-width="2"/>'
def half():  # грани левой половины черепа
    return [("512,150 370,170 420,290 512,260","#e9e2d2"),("370,170 270,260 420,290","#cfc6b4"),("270,260 240,390 330,400 420,290","#bdb29f"),
    ("420,290 330,400 470,420 512,370 512,260","#ddd4c2"),("240,390 260,520 330,540 330,400","#a39885"),
    ("330,540 360,590 470,560 512,590 512,500 470,420","#cbc1ae"),("260,520 360,590 330,540","#877d6c"),
    ("360,590 380,700 512,730 512,590 470,560","#b9ae9a"),("330,400 300,470 350,530 455,505 470,420","#14080a")]
def mirror(s): return " ".join(f"{1024-float(x)},{y}" for x,y in (p.split(",") for p in s.split()))
skull = "".join(P(p,c) for p,c in half())
shade = ["#d5ccba","#b6ab97","#a89d89","#c8bfab","#8d8372","#b5aa96","#736a5b","#a1968(3)","#14080a"]
shade[7] = "#a19683"
skull += "".join(P(mirror(p), shade[i]) for i,(p,_) in enumerate(half()))
skull += P("512,370 470,420 512,500","#cbc1ae") + P("512,370 554,420 512,500","#b5aa96")
skull += P("512,500 478,568 505,578 512,560 519,578 546,568","#1a0c0d")
skull += "".join(f'<path d="M{x} 640 l36 4 -5 62 -13 14 -13 -14z" fill="{"#e6dfd0" if x<512 else "#c9c0ae"}" stroke="#3a2a25" stroke-width="5"/>' for x in range(404,600,37))
# потоки крови сверху
top = "M250 300 C270 180 380 120 512 128 C650 118 760 190 778 310 C740 300 735 270 710 280"
drips = [(690,470,26),(645,330,18),(590,590,30),(540,300,16),(480,420,22),(420,265,18),(375,520,28),(320,330,20),(285,430,15)]
d = top
for x,y,w in drips:
    d += f" C{x+w*1.7} 270 {x+w} 290 {x+w*.7} {y-60} C{x+w*.6} {y-20} {x+w*1.3} {y} {x} {y+w} C{x-w*1.3} {y} {x-w*.6} {y-20} {x-w*.7} {y-60} C{x-w} 290 {x-w*1.7} 265 {x-w*2.1} 278"
d += " Z"
splat = "".join(f'<circle cx="{random.gauss(512,300):.0f}" cy="{random.gauss(440,270):.0f}" r="{random.random()**3*30+3:.0f}" fill="#8e0710" opacity="{random.uniform(.45,.95):.2f}"/>' for _ in range(90))
pool = "".join(f'<ellipse cx="{x}" cy="{y}" rx="{r*.55:.0f}" ry="{r}" fill="#a10a12"/>' for x,y,r in [(452,742,16),(575,760,24),(330,690,13),(712,640,12)])
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
<defs><radialGradient id="bg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#4a1216"/><stop offset=".6" stop-color="#17070a"/><stop offset="1" stop-color="#060304"/></radialGradient>
<linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0141f"/><stop offset="1" stop-color="#77030b"/></linearGradient></defs>
<rect width="1024" height="1024" fill="url(#bg)"/>{splat}{skull}{pool}
<path d="{d}" fill="url(#bl)"/>
<path d="M330 240 C380 170 450 150 520 150" stroke="#ff8a8f" stroke-width="12" fill="none" stroke-linecap="round" opacity=".7"/>
<text x="512" y="930" text-anchor="middle" font-family="DejaVu Sans,sans-serif" font-weight="900" font-style="italic" font-size="190" letter-spacing="14" fill="#f4efe6" stroke="#8e0710" stroke-width="18" paint-order="stroke">GB<tspan fill="#ff3b2f">C</tspan></text></svg>'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for size, out in [(1024, root/"art/avatar.png"), (192, root/"app/src/main/res/drawable-nodpi/icon.png"), (432, root/"app/src/main/res/drawable-nodpi/icon_full.png")]:
        g = b.new_page(viewport={"width": size, "height": size})
        g.set_content('<body style="margin:0">' + svg.replace('width="1024" height="1024"', f'width="{size}" height="{size}"'))
        g.screenshot(path=str(out))
    b.close()
