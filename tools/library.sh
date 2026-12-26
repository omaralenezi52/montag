set -e
# مكتبة المهارات للوكلاء: bash tools/library.sh
# ينسخ ملفات نصية وصور فقط من إصدارات مثبتة، بدون أي سكربت منها. الشرح في library/INDEX.md
L=library; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
get() { mkdir -p "$T/$2"; curl -fsSL "https://codeload.github.com/$1/tar.gz/$3" | tar xz -C "$T/$2" --strip-components=1 --wildcards "${@:4}"; }
docs() { mkdir -p "$2"; (cd "$1" && find . -name '*.md' ! -name 'README.md' -print0 | xargs -0 cp --parents -t "$OLDPWD/$2"); }

get LottieFiles/motion-design-skill motion d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb '*/skills/*' '*/LICENSE'
docs "$T/motion/skills/motion-design" $L/motion-design; cp "$T/motion/LICENSE" $L/motion-design/; rm -f $L/motion-design/reference/export-and-render.md
sed -i '/^## Rendered File Exports/,/^---$/d; /export-and-render/d' $L/motion-design/SKILL.md  # دعاية لخدمة خارجية ما نحتاجها

get iart-ai/motion-skills iart eaa73411fc299ef205c89ada88f0d74f018378d1 '*/skills/*.md' '*/LICENSE'
for s in animation-principles motion-art-direction talking-head-b-roll; do docs "$T/iart/skills/$s" $L/direction/$s; done; rm -rf $L/direction/*/scripts; cp "$T/iart/LICENSE" $L/direction/

get arjun988/blender-skills blender 7b6c2b12b00c9774d4e504f785db32ce9761f250 '*/.claude/skills/*' '*/LICENSE'
for s in lighting camera-cinematography lookdev materials compositing vfx-fx geometry-nodes hard-surface physics-sim rendering; do docs "$T/blender/.claude/skills/$s" $L/blender/$s; done; cp "$T/blender/LICENSE" $L/blender/

# هذي محلية فقط (في .gitignore): الأولى بدون ملف رخصة، والثانية نصوصها CC BY-NC
get remotion-dev/skills remotion 2d814248b8204fd4ee081ec67a8d334f020a3b88 '*/skills/remotion-best-practices/*'
docs "$T/remotion/skills/remotion-best-practices" $L/remotion
get lemomo-ai/lemo-opuscar lemo 439b98af08b04400f8fd8a8dd19cd773c0c96532 '*/LICENSE' '*/LICENSES/*' '*/styles/README.md' '*/styles/*/STYLE.md' '*/styles/*/poster.jpg'
mkdir -p $L/film-styles; cp -r "$T/lemo/styles/." $L/film-styles/; cp "$T/lemo/LICENSE" $L/film-styles/; cp -r "$T/lemo/LICENSES" $L/film-styles/
echo "library ready: $(find $L -name '*.md' | wc -l) docs, $(du -sh $L | cut -f1)"
