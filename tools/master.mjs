// ضبط الصوت النهائي على -14 LUFS بمرحلتين، والصورة تنتقل بدون أي إعادة ضغط
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const [input, output] = process.argv.slice(2);
const die = (m) => { console.error(m); process.exit(1); };
if (!input || !output) die('npm run master -- <in.mp4> <out.mp4>');
if (!fs.existsSync(input)) die(`File not found: ${input}`);
if (fs.existsSync(output)) die(`Already exists: ${output}`);
const target = 'loudnorm=I=-14:TP=-1.5:LRA=11';
const pass1 = spawnSync('ffmpeg', ['-hide_banner', '-i', input, '-map', '0:a:0', '-af', `${target}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
const json = pass1.stderr?.match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0];
if (pass1.status !== 0 || !json) die('Could not measure audio (does the video have an audio track?)');
const m = JSON.parse(json);
if (!Number.isFinite(Number(m.input_i))) die('The audio track is silent');
const pass2 = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-n', '-i', input, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy',
  '-af', `${target}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`,
  '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', output], { stdio: 'inherit' });
if (pass2.status !== 0) die('ffmpeg failed');
console.log(`Done: ${output} (was ${m.input_i} LUFS)`);
