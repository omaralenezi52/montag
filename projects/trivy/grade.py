"""عدسة سينمائية على لقطة الكاميرا: بوكيه خلف الكرسي، إضاءة أهدى، تلوين، وحواف نيون للانتقالية."""
import cv2, sys, subprocess, numpy as np
from pathlib import Path
sys.path.insert(0, 'projects/trivy')
from matte import W, H
src, out = Path(sys.argv[1]), sys.argv[2]; preview = len(sys.argv) > 3
R = 34
yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; disc = (xx ** 2 + yy ** 2 <= R * R).astype(np.float32); disc = cv2.GaussianBlur(disc, (0, 0), 2); disc /= disc.sum()
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X /= W; Y /= H
key = np.exp(-(((X - .60) / .42) ** 2 + ((Y - .42) / .34) ** 2))  # الضوء مركز على الوجه
lin = lambda x: np.power(np.clip(x, 0, 1), 2.2); gam = lambda x: np.power(np.clip(x, 0, 1), 1 / 2.2)
curve = lambda x: np.clip(x, 0, 1) ** 1.10 * (1 + 0.10 * np.sin(2 * np.pi * np.clip(x, 0, 1) - np.pi) )  # تباين S
def work(f, a):
    f = f.astype(np.float32) / 255; a = a.astype(np.float32) / 255; A = a[..., None]
    L = lin(f); hl = 1 + 5 * np.clip((L.max(2, keepdims=True) - .55) / .45, 0, 1) ** 2  # اللمبة تصير كرة ضوء
    w = np.clip(1 - cv2.dilate(a, np.ones((9, 9))), 0, 1)[..., None] + 1e-4
    bg = cv2.filter2D(L * hl * w, -1, disc, borderType=cv2.BORDER_REFLECT) / cv2.filter2D(w, -1, disc, borderType=cv2.BORDER_REFLECT)[..., None]
    bg = bg / (1 + 0.25 * bg)
    bg = bg * (0.16 + 0.34 * np.exp(-(((X - .08) / .42) ** 2 + ((Y - .38) / .3) ** 2)))[..., None] * np.array([.62, .84, 1.12], np.float32)
    fg = L * (0.48 + 0.60 * key)[..., None]
    sharp = cv2.GaussianBlur(fg, (0, 0), 1.6); fg = np.clip(fg + 0.35 * (fg - sharp), 0, 1)
    # ضوء بارد خفيف على الحافة
    edge = np.clip(a - cv2.GaussianBlur(a, (0, 0), 16), 0, 1) * a * np.clip((X - .15) * 1.2, 0, 1)
    fg = fg + (edge * .16)[..., None] * np.array([.75, 1.0, .45], np.float32)
    o = gam(fg * A + bg * (1 - A))
    o = np.stack([curve(o[..., i]) for i in range(3)], 2)
    y = (o * [.0722, .7152, .2126]).sum(2, keepdims=True); sh = (1 - y) ** 3
    o = y + (o - y) * (0.92)
    o = o + sh * np.array([.028, .014, -.012]) * np.minimum(1, y * 12)  # ظلال تيل
    glow = cv2.GaussianBlur(np.clip(o - .68, 0, 1).astype(np.float32), (0, 0), 26); o = 1 - (1 - np.clip(o, 0, 1)) * (1 - np.clip(glow * .7, 0, 1))
    vig = 1 - .5 * np.clip(((X - .55) / .75) ** 2 + ((Y - .45) / .8) ** 2 - .25, 0, 1)
    return np.clip(o * vig[..., None], 0, 1)
def neon(f, a):
    g = cv2.GaussianBlur(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (0, 0), 1.4)
    e = cv2.Canny(g, 26, 70) * (a > 110); c = cv2.findContours((a > 127).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]
    cv2.drawContours(e, [q for q in c if len(q) > 200], -1, 255, 3)
    e = cv2.dilate(e, np.ones((2, 2))).astype(np.float32) / 255
    n = e + 1.4 * cv2.GaussianBlur(e, (0, 0), 5) + 1.2 * cv2.GaussianBlur(e, (0, 0), 20)
    return np.clip(n[..., None] * np.array([.69, 1, .24]) + e[..., None] * .4, 0, 1)
def writer(p): return subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-vf', 'scale=1080:1920:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', p], stdin=subprocess.PIPE)
fs = sorted(src.glob('c*.png'))
if preview: fs = fs[:1]
else: w1, w2 = writer(f'public/trivy/{out}.mp4'), writer(f'public/trivy/{out}-neon.mp4')
rng = np.random.default_rng(1)
for p in fs:
    f, a = cv2.imread(str(p)), cv2.imread(str(p).replace(p.name, 'm' + p.name[1:]), 0)
    o = work(f, a); n = neon(f, a)
    o8 = np.clip(o * 255 + rng.normal(0, .6, o.shape), 0, 255).astype(np.uint8); n8 = (n * 255).astype(np.uint8)
    if preview: cv2.imwrite(out, cv2.resize(np.hstack([f, o8, n8]), None, fx=.62, fy=.62, interpolation=cv2.INTER_AREA))
    else: w1.stdin.write(o8.tobytes()); w2.stdin.write(n8.tobytes())
if not preview:
    for w in (w1, w2): w.stdin.close(); assert w.wait() == 0
