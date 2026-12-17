// نسخة تتحمل ضغط تيك توك: npm run tiktok -- <in> <out>
// بت ريت عالي بدون فلاتر: قسنا رفع الظلال وزيادة الحدة وطلعت أسوأ بعد الضغط. ما تلغي ضغطهم.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('Usage: npm run tiktok -- <in> <out>'); process.exit(1); }
if (!existsSync(src)) { console.error(`File not found: ${src}`); process.exit(1); }
if (existsSync(out)) { console.error(`Already exists: ${out}`); process.exit(1); }
const r = spawnSync('ffmpeg', ['-v', 'error', '-i', src,
  '-vf', 'fps=30,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', '4.2', '-b:v', '20M', '-minrate', '20M', '-maxrate', '20M', '-bufsize', '20M',
  '-x264-params', 'nal-hrd=cbr:aq-mode=3:aq-strength=1.1', '-g', '30', '-bf', '2',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-c:a', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status === 0) console.log(`Done: ${out}`);
process.exit(r.status ?? 1);
