"""موسيقى أصلية ومؤثرات على توقيت المشاهد، ثم مزج مع الصوت. بدون أي مقطع جاهز."""
import subprocess, wave
from pathlib import Path
import numpy as np

SR, LEN = 48000, 45.0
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


# طبقة 1: توتر البداية
t = T(4.3)
drone = lowpass(saw(hz(26), 4.3, 0.006), 190) * np.minimum(1, t / 0.15)
add(music, drone * np.where(t > 3.28, np.exp(-(t - 3.28) / 0.15), 1), 0, 0.5)
for k in range(5):  # إنذار بعيد
    s = T(0.34)
    add(music, np.sin(2 * np.pi * 587 * s) * np.sin(np.pi * s / 0.34) ** 2, 0.15 + k * 0.6, 0.07, (-1) ** k * 0.5)

# طبقة 2: تشابك يتسارع
at, gap, k = 4.4, 0.4, 0
while at < 9.7:
    add(music, pluck([50, 53, 57, 60, 62, 56][k % 6] + 12 * (k % 4 == 3), fc=1000 + 260 * (at - 4.4)), at, 0.2 + 0.03 * (at - 4.4), [-.6, .5, -.2, .7][k % 4])
    if k % 2 == 0: add(music, kick(), at, 0.28)
    gap = max(0.09, gap * 0.955); at += gap; k += 1
add(music, pad([26, 38, 44], 5.5, 480, 2.5, 0.15), 4.4, 0.5)

