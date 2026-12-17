import { AbsoluteFill, Loop, OffthreadVideo, staticFile } from 'remotion';
import { BG, Backdrop, Check, Code, Cursor, DIM, MINT, Panel, RED, Tag, arabic, enter, hit, leave, linear, mix, mono, move, useT } from './kit';

const Core = ({ size, x, y, opacity = 1 }: { size: number; x: number; y: number; opacity?: number }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, mixBlendMode: 'screen', opacity, maskImage: 'radial-gradient(closest-side, black 78%, transparent)' }}>
    <Loop durationInFrames={130}><OffthreadVideo muted src={staticFile('agent/idle.mp4')} style={{ width: '100%', height: '100%' }} /></Loop>
  </div>
);

const TOOLS = [
  { name: 'Sentry', sub: 'errors', x: 235, y: 330, c: '#b58bff' }, { name: 'GitHub', sub: 'code', x: 845, y: 330, c: '#e9eef7' },
  { name: 'Server', sub: 'logs', x: 235, y: 1135, c: '#5cb8ff' }, { name: 'Access', sub: 'paths', x: 845, y: 1135, c: '#ff9b5c' },
];

// 6: الوكيل داخل n8n ومربوط بـ MCP
export const Hub = () => {
  const t = useT();
  const frame = move(t, 21.6, 0.65), link = move(t, 22.75, 0.6), mcp = enter(t, 23.27, 0.35);
  const push = mix(0.94, 1.05, linear(t, 20.7, 4.3)), out = leave(t, 24.75, 0.25);
  return (
    <AbsoluteFill>
      <Backdrop level={0.15} />
      {/* خارج المجموعة ثلاثية الأبعاد، وإلا ما يندمج مع الخلفية */}
      <Core size={760 * enter(t, 20.7, 0.6) * (push + out * 0.9)} x={540} y={735} opacity={1 - out} />
      <AbsoluteFill style={{ perspective: 1800, opacity: 1 - out }}>
        <AbsoluteFill style={{ transform: `rotateY(${mix(-9, 7, linear(t, 20.7, 4.3))}deg) rotateX(5deg) scale(${push + out * 0.9})`, transformOrigin: '50% 730px' }}>
          <svg width={1080} height={1920} style={{ position: 'absolute' }}>
            <rect x={60} y={185} width={960} height={1095} rx={54} fill="rgba(61,255,176,.025)" stroke={MINT} strokeOpacity={0.75} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - frame} />
            {TOOLS.map((o, i) => {
              const d = `M${o.x} ${o.y} C${o.x} ${mix(o.y, 735, 0.75)} ${mix(o.x, 540, 0.45)} 735 540 735`;
              return (
                <g key={o.name}>
                  <path d={d} pathLength={1} fill="none" stroke={MINT} strokeWidth={7} strokeDasharray={1} strokeDashoffset={1 - link} style={{ filter: `drop-shadow(0 0 14px ${MINT})` }} />
                  {mcp > 0 ? [0, 0.5].map((q) => <path key={q} d={d} pathLength={1} fill="none" stroke="white" strokeWidth={12} strokeLinecap="round" strokeDasharray="0.05 0.95" strokeDashoffset={-((t * 0.95 + q + i * 0.13) % 1)} opacity={mcp} />) : null}
                </g>
              );
            })}
          </svg>
          <div style={{ position: 'absolute', left: 540, top: 152, transform: `translateX(-50%) scale(${enter(t, 21.97, 0.35)})`, padding: '8px 46px 12px', borderRadius: 24, backgroundColor: MINT, color: BG, fontFamily: mono, fontWeight: 700, fontSize: 56 }}>n8n</div>
          {TOOLS.map((o, i) => {
            const k = enter(t, 22.5 + i * 0.07, 0.5);
            return (
              <div key={o.name} style={{ position: 'absolute', left: o.x - 145, top: o.y - 68, width: 290, height: 136, boxSizing: 'border-box', paddingTop: 22, textAlign: 'center', borderRadius: 30, opacity: k, transform: `scale(${mix(0.6, 1, k) + 0.07 * hit(t, 23.3 + i * 0.05, 0.12)})`, backgroundImage: 'linear-gradient(160deg, #1d2637, #0d121c)', boxShadow: `0 0 0 3px ${mcp > 0.5 ? MINT : 'rgba(255,255,255,.16)'}, 0 30px 60px rgba(0,0,0,.6)`, fontFamily: mono }}>
                <div style={{ fontSize: 44, fontWeight: 700, color: o.c }}>{o.name}</div><div style={{ fontSize: 28, color: DIM }}>{o.sub}</div>
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 540, top: 1030, transform: `translateX(-50%) scale(${mix(1.9, 1, mcp)})`, opacity: mcp, fontFamily: mono, fontWeight: 700, fontSize: 120, letterSpacing: 8, color: 'white', textShadow: `0 0 70px ${MINT}, 0 8px 30px black` }}>MCP</div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SPECIAL: Record<number, [string, number]> = { 22: ["GET /users?id=1' OR '1'='1", 0], 25: ['GET /../../etc/passwd', 1], 28: ['POST /login  x412 failed', 2] };
const PLAIN = ['GET /api/health 200', 'GET /assets/app.js 200', 'POST /api/events 202', 'GET /api/me 200', 'GET /dashboard 200'];
const LOGS = Array.from({ length: 44 }, (_, i) => ({ time: `09:41:${String(i + 10).padStart(2, '0')}`, text: SPECIAL[i]?.[0] ?? PLAIN[i % 5], threat: SPECIAL[i]?.[1] ?? -1 }));
const THREATS = [['SQL Injection', 'CWE-89'], ['Path Traversal', 'CWE-22'], ['Brute Force', 'CWE-307']];

// 7: قراءة السجلات وربطها بالثغرات
export const Logs = () => {
  const t = useT();
  const LH = 66, END = 20, scroll = mix(0, END, move(t, 25.0, 1.25)) * LH;
  const scan = linear(t, 25.3, 0.95), away = leave(t, 28.2, 0.25);
  return (
    <AbsoluteFill>
      <Backdrop tint={t > 26.2 ? RED : MINT} level={0.15} />
      <AbsoluteFill style={{ perspective: 1600, opacity: 1 - away }}>
        <AbsoluteFill style={{ transform: `translateY(${(1 - enter(t, 24.99, 0.5)) * 300 - away * 200}px) rotateY(${mix(11, -5, linear(t, 24.99, 3.45))}deg) rotateX(4deg) scale(${1 + 0.04 * linear(t, 24.99, 3.45)})`, transformOrigin: '50% 600px' }}>
          <svg width={1080} height={1920} style={{ position: 'absolute' }}>
            {THREATS.map((_, i) => {
              const y = 190 + 78 + 12 + (22 + i * 3 - END + 0.5) * LH, x = [225, 540, 855][i];
              return <path key={i} d={`M1010 ${y} C${1100 - i * 12} ${y} ${1090 - i * 12} 1015 ${mix(x, 1000, 0.5)} 1020 S${x} 1030 ${x} 1072`} pathLength={1} fill="none" stroke={RED} strokeWidth={6} strokeDasharray={1} strokeDashoffset={1 - move(t, 26.35 + i * 0.28, 0.45)} style={{ filter: `drop-shadow(0 0 12px ${RED})` }} />;
            })}
          </svg>
          <Panel title="server.log" style={{ left: 60, top: 190, width: 960, height: 780 }} glow={`${MINT}22`}>
            <div style={{ position: 'absolute', top: 78, bottom: 0, left: 0, right: 0, overflow: 'hidden' }}>
              <div style={{ transform: `translateY(${12 - scroll}px)` }}>
                {LOGS.map((l, i) => {
                  const on = l.threat >= 0 ? enter(t, 26.05 + l.threat * 0.12, 0.25) : 0;
                  return <div key={i} style={{ height: LH, lineHeight: `${LH}px`, padding: '0 34px', fontSize: 35, whiteSpace: 'pre', opacity: l.threat < 0 ? 1 - 0.6 * enter(t, 26.05, 0.4) : 1, color: on > 0.3 ? 'white' : '#a9b5ca', backgroundColor: `rgba(255,66,87,${0.36 * on})`, boxShadow: on ? `inset 9px 0 0 ${RED}` : undefined }}><span style={{ color: '#7886a0' }}>{l.time}  </span>{l.text}</div>;
                })}
              </div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: scan * 830 - 130, height: 130, opacity: scan > 0 && scan < 1 ? 1 : 0, background: `linear-gradient(transparent, ${MINT}44)`, borderBottom: `5px solid ${MINT}`, boxShadow: `0 12px 50px ${MINT}66` }} />
            </div>
          </Panel>
          {THREATS.map(([name, cwe], i) => {
            const k = enter(t, 26.75 + i * 0.28, 0.4);
            return <div key={name} style={{ position: 'absolute', left: [225, 540, 855][i] - 148, top: 1072, width: 296, height: 168, boxSizing: 'border-box', paddingTop: 30, textAlign: 'center', borderRadius: 28, opacity: k, transform: `scale(${mix(0.5, 1, k)})`, backgroundColor: '#2a0d15', boxShadow: `0 0 0 4px ${RED}, 0 0 70px ${RED}55`, fontFamily: mono }}><div style={{ fontSize: 31, fontWeight: 700, color: 'white' }}>{name}</div><div style={{ marginTop: 12, fontSize: 38, fontWeight: 700, color: RED }}>{cwe}</div></div>;
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

type Line = [' ' | '+' | '-', string];
const CodeLines = ({ lines, marks, size = 34, only }: { lines: Line[]; marks: number; size?: number; only?: number }) => (
  <div style={{ padding: '22px 0', fontSize: size }}>
    {lines.map(([sign, code], i) => {
      const c = sign === '+' ? MINT : sign === '-' ? RED : 'transparent';
      const k = sign === ' ' ? 0 : marks;
      return (
        <div key={i} style={{ display: 'flex', height: size * 1.95, alignItems: 'center', backgroundColor: k > 0 ? `${c}${Math.round(34 * k).toString(16).padStart(2, '0')}` : undefined, boxShadow: k > 0.2 ? `inset 8px 0 0 ${c}` : undefined, opacity: only !== undefined && only !== i ? 0.4 : 1 }}>
          <span style={{ width: 74, flex: 'none', textAlign: 'right', color: '#4d5a72' }}>{i + 8}</span>
          <span style={{ width: 54, flex: 'none', textAlign: 'center', color: c, fontWeight: 700, opacity: k }}>{sign}</span>
          <Code>{code}</Code>
        </div>
      );
    })}
  </div>
);
const BROKEN: Line[] = [[' ', "import { db } from './db'"], [' ', ''], ['-', 'const KEY = process.env.API_KEY'], ['+', "const KEY = 'sk_live_9fA2…'"], [' ', ''], [' ', 'export async function admin(req) {'], ['-', "  requireRole(req, 'admin')"], [' ', '  return db.users.all()'], [' ', '}']];
const FIXED: Line[] = [['-', "const KEY = 'sk_live_9fA2…'"], ['+', 'const KEY = process.env.API_KEY'], [' ', ''], [' ', 'export async function admin(req) {'], ['+', "  requireRole(req, 'admin')"], [' ', '  return db.users.all()'], [' ', '}']];

// 8: الملف المصاب والـ diff
export const Diff = () => {
  const t = useT();
  const open = enter(t, 28.43, 0.6), infected = enter(t, 29.65, 0.3), diff = enter(t, 30.95, 0.4);
  const a = move(t, 31.6, 0.55), b = move(t, 32.75, 0.5), away = leave(t, 33.6, 0.2);
  return (
    <AbsoluteFill>
      <Backdrop tint={infected > 0.5 ? RED : MINT} level={0.13 + 0.1 * infected} />
      <AbsoluteFill style={{ perspective: 1600, opacity: open * (1 - away) }}>
        <AbsoluteFill style={{ transform: `translateY(${mix(95 * a, -125, b)}px) scale(${mix(0.7, 1, open) * (1 + 0.07 * a)}) rotateX(${mix(40, 3, open)}deg) rotateY(${mix(-9, 6, move(t, 28.6, 5))}deg)`, transformOrigin: '40% 660px' }}>
          <Panel style={{ left: 60, top: 300, width: 960 }} glow={infected ? `${RED}55` : 'transparent'}
            title={<span style={{ color: infected > 0.5 ? RED : DIM }}>config/auth.js{diff > 0.5 ? '  ·  git diff' : infected > 0.5 ? '  ●' : ''}</span>}>
            <CodeLines lines={BROKEN} marks={diff} only={b > 0.5 ? 6 : a > 0.5 ? 3 : undefined} />
          </Panel>
          <Tag color={RED} style={{ left: 190, top: 682, transformOrigin: '0 0', transform: `scale(${enter(t, 31.9, 0.35) * 0.9})`, opacity: 1 - leave(t, 32.75, 0.15) }}>مفتاح مسرّب</Tag>
          <Tag color={RED} style={{ left: 190, top: 880, transformOrigin: '0 0', transform: `scale(${enter(t, 33.0, 0.35) * 0.9})` }}>صلاحية محذوفة</Tag>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PullRequest = ({ t }: { t: number }) => {
  const explain = enter(t, 36.75, 0.45), code = move(t, 37.95, 0.6);
  return (
    <Panel title="Pull Request #248" glow={`${MINT}33`} style={{ left: 60, top: 190, width: 960 }}>
      <div style={{ padding: '34px 44px 38px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 30 }}>
          <span style={{ padding: '8px 26px', borderRadius: 40, backgroundColor: '#1f8a55', color: 'white', fontWeight: 700 }}>Open</span><span style={{ color: DIM }}>agent → main</span>
        </div>
        <div style={{ marginTop: 24, fontSize: 45, lineHeight: 1.35, fontWeight: 700 }}>fix: remove leaked key, restore admin check</div>
        <div style={{ position: 'relative', height: 250, marginTop: 28 }}>
          <div style={{ opacity: 1 - explain }}>
            {['Security scan', 'Unit tests', 'Secrets removed'].map((s, i) => {
              const k = linear(t, 35.35 + i * 0.22, 0.35);
              return <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 80, fontSize: 36, opacity: mix(0.35, 1, k) }}><Check k={k} size={48} />{s}</div>;
            })}
          </div>
          <div dir="rtl" style={{ position: 'absolute', inset: 0, opacity: explain, transform: `translateY(${(1 - explain) * 40}px)`, fontFamily: arabic, fontWeight: 900, fontSize: 43, lineHeight: 1.7 }}>
            <div style={{ color: RED }}>المشكلة</div>
            <div>مفتاح API مكشوف داخل الكود</div>
            <div style={{ opacity: enter(t, 37.2, 0.3) }}>وفحص صلاحية الأدمن محذوف</div>
          </div>
        </div>
      </div>
      <div style={{ height: 500 * code, overflow: 'hidden', borderTop: code ? '2px solid rgba(255,255,255,.09)' : undefined, backgroundColor: '#080b12' }}><CodeLines lines={FIXED} marks={enter(t, 38.5, 0.5)} size={33} /></div>
    </Panel>
  );
};

// 9: طلب الدمج الجاهز
export const PR = () => {
  const t = useT();
  const k = enter(t, 33.75, 0.7), glint = linear(t, 39.0, 0.7);
  return (
    <AbsoluteFill>
      <Backdrop level={0.17} />
      <AbsoluteFill style={{ perspective: 1600 }}>
        <AbsoluteFill style={{ opacity: k, transformOrigin: '50% 700px', transform: `translateY(${(1 - k) * 700 + mix(130, 0, move(t, 37.9, 0.6))}px) rotateX(${(1 - k) * -45 + 3}deg) rotateY(${mix(-8, 6, linear(t, 33.75, 6.2))}deg) scale(${1 + 0.035 * linear(t, 33.75, 6.2)})` }}>
          <PullRequest t={t} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: Math.sin(Math.PI * glint) * 0.35, background: `linear-gradient(105deg, transparent ${glint * 130 - 30}%, ${MINT} ${glint * 130 - 15}%, transparent ${glint * 130}%)`, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

// 10: القرار لك
export const Approve = () => {
  const t = useT();
  const CLICK = 42.25, w = 720, h = 190;
  const back = move(t, 39.93, 0.9), btn = enter(t, 40.6, 0.6), done = enter(t, CLICK, 0.35), you = enter(t, 42.86, 0.5);
  const glide = move(t, 41.0, 1.05), press = t > CLICK - 0.08 && t < CLICK + 0.12 ? 1 : 0;
  const wave = enter(t, CLICK, 1.3), fade = leave(t, 44.45, 0.5), green = done > 0.5;
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Backdrop level={0.1 + 0.22 * done + 0.2 * hit(t, CLICK, 0.3)} />
      <Core size={mix(900, 1250, done)} x={540} y={mix(700, 640, you)} opacity={back * mix(0.4, 0.95, done) * mix(1, 0.6, you)} />
      <AbsoluteFill style={{ perspective: 1600, opacity: 1 - back }}>
        <AbsoluteFill style={{ transformOrigin: '50% 700px', transform: `rotateX(3deg) rotateY(6deg) scale(${mix(1.035, 0.55, back)}) translateY(${back * -200}px)`, filter: back > 0.02 ? `blur(${back * 18}px)` : undefined }}><PullRequest t={39.93} /></AbsoluteFill>
      </AbsoluteFill>
      {done > 0 && wave < 1 ? [0, 0.12].map((d) => {
        const s = 2600 * Math.max(0, wave - d);
        return <div key={d} style={{ position: 'absolute', left: 540 - s / 2, top: 760 - s / 2, width: s, height: s, boxSizing: 'border-box', borderRadius: '50%', border: `${14 * (1 - wave)}px solid ${MINT}`, boxShadow: `0 0 90px ${MINT}`, opacity: 1 - wave }} />;
      }) : null}
      <div style={{ position: 'absolute', left: 540 - w / 2, top: mix(760, 1120, you) - h / 2, width: w, height: h, borderRadius: 60, opacity: btn, transform: `translateY(${(1 - btn) * 140}px) scale(${(1 - 0.07 * press) * (1 + 0.02 * Math.sin(t * 6) * (1 - done)) * mix(1, 0.72, you)})`, display: 'flex', direction: 'rtl', alignItems: 'center', justifyContent: 'center', gap: 28,
        fontFamily: arabic, fontWeight: 900, fontSize: 92, color: green ? BG : 'white', backgroundImage: green ? `linear-gradient(160deg, #9dffd8, ${MINT})` : 'linear-gradient(160deg, #202b3d, #0f1521)', boxShadow: `0 0 0 4px ${MINT}, inset 0 3px 0 rgba(255,255,255,.3), 0 0 ${mix(60, 170, done)}px ${MINT}88, 0 40px 90px rgba(0,0,0,.7)` }}>
        {green ? <>تم الدمج <Check k={done} size={96} color={BG} /></> : 'موافقة؟'}
      </div>
      {t > 40.9 && t < 42.75 ? <div style={{ opacity: 1 - leave(t, 42.5, 0.2) }}><Cursor x={mix(1010, 690, glide)} y={mix(1330, 800, glide) - Math.sin(glide * Math.PI) * 60} press={press} scale={1.7} /></div> : null}
      <div style={{ position: 'absolute', top: 440, width: 1080, textAlign: 'center', direction: 'rtl', fontFamily: arabic, fontWeight: 900, lineHeight: 1.3, color: 'white', opacity: you, transform: `scale(${mix(1.5, 1, you) + 0.02 * (t - 42.86)})`, filter: `blur(${(1 - you) * 14}px)`, textShadow: `0 0 80px ${BG}, 0 10px 50px ${BG}, 0 0 30px ${BG}` }}>
        <div style={{ fontSize: 130 }}>القرار لك</div><div style={{ fontSize: 230, marginTop: 10, color: MINT }}>أنت</div>
      </div>
      <AbsoluteFill style={{ backgroundColor: 'black', opacity: fade }} />
    </AbsoluteFill>
  );
};
