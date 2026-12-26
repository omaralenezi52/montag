import type { ReactNode } from 'react';
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { BG, Backdrop, Check, Code, DIM, INK, MINT, Panel, RED, Tag, arabic, enter, hit, leave, linear, mix, mono, move, useT } from '../agent/kit';
import { hasMedia } from '../lib/media';

const FPS = 30;
const AMBER = '#ffb454';
export const Plate = ({ src, from, to, filter, dir = 'trivy' }: { src: string; from: number; to: number; filter?: string; dir?: string }) => (
  <Sequence from={Math.round(from * FPS)} durationInFrames={Math.round((to - from) * FPS) + 1}>
    <OffthreadVideo muted src={staticFile(`${dir}/${src}.mp4`)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter }} />
  </Sequence>
);
export const row = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } as const;
export const Stage = ({ children, rx = 4, ry = 0, y = 0, s = 1, o = 1 }: { children: ReactNode; rx?: number; ry?: number; y?: number; s?: number; o?: number }) => (
  <AbsoluteFill style={{ perspective: 1600, opacity: o }}>
    <AbsoluteFill style={{ transformOrigin: '50% 700px', transform: `translateY(${y}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})` }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);
export const Severity = ({ level }: { level: 'CRITICAL' | 'HIGH' | 'MEDIUM' }) => {
  const c = level === 'CRITICAL' ? RED : level === 'HIGH' ? '#ff7a3d' : AMBER;
  return <span style={{ padding: '5px 16px', borderRadius: 12, fontSize: 25, fontWeight: 700, color: c, backgroundColor: `${c}22`, boxShadow: `inset 0 0 0 2px ${c}88` }}>{level}</span>;
};

// الانتقالية: الصورة تتحول نيون، ثم الكاميرا تغوص داخل عدسة النظارة. p من 0 إلى 1
export const Lens = ({ cam, at, scan, p, x, y, base, world, dir = 'trivy', ring = [MINT, RED, '#3d8bff'] }: { dir?: string; ring?: string[]; cam: string; at: number; scan: number; p: number; x: number; y: number; base: number; world: ReactNode }) => {
  const z = Math.exp(p * Math.log(32)), r = 44 * z * Math.min(1, p * 5);
  const clip = { width: '100%', height: '100%', objectFit: 'cover' } as const;
  const from = Math.round(at * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      <AbsoluteFill style={{ transform: `scale(${base * z})`, transformOrigin: `${x}px ${y}px`, filter: p > 0.02 ? `blur(${Math.min(5, (p * 7) / Math.sqrt(z))}px)` : undefined }}>
        <Sequence from={from}>{hasMedia(`${dir}/${cam}.mp4`) ? <OffthreadVideo muted src={staticFile(`${dir}/${cam}.mp4`)} style={clip} /> : <Backdrop level={0.3} />}</Sequence>
        {scan > 0 ? (
          <AbsoluteFill style={{ clipPath: `inset(0 0 ${100 - scan * 100}% 0)`, backgroundColor: 'rgba(0,4,6,.86)' }}>
            <Sequence from={from}>{hasMedia(`${dir}/${cam}-neon.mp4`) ? <OffthreadVideo muted src={staticFile(`${dir}/${cam}-neon.mp4`)} style={clip} /> : <Backdrop level={0.6} />}</Sequence>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      {scan > 0 && scan < 1 ? <div style={{ position: 'absolute', left: 0, right: 0, top: `${scan * 100}%`, height: 8, backgroundColor: 'white', boxShadow: `0 0 50px 14px ${MINT}, 0 -60px 120px 20px ${MINT}55` }} /> : null}
      {p > 0 ? (
        <>
          <AbsoluteFill style={{ clipPath: `circle(${r}px at ${x}px ${y}px)` }}>
            <AbsoluteFill style={{ transform: `scale(${mix(2.1, 1, p)})`, transformOrigin: `${x}px ${y}px` }}>{world}</AbsoluteFill>
          </AbsoluteFill>
          {[[0, 'white', 5], [-14, ring[0], 14], [16, ring[1], 7], [30, ring[2], 6]].map(([d, c, w]) => (
            <div key={c as string} style={{ position: 'absolute', left: x - r - Number(d), top: y - r - Number(d), width: 2 * (r + Number(d)), height: 2 * (r + Number(d)), boxSizing: 'border-box', borderRadius: '50%', border: `${Number(w) * (0.5 + p)}px solid ${c}`, opacity: 0.8 * Math.min(1, p * 6) * (1 - p * 0.5), filter: `blur(${c === 'white' ? 1 : 5}px)`, mixBlendMode: 'screen' }} />
          ))}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

const LATTICE = 1.6;
const Infection = () => {
  const t = useT();
  return t < LATTICE ? <Freeze frame={0}><Plate src="lattice" from={0} to={1} /></Freeze> : <Plate src="lattice" from={LATTICE} to={3.8} />;
};

// 1: أنت، ثم الغوص في العدسة، ثم المشروع ينصاب
export const Intro = () => {
  const t = useT();
  const p = Math.pow(linear(t, 1.38, 0.5), 1.35);
  // قصة الكاميرا تقرب مع كل قطع، فما يبان مكان السكتة
  const base = t < 22.5 / 30 ? 1.02 + t * 0.03 : t < 37.5 / 30 ? 1.13 + (t - 0.75) * 0.05 : 1.16 + (t - 1.25) * 0.08;
  const shake = hit(t, 2.43, 0.13);
  const word = enter(t, 2.43, 0.22) * (1 - leave(t, 3.3, 0.25));
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 95) * 20 * shake}px, ${Math.cos(t * 83) * 15 * shake}px) scale(${1 + 0.05 * shake})` }}>
      {p < 1 ? <Lens cam="cam-in" at={0} scan={move(t, 1.12, 0.34)} p={p} x={504} y={800} base={base} world={<Infection />} /> : <Infection />}
      {word > 0 ? <AbsoluteFill style={{ alignItems: 'center', paddingTop: 500 }}><div style={{ fontFamily: arabic, fontWeight: 900, fontSize: 340, lineHeight: 1.4, color: 'white', opacity: word, transform: `scale(${mix(2.5, 1, enter(t, 2.43, 0.22)) + (t - 2.43) * 0.04})`, textShadow: `0 0 110px ${RED}, 0 20px 70px black` }}>ثغرة</div></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

const APP = ["import _ from 'lodash'", '', 'export function merge(user, data) {', '  const safe = clean(data)', '  return _.merge({}, user, safe)', '}'];
// 2: كودك سليم
export const Clean = () => {
  const t = useT();
  const k = enter(t, 3.62, 0.5), ok = enter(t, 4.37, 0.35), out = leave(t, 4.95, 0.15);
  return (
    <AbsoluteFill>
      <Backdrop level={0.16} />
      <Stage rx={mix(34, 4, k)} ry={mix(-12, 5, linear(t, 3.6, 1.5))} y={(1 - k) * 500} s={1 + 0.05 * linear(t, 3.6, 1.5) + out * 0.8} o={k * (1 - out)}>
        <Panel title="src/app.js" style={{ left: 60, top: 380, width: 960 }} glow={ok ? `${MINT}33` : undefined}>
          <div style={{ padding: '26px 0', fontSize: 37 }}>
            {APP.map((l, i) => {
              const c = linear(t, 4.15 + i * 0.05, 0.15);
              return <div key={i} style={{ display: 'flex', alignItems: 'center', height: 74, backgroundColor: `rgba(61,255,176,${0.07 * c})`, boxShadow: c ? `inset 7px 0 0 ${MINT}` : undefined }}><span style={{ width: 88, paddingRight: 26, textAlign: 'right', color: '#4d5a72', boxSizing: 'border-box' }}>{i + 1}</span><Code>{l}</Code></div>;
            })}
          </div>
          <div style={{ ...row, height: 92, padding: '0 34px', borderTop: '2px solid rgba(255,255,255,.08)', fontSize: 33 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 18, color: ok > 0.5 ? MINT : DIM, fontWeight: 700 }}><Check k={ok} size={48} />No problems</span><span style={{ color: DIM }}>0 errors</span>
          </div>
        </Panel>
        <Tag color={MINT} style={{ left: 380, top: 300, fontSize: 62, transform: `scale(${mix(2, 1, ok)}) rotate(-4deg)`, opacity: ok }}>كودك سليم</Tag>
      </Stage>
    </AbsoluteFill>
  );
};

const DEPS: [string, string][] = [['express', '4.21.2'], ['react', '19.1.0'], ['lodash', '4.17.20'], ['zod', '3.25.0'], ['dotenv', '16.4.7']];
// 3: السبب إصدار المكتبة
export const Version = () => {
  const t = useT();
  const k = enter(t, 5.02, 0.5), pick = enter(t, 5.4, 0.35), zoom = move(t, 5.75, 0.75), old = enter(t, 6.5, 0.4), cve = enter(t, 7.49, 0.35), out = leave(t, 8.0, 0.15);
  const year = Math.round(mix(2020, 2026, move(t, 6.6, 0.85)));
  return (
    <AbsoluteFill>
      <Backdrop tint={pick > 0.5 ? RED : MINT} level={0.16 + 0.1 * hit(t, 7.5, 0.3)} />
      <Stage rx={mix(-30, 3, k)} ry={mix(10, -4, linear(t, 5, 3.1))} y={(1 - k) * -400 + zoom * -10} s={1 + 0.06 * zoom + out * 0.8} o={k * (1 - out)}>
        <Panel title="package.json" style={{ left: 60, top: 200, width: 960 }} glow={pick ? `${RED}33` : undefined}>
          <div style={{ padding: '20px 0 26px', fontSize: 42 }}>
            <div style={{ padding: '0 44px', height: 78, lineHeight: '78px', color: '#c79bff' }}>"dependencies": {'{'}</div>
            {DEPS.map(([n, v], i) => {
              const bad = i === 2;
              return <div key={n} style={{ display: 'flex', alignItems: 'center', height: bad ? mix(78, 124, zoom) : 78, padding: '0 44px 0 84px', whiteSpace: 'pre', fontSize: bad ? mix(42, 54, zoom) : 42, opacity: bad ? 1 : 1 - 0.65 * pick, fontWeight: bad && pick ? 700 : 400, backgroundColor: bad ? `rgba(255,66,87,${0.3 * pick})` : undefined, boxShadow: bad && pick ? `inset 10px 0 0 ${RED}` : undefined }}><span>"{n}": </span><span style={{ color: bad && pick > 0.5 ? '#ff9aa6' : '#ffd28a' }}>"{v}"</span></div>;
            })}
            <div style={{ padding: '0 44px', height: 60, lineHeight: '60px' }}>{'}'}</div>
          </div>
        </Panel>
        <div style={{ position: 'absolute', left: 60, top: 905, width: 960, boxSizing: 'border-box', padding: '30px 44px', borderRadius: 30, opacity: old, transform: `translateY(${(1 - old) * 90}px)`, backgroundColor: '#0b0f18', boxShadow: `0 0 0 2px rgba(255,255,255,.1), 0 40px 80px rgba(0,0,0,.7)` }}>
          <div style={{ ...row, fontFamily: mono, fontWeight: 700 }}><span style={{ fontSize: 108, lineHeight: 1, color: year > 2022 ? RED : INK }}>{year}</span>
            <div style={{ textAlign: 'right', opacity: cve, transform: `scale(${mix(1.8, 1, cve)})` }}><Severity level="HIGH" /><div style={{ marginTop: 16, fontSize: 42, color: 'white' }}>CVE-2021-23337</div></div></div>
          <div style={{ marginTop: 26, height: 12, borderRadius: 9, backgroundColor: '#1c2434' }}><div style={{ height: 12, borderRadius: 9, width: `${move(t, 6.6, 0.85) * 100}%`, backgroundImage: `linear-gradient(90deg, ${AMBER}, ${RED})`, boxShadow: `0 0 30px ${RED}` }} /></div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

// 4: الشعار ثم مفتوح المصدر
export const Reveal = () => {
  const t = useT();
  const k = enter(t, 11.15, 0.45), out = leave(t, 12.2, 0.14);
  const cmd = 'trivy image my-app:latest';
  const shown = Math.round(linear(t, 11.3, 0.45) * cmd.length);
  const shake = hit(t, 10.05, 0.12);
  return (
    <AbsoluteFill style={{ backgroundColor: BG, transform: `scale(${1 + 0.06 * shake})` }}>
      <Plate src="trivy" from={8.15} to={11.2} />
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 60%, rgba(0,0,0,.86) 70%, rgba(0,0,0,.6))' }} />
      {t > 11.13 ? (
        <AbsoluteFill style={{ opacity: k }}>
          <Backdrop level={0.2} />
          <Stage rx={mix(30, 4, k)} ry={mix(-9, 3, linear(t, 11.1, 1.3))} y={(1 - k) * 300} s={1 + 0.04 * linear(t, 11.1, 1.3) + out * 0.8} o={1 - out}>
            <div style={{ position: 'absolute', top: 240, width: 1080, textAlign: 'center', fontFamily: mono, fontWeight: 700, color: 'white', fontSize: 108, letterSpacing: -2, textShadow: `0 0 80px ${MINT}99` }}>Open Source</div>
            <div style={{ position: 'absolute', top: 392, width: 1080, textAlign: 'center', fontFamily: mono, fontSize: 38, color: MINT }}>Apache 2.0</div>
            <Panel title="terminal" style={{ left: 60, top: 520, width: 960, height: 500 }} glow={`${MINT}22`}>
              <div style={{ padding: '36px 40px', fontSize: 42, lineHeight: 1.7 }}>
                <div><span style={{ color: MINT, fontWeight: 700 }}>$ </span>{cmd.slice(0, shown)}<span style={{ display: 'inline-block', width: 22, height: 46, verticalAlign: -8, backgroundColor: MINT, opacity: Math.floor(t * 5) % 2 ? 1 : 0.2 }} /></div>
                {['Scanning vulnerabilities…', 'Scanning misconfig…', 'Scanning secrets…'].map((s, i) => <div key={s} style={{ fontSize: 35, color: DIM, opacity: linear(t, 11.78 + i * 0.1, 0.1) }}>{s}</div>)}
              </div>
            </Panel>
          </Stage>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ mixBlendMode: 'screen', background: `radial-gradient(circle 900px at 50% 45%, white, ${MINT} 25%, transparent)`, opacity: 0.45 * hit(t, 10.05, 0.08) }} />
    </AbsoluteFill>
  );
};

const DOCKER = ['FROM node:22-alpine', 'WORKDIR /app', 'COPY . .', 'USER root', 'CMD ["node", "app.js"]'];
const SECRET = ["const db = connect(HOST)", "const key = 'AKIA••••••••'", 'app.use(auth)', 'app.listen(3000)'];
const Scan = ({ title, lines, bad, note, at }: { title: string; lines: string[]; bad: number; note: string; at: number }) => {
  const t = useT();
  const k = enter(t, at, 0.4), s = linear(t, at + 0.15, 0.6), found = enter(t, at + 0.15 + 0.6 * ((bad + 1) / lines.length), 0.25);
  return (
    <Stage rx={mix(30, 4, k)} ry={mix(-11, 5, linear(t, at, 1.3))} y={(1 - k) * 420} s={1 + 0.05 * linear(t, at, 1.3)} o={k}>
      <Panel title={title} style={{ left: 60, top: 350, width: 960 }} glow={found ? `${RED}44` : `${MINT}22`}>
        <div style={{ position: 'relative', padding: '28px 0', fontSize: 42 }}>
          {lines.map((l, i) => <div key={l} style={{ display: 'flex', alignItems: 'center', height: 92, padding: '0 46px', backgroundColor: i === bad ? `rgba(255,66,87,${0.3 * found})` : undefined, boxShadow: i === bad && found ? `inset 10px 0 0 ${RED}` : undefined }}><Code>{l}</Code></div>)}
          {s > 0 && s < 1 ? <div style={{ position: 'absolute', left: 0, right: 0, top: `${s * 100}%`, marginTop: -120, height: 120, background: `linear-gradient(transparent, ${MINT}44)`, borderBottom: `6px solid ${MINT}`, boxShadow: `0 10px 50px ${MINT}88` }} /> : null}
        </div>
      </Panel>
      <div style={{ position: 'absolute', right: 90, top: 290, opacity: found, transform: `scale(${mix(1.9, 1, found)}) rotate(3deg)`, padding: '16px 34px', borderRadius: 22, backgroundColor: RED, color: 'white', fontFamily: mono, fontWeight: 700, fontSize: 42, boxShadow: `0 16px 70px ${RED}99` }}>{note}</div>
    </Stage>
  );
};

// 5: الحاويات، الإعدادات، الكود
export const Scans = () => {
  const t = useT();
  const image = enter(t, 13.07, 0.22);
  const tabs = [['Containers', 12.3], ['Config', 13.46], ['Code', 14.45]] as const;
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {t < 13.46 ? (
        <>
          <Plate src="containers" from={12.34} to={13.6} />
          <div style={{ position: 'absolute', right: 110, top: 430, opacity: image, transform: `scale(${mix(1.9, 1, image)}) rotate(3deg)`, padding: '16px 34px', borderRadius: 22, backgroundColor: RED, color: 'white', fontFamily: mono, fontWeight: 700, fontSize: 46, boxShadow: `0 16px 70px ${RED}99` }}>CRITICAL</div>
        </>
      ) : <><Backdrop level={0.17} />{t < 14.45 ? <Scan title="Dockerfile" lines={DOCKER} bad={3} note="runs as root" at={13.46} /> : <Scan title="server.js" lines={SECRET} bad={1} note="leaked key" at={14.45} />}</>}
      <div style={{ position: 'absolute', top: 165, left: 70, width: 870, display: 'flex', gap: 18 }}>
        {tabs.map(([name, at], i) => {
          const on = enter(t, at, 0.3), now = t >= at && (i === 2 || t < tabs[i + 1][1]);
          return <div key={name} style={{ flex: 1, padding: '15px 0', textAlign: 'center', borderRadius: 18, fontFamily: mono, fontWeight: 700, fontSize: 31, color: now ? BG : on ? MINT : DIM, backgroundColor: now ? MINT : 'rgba(8,12,18,.85)', boxShadow: `0 0 0 2px ${on ? MINT : 'rgba(255,255,255,.15)'}${now ? `, 0 0 50px ${MINT}77` : ''}` }}>{name}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const Link = ({ a, b, k, pulse }: { a: [string, string]; b: [string, string]; k: number; pulse: number }) => {
  const t = useT();
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <path d="M290 420 L790 420" pathLength={1} stroke={MINT} strokeWidth={9} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: `drop-shadow(0 0 16px ${MINT})` }} />
        {pulse ? [0, 0.5].map((q) => <path key={q} d="M290 420 L790 420" pathLength={1} stroke="white" strokeWidth={16} strokeLinecap="round" strokeDasharray="0.06 0.94" strokeDashoffset={-((t * 1.3 + q) % 1)} opacity={pulse} />) : null}
      </svg>
      {[a, b].map(([n, c], i) => (
        <div key={n} style={{ position: 'absolute', left: i ? 600 : 60, top: 330, width: 420, height: 180, borderRadius: 38, display: 'grid', placeItems: 'center', fontFamily: mono, fontWeight: 700, fontSize: n.length > 8 ? 47 : 68, color: c, backgroundImage: 'linear-gradient(160deg, #172030, #080c14)', transform: `translateX(${(1 - k) * (i ? 160 : -160)}px) scale(${1 + 0.06 * (k > 0.98 ? hit(pulse, 0, 0.3) : 0)})`, boxShadow: `0 0 0 4px ${k > 0.9 ? MINT : 'rgba(255,255,255,.18)'}, 0 30px 70px rgba(0,0,0,.7), 0 0 ${70 * k}px ${MINT}44` }}>{n}</div>
      ))}
    </>
  );
};

const YAML: [string, boolean][] = [['on: [push]', false], ['steps:', false], ['- uses: aquasecurity/trivy-action', true], ['    @<commit-sha>', true], ['  with:', false], ['    severity: HIGH,CRITICAL', false], ['    exit-code: 1', false]];
// 6: ‏Trivy مع GitHub Actions
export const Actions = () => {
  const t = useT();
  const inn = enter(t, 15.78, 0.45), link = move(t, 16.25, 0.5), panel = enter(t, 16.65, 0.5), out = leave(t, 18.22, 0.15);
  return (
    <AbsoluteFill>
      <Backdrop level={0.17} />
      <Stage ry={mix(-7, 6, linear(t, 15.7, 2.7))} s={mix(0.9, 1.03, linear(t, 15.7, 2.7)) + out * 0.8} o={inn * (1 - out)}>
        <Link a={['Trivy', MINT]} b={['GitHub Actions', INK]} k={link} pulse={enter(t, 16.8, 0.3)} />
        <Panel title=".github/workflows/scan.yml" style={{ left: 60, top: 580, width: 960, transform: `translateY(${(1 - panel) * 300}px)`, opacity: panel }} glow={`${MINT}22`}>
          <div style={{ padding: '20px 0 26px', fontSize: 38 }}>
            {YAML.map(([l, hot], i) => <div key={l} style={{ height: 72, lineHeight: '72px', padding: '0 42px', whiteSpace: 'pre', color: hot ? MINT : INK, fontWeight: hot ? 700 : 400, opacity: linear(t, 16.75 + i * 0.09, 0.12), backgroundColor: hot ? `rgba(61,255,176,${0.11 * enter(t, 17.45, 0.3)})` : undefined }}>{l}</div>)}
          </div>
        </Panel>
      </Stage>
    </AbsoluteFill>
  );
};

const FOUND: [string, string, string, 'CRITICAL' | 'HIGH' | 'MEDIUM'][] = [['minimist', '1.2.5', 'CVE-2021-44906', 'CRITICAL'], ['lodash', '4.17.20', 'CVE-2021-23337', 'HIGH'], ['axios', '0.21.0', 'CVE-2020-28168', 'MEDIUM']];
// 7: فحص إصدارات المكتبات
export const Versions = () => {
  const t = useT();
  const k = enter(t, 18.2, 0.5), out = leave(t, 20.35, 0.15), s = linear(t, 18.75, 1.1);
  return (
    <AbsoluteFill>
      <Backdrop tint={s > 0.3 ? RED : MINT} level={0.17} />
      <Stage rx={mix(34, 4, k)} ry={mix(-9, 5, linear(t, 18.2, 2.3))} y={(1 - k) * 420} s={1 + 0.05 * linear(t, 18.2, 2.3) + out * 0.8} o={k * (1 - out)}>
        <Panel title="trivy · package-lock.json" style={{ left: 60, top: 270, width: 960 }} glow={`${RED}33`}>
          <div style={{ position: 'relative', padding: '18px 34px 34px' }}>
            {FOUND.map(([n, v, c, l], i) => {
              const on = enter(t, 18.75 + 1.1 * ((i + 0.75) / 3), 0.3);
              return (
                <div key={n} style={{ marginTop: 18, padding: '28px 32px', borderRadius: 22, backgroundColor: `rgba(255,66,87,${0.03 + 0.15 * on})`, boxShadow: on ? `inset 8px 0 0 ${RED}` : 'inset 0 0 0 2px rgba(255,255,255,.07)' }}>
                  <div style={{ ...row, fontSize: 48, fontWeight: 700 }}><span>{n}</span><span style={{ color: on > 0.5 ? '#ff9aa6' : DIM }}>{v}</span></div>
                  <div style={{ ...row, marginTop: 16, fontSize: 33, color: '#aeb9cd', opacity: mix(0.12, 1, on) }}><span>{c}</span><Severity level={l} /></div>
                </div>
              );
            })}
            {s > 0 && s < 1 ? <div style={{ position: 'absolute', left: 0, right: 0, top: `${s * 100}%`, marginTop: -130, height: 130, background: `linear-gradient(transparent, ${MINT}44)`, borderBottom: `6px solid ${MINT}`, boxShadow: `0 10px 50px ${MINT}88` }} /> : null}
          </div>
        </Panel>
      </Stage>
    </AbsoluteFill>
  );
};

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
// 8: ‏Sentry وتنبيهات كل يوم
export const Alerts = () => {
  const t = useT();
  const inn = enter(t, 20.4, 0.45), link = move(t, 21.1, 0.55), out = leave(t, 24.98, 0.15);
  const day = Math.min(4, Math.floor(linear(t, 24.36, 0.62) * 5));
  // نبض المراقبة يمشي لين يوصل التنبيه
  const beat = (x: number) => { const q = (x % 240) / 240; return 160 - 115 * Math.exp(-(((q - 0.5) / 0.035) ** 2)) + 70 * Math.exp(-(((q - 0.6) / 0.04) ** 2)) - 12 * Math.sin(x / 31); };
  const tipX = linear(t, 21.4, 1.75) * 900;
  const wave = `M${Array.from({ length: Math.floor(tipX / 6) + 1 }, (_, i) => `${i * 6} ${beat(i * 6).toFixed(1)}`).join(' L')}`;
  const list = [[23.22, 'lodash', 'HIGH'], [23.82, 'minimist', 'CRITICAL'], [24.36, 'axios', 'MEDIUM']] as const;
  return (
    <AbsoluteFill>
      <Backdrop tint={t > 23.2 ? RED : '#9d7bff'} level={0.17 + 0.15 * list.reduce((a, [at]) => a + hit(t, at, 0.15), 0)} />
      <Stage ry={mix(-7, 6, linear(t, 20.4, 4.6))} s={mix(0.92, 1.03, linear(t, 20.4, 4.6)) + out * 0.8} o={inn * (1 - out)}>
        <Link a={['Trivy', MINT]} b={['Sentry', '#b58bff']} k={link} pulse={enter(t, 21.88, 0.3)} />
        {t > 21.3 && t < 23.6 ? (
          <Panel title="my-app · live" style={{ left: 60, top: 590, width: 960, height: 420, opacity: enter(t, 21.35, 0.4) * (1 - leave(t, 23.15, 0.2)), transform: `translateY(${(1 - enter(t, 21.35, 0.4)) * 220}px)` }} glow="#9d7bff33">
            <svg width={960} height={340} style={{ position: 'absolute', top: 78 }}>
              {[70, 150, 230].map((y) => <path key={y} d={`M0 ${y} H960`} stroke="rgba(255,255,255,.07)" strokeWidth={2} />)}
              <path d={wave} fill="none" stroke="#b58bff" strokeWidth={7} strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 14px #9d7bff)' }} />
              <circle cx={tipX} cy={beat(tipX)} r={13} fill="white" style={{ filter: 'drop-shadow(0 0 18px #b58bff)' }} />
            </svg>
          </Panel>
        ) : null}
        {list.map(([at, n, l], i) => {
          const k = enter(t, at, 0.5), push = list.slice(i + 1).reduce((a, [b]) => a + enter(t, b, 0.5), 0);
          return k > 0 ? (
            <div key={n} style={{ position: 'absolute', left: 60, top: 590 + push * 166, width: 960, height: 146, boxSizing: 'border-box', padding: '0 34px', borderRadius: 32, opacity: k * (1 - 0.18 * push), transform: `translateY(${(1 - k) * -120}px) scale(${mix(0.85, 1, k)})`, display: 'flex', alignItems: 'center', gap: 28, backgroundColor: '#101622', boxShadow: `0 0 0 2px rgba(255,255,255,.12), 0 30px 60px rgba(0,0,0,.6), 0 0 ${80 * hit(t, at, 0.5)}px ${RED}`, fontFamily: mono }}>
              <div style={{ width: 84, height: 84, flex: 'none', borderRadius: 24, display: 'grid', placeItems: 'center', backgroundColor: RED, color: 'white', fontSize: 56, fontWeight: 700 }}>!</div>
              <div style={{ flex: 1 }}><div style={{ fontSize: 43, fontWeight: 700, color: 'white' }}>{n}</div><div style={{ fontSize: 28, color: DIM }}>New vulnerability</div></div><Severity level={l} />
            </div>
          ) : null;
        })}
        <div style={{ position: 'absolute', left: 60, top: 1110, width: 960, display: 'flex', direction: 'rtl', gap: 14, opacity: enter(t, 24.3, 0.25) }}>
          {DAYS.map((d, i) => <div key={d} style={{ flex: 1, height: 82, display: 'grid', placeItems: 'center', borderRadius: 22, fontFamily: arabic, fontWeight: 900, fontSize: 34, color: i <= day ? BG : DIM, backgroundColor: i <= day ? MINT : '#101622', boxShadow: i === day ? `0 0 50px ${MINT}88` : undefined }}>{d}</div>)}
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

// 9: تفاصيل التنبيه
export const Detail = () => {
  const t = useT();
  const k = enter(t, 25.05, 0.5), out = leave(t, 27.45, 0.15);
  const info: [string, string, number][] = [['Package', 'lodash', 25.2], ['Installed', '4.17.20', 25.62], ['Vulnerability', 'CVE-2021-23337', 26.21], ['Type', 'Command Injection', 26.83]];
  return (
    <AbsoluteFill>
      <Backdrop tint={RED} level={0.2} />
      <Stage rx={mix(-30, 4, k)} ry={mix(9, -5, linear(t, 25, 2.6))} s={mix(0.75, 1, k) + 0.04 * linear(t, 25, 2.6) + out * 0.8} o={k * (1 - out)}>
        <Panel title="Alert" style={{ left: 60, top: 290, width: 960 }} glow={`${RED}55`}>
          <div style={{ padding: '34px 46px 46px' }}>
            <div style={{ ...row, marginBottom: 18 }}><span style={{ fontSize: 50, fontWeight: 700 }}>New vulnerability</span><Severity level="HIGH" /></div>
            {info.map(([a, b, at]) => {
              const s = enter(t, at, 0.35);
              return <div key={a} style={{ ...row, height: 132, borderTop: '2px solid rgba(255,255,255,.08)', opacity: mix(0.1, 1, s), transform: `translateX(${(1 - s) * 50}px)` }}><span style={{ fontSize: 33, color: DIM }}>{a}</span><span style={{ fontSize: 46, fontWeight: 700, color: a === 'Vulnerability' || a === 'Installed' ? '#ff8a97' : 'white', textShadow: `0 0 ${50 * hit(t, at, 0.4)}px ${RED}` }}>{b}</span></div>;
            })}
          </div>
        </Panel>
      </Stage>
    </AbsoluteFill>
  );
};

const FixWorld = () => {
  const t = useT();
  const k = enter(t, 27.5, 0.5), sug = enter(t, 29.02, 0.4), roll = move(t, 29.78, 0.45), done = enter(t, 30.3, 0.4);
  const gone = leave(t, 30.75, 0.35);
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {t < 29.0 ? <Freeze frame={0}><Plate src="heal" from={0} to={1} filter="brightness(.4) blur(5px)" /></Freeze> : <Plate src="heal" from={29.0} to={31.3} filter={`brightness(${mix(0.4, 1, done)}) blur(${mix(5, 0, done)}px)`} />}
      <Stage rx={mix(34, 4, k)} ry={mix(-8, 5, linear(t, 27.5, 3.5))} y={(1 - k) * 420} s={1 + 0.04 * linear(t, 27.5, 3.5) + gone * 0.9} o={k * (1 - gone)}>
        <Panel style={{ left: 60, top: 420, width: 960 }} glow={done ? `${MINT}66` : `${RED}44`}>
          <div style={{ padding: '46px 50px 50px' }}>
            <div style={{ ...row, fontSize: 60, fontWeight: 700 }}><span>lodash</span><Check k={done} size={88} /></div>
            <div style={{ ...row, marginTop: 40, fontSize: 36, color: DIM }}><span>Installed</span><span style={{ position: 'relative', fontSize: 62, fontWeight: 700, color: RED }}>4.17.20<span style={{ position: 'absolute', left: -8, top: '52%', height: 7, width: `calc(${roll * 100}% + ${roll * 16}px)`, backgroundColor: RED }} /></span></div>
            <div style={{ ...row, marginTop: 26, padding: '28px 34px', borderRadius: 26, opacity: mix(0.15, 1, sug), transform: `scale(${1 + 0.07 * hit(t, 29.78, 0.16)})`, backgroundColor: `rgba(61,255,176,${0.05 + 0.1 * sug})`, boxShadow: `0 0 0 4px ${sug ? MINT : 'rgba(255,255,255,.1)'}, 0 0 ${90 * done}px ${MINT}55`, fontSize: 36, color: MINT }}>
              <span>Fixed in</span>
              <span style={{ display: 'flex', fontSize: 78, fontWeight: 700, color: 'white' }}>4.17.<span style={{ height: 104, overflow: 'hidden', display: 'block', lineHeight: '104px' }}><span style={{ display: 'block', transform: `translateY(${-104 * roll}px)` }}><span style={{ display: 'block', color: DIM }}>20</span><span style={{ display: 'block', color: MINT }}>21</span></span></span></span>
            </div>
          </div>
        </Panel>
      </Stage>
    </AbsoluteFill>
  );
};

// 10: الحل، ثم نطلع من العدسة ونرجع لك
export const Fix = () => {
  const t = useT();
  const CAM = 929 / 30;
  const p = 1 - Math.pow(linear(t, CAM, 0.42), 0.75);
  return (
    <AbsoluteFill>
      {t < CAM ? <FixWorld /> : <Lens cam="cam-out" at={CAM} scan={1 - move(t, 31.28, 0.3)} p={p} x={500} y={818} base={1.14 - 0.03 * linear(t, CAM, 1.6)} world={<FixWorld />} />}
      <AbsoluteFill style={{ backgroundColor: 'black', opacity: leave(t, 32.15, 0.4) }} />
    </AbsoluteFill>
  );
};
