"""ترجمة تلقائية بتوقيت كل كلمة: npm run captions -- <video> <file.json> [--lang ar]
إذا ملف json غير موجود ينشئه
شغّلها على رندر المسودة، عشان يطابق التوقيت الفيديو النهائي. تشتغل على جهازك بدون إنترنت."""
import argparse, json, os, subprocess, sys
from pathlib import Path

os.environ.setdefault('HF_HUB_DISABLE_TELEMETRY', '1')
sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from faster_whisper import WhisperModel

p = argparse.ArgumentParser()
p.add_argument('video')
p.add_argument('montage')
p.add_argument('--lang', default='ar')
p.add_argument('--model', default='large-v3')
p.add_argument('--prompt', help='ملف نص فيه الكلام المكتوب. يساعد النموذج في الأسماء التقنية والإنجليزي')
a = p.parse_args()
montage = Path(a.montage)
data = json.loads(montage.read_text(encoding='utf-8')) if montage.exists() else {}
montage.parent.mkdir(parents=True, exist_ok=True)
if not Path(a.video).is_file():
    sys.exit(f'File not found: {a.video}')

pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-map', '0:a:0', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True)
if pcm.returncode:
    sys.exit(pcm.stderr.decode(errors='replace') or 'Could not read the audio')
audio = np.frombuffer(pcm.stdout, dtype=np.float32)


def transcribe(device, compute):
    from huggingface_hub.errors import LocalEntryNotFoundError
    # local_files_only: ما ينزل أي نموذج بدون علمك
    try:
        model = WhisperModel(a.model, device=device, compute_type=compute, local_files_only=True)
    except LocalEntryNotFoundError:
        sys.exit(f'Whisper model "{a.model}" is not downloaded yet. See docs/SETUP.md')
    segments, _ = model.transcribe(audio, language=a.lang, word_timestamps=True, vad_filter=True, condition_on_previous_text=False,
                                   initial_prompt=Path(a.prompt).read_text(encoding='utf-8')[:800] if a.prompt else None)
    return [w for s in segments for w in s.words]


try:
    words = transcribe('cuda', 'float16')
except (RuntimeError, OSError) as e:
    print(f'GPU not available ({str(e)[:90]}), using CPU (slower)...', file=sys.stderr)
    words = transcribe('cpu', 'int8')

if not words:
    sys.exit('No speech found')
data['captions'] = [{'text': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3)} for w in words if w.word.strip()]
montage.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
unsure = [f'{w.word.strip()} ({w.start:.1f}s)' for w in words if w.probability < 0.5]
print(' '.join(c['text'] for c in data['captions']))
print(f"{len(data['captions'])} words -> {montage}")
if unsure:
    print('CHECK THESE WORDS:', ', '.join(unsure))
