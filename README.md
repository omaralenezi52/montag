# montag studio

استوديو مونتاج يشغّله الـAI. تعطيه تسجيل صوتك، ولقطة كاميرا إذا عندك، ويطلع فيديو تيك توك 1080x1920 بمشاهد 3D وموشن وترجمة عربية كلمة بكلمة وموسيقى ومؤثرات.

> AI-operated studio for vertical TikTok videos with Arabic word-by-word captions. Built with Remotion, Blender, ffmpeg and Whisper. AI agents should start at [AGENTS.md](AGENTS.md).

![لقطات من الفيديوهات](docs/preview.jpg)

## ابدأ

1. ثبّت المتطلبات من [docs/SETUP.md](docs/SETUP.md)
2. حط تسجيلك وفيديوك في `input/`
3. افتح المجلد في Claude Code أو Codex أو Cursor أو أي أداة مشابهة، واكتب:

```text
اقرأ AGENTS.md وdocs/WORKFLOW.md وdocs/LESSONS.md.
سجلت صوتي في input/vo.mp3 ولقطتي في input/cam.mp4.
سوِّ لي فيديو تيك توك كامل على نفس مستوى مثال src/trivy:
لقطتي أول ثانيتين بخلفية مغبشة، ثم انتقالية، ثم موشن على كلامي.
```

الـAI يقرأ الدليل ويعرف الخطوات، والأخطاء اللي صارت قبل وحلولها، وكيف يفحص النتيجة.

## وش فيه

| الجزء | الشرح |
|---|---|
| [AGENTS.md](AGENTS.md) | نقطة البداية لأي AI |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | الطريقة كاملة من التسجيل إلى الرفع |
| [docs/LESSONS.md](docs/LESSONS.md) | مشاكل حقيقية وحلولها، وقياسات ضغط تيك توك |
| [STANDARD.md](STANDARD.md) | معايير الجودة بالأرقام |
| [PROMPT.md](PROMPT.md) | برومتات جاهزة |
| [docs/TEMPLATE.md](docs/TEMPLATE.md) | القالب السريع: فلاتر، انتقالات، بطاقات، إنترو |
| `src/trivy`, `src/agent` | فيديوهان كاملان كمثال |

## شوف الأمثلة

```bash
npm ci
npm run studio
```

الأمثلة: `Trivy` (مع كاميرا) و`Agent` (موشن فقط) و`Montage` (القالب السريع).

الوجه والصوت الأصليين غير موجودين للخصوصية، فالأمثلة تشتغل صامتة وبخلفية بسيطة مكان الكاميرا.

## الرخصة

الكود برخصة [MIT](LICENSE). بعض المكونات لها رخص خاصة، ومنها Remotion اللي يحتاج رخصة مدفوعة لبعض الشركات. التفاصيل في [THIRD_PARTY.md](THIRD_PARTY.md).