# طبقة 3: الوكيل يشتغل. كل كورد 4 ضربات
PROG = [(38, (50, 57, 62, 65)), (34, (50, 53, 58, 65)), (41, (48, 53, 57, 65)), (36, (48, 55, 60, 64))]
start, end = 10.28, 39.9
bar = 0
while start + bar * 4 * BEAT < end:
    b0 = start + bar * 4 * BEAT
    root, ch = PROG[(bar // 1) % 4]
    calm = 28.3 < b0 < 33.5
    bright = b0 > 33.5
    add(music, pad(ch, 4 * BEAT + 0.5, 2100 if bright else 1100, 0.15, 0.5), b0, 0.42 if bright else 0.34)
    add(music, pad([root - 12], 4 * BEAT + 0.1, 160, 0.03, 0.1), b0, 0.5)
    for s16 in range(16):
        at = b0 + s16 * BEAT / 4
        if at >= end: break
        add(music, pluck(ch[(s16 * 3) % 4] + (12 if s16 % 3 else 24), fc=2600 if bright else 1500), at, 0.13, np.sin(s16 * 1.7) * 0.7)
        if s16 % 4 == 2: add(music, hat(0.05), at, 0.12)
        elif not calm: add(music, hat(), at, 0.05, 0.3)
        if not calm and s16 % 2 and at > 12.8: add(music, bass(root), at, 0.34)
        if s16 % 4 == 0 and (not calm or s16 == 0) and at > 10.4: add(music, kick(), at, 0.6)
    bar += 1

# طبقة 4: الانتظار ثم الحل
add(music, pad([38, 50], 2.5, 260, 0.3, 0.25), 39.9, 0.4)
add(music, pad([38, 50, 57, 62, 66, 69], 2.75, 3200, 0.02, 2.0), 42.25, 0.75)
add(music, pad([26], 2.7, 120, 0.02, 1.8), 42.25, 0.8)


def sfx(name):
    with wave.open(str(Path('public/sfx') / f'{name}.wav')) as w:
        return np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768


def click():
    t = T(0.09)
    return (np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.008) + rng.standard_normal(len(t)) * np.exp(-t / 0.003) * 0.5) * 0.6


HIT = {'whoosh-fast': 0.2, 'whoosh-long': 0.5, 'riser': 2.0, 'marker': 0.2, 'shimmer': 0.1}
for name, at, gain, pan in [
    ('riser', 3.2, .35, 0), ('whoosh-long', 1.98, .45, 0), ('impact', 3.28, 1.0, 0), ('sub-drop', 3.3, .8, 0), ('glitch', 2.85, .3, .3),
    ('whoosh-fast', 4.3, .35, -.3), ('pop', 5.68, .35, -.4), ('pop', 6.84, .35, .3), ('glitch', 8.4, .16, .5), ('riser', 10.25, .6, 0), ('whoosh-long', 10.2, .6, 0),
    ('impact', 10.28, .95, 0), ('shimmer', 10.4, .22, 0), ('glitch', 11.98, .28, 0), ('shimmer', 12.95, .25, 0), ('marker', 14.6, .4, 0), ('whoosh-fast', 15.0, .3, 0),
    ('impact', 15.3, .6, 0), ('whoosh-fast', 17.6, .45, -.4), ('impact', 17.62, .4, 0), ('whoosh-fast', 19.05, .45, .4), ('impact', 19.07, .45, 0), ('sub-drop', 20.13, .4, 0),
    ('whoosh-long', 20.75, .4, 0), ('pop', 21.97, .45, 0), ('whoosh-fast', 23.2, .4, 0), ('impact', 23.3, .6, 0), ('shimmer', 23.35, .16, 0), ('whoosh-long', 25.0, .5, 0),
    ('glitch', 26.07, .2, -.3), ('pop', 26.78, .4, -.5), ('pop', 27.06, .4, 0), ('pop', 27.34, .4, .5), ('whoosh-fast', 28.45, .45, 0), ('sub-drop', 29.68, .5, 0),
    ('whoosh-fast', 31.85, .35, 0), ('impact', 31.95, .5, 0), ('whoosh-fast', 33.0, .35, 0), ('impact', 33.05, .5, 0), ('whoosh-long', 33.9, .5, 0),
    ('pop', 35.55, .35, -.3), ('pop', 35.77, .35, 0), ('pop', 35.99, .4, .3), ('whoosh-fast', 38.15, .35, 0), ('shimmer', 39.1, .16, 0), ('whoosh-long', 40.2, .4, 0),
    ('heartbeat', 40.7, .7, 0), ('heartbeat', 41.5, .8, 0), ('impact', 42.27, .9, 0), ('shimmer', 42.3, .3, 0), ('whoosh-fast', 42.95, .35, 0), ('sub-drop', 42.95, .45, 0)]:
    add(fx, sfx(name), at - HIT.get(name, 0), gain * 0.55, pan)
add(fx, click(), 42.23, 0.8)
for k in range(30): add(fx, click(), 13.5 + k * 0.032, 0.07, rng.uniform(-.4, .4))
for k in range(26): add(fx, click(), 25.1 + k * 0.042, 0.05, rng.uniform(-.5, .5))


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


W = 'projects/agent/work'
save(reverb(music, 1.8, 0.22), f'{W}/music.wav')
save(reverb(fx, 1.2, 0.14), f'{W}/fx.wav')
# الموسيقى والمؤثرات تنزل تلقائياً وقت الكلام
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/agent/vo.wav', '-i', f'{W}/music.wav', '-i', f'{W}/fx.wav', '-filter_complex',
    f'[0]apad=whole_dur={LEN},aformat=channel_layouts=stereo,asplit=3[v][k1][k2];'
    '[1]loudnorm=I=-21:TP=-4:LRA=12,aresample=48000,equalizer=f=2200:t=q:w=0.8:g=-4[m];[m][k1]sidechaincompress=threshold=0.03:ratio=3:attack=25:release=280[md];'
    '[2]volume=0.75[f];[f][k2]sidechaincompress=threshold=0.06:ratio=2:attack=10:release=160[fd];'
    f'[v][md][fd]amix=inputs=3:normalize=0,alimiter=limit=0.85:level=0,atrim=0:{LEN}[o]', '-map', '[o]', '-ar', '48000', 'public/agent/mix.wav'], check=True)
