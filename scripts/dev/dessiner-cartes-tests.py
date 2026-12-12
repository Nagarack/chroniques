#!/usr/bin/env python3
"""Chroniques : dessine les cartes des campagnes de test (5.22) à partir de scripts/dev/cartes-tests.json.
Dessin original, sans grille (Chroniques trace la sienne par-dessus). Usage : python3 scripts/dev/dessiner-cartes-tests.py"""
import json, os, random
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SPEC = json.load(open(os.path.join(ROOT, 'scripts', 'dev', 'cartes-tests.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'assets', 'aventures', 'tests')
os.makedirs(OUT, exist_ok=True)

FLOORS = {'wood': (122, 88, 58), 'stone': (104, 98, 90), 'hay': (150, 124, 70), 'cave': (88, 80, 70)}
BG = {'wood': (24, 30, 36), 'cave': (30, 26, 22)}

def draw_map(m):
    cols, rows = m['cols'], m['rows']
    px = 1600 // cols
    W, H = cols * px, rows * px
    rnd = random.Random(m['id'])
    img = Image.new('RGB', (W, H), BG.get(m['style'], (28, 28, 28)))
    d = ImageDraw.Draw(img)
    P = lambda x, y: (x * px, y * px)
    # fond : eau sombre pour la cale, roche pour la mine, terre pour le relais
    for _ in range(900):
        x, y = rnd.uniform(0, W), rnd.uniform(0, H)
        r = rnd.uniform(2, 9)
        c = tuple(min(255, v + rnd.randint(-6, 10)) for v in img.getpixel((int(x), int(y))))
        d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    # sols
    for poly in m.get('floorPolys', []):
        d.polygon([P(*p) for p in poly], fill=FLOORS[m['style']])
    for x, y, w, h, kind in m.get('floorRects', []):
        d.rectangle([*P(x, y), *P(x + w, y + h)], fill=FLOORS[kind])
    # texture du sol : planches ou dalles ou gravier, seulement sur le sol
    mask = Image.new('L', (W, H), 0)
    md = ImageDraw.Draw(mask)
    for poly in m.get('floorPolys', []):
        md.polygon([P(*p) for p in poly], fill=255)
    for x, y, w, h, kind in m.get('floorRects', []):
        md.rectangle([*P(x, y), *P(x + w, y + h)], fill=255)
    tex = img.copy()
    td = ImageDraw.Draw(tex)
    if m['style'] == 'wood':
        for yy in range(0, H, px // 2):
            td.line([(0, yy), (W, yy)], fill=(70, 50, 34), width=2)
            off = rnd.randint(0, px * 3)
            for xx in range(-off, W, px * 3):
                td.line([(xx, yy), (xx, yy + px // 2)], fill=(80, 58, 38), width=2)
    else:
        for _ in range(2600):
            x, y = rnd.uniform(0, W), rnd.uniform(0, H)
            r = rnd.uniform(1.5, 5)
            v = rnd.randint(-22, 16)
            base = img.getpixel((int(min(W - 1, x)), int(min(H - 1, y))))
            td.ellipse([x - r, y - r, x + r, y + r], fill=tuple(max(0, min(255, c + v)) for c in base))
    img = Image.composite(tex, img, mask)
    d = ImageDraw.Draw(img)
    # décor
    for o in m.get('deco', []):
        x0, y0 = P(o['x'], o['y'])
        x1, y1 = P(o['x'] + o['w'], o['y'] + o['h'])
        t = o['type']
        if t == 'crate':
            d.rectangle([x0, y0, x1, y1], fill=(150, 112, 66), outline=(64, 44, 26), width=4)
            d.line([x0, y0, x1, y1], fill=(96, 70, 40), width=4); d.line([x0, y1, x1, y0], fill=(96, 70, 40), width=4)
        elif t == 'barrel':
            d.ellipse([x0, y0, x1, y1], fill=(128, 86, 48), outline=(52, 36, 22), width=4)
            d.ellipse([x0 + 8, y0 + 8, x1 - 8, y1 - 8], outline=(70, 50, 30), width=3)
        elif t == 'water':
            d.ellipse([x0, y0, x1, y1], fill=(46, 70, 84))
            d.ellipse([x0 + 16, y0 + 12, x1 - 22, y1 - 18], fill=(58, 88, 104))
        elif t == 'ladder':
            d.line([x0 + 8, y0, x0 + 8, y1], fill=(196, 160, 104), width=6); d.line([x1 - 8, y0, x1 - 8, y1], fill=(196, 160, 104), width=6)
            for k in range(5):
                yy = y0 + (y1 - y0) * (k + 0.5) / 5
                d.line([x0 + 8, yy, x1 - 8, yy], fill=(196, 160, 104), width=5)
        elif t == 'chest':
            d.rectangle([x0, y0, x1, y1], fill=(120, 72, 36), outline=(214, 172, 86), width=5)
            d.line([x0, (y0 + y1) / 2, x1, (y0 + y1) / 2], fill=(214, 172, 86), width=4)
        elif t == 'table':
            d.rounded_rectangle([x0, y0, x1, y1], radius=10, fill=(102, 68, 40), outline=(54, 36, 22), width=3)
        elif t == 'counter':
            d.rectangle([x0, y0, x1, y1], fill=(92, 60, 36), outline=(48, 30, 18), width=4)
        elif t == 'fire':
            d.rectangle([x0, y0, x1, y1], fill=(60, 54, 50))
            d.ellipse([x0 + 6, y0 + 6, x1 - 6, y1 - 6], fill=(232, 126, 40)); d.ellipse([x0 + 14, y0 + 14, x1 - 14, y1 - 14], fill=(250, 210, 100))
        elif t == 'hay':
            for _ in range(140):
                hx, hy = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
                d.line([hx, hy, hx + rnd.uniform(-14, 14), hy + rnd.uniform(-6, 6)], fill=(214, 182, 96), width=3)
        elif t == 'stall':
            d.rectangle([x0, y0, x1, y1 + 4], fill=(70, 46, 28))
        elif t == 'stairs':
            for k in range(6):
                yy = y0 + (y1 - y0) * k / 6
                d.rectangle([x0, yy, x1, yy + (y1 - y0) / 6 - 3], fill=(96 + k * 8, 72 + k * 6, 50 + k * 4))
        elif t == 'rail':
            d.line([x0, y0, x1, y0], fill=(110, 110, 116), width=4); d.line([x0, y1 + px * 0.25, x1, y1 + px * 0.25], fill=(110, 110, 116), width=4)
            for xx in range(int(x0), int(x1), px // 3):
                d.line([xx, y0 - 4, xx, y1 + px * 0.25 + 4], fill=(76, 58, 40), width=5)
        elif t == 'cart':
            d.rectangle([x0, y0, x1, y1], fill=(82, 82, 88), outline=(40, 40, 44), width=4)
            d.ellipse([x0 + 8, y1 - 10, x0 + 28, y1 + 10], fill=(30, 30, 30)); d.ellipse([x1 - 28, y1 - 10, x1 - 8, y1 + 10], fill=(30, 30, 30))
        elif t == 'beam':
            d.rectangle([x0 - 6, y0 - 6, x1 + 6, y1 + 6], fill=(92, 66, 40))
        elif t == 'pit':
            # Puits masqué : de vieilles planches posées en travers, rien qui trahisse le trou (piège caché).
            for k in range(4):
                yy = y0 + (y1 - y0) * k / 4
                d.rectangle([x0, yy + 2, x1, yy + (y1 - y0) / 4 - 2], fill=(96 + k * 4, 72, 46), outline=(62, 46, 30), width=2)
        elif t == 'web':
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            for k in range(12):
                import math
                a = k * math.pi / 6
                d.line([cx, cy, cx + math.cos(a) * (x1 - x0) / 2, cy + math.sin(a) * (y1 - y0) / 2], fill=(214, 214, 206), width=2)
            for r in (0.2, 0.4, 0.6, 0.85):
                d.ellipse([cx - (x1 - x0) / 2 * r, cy - (y1 - y0) / 2 * r, cx + (x1 - x0) / 2 * r, cy + (y1 - y0) / 2 * r], outline=(200, 200, 192), width=2)
    # murs (même tracé que les murs de Chroniques), puis portes
    wall = (36, 28, 22) if m['style'] != 'cave' else (52, 44, 36)
    for line in m['walls']:
        pts = [P(*p) for p in line]
        d.line(pts, fill=wall, width=max(10, px // 5), joint='curve')
        for p in pts:
            r = max(5, px // 10)
            d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=wall)
    for x1, y1, x2, y2, is_open in m['doors']:
        a, b = P(x1, y1), P(x2, y2)
        d.line([a, b], fill=(160, 110, 60) if not is_open else (96, 70, 42), width=max(12, px // 4))
        if is_open:
            d.line([a, b], fill=FLOORS.get(m.get('style'), (100, 80, 60)), width=max(4, px // 10))
    img = img.filter(ImageFilter.SMOOTH)
    path = os.path.join(OUT, m['id'] + '.webp')
    img.save(path, 'WEBP', quality=80, method=6)
    print('Écrit :', os.path.relpath(path, ROOT), os.path.getsize(path) // 1024, 'Ko', f'{W}×{H}')

for m in SPEC['maps']:
    draw_map(m)
