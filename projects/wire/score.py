"""نسخة فيديو Wireshark من projects/trivy/score.py. موسيقى أصلية ومؤثرات على توقيت المشاهد، ثم مزج مع الصوت. بدون أي مقطع جاهز."""
import subprocess, wave
from pathlib import Path
import numpy as np

SR, LEN = 48000, 74.3
N = int(SR * LEN)
rng = np.random.default_rng(3)
BEAT = 0.5  # 120 BPM
music, fx = np.zeros((N, 2)), np.zeros((N, 2))


def add(bus, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[:max(0, N - i)]
    bus[i:i + len(x), 0] += x * gain * np.cos((pan + 1) * np.pi / 4) * 1.414
    bus[i:i + len(x), 1] += x * gain * np.sin((pan + 1) * np.pi / 4) * 1.414


def T(s): return np.arange(int(s * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)


def lowpass(x, fc, order=2):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / (1 + (f / fc) ** (2 * order)), len(x))


def highpass(x, fc):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) * (f / fc) ** 4 / (1 + (f / fc) ** 4), len(x))


def saw(f, s, det=0.0):
    t = T(s)
    return sum(2 * ((f * (1 + d) * t + p) % 1) - 1 for d, p in ((0, 0), (det, .3), (-det, .7))) / 3


def pad(notes, s, fc, attack=0.5, release=0.7):
    x = sum(saw(hz(n), s, 0.004) for n in notes) / len(notes)
    t = T(s)
    return lowpass(x, fc) * np.minimum(1, t / attack) * np.minimum(1, (s - t) / release)


def pluck(n, s=0.3, fc=1800):
    t = T(s)
    return lowpass(saw(hz(n), s, 0.003), fc) * np.exp(-t / 0.085) * np.minimum(1, t / 0.003)


def kick():
    t = T(0.35)
    return np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-t / 0.022)) / SR) * np.exp(-t / 0.11)


def hat(d=0.03):
    t = T(0.12)
    return highpass(rng.standard_normal(len(t)), 7500) * np.exp(-t / d) * 0.4


def bass(n, s=0.23):
    t = T(s)
    return np.tanh(1.6 * lowpass(saw(hz(n), s), 420)) * np.exp(-t / 0.16) * np.minimum(1, t / 0.004)


# توتر تحت السلام، ضربة "أكبر غلطة"، ثم إيقاع غامق
add(music, pad([38, 45, 50], 1.4, 420, 0.1, 0.2), 0, 0.45)
for k in range(2): add(music, kick(), 0.1 + k * 0.5, 0.3)
PROG = [(38, (50, 53, 57, 62)), (34, (50, 53, 58, 62)), (36, (48, 52, 55, 60)), (33, (49, 52, 57, 61))]
def groove(start, end, first, bright, drums=True):
    bar = 0
    while start + bar * 4 * BEAT < end:
        b0 = start + bar * 4 * BEAT; root, ch = PROG[(bar + first) % 4]; d = min(4 * BEAT, end - b0)
        add(music, pad(ch, d + 0.4, 2000 if bright else 700, 0.1, 0.35), b0, 0.4 if bright else 0.3)
        add(music, pad([root - 12], d + 0.1, 150, 0.03, 0.1), b0, 0.5)
        for s16 in range(16):
            at = b0 + s16 * BEAT / 4
            if at >= end: break
            add(music, pluck(ch[(s16 * 3) % 4] + (12 if s16 % 3 else 24), fc=2300 if bright else 900), at, 0.13, np.sin(s16 * 1.7) * 0.7)
            if s16 % 4 == 2: add(music, hat(0.05), at, 0.12)
            elif bright: add(music, hat(), at, 0.05, 0.3)
            if drums and s16 % 2: add(music, bass(root), at, 0.3)
            if drums and s16 % 4 == 0: add(music, kick(), at, 0.55)
        bar += 1
