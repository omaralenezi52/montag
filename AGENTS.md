# دليل الـAI لهذا المشروع

> English: an AI-operated studio for vertical 1080x1920 TikTok videos with Arabic captions. Read this file first, then `docs/WORKFLOW.md`. Docs are in Arabic; commands and code are standard. Reply to the user in their own language.

أنت تشتغل داخل استوديو مونتاج. المستخدم يعطيك صوت أو فيديو أو فكرة، وأنت ترجع له فيديو نهائي مفحوص.

## اقرأ بهذا الترتيب

| الملف | متى |
|---|---|
| `docs/WORKFLOW.md` | دائماً، قبل أي فيديو. الخطوات كاملة من المادة الخام إلى التسليم |
| `docs/LESSONS.md` | دائماً. أخطاء صارت فعلاً وحلولها، لا تكررها |
| `STANDARD.md` | المعايير بالأرقام، ومتى يُرفض الفيديو |
| `STYLE.md` | ذوق صاحب القناة. إذا كان فاضي لا تخمنه |
| `cards/INDEX.md` | إذا احتجت حركة كاميرا أو أسلوب نص جاهز |
| `docs/SETUP.md` | إذا أداة ناقصة أو أمر ما اشتغل |

## طريقان، اختر واحد

1. **قالب سريع:** مقاطع جاهزة تحتاج ترتيب وانتقالات ونصوص. عدّل `src/montage.json` ثم `npm run montage`.
2. **فيديو مخصص:** تعليق صوتي أو شرح يحتاج مشاهد مصممة على الكلام. ابنِ Composition جديد مثل `src/trivy/`. **هذا الطريق هو اللي يعطي نتيجة احترافية.** القالب وحده يطلع عرض تقني مو فيديو.

## خريطة المشروع

| المسار | وش فيه |
|---|---|
| `src/trivy/` | المثال الأكمل: كاميرا + عزل خلفية + انتقالية + مشاهد كود + 3D. ابدأ منه |
| `src/agent/` | مثال ثاني بدون كاميرا. و`kit.tsx` فيه الأدوات المشتركة: الحركة، النوافذ، الخلفية |
| `src/lib/` | الترجمة، أنماط النص، البطاقات، gl-transitions، المنطقة الآمنة |
| `src/Montage.tsx` + `src/montage.json` | القالب السريع |
| `projects/trivy/` | سكربتات المثال: القناع، التلوين، مشاهد Blender، الموسيقى |
| `projects/agent/` | سكربتات المثال الثاني، وأدوات Blender المشتركة |
| `tools/` | أدوات عامة لأي فيديو |
| `public/` | كل ملف يقرأه Remotion. `sfx.json` فيه لحظة الضربة لكل مؤثر |
| `input/` | مادة المستخدم الأصلية. لا تعدلها أبداً |
| `.claude/agents/`, `.claude/skills/` | فريق الوكلاء في Claude Code، ويشتغل بأمر `/montage` |

## الأوامر

```bash
npm run voice -- input/vo.mp3 public/x/vo.wav [--drop 25.3-34.9]   # يشيل السكتات والجمل المكررة وينظف الصوت
npm run captions -- public/x/vo.wav projects/x/vo.json              # توقيت كل كلمة
npm run fx -- input/clip.mp4 --look teal-orange --clean             # فلتر لمقطع
npx remotion still src/index.ts Trivy out.png --frame=300           # فريم واحد للمراجعة
npx remotion render src/index.ts Trivy projects/x/render-v1.mp4 --crf 14
npm run master -- projects/x/render-v1.mp4 output/x-v1.mp4          # مستوى الصوت النهائي
npm run qc -- output/x-v1.mp4                                       # PASS أو FAIL
npm run tiktok -- output/x-v1.mp4 output/x-tiktok.mp4               # نسخة الرفع
```

## قواعد ما تنكسر

1. الملفات في `input/` أصلية، لا تعدلها ولا تحذفها.
2. كل حركة محسوبة من `useCurrentFrame()`. ممنوع `Math.random` و`Date` وCSS animation، لأن الرندر يصير مختلف بين الفريمات. استخدم `random(seed)` من Remotion.
3. العربي يتحرك بالكلمة، لا بالحرف. تقسيم الحروف يكسر الربط.
4. المشاهد تمشي على توقيت كلمات المستخدم الفعلي، لا على تقديرك.
5. راجع لقطات بعينك قبل الرندر الكامل وبعده. `qc` يفحص الأرقام ولا يعرف إذا المشهد قبيح.
6. أنت تقيس الصوت ولا تسمعه. قلها للمستخدم، واطلب منه يسمع قبل النشر.
7. لا تخترع معلومات تظهر على الشاشة (أرقام إصدارات، CVE، أسعار). تأكد منها من مصدر، وإذا ما تأكدت قلها للمستخدم.
8. المفاتيح وكلمات السر في المشاهد تكون وهمية ومخفية جزئياً.
9. لا تنشر ولا ترفع شي بدون موافقة صريحة.

## حدود الأمثلة

مقاطع الكاميرا والتسجيلات الصوتية غير موجودة في الريبو للخصوصية. الأمثلة تشتغل بدونها: تطلع خلفية بسيطة مكان الكاميرا، والفيديو يكون صامت. إذا حط المستخدم مادته، امشِ على `docs/WORKFLOW.md`.
