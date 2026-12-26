"""نسخة لقطة Wireshark من projects/trivy/matte.py. قناع (الشخص + الكرسي + المايك) لكل فريم، وكل اللي خلفهم خلفية. الكاميرا ثابتة."""
import sys, subprocess, cv2, numpy as np
from pathlib import Path
W, H = 1072, 1920
K = 810 / W  # النقاط مرسومة على عرض 810
def poly(m, pts, v): cv2.fillPoly(m, [np.round(np.array(pts) / K).astype(np.int32)], v)
BG, FG, PB, PF = 0, 1, 2, 3
# مرسومة على لقطة IMG_2684 بعرض 810. أي لقطة جديدة تحتاج رسم جديد
SURE_BG = [[(0, 0), (810, 0), (810, 368), (745, 376), (705, 330), (600, 290), (470, 290), (392, 333), (364, 430), (360, 600), (333, 650), (280, 703), (215, 772), (168, 828), (110, 815), (0, 790)],
           [(0, 905), (55, 940), (95, 985), (100, 1180), (0, 1190)]]
SURE_FG = [[(425, 335), (715, 345), (742, 450), (742, 600), (718, 760), (810, 800), (810, 1450), (205, 1450), (225, 1050), (265, 965), (330, 885), (402, 800), (405, 450)],
           [(335, 722), (382, 692), (402, 805), (262, 962), (200, 985), (192, 885)],
           [(772, 425), (810, 425), (810, 780), (762, 762)]]
CABLE = [(0, 838), (60, 878), (120, 926), (170, 975), (240, 1015)]
def prior(img):
    m = np.full((H, W), PB, np.uint8)
    f = cv2.GaussianBlur(img, (0, 0), 3).astype(np.int16)
    cool = (f[..., 2] - f[..., 0] < 22) | (f.max(2) < 70)
    m[cool] = PF
    head = np.zeros_like(m); poly(head, [(380, 320), (750, 340), (760, 560), (730, 740), (810, 780), (810, 1450), (150, 1450), (160, 870), (350, 650), (370, 480)], 1)
    m[(head == 1)] = PF
    warm = (f[..., 2] - f[..., 0] > 24) & (f.max(2) > 75)
    warm[:, int(235 / K):] = False
    m[warm] = BG
    for p in SURE_BG: poly(m, p, BG)
    for p in SURE_FG: poly(m, p, FG)
    cv2.polylines(m, [np.round(np.array(CABLE) / K).astype(np.int32)], False, FG, 22)
    return m

def matte(img, prev=None):
    s = 0.5
    small = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    m = cv2.resize(prior(img), (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
    cv2.grabCut(small, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    b = ((m == FG) | (m == PF)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    for i in range(1, n):
        if st[i, 4] < 2500: b[lab == i] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - b)
    for i in range(1, n):
        if st[i, 4] < 500: b[lab == i] = 1
    a = cv2.resize(b.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
    g = img[..., 0].astype(np.float32) / 255  # القناة الزرقاء: أوضح فرق بين الشعر والجدار
    g, r, e = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255, 9, 1e-4
    box = lambda x: cv2.blur(x, (2 * r + 1,) * 2)
    mg, ma = box(g), box(a); A = (box(g * a) - mg * ma) / (box(g * g) - mg ** 2 + e); B = ma - A * mg
    q = box(A) * g + box(B)
    z = np.ones((H, W), np.float32)
    for p in SURE_BG: poly(z, p, 0)
    z = cv2.GaussianBlur(cv2.dilate(z, np.ones((7, 7))), (0, 0), 3)
    return np.clip((q - 0.12) / 0.76, 0, 1) * z

if __name__ == '__main__':
    src, start, n, out = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4])
    out.mkdir(parents=True, exist_ok=True)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-i', src, '-vf', 'fps=30', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    ms = np.stack([matte(f) for f in fr])
    for i, f in enumerate(fr):  # تنعيم زمني يمنع رجفة الحواف
        w = [(j, v) for j, v in ((i - 1, 1), (i, 2), (i + 1, 1)) if 0 <= j < len(fr)]
        a = sum(ms[j] * v for j, v in w) / sum(v for _, v in w)
        cv2.imwrite(str(out / f'c{i:04d}.png'), f); cv2.imwrite(str(out / f'm{i:04d}.png'), (a * 255).astype(np.uint8))
    print(len(fr), 'frames')
