"""يولّد مكتبة المؤثرات الصوتية من الصفر (بدون حقوق لأحد): npm run sfx"""
import json, wave
from pathlib import Path
import numpy as np

SR = 48000
rng = np.random.default_rng(7)
OUT = Path(__file__).resolve().parent.parent / 'public' / 'sfx'


def time(s):
    return np.arange(int(s * SR)) / SR


def noise(s, low, high):
    n = int(s * SR)
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec *= 1 / (1 + (low / np.maximum(f, 1)) ** 4) / (1 + (f / high) ** 4)
    x = np.fft.irfft(spec, n)
    return x / np.abs(x).max()


def sweep(s, f0, f1, curve=1.0):
    t = time(s)
    f = f0 * (f1 / f0) ** ((t / s) ** curve)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def whoosh(s, peak, low=250, high=5000):
    t = time(s)
    env = np.where(t < peak, (t / peak) ** 2.5, np.exp(-(t - peak) / (s - peak) * 5))
    bright = np.exp(-((t - peak) / (s * 0.18)) ** 2)
    return (noise(s, low, 1400) * (1 - 0.5 * bright) + noise(s, 900, high) * bright) * env


def impact(s=1.2):
    t = time(s)
    body = sweep(s, 120, 38, 0.35) * np.exp(-t / 0.22)
    return body + 0.5 * noise(s, 80, 3500) * np.exp(-t / 0.03) + 0.12 * noise(s, 60, 900) * np.exp(-t / 0.35)


def sub_drop(s=1.8):
    return np.tanh(1.8 * sweep(s, 95, 28, 0.6)) * np.exp(-time(s) / 0.7)


def riser(s=2.0):
    return (0.7 * noise(s, 700, 9000) + 0.3 * sweep(s, 180, 1400)) * (time(s) / s) ** 2.6


def shutter(s=0.22):
    t = time(s)

    def tick(at, d):
        return np.where(t >= at, np.exp(-np.maximum(t - at, 0) / d), 0)
    return noise(s, 1500, 9000) * (tick(0, 0.006) + 0.8 * tick(0.07, 0.01))


def pop(s=0.16):
    return sweep(s, 320, 900, 0.5) * np.exp(-time(s) / 0.03)


def marker(s=0.45):
    t = time(s)
    return noise(s, 2200, 7500) * (0.55 + 0.45 * np.sin(2 * np.pi * 17 * t)) * np.sin(np.pi * t / s) ** 0.6


def shimmer(s=1.6):
    t = time(s)
    tones = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-np.maximum(t - i * 0.05, 0) / 0.4) * (t >= i * 0.05)
                for i, f in enumerate([1760, 2217, 2637, 3520, 4435]))
    return tones + 0.4 * noise(s, 5000, 12000) * np.exp(-t / 0.3)


def glitch(s=0.4):
    n, block = int(s * SR), SR // 50
    out = np.zeros(n)
    for i in range(0, n, block):
        m = min(block, n - i)
        if rng.random() > 0.3:
            out[i:i + m] = np.sign(np.sin(2 * np.pi * rng.choice([90, 180, 700, 1900]) * np.arange(m) / SR)) * rng.uniform(0.3, 1)
    return 0.6 * out + 0.4 * noise(s, 800, 8000) * (np.abs(out) > 0)


def heartbeat(s=1.0):
    t = time(s)

    def beat(at, a):
        return a * np.where(t >= at, np.sin(2 * np.pi * 52 * (t - at)) * np.exp(-np.maximum(t - at, 0) / 0.07), 0)
    return beat(0.02, 1) + beat(0.28, 0.7)


# الرقم الثاني: مكان الضربة داخل الملف بالثواني
SOUNDS = {
    'whoosh-fast': (whoosh(0.45, 0.2), 0.2), 'whoosh-long': (whoosh(1.0, 0.5, 150, 3500), 0.5),
    'impact': (impact(), 0.0), 'sub-drop': (sub_drop(), 0.0), 'riser': (riser(), 2.0),
    'shutter': (shutter(), 0.0), 'pop': (pop(), 0.0), 'marker': (marker(), 0.2),
    'shimmer': (shimmer(), 0.1), 'glitch': (glitch(), 0.0), 'heartbeat': (heartbeat(), 0.02),
}

OUT.mkdir(parents=True, exist_ok=True)
index = {}
fade = int(0.004 * SR)
for name, (x, hit) in SOUNDS.items():
    x = x - x.mean()
    x[:fade // 4] *= np.linspace(0, 1, fade // 4)
    x[-fade:] *= np.linspace(1, 0, fade)
    x = x / np.abs(x).max() * 0.7
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    index[name] = {'hit': hit, 'seconds': round(len(x) / SR, 2)}
(OUT / 'sfx.json').write_text(json.dumps(index, indent=2), encoding='utf-8')
print(', '.join(SOUNDS))
