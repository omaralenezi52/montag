# التثبيت

اشتغل المشروع واختُبر على Windows 11 مع RTX 4060 Ti. ما جربناه على Mac أو Linux.

| الأداة | النسخة المجربة | تحتاجها لـ |
|---|---|---|
| Node.js | 22 | كل شي |
| ffmpeg | 9.1 | كل شي. لازم يكون في PATH |
| Python | 3.13 | الصوت، الترجمة، القناع، الموسيقى |
| Blender | 5.3.1 | مشاهد 3D جديدة فقط. الأمثلة جاهزة ومرندرة |
| كرت NVIDIA | | رندر Blender (OPTIX)، وخيار `--uhd` في `fx` |

```bash
npm ci
python -m pip install -r requirements.txt
```

## نموذج التفريغ

ينزل مرة وحدة (حوالي 3 جيجا)، وبعدها يشتغل بدون إنترنت:

```bash
python -c "from faster_whisper import WhisperModel; WhisperModel('large-v3', device='cpu', compute_type='int8')"
```

## العزل (`npm run matte`)

بيئة منفصلة عشان ما تتعارض مع مكتبة التفريغ. ويندوز فقط، وأي كرت شاشة يدعم DirectX 12:

```bash
python -m venv tools/.venv-matte
tools/.venv-matte/Scripts/python -m pip install onnxruntime-directml==1.24.4 opencv-python-headless numpy
```

النموذج (219 ميجا) ينزل لحاله أول مرة.

## مكتبة المهارات

```bash
npm run library
```

## ويندوز

قبل أي سكربت بايثون يطبع عربي:

```powershell
$env:PYTHONIOENCODING = 'utf-8'
```

ملفات `.sh` تشتغل من Git Bash.

## Blender

`render.sh` يستخدم متغير `BLENDER` إذا موجود، وإلا مسار ويندوز المعتاد:

```bash
BLENDER=/path/to/blender bash projects/trivy/render.sh work/trivy-frames
```

## تأكد أن كل شي شغال

```bash
npx tsc --noEmit
npx remotion still src/index.ts Trivy output/test.png --frame=310
```

لازم تطلع صورة شعار TRIVY.
