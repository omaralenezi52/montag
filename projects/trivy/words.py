"""النص المصحح على توقيت الصوت بعد القص."""
import json
raw = json.load(open('projects/trivy/work/vo.json', encoding='utf8'))['captions']
cuts = json.load(open('projects/trivy/work/cuts.json'))
def m(t):
    for c in cuts:
        if t < c['src']: return c['at']
        if t <= c['end']: return c['at'] + t - c['src']
    return cuts[-1]['at'] + cuts[-1]['end'] - cuts[-1]['src']
keep = [w for i, w in enumerate(raw) if not 65 <= i <= 71]
keep[65]['start'] = 34.95
P = 'السلام عليكم|أنا عمر|ممكن اليوم مشروعك|صابته ثغرة|وأنت ما تدري|والسبب ما هو|بالكود عندك|السبب بإصدار المكتبة|اللي أنت إلى الآن|جالس قاعد تستعمله|طبعاً عشان كذا|لازم تستعمل Trivy|Trivy أداة|مفتوحة المصدر|راح تفحص لك|الحاويات|ملف الإعدادات|وأيضاً الكود عندك|لما تروح تربط|Trivy مع|GitHub Actions|راح تصير تفحص لك|حتى إصدارات المكتبات|وأيضاً لو ربطناها|مع Sentry|راح تصير ترسل|لك تنبيهات|كل يوم|بإصدار المكتبات|والثغرات الموجودة فيها|وراح أيضاً تعطيك|اقتراح|إنها تعدّل|إصدار المكتبات|ويعطيكم العافية'
flat = [(t, j == 0) for p in P.split('|') for j, t in enumerate(p.split())]
assert len(flat) == len(keep), (len(flat), len(keep))
out = [{'text': t, 'start': round(m(w['start']), 3), 'end': round(m(w['end']), 3), 'first': f} for (t, f), w in zip(flat, keep)]
json.dump(out, open('src/trivy/words.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(' '.join(f"{w['text']}:{w['start']}" for w in out))
