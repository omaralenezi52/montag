"""يقص السكتات، ينظف الصوت، ويكتب توقيت الكلمات الصحيح."""
import json, subprocess
KEEP = [(0.85, 2.60), (2.85, 18.62), (19.27, 45.25)]
def new_time(t):
    out = 0
    for a, b in KEEP:
        if t <= a: return out
        if t <= b: return out + t - a
        out += b - a
    return out
TEXT = '''السلام عليكم أنا عمر طبعاً الأتمتة العادية الآن ماتت سالفة إنك تمسك كل node بـn8n أو make .com وتحاول تربطها بالـnode الثانية هذا اختفى الحين الوكيل يقرأ الخطر ويصلّحها بنفسه بدون ما تكتب كود ربط معقّد يوصلك خطأ سيرفر من Sentry تعديل على GitHub أو محاولة وصول لمسارات حساسة طبعاً الوكيل داخل n8n حنا نربطه MCP عشان يقرأ الـlogs للسيرفر يربطها بأنواع الثغرات والاختراقات ويفتح لك أيضاً الملف المصاب ويفحص لك الـdiff ليكشف تسريب المفاتيح أو كسر الصلاحيات ويفتح لك أيضاً الـPR جاهز يشرح المشكلة ويعرض لك الكود المصلّح وكل هذا بالنهاية يتم بموافقتك أنت'''.split()
raw = json.load(open('projects/agent/work/vo.json', encoding='utf8'))['captions']
assert len(raw) == len(TEXT), (len(raw), len(TEXT))
raw[0]['start'] = 1.0
i = TEXT.index('تعديل'); raw[i]['start'] = 19.40; raw[i - 1]['end'] = 18.5
words = []
for t, w in zip(TEXT, raw):
    words.append({'text': t, 'start': round(new_time(w['start']), 3), 'end': round(new_time(w['end']), 3)})
k = next(i for i, w in enumerate(words) if w['text'] == '.com')
words[k - 1]['text'] = 'make.com'; words[k - 1]['end'] = words[k]['end']; del words[k]
PHRASES = '''السلام عليكم|أنا عمر|طبعاً الأتمتة العادية|الآن ماتت|سالفة إنك تمسك|كل node|بـn8n أو make.com|وتحاول تربطها|بالـnode الثانية|هذا اختفى|الحين الوكيل|يقرأ الخطر|ويصلّحها بنفسه|بدون ما تكتب|كود ربط معقّد|يوصلك خطأ سيرفر|من Sentry|تعديل على GitHub|أو محاولة وصول|لمسارات حساسة|طبعاً الوكيل|داخل n8n|حنا نربطه MCP|عشان يقرأ الـlogs|للسيرفر|يربطها بأنواع|الثغرات والاختراقات|ويفتح لك أيضاً|الملف المصاب|ويفحص لك الـdiff|ليكشف تسريب المفاتيح|أو كسر الصلاحيات|ويفتح لك أيضاً|الـPR جاهز|يشرح المشكلة|ويعرض لك|الكود المصلّح|وكل هذا بالنهاية|يتم بموافقتك|أنت'''.split('|')
flat = [(t, j == 0) for p in PHRASES for j, t in enumerate(p.split())]
assert [t for t, _ in flat] == [w['text'] for w in words], [(x[0], w['text']) for x, w in zip(flat, words) if x[0] != w['text']][:3]
for (_, first), w in zip(flat, words): w['first'] = first
for w in words:
    if w['text'] == 'الـPR': w['text'] = 'Pull Request'
json.dump(words, open('src/agent/words.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
parts = ';'.join(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={b-a-0.012}:d=0.012[p{i}]' for i, (a, b) in enumerate(KEEP))
chain = ('highpass=f=75,afftdn=nr=6:nf=-60,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=3800:t=q:w=1:g=2,'
         'deesser=i=0.2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'input/agent-vo.mp3', '-filter_complex',
                f"{parts};{''.join(f'[p{i}]' for i in range(len(KEEP)))}concat=n={len(KEEP)}:v=0:a=1,{chain}[o]", '-map', '[o]', '-ac', '1', 'public/agent/vo.wav'], check=True)
for w in words: print(w['start'], w['text'], end=' | ')
