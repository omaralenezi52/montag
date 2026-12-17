"""موسيقى أصلية ومؤثرات على توقيت المشاهد، ثم مزج مع الصوت. بدون أي مقطع جاهز."""
import subprocess, wave
from pathlib import Path
import numpy as np

SR, LEN = 48000, 32.6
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


# توتر هادئ تحت السلام، ثم سقوط داخل العدسة
add(music, pad([38, 45, 50], 1.9, 500, 0.1, 0.2), 0, 0.5)
for k in range(3): add(music, kick(), 0.02 + k * 0.5, 0.35)
PROG = [(38, (50, 57, 62, 65)), (34, (50, 53, 58, 65)), (41, (48, 53, 57, 65)), (36, (48, 55, 60, 64))]
def groove(start, end, first, bright, drums=True):
    bar = 0
    while start + bar * 4 * BEAT < end:
        b0 = start + bar * 4 * BEAT; root, ch = PROG[(bar + first) % 4]; d = min(4 * BEAT, end - b0)
        add(music, pad(ch, d + 0.4, 2300 if bright else 800, 0.1, 0.35), b0, 0.42 if bright else 0.3)
        add(music, pad([root - 12], d + 0.1, 160, 0.03, 0.1), b0, 0.5)
        for s16 in range(16):
            at = b0 + s16 * BEAT / 4
            if at >= end: break
            add(music, pluck(ch[(s16 * 3) % 4] + (12 if s16 % 3 else 24), fc=2600 if bright else 1100), at, 0.14, np.sin(s16 * 1.7) * 0.7)
            if s16 % 4 == 2: add(music, hat(0.05), at, 0.12)
            elif bright: add(music, hat(), at, 0.05, 0.3)
            if drums and s16 % 2: add(music, bass(root), at, 0.32)
            if drums and s16 % 4 == 0: add(music, kick(), at, 0.6)
        bar += 1
groove(1.85, 7.95, 0, False)
add(music, pad([38, 45], 2.1, 300, 0.4, 0.1), 7.95, 0.5)
groove(10.067, 30.9, 0, True)
add(music, pad([38, 50, 57, 62, 66, 69], 1.65, 3200, 0.02, 1.0), 30.95, 0.75)
add(music, pad([26], 1.6, 120, 0.02, 1.0), 30.95, 0.8)

def sfx(name):
    with wave.open(str(Path('public/sfx') / f'{name}.wav')) as w:
        return np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768


def click():
    t = T(0.09)
    return (np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.008) + rng.standard_normal(len(t)) * np.exp(-t / 0.003) * 0.5) * 0.6


HIT = {'whoosh-fast': 0.2, 'whoosh-long': 0.5, 'riser': 2.0, 'marker': 0.2, 'shimmer': 0.1}
for name, at, gain, pan in [
    ('whoosh-fast', 1.2, .35, 0), ('riser', 1.85, .55, 0), ('whoosh-long', 1.7, .8, 0), ('impact', 1.87, .9, 0), ('sub-drop', 1.87, .6, 0), ('glitch', 1.45, .25, 0),
    ('impact', 2.43, 1.0, 0), ('sub-drop', 2.45, .7, 0), ('glitch', 2.6, .22, .4), ('whoosh-fast', 3.64, .4, -.3), ('pop', 4.37, .5, 0), ('shimmer', 4.4, .15, 0),
    ('whoosh-fast', 5.02, .45, .3), ('impact', 5.42, .5, 0), ('riser', 7.5, .25, 0), ('impact', 7.5, .6, 0), ('whoosh-long', 8.15, .5, 0),
    ('riser', 10.05, .65, 0), ('impact', 10.06, 1.1, 0), ('sub-drop', 10.08, .8, 0), ('shimmer', 10.15, .3, 0), ('whoosh-fast', 11.15, .45, 0),
    ('whoosh-fast', 12.34, .45, -.3), ('impact', 13.07, .5, .2), ('whoosh-fast', 13.46, .45, .3), ('impact', 14.1, .45, 0), ('whoosh-fast', 14.45, .45, -.3), ('impact', 14.92, .45, 0),
    ('whoosh-fast', 15.78, .4, 0), ('impact', 16.75, .55, 0), ('shimmer', 16.8, .15, 0), ('pop', 17.45, .35, 0), ('whoosh-fast', 18.2, .45, .3),
    ('pop', 19.02, .4, -.4), ('pop', 19.4, .4, 0), ('pop', 19.77, .4, .4), ('whoosh-fast', 20.4, .4, 0), ('impact', 21.65, .5, 0), ('shimmer', 21.9, .15, 0),
    ('pop', 23.22, .55, -.3), ('pop', 23.82, .55, .3), ('pop', 24.36, .55, 0), ('whoosh-long', 25.1, .5, 0), ('impact', 26.21, .5, 0), ('sub-drop', 26.21, .4, 0),
    ('whoosh-fast', 27.5, .45, 0), ('pop', 29.02, .5, 0), ('marker', 29.8, .5, 0), ('impact', 30.3, .5, 0), ('shimmer', 30.35, .25, 0),
    ('whoosh-long', 31.15, .8, 0), ('riser', 31.0, .35, 0), ('whoosh-fast', 31.4, .3, 0)]:
    add(fx, sfx(name), at - HIT.get(name, 0), gain * 0.55, pan)
add(fx, click(), 5.42, 0.4)
for k in range(30): add(fx, click(), 11.3 + k * 0.016, 0.07, rng.uniform(-.4, .4))
for k in range(26): add(fx, click(), 16.75 + k * 0.026, 0.05, rng.uniform(-.5, .5))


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


W = 'projects/trivy/work'
save(reverb(music, 1.8, 0.22), f'{W}/music.wav')
save(reverb(fx, 1.2, 0.14), f'{W}/fx.wav')
# الموسيقى والمؤثرات تنزل تلقائياً وقت الكلام
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/trivy/vo.wav', '-i', f'{W}/music.wav', '-i', f'{W}/fx.wav', '-filter_complex',
    f'[0]apad=whole_dur={LEN},aformat=channel_layouts=stereo,asplit=3[v][k1][k2];'
    '[1]loudnorm=I=-21:TP=-4:LRA=12,aresample=48000,equalizer=f=2200:t=q:w=0.8:g=-4[m];[m][k1]sidechaincompress=threshold=0.03:ratio=3:attack=25:release=280[md];'
    '[2]volume=0.75[f];[f][k2]sidechaincompress=threshold=0.06:ratio=2:attack=10:release=160[fd];'
    f'[v][md][fd]amix=inputs=3:normalize=0,alimiter=limit=0.85:level=0,atrim=0:{LEN}[o]', '-map', '[o]', '-ar', '48000', 'public/trivy/mix.wav'], check=True)