def hold(at, d, fc=320, g=0.45): add(music, pad([38, 45, 50], d, fc, 0.3, 0.4), at, g); add(music, pad([26], d, 110, 0.05, 0.4), at, 0.5)
groove(1.22, 7.22, 0, False)
hold(7.22, 4.3, 260)                      # الغرق والهلوسة: بدون إيقاع
groove(11.5, 31.43, 0, True)
hold(31.43, 2.0, 500, 0.35)               # نفس قبل Tshark
groove(33.43, 45.36, 2, True)
hold(45.36, 2.9, 900, 0.3)                # النويز يهدى
groove(48.26, 56.1, 1, False)
hold(56.1, 3.3, 240)                      # الخطر
groove(60.08, 69.2, 0, True)
hold(69.2, 3.3, 700, 0.35)
add(music, pad([38, 50, 57, 62, 65, 69], 1.9, 3000, 0.02, 1.2), 72.4, 0.7); add(music, pad([26], 1.9, 120, 0.02, 1.2), 72.4, 0.8)

def sfx(name):
    with wave.open(str(Path('public/sfx') / f'{name}.wav')) as w:
        return np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768


def click():
    t = T(0.09)
    return (np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.008) + rng.standard_normal(len(t)) * np.exp(-t / 0.003) * 0.5) * 0.6


HIT = {'whoosh-fast': 0.2, 'whoosh-long': 0.5, 'riser': 2.0, 'marker': 0.2, 'shimmer': 0.1, 'heartbeat': 0.02}
EV = [('whoosh-fast', 1.0, .35, 0), ('glitch', 1.05, .3, 0), ('whoosh-long', 1.45, .7, 0), ('impact', 1.25, 1.0, 0), ('sub-drop', 1.25, .7, 0),
    ('whoosh-fast', 2.35, .4, 0), ('pop', 3.6, .5, -.3), ('pop', 3.85, .5, .3), ('shimmer', 3.95, .15, 0),
    ('whoosh-fast', 4.65, .45, 0), ('whoosh-long', 5.6, .6, 0), ('riser', 7.23, .5, 0), ('impact', 7.23, 1.0, 0), ('sub-drop', 7.23, .8, 0), ('glitch', 7.3, .35, 0), ('impact', 8.39, .7, 0), ('glitch', 8.42, .3, 0),
    ('whoosh-fast', 8.85, .45, 0), ('glitch', 10.0, .35, .3), ('glitch', 10.47, .4, -.3), ('impact', 10.6, .5, 0), ('pop', 10.8, .4, 0), ('heartbeat', 9.2, .35, 0),
    ('whoosh-fast', 11.5, .45, 0), ('pop', 11.99, .5, 0), ('shimmer', 12.0, .2, 0), ('impact', 13.9, .55, 0), ('shimmer', 13.95, .15, 0), ('pop', 15.1, .45, .4), ('whoosh-fast', 16.33, .4, 0), ('pop', 17.47, .5, -.3), ('pop', 18.0, .5, .3),
    ('whoosh-long', 18.6, .6, 0), ('impact', 19.78, .7, 0), ('shimmer', 19.8, .2, 0), ('pop', 20.85, .4, 0), ('whoosh-fast', 21.35, .35, 0), ('marker', 21.75, .4, 0),
    ('whoosh-fast', 22.05, .45, 0), ('impact', 22.35, .7, 0), ('sub-drop', 22.35, .5, 0), ('whoosh-fast', 23.4, .4, 0), ('marker', 24.83, .4, 0), ('impact', 26.37, .55, 0), ('marker', 29.15, .4, 0), ('impact', 30.77, .45, 0),
    ('whoosh-fast', 31.43, .45, 0), ('impact', 32.3, .7, 0), ('sub-drop', 32.3, .5, 0), ('whoosh-fast', 33.45, .4, 0), ('glitch', 34.2, .25, 0), ('impact', 35.3, .5, 0), ('whoosh-fast', 35.8, .4, 0), ('marker', 36.43, .45, 0),
    ('pop', 38.37, .45, -.3), ('pop', 40.25, .5, .3), ('pop', 41.49, .4, -.4), ('pop', 41.71, .4, -.1), ('pop', 42.93, .4, .2), ('pop', 44.21, .4, .4),
    ('whoosh-fast', 45.36, .45, 0), ('whoosh-long', 47.1, .55, 0), ('shimmer', 47.92, .25, 0),
    ('whoosh-fast', 48.26, .45, 0), ('impact', 48.55, .75, 0), ('sub-drop', 48.55, .55, 0), ('whoosh-fast', 50.0, .4, 0), ('marker', 51.87, .5, 0), ('whoosh-fast', 52.45, .35, 0), ('pop', 53.4, .45, 0), ('pop', 54.8, .4, 0),
    ('whoosh-fast', 56.1, .45, 0), ('heartbeat', 56.6, .4, 0), ('pop', 57.2, .4, 0), ('riser', 59.37, .45, 0), ('impact', 59.37, .9, 0), ('sub-drop', 59.37, .6, 0), ('glitch', 59.4, .35, 0),
    ('impact', 60.08, .8, 0), ('sub-drop', 60.08, .5, 0), ('shimmer', 60.15, .2, 0), ('pop', 62.2, .4, 0), ('marker', 63.6, .5, 0), ('pop', 64.3, .4, 0), ('pop', 66.5, .5, .3), ('pop', 67.15, .55, 0), ('pop', 67.85, .5, -.3), ('whoosh-fast', 68.3, .35, 0), ('impact', 68.51, .5, 0),
    ('whoosh-long', 69.4, .6, 0), ('shimmer', 70.73, .3, 0), ('pop', 71.9, .35, 0), ('whoosh-long', 72.6, .7, 0), ('shimmer', 73.2, .2, 0)]
