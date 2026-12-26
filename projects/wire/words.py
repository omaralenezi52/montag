"""النص المصحح على توقيت الصوت بعد القص.
| بداية جملة. _ كلمة زايدة بالتفريغ تنضم للي قبلها. + كلمة تلتصق باللي قبلها، عشان الإنجليزي المركب ما ينقلب بالعربي.
"الـ" و"بـ" و"لـ" تلتصق بالكلمة اللي بعدها."""
import json
raw = json.load(open('projects/wire/work/vo2.json', encoding='utf8'))['captions']
cuts = json.load(open('public/wire/vo.cuts.json'))
def m(t):
    for c in cuts:
        if t < c['src']: return c['at']
        if t <= c['end']: return c['at'] + t - c['src']
    return cuts[-1]['at'] + cuts[-1]['end'] - cuts[-1]['src']
keep = raw[:159] + raw[224:]
T = ('|السلام عليكم |أنا عمر |أكبر غلطة أشوفها |لما الناس تحاول تربط Claude بـ Wireshark |إنهم يرمون ملفات الـ pcap كاملة على الموديل '
     '|طبعاً كذا نهائياً ما ينفع |الـ Context +Window راح يهلوس بثواني |طبعاً عشان أضبطها صح |الفكرة إني بنيت MCP +Server بسيط بالـ Python '
     '|يشتغل كـWrapper فوق الـ Nmap و الـ Tshark |بس الـ Trick كله في الفلترة |قبل ما يطلع الـ Output لـ Claude |طبعاً أولاً Nmap '
     '|أخلي الموديل يستدعيه بفلاقز محددة |مثل -sV _ |عشان يطلع Service +Versions ويربطها بالـOpen +Ports |مو بس لستة IPs _ '
     '|طبعاً الثانية Tshark _ |بدل ما يرجع سطور خام ما لها نهاية |مررت له BPF _ _ +Filter |وحددت له المخرجات بـJSON أو حقول معينة '
     '|مثل -T _ +fields |زي الـSource وDest +IP |والبروتوكول والـDNS +Queries |كذا عشان أقلل النويز والتوكنز بنسبة كبيرة '
     '|ثالثاً الصلاحيات والأمان |السيرفر عندي يشتغل Read-only _ |ومحصور على Subnet معين |أو ملفات pcap جاهزة |لأن آخر شي تبيه '
     '|تعطي الـLLM صلاحية Shell |مفتوحة على شبكتك '
     '|النتيجة؟ أنا أسأل سؤال محدد |وهو يقرر أي Tool ينادي |يقرأ المخرجات المنظمة |ويرتب~لي الـAnomalies |بناءً على أولوية الخطر '
     '|طبعاً كل هذا في Lab معزول |وعلى شبكتي الخاصة |ويعطيكم العافية')
flat = [(w.lstrip('|').replace('~', ' '), w.startswith('|')) for w in T.split(' ') if w]
assert len(flat) == len(keep), (len(flat), len(keep))
out = []
for (t, f), w in zip(flat, keep):
    s, e = round(m(w['start']), 3), round(m(w['end']), 3)
    if t == '_': out[-1]['end'] = e; continue
    if t.startswith('+'): out[-1].update(text=out[-1]['text'] + ' ' + t[1:], end=e); continue
    if out and out[-1]['text'] in ('الـ', 'بـ', 'لـ', 'بالـ') and not f: out[-1].update(text=out[-1]['text'] + t, end=e); continue
    out.append({'text': t, 'start': s, 'end': e, 'first': f})
out[0]['start'] = 0.0
json.dump(out, open('src/wire/words.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(out), ' '.join(f"{w['text']}:{w['start']}" for w in out))
