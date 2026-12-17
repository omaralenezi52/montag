// فلاتر + تحسين جودة + مقاس تيك توك. الاستخدام: npm run fx -- input/x.mp4 --look film --grain
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const looks = fs.readdirSync(path.join(root, 'luts')).filter((f) => f.endsWith('.cube')).map((f) => f.slice(0, -5));
const die = (m) => { console.error(m); process.exit(1); };
const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    look: { type: 'string' }, strength: { type: 'string' },
    fit: { type: 'string', default: 'crop' }, fps: { type: 'string' }, slow: { type: 'string' },
    clean: { type: 'boolean' }, grain: { type: 'boolean' }, glow: { type: 'boolean' },
    vignette: { type: 'boolean' }, bars: { type: 'boolean' }, uhd: { type: 'boolean' }, out: { type: 'string' },
  },
});
if (!positionals.length) die(`npm run fx -- <video> [options]
  --look <${looks.join('|')}>   --strength 0..1
  --fit crop|blur   --clean (denoise + sharpen)   --fps 60 (smooth)   --slow 2 (slow motion)
  --uhd (2160x3840, for clips you zoom into)
  --grain  --glow  --vignette  --bars`);
const input = path.resolve(positionals[0]);
if (!fs.existsSync(input)) die(`File not found: ${input}`);
if (o.look && !looks.includes(o.look)) die(`Unknown look "${o.look}". Available: ${looks.join(', ')}`);
if (!['crop', 'blur'].includes(o.fit)) die('--fit must be crop or blur');
const num = (name, lo, hi) => {
  const n = Number(o[name]);
  if (!(n >= lo && n <= hi)) die(`--${name} must be between ${lo} and ${hi}`);
  return n;
};
o.strength ??= o.look === 'noir' ? '1' : '0.8'; // الأبيض والأسود لازم كامل
const strength = num('strength', 0, 1);
const k = o.uhd ? 2 : 1; // 4K للمقاطع اللي بنقرب عليها
const [W, H] = [1080 * k, 1920 * k];
const slow = o.slow ? num('slow', 1, 8) : 1;
const fps = o.fps ? num('fps', 10, 120) : null;

const probe = spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', input], { encoding: 'utf8' });
if (probe.status !== 0) die(probe.stderr || 'ffprobe failed');
const { streams } = JSON.parse(probe.stdout);
const video = streams.find((s) => s.codec_type === 'video') ?? die('No video stream');
const hasAudio = streams.some((s) => s.codec_type === 'audio');

const g = [];
let cur = '[0:v]', n = 0;
const add = (f) => { const next = `[v${n++}]`; g.push(`${cur}${f}${next}`); cur = next; };

// فيديو الجوال HDR يطلع باهت بدون هذا التحويل
if (['arib-std-b67', 'smpte2084'].includes(video.color_transfer))
  add('zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:param=0.6:desat=0:peak=5,zscale=t=bt709:m=bt709:r=tv,format=yuv420p10le');
if (o.clean) add('hqdn3d=2:1.5:4:4');
if (o.fit === 'crop') {
  add(`scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},setsar=1`);
} else {
  g.push(`${cur}split[bg][fg]`,
    `[bg]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,gblur=sigma=12,eq=brightness=-0.12,scale=${W}:${H}[bg2]`,
    `[fg]scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos[fg2]`);
  cur = '[bg2][fg2]'; add('overlay=(W-w)/2:(H-h)/2,setsar=1');
}
// بعد تصغير المقاس، عشان فيديو 4K ما ياخذ وقت طويل
if (slow > 1) add(`setpts=${slow}*PTS`);
if (slow > 1 || fps) add(`minterpolate=fps=${fps ?? 30}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`);
if (o.clean) add('cas=strength=0.35');
if (o.look) {
  g.push(`${cur}format=gbrp10le,split[raw][tolut]`, `[tolut]lut3d=file=luts/${o.look}.cube:interp=tetrahedral[graded]`);
  cur = '[graded][raw]'; add(`blend=all_mode=normal:all_opacity=${strength}`);
}
if (o.glow) {
  g.push(`${cur}format=gbrp10le,split[base][hl]`, '[hl]curves=all=0/0 0.65/0 1/0.6,gblur=sigma=' + 28 * k + '[bloom]');
  cur = '[base][bloom]'; add('blend=all_mode=screen');
}
if (o.vignette) add('format=yuv420p,vignette=angle=PI/5');
if (o.grain) add('format=yuv420p,noise=c0s=7:c0f=t+u');
if (o.bars) add(`drawbox=0:0:iw:${210 * k}:black:fill,drawbox=0:ih-${210 * k}:iw:${210 * k}:black:fill`);
add('scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709');

if (hasAudio) {
  let left = slow; const tempo = [];
  while (left > 1.0001) { const step = Math.min(left, 2); tempo.push(`atempo=${1 / step}`); left /= step; }
  g.push(`[0:a:0]${[...tempo, 'loudnorm=I=-14:TP=-1.5:LRA=11', 'aresample=48000'].join(',')}[a]`);
}

// ما نكتب فوق ملف موجود أبداً
const base = o.out ? path.resolve(o.out) : path.join(root, 'public/clips', `${path.parse(input).name}.mp4`);
let out = base;
for (let i = 2; fs.existsSync(out); i++) out = base.replace(/(\.\w+)$/, `-${i}$1`);
fs.mkdirSync(path.dirname(out), { recursive: true });

const run = (codec) => spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'warning', '-stats', '-y', '-i', input,
  '-filter_complex', g.join(';'), '-map', cur, ...(hasAudio ? ['-map', '[a]', '-c:a', 'aac', '-b:a', '256k'] : []),
  ...codec, '-movflags', '+faststart', out], { cwd: root, stdio: 'inherit' }).status;
let status = run(['-c:v', 'h264_nvenc', '-preset', 'p7', '-tune', 'hq', '-rc', 'vbr', '-cq', '17', '-b:v', '0']);
if (status !== 0) { console.error('NVENC failed, trying CPU (x264)...'); status = run(['-c:v', 'libx264', '-preset', 'slow', '-crf', '16']); }
if (status !== 0) { fs.rmSync(out, { force: true }); die('ffmpeg failed'); }
console.log(`Done: ${path.relative(root, out)}`);
