// بوابة الجودة الآلية: npm run qc -- output/x.mp4
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const input = process.argv[2];
if (!input || !fs.existsSync(input)) { console.error('npm run qc -- <video.mp4>'); process.exit(2); }
const probe = spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', input], { encoding: 'utf8' });
if (probe.status !== 0) { console.error(probe.stderr); process.exit(2); }
const { streams, format } = JSON.parse(probe.stdout);
const v = streams.find((s) => s.codec_type === 'video');
const a = streams.find((s) => s.codec_type === 'audio');
if (!v) { console.error('No video stream'); process.exit(2); }
const scan = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', input, '-map', '0:v:0',
  '-vf', 'blackdetect=d=0.2:pix_th=0.06,freezedetect=n=-60dB:d=1.5', ...(a ? ['-map', '0:a:0', '-af', 'ebur128=peak=true,silencedetect=n=-50dB:d=1.5'] : []),
  '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 });
if (scan.status !== 0) { console.error(scan.stderr.slice(-2000)); process.exit(2); }
const log = scan.stderr;
const all = (re) => [...log.matchAll(re)].map((m) => m[1]);
const summary = log.slice(log.lastIndexOf('Summary:'));
const lufs = a ? Number(summary.match(/I:\s+(-?[\d.]+|-inf) LUFS/)?.[1]) : NaN;
const peak = a ? Number(summary.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/)?.[1]) : NaN;
const [n, d] = v.r_frame_rate.split('/').map(Number);
const fps = n / d, mbps = format.bit_rate / 1e6, seconds = Number(format.duration);
const black = all(/black_start:([\d.]+)/g), freeze = all(/freeze_start: ([\d.]+)/g), silence = all(/silence_start: (-?[\d.]+)/g);
const rows = [
  ['FAIL', v.width === 1080 && v.height === 1920, 'size', `${v.width}x${v.height} (1080x1920)`],
  ['FAIL', v.codec_name === 'h264' && v.pix_fmt === 'yuv420p', 'codec', `${v.codec_name} ${v.pix_fmt} (h264 yuv420p)`],
  ['FAIL', Math.abs(fps - 30) < 0.1 || Math.abs(fps - 60) < 0.1, 'fps', `${fps.toFixed(2)} (30 or 60)`],
  ['FAIL', Boolean(a), 'audio', a ? a.codec_name : 'missing'],
  ['FAIL', Math.abs(lufs + 14) <= 1, 'loudness', `${lufs} LUFS (-14 +/-1)`],
  ['FAIL', peak <= -1, 'true peak', `${peak} dBTP (<= -1)`],
  ['FAIL', black.length === 0, 'black frames', black.length ? `at ${black.join(', ')}s` : 'none'],
  ['WARN', mbps >= 8, 'bitrate', `${mbps.toFixed(1)} Mbps (>= 8)`],
  ['WARN', freeze.length === 0, 'frozen picture', freeze.length ? `at ${freeze.join(', ')}s` : 'none'],
  ['WARN', silence.length === 0, 'silence', silence.length ? `at ${silence.join(', ')}s` : 'none'],
];
for (const [level, ok, name, info] of rows) console.log(`${ok ? 'PASS' : level}  ${name}: ${info}`);
const sheet = input.replace(/\.\w+$/, '') + '-sheet.jpg';
const pic = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', input, '-vf', `fps=${20 / seconds},scale=216:-2,tile=5x4`, '-frames:v', '1', '-q:v', '3', sheet]);
if (pic.status === 0) console.log(`Sheet: ${sheet}`);
const failed = rows.some(([level, ok]) => !ok && level === 'FAIL');
console.log(failed ? 'RESULT: FAIL' : 'RESULT: PASS');
process.exit(failed ? 1 : 0);
