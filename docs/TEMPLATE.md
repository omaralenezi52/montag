# القالب السريع

الخطوات:

1. حط مقاطعك في `input`
2. طبق الفلتر وحسّن الجودة، والناتج يروح إلى `public/clips`:
   `npm run fx -- input/video.mp4 --look teal-orange --clean --grain`
3. رتب المقاطع والنصوص والانتقالات في `src/montage.json` (مثال المسار: `clips/video.mp4`)
4. عاين: `npm run studio`
5. طلّع الفيديو النهائي: `npm run montage` (يكتب فوق `output/final.mp4` السابق)

## الفلاتر (`--look`)

`teal-orange` سينمائي، `film` فيلم قديم، `moody` غامق هادي، `golden` غروب، `night` ليلي، `noir` أبيض وأسود، `clean` طبيعي واضح (القوة الافتراضية 0.8، و`noir` كاملة)

ملفاتها في `luts` بصيغة `.cube`، وتقدر تضيف أي ملف `.cube` في نفس المجلد وتستخدمه باسمه.

## خيارات `fx`

| الخيار | وظيفته |
|---|---|
| `--strength 0.6` | قوة الفلتر من 0 إلى 1 |
| `--clean` | يقلل التشويش ويزيد الحدة |
| `--fps 60` | حركة أنعم (بطيء) |
| `--slow 2` | تصوير بطيء (بطيء في المعالجة) |
| `--fit blur` | يحط خلفية مموهة بدل قص المقطع العرضي |
| `--grain` `--glow` `--vignette` `--bars` | حبيبات، توهج، تغميق الأطراف، أشرطة سينما |

تلقائياً: مقاس 1080x1920، تحويل فيديو HDR، وضبط مستوى الصوت.

## بطاقات اللقطات

12 حركة و8 أساليب نص جاهزة بالاسم، والشرح في [cards/INDEX.md](../cards/INDEX.md). إذا بتقرب على الصورة كثير، جهز المقطع بخيار `--uhd`.

## الترجمة التلقائية

`npm run captions -- projects/x/draft.mp4 projects/x/montage.json`

تشتغل على جهازك بدون إنترنت، وتكتب لك الكلمات اللي مو متأكدة منها. راجعها قبل النشر.

## المؤثرات الصوتية

11 مؤثر في `public/sfx` مولدة داخل المشروع وبدون حقوق: `whoosh-fast` `whoosh-long` `impact` `sub-drop` `riser` `shutter` `pop` `marker` `shimmer` `glitch` `heartbeat`

## ذوقك

عبّ [STYLE.md](../STYLE.md) وحط فيديوهات تعجبك في `references`، والوكلاء يمشون عليها.

## الانتقالات

أسماء مناسبة لتيك توك: `WhipPan` `CrossZoom` `FilmBurn` `GlitchDisplace` `CameraShake` `LightStreaks` `WarpSpeed` `InkBleed`

الباقي مع معاينة: https://gl-transitions.com/gallery

## الموسيقى

حط الملف في `public` واكتب اسمه في `music` داخل `src/montage.json`.

## الإنترو (HyperFrames + GSAP)

عدّل `hyperframes/index.html`، ثم `npm run intro`. الناتج: `public/clips/intro.mp4`

## فريق الوكلاء

اكتب `/montage` مع فكرة الفيديو، والفريق يشتغل كامل. البرومتات الجاهزة في [PROMPT.md](../PROMPT.md) والمعايير في [STANDARD.md](../STANDARD.md).

- `npm run master -- in.mp4 out.mp4` يضبط الصوت النهائي
- `npm run qc -- video.mp4` يفحص الفيديو ويعطيك PASS أو FAIL
