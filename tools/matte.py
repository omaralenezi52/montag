"""عزل الشخص (مع المايك والكرسي) عن أي خلفية، بدون شاشة خضراء وبدون رسم يدوي.
   npm run matte -- input/clip.mp4 public/x/cam-cut.webm [--ss 4] [--t 6] [--person x,y,x,y,...]
يطلع WebM شفاف: استخدمه في Remotion بـ <OffthreadVideo transparent muted src=... />
سمّ الملف cam-*.webm عشان ما ينرفع للريبو.
النموذج BEN2 (رخصة MIT، 219MB) ينزل مرة وحدة في tools/models/ ويحتاج كرت شاشة. السرعة على RTX 4060 Ti: تقريباً ثانية لكل فريم، فاعزل اللقطات اللي تحتاجها فقط.
--person: مضلع بنسب 0-1. داخله يبقى الشخص فقط (دمج مع MODNet)، مفيد إذا كرسي أو غرض ثابت يرجف عند الحافة.
التجهيز: docs/SETUP.md قسم العزل."""
import argparse, subprocess, sys, urllib.request
from pathlib import Path
import cv2, numpy as np, onnxruntime as ort

DIR = Path(__file__).parent / 'models'
MODELS = {  # الروابط مثبتة على إصدار محدد
    'ben2': 'https://huggingface.co/onnx-community/BEN2-ONNX/resolve/c552aa82688edce09f0ac9d2e31ad53d9d629010/onnx/model_fp16.onnx',
    'modnet': 'https://huggingface.co/Xenova/modnet/resolve/fa2fa546052fba4c08921230a26cc69a333fca12/onnx/model.onnx'}

class Net:
    def __init__(self, name):
        f = DIR / f'{name}.onnx'
        if not f.exists():
            DIR.mkdir(exist_ok=True)
            print(f'downloading {name}...', flush=True)
            tmp = f.with_suffix('.part')
            urllib.request.urlretrieve(MODELS[name], tmp); tmp.rename(f)
        o = ort.SessionOptions(); o.enable_mem_pattern = False; o.log_severity_level = 3
        self.name, gpu = name, 'DmlExecutionProvider' in ort.get_available_providers()
        if name == 'ben2' and not gpu: print('WARNING: no GPU provider, BEN2 will be very slow on CPU', flush=True)
        self.s = ort.InferenceSession(str(f), o, providers=(['DmlExecutionProvider'] if gpu and name == 'ben2' else []) + ['CPUExecutionProvider'])
        self.i = self.s.get_inputs()[0].name
    def __call__(self, img):
        if self.name == 'ben2': nw = nh = 1024; mean, std = (.485, .456, .406), (.229, .224, .225)
        else:
            h, w = img.shape[:2]; k = 640 / min(h, w); nw, nh = round(w * k / 32) * 32, round(h * k / 32) * 32; mean = std = (.5, .5, .5)
        x = cv2.cvtColor(cv2.resize(img, (nw, nh), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        x = ((x - mean) / std).astype(np.float32).transpose(2, 0, 1)[None]
        return np.clip(self.s.run(None, {self.i: x})[-1].astype(np.float32).squeeze(), 0, 1)

def refine(img, a, r=8, e=4e-4):
    """guided filter: يلزّق حافة القناع على حافة الصورة الحقيقية بالدقة الكاملة"""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    box = lambda x: cv2.blur(x, (2 * r + 1,) * 2)
    mg, ma = box(g), box(a)
    A = (box(g * a) - mg * ma) / (box(g * g) - mg ** 2 + e)
    q = box(A) * g + box(ma - A * mg)
    return np.clip((q - 0.08) / 0.84, 0, 1)

def largest(a):
    """يشيل أي قطعة بعيدة عن الشخص"""
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.3).astype(np.uint8))
    if n < 3: return a
    keep = cv2.dilate((lab == 1 + st[1:, 4].argmax()).astype(np.uint8), np.ones((25, 25)))
    return a * keep

def decontaminate(img, a, r=45):
    """يشيل لون الخلفية القديمة من الحواف والشعر، وإلا يطلع إطار حول الشخص"""
    f, a3 = img.astype(np.float32), a[..., None]
    b = lambda x: cv2.blur(x, (r, r))
    ba = b(a)[..., None]
    F, B = b(f * a3) / (ba + 1e-5), b(f * (1 - a3)) / (1 - ba + 1e-5)
    return np.clip(F + a3 * (f - a3 * F - (1 - a3) * B), 0, 255).astype(np.uint8)

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('src'); p.add_argument('out')
    p.add_argument('--ss', type=float, default=0); p.add_argument('--t', type=float)
    p.add_argument('--model', choices=MODELS, default='ben2'); p.add_argument('--person'); p.add_argument('--fps', type=int, default=30)
    a = p.parse_args()
    if Path(a.out).exists(): sys.exit(f'{a.out} exists, choose a new name')
    w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', a.src], capture_output=True, text=True, check=True).stdout.strip().split('x')[:2])
    w, h = w // 2 * 2, h // 2 * 2
    rd = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(a.ss), *(['-t', str(a.t)] if a.t else []), '-i', a.src, '-an', '-vf', f'fps={a.fps},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    wr = subprocess.Popen(['ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{w}x{h}', '-r', str(a.fps), '-i', '-', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '18', '-b:v', '0', '-row-mt', '1', '-cpu-used', '4', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', a.out], stdin=subprocess.PIPE)
    net, buf, n = Net(a.model), [], 0
    zone = None
    if a.person:
        pts = np.array([float(v) for v in a.person.split(',')]).reshape(-1, 2) * (w, h)
        zone = cv2.GaussianBlur(cv2.fillPoly(np.zeros((h, w), np.float32), [np.round(pts).astype(np.int32)], 1), (0, 0), 12)
        only = Net('modnet')
    def alpha(img):
        q = cv2.resize(net(img), (w, h), interpolation=cv2.INTER_CUBIC)
        if zone is None: return q
        return q * (1 - zone) + np.minimum(q, cv2.resize(only(img), (w, h), interpolation=cv2.INTER_CUBIC)) * zone
    def emit(i):
        c = buf[i][1]
        l, r = buf[max(0, i - 1)][1], buf[min(len(buf) - 1, i + 1)][1]
        m = refine(buf[i][0], (l + 2 * c + r) / 4)
        m = largest(m)
        wr.stdin.write(np.dstack([decontaminate(buf[i][0], m), (m * 255).astype(np.uint8)]).tobytes())
    while True:
        raw = rd.stdout.read(w * h * 3)
        if len(raw) < w * h * 3: break
        img = np.frombuffer(raw, np.uint8).reshape(h, w, 3)
        buf.append((img, alpha(img))); n += 1
        if len(buf) == 2: emit(0)
        elif len(buf) == 3: emit(1); buf.pop(0)
        if n % 60 == 0: print(n, 'frames', flush=True)
    if not n: sys.exit('no frames read')
    emit(len(buf) - 1)
    wr.stdin.close()
    if wr.wait(): sys.exit('encode failed')
    print(f'{n} frames -> {a.out}')
