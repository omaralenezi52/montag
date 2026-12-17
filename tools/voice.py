"""يشيل السكتات والمقاطع المكررة وينظف الصوت.
npm run voice -- <in> <out.wav> [--drop 25.3-34.9] [--threshold 0.009]
يكتب جنبه <out>.cuts.json: من وين جت كل قطعة (src..end) ووين صارت (at)."""
import argparse, json, subprocess, sys
from pathlib import Path
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
p = argparse.ArgumentParser()
p.add_argument('src'); p.add_argument('out')
p.add_argument('--drop', action='append', default=[], help='مقطع يتحذف بالثواني: 25.3-34.9 (كرره لأكثر من مقطع)')
p.add_argument('--threshold', type=float, default=0.009, help='تحت هذا المستوى يعتبر سكوت. ارفعه إذا التسجيل فيه ضجيج')
a = p.parse_args()
if not Path(a.src).is_file(): sys.exit(f'File not found: {a.src}')
if not a.out.endswith('.wav'): sys.exit('Output must be .wav')
if Path(a.out).exists(): sys.exit(f'Already exists: {a.out}')
try:
    drop = [tuple(map(float, d.split('-'))) for d in a.drop]
    assert all(len(d) == 2 and d[0] < d[1] for d in drop)
except (ValueError, AssertionError):
    sys.exit('--drop must look like 25.3-34.9')

SR = 48000
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-map', '0:a:0', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
if r.returncode: sys.exit(r.stderr.decode(errors='replace') or 'Could not read the audio')
raw = np.frombuffer(r.stdout, np.float32)
hop = SR // 200  # 5ms
level = np.convolve([np.sqrt((raw[i:i + hop] ** 2).mean()) for i in range(0, len(raw) - hop, hop)], np.ones(5) / 5, 'same')
loud, t = level > a.threshold, lambda i: i * hop / SR
segs, i = [], 0
while i < len(loud):
    j = i + 1
    while j < len(loud) and loud[j] == loud[i]: j += 1
    if loud[i]: segs.append((t(i), t(j)))
    i = j
keep = []
for s, e in segs:
    if e - s <= 0.03 or any(x < (s + e) / 2 < y for x, y in drop): continue
    s, e = max(0, s - 0.05), min(len(raw) / SR, e + 0.07)  # هامش يحفظ أول وآخر الحروف
    if keep and s - keep[-1][1] < 0.03: keep[-1][1] = e
    else: keep.append([s, e])
if not keep: sys.exit('No speech found. Try a lower --threshold')

X, out, cuts = int(0.012 * SR), np.zeros(0, np.float32), []
for s, e in keep:
    x = raw[int(s * SR):int(e * SR)].copy(); ramp = np.linspace(0, 1, X)
    x[:X] *= ramp; x[-X:] *= ramp[::-1]
    at = max(0, len(out) - X)
    if len(out): out[-X:] += x[:X]; x = x[X:]
    cuts.append({'src': round(s, 3), 'end': round(e, 3), 'at': round(at / SR, 3)})
    out = np.concatenate([out, x])
Path(a.out).parent.mkdir(parents=True, exist_ok=True)
chain = ('highpass=f=75,afftdn=nr=8:nf=-55,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3600:t=q:w=1:g=2.5,deesser=i=0.2,'
         'acompressor=threshold=-22dB:ratio=3:attack=6:release=110:makeup=2,loudnorm=I=-15:TP=-2:LRA=6,aresample=48000')
subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', chain, a.out], input=out.tobytes(), check=True)
Path(a.out).with_suffix('.cuts.json').write_text(json.dumps(cuts), encoding='utf-8')
print(f'{len(raw) / SR:.1f}s -> {len(out) / SR:.1f}s, {len(cuts)} pieces: {a.out}')
