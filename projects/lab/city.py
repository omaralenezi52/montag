"""يجهز مدينة 3D من خرائط OpenStreetMap: python projects/lab/city.py 24.7545,46.6300,24.7745,46.6520 src/lab/kafd.json
البيانات برخصة ODbL: لازم يظهر '© OpenStreetMap' في الفيديو. المباني بدون ارتفاع مسجّل ناخذ لها تقدير (real=0)، فلا تعرض ارتفاعها كمعلومة."""
import json, math, sys, urllib.parse, urllib.request
s, w, n, e = map(float, sys.argv[1].split(','))
box = f'({s},{w},{n},{e})'
q = f'[out:json][timeout:90];(way["building"]{box};way["highway"~"motorway|trunk|primary|secondary|tertiary"]{box};);out geom tags;'
if len(sys.argv) > 3: d = json.load(open(sys.argv[3], encoding='utf-8'))
else: d = json.load(urllib.request.urlopen(urllib.request.Request('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode(), {'User-Agent': 'city-render/1.0'}), timeout=120))
la, lo = (s + n) / 2, (w + e) / 2
xy = lambda g: [[round((p['lon'] - lo) * 111320 * math.cos(math.radians(la)), 1), round((p['lat'] - la) * 110574, 1)] for p in g]
num = lambda v: float(str(v).replace('m', '').strip())
B, R = [], []
for el in d['elements']:
    t, p = el.get('tags', {}), xy(el['geometry'])
    if 'building' not in t: R.append({'p': p, 'big': int(t['highway'] in ('motorway', 'trunk', 'primary'))}); continue
    area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:]))) / 2
    if len(p) < 4 or area < 30: continue
    try: h, real = (num(t['height']), 1) if 'height' in t else (num(t['building:levels']) * 4, 1)
    except (KeyError, ValueError): h, real = 8 + min(area, 3000) / 3000 * 50 * ((el['id'] * 7919 % 100) / 100), 0
    B.append({'p': p[:-1], 'h': round(h, 1), 'real': real, **({'n': t.get('name:en') or t['name']} if 'name' in t or 'name:en' in t else {})})
json.dump({'lat': la, 'lon': lo, 'b': B, 'r': R}, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(B), 'buildings,', sum(b['real'] for b in B), 'with a recorded height,', len(R), 'roads')