for name, at, gain, pan in EV:
    add(fx, sfx(name), at - HIT.get(name, 0), gain * 0.55, pan)
for a, b in ((25.6, 26.2), (58.0, 58.8), (60.9, 61.8)):  # كتابة
    for k in range(int((b - a) / 0.05)): add(fx, click(), a + k * 0.05 + rng.uniform(0, 0.015), 0.09, rng.uniform(-.3, .3))
for k in range(40): add(fx, click(), 18.6 + k * 0.07, 0.05, rng.uniform(-.6, .6))  # باكتات تضرب الفلتر


def reverb(x, secs, wet):
    n = int(secs * SR)
    tail = np.exp(-np.arange(n) / SR / (secs / 5))
    out = x.copy()
    for c in range(2):
        ir = lowpass(rng.standard_normal(n) * tail, 5500)
        ir /= np.sqrt((ir ** 2).sum())
        m = N + n
        out[:, c] += wet * np.fft.irfft(np.fft.rfft(x[:, c], m) * np.fft.rfft(ir, m), m)[:N]
    return out


def save(x, path):
    x[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))[:, None]
    x = x / np.abs(x).max() * 0.8
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


W = 'projects/wire/work'
save(reverb(music, 1.8, 0.22), f'{W}/music.wav')
save(reverb(fx, 1.2, 0.14), f'{W}/fx.wav')
# الموسيقى والمؤثرات تنزل تلقائياً وقت الكلام
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/wire/vo.wav', '-i', f'{W}/music.wav', '-i', f'{W}/fx.wav', '-filter_complex',
    f'[0]apad=whole_dur={LEN},aformat=channel_layouts=stereo,asplit=3[v][k1][k2];'
    '[1]loudnorm=I=-21:TP=-4:LRA=12,aresample=48000,equalizer=f=2200:t=q:w=0.8:g=-4[m];[m][k1]sidechaincompress=threshold=0.03:ratio=3:attack=25:release=280[md];'
    '[2]volume=0.75[f];[f][k2]sidechaincompress=threshold=0.06:ratio=2:attack=10:release=160[fd];'
    f'[v][md][fd]amix=inputs=3:normalize=0,alimiter=limit=0.85:level=0,atrim=0:{LEN}[o]', '-map', '[o]', '-ar', '48000', 'public/wire/mix.wav'], check=True)
