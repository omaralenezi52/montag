import { AbsoluteFill, OffthreadVideo, Sequence, random, staticFile } from 'remotion';
import { BG, Backdrop, Code, Cursor, DIM, INK, MINT, Panel, RED, arabic, enter, hit, leave, linear, mix, mono, move, useT } from './kit';

const FPS = 30;
// تدريج غامق موحد على مشاهد الـ3D
const GRADE: Record<string, string> = { corridor: 'brightness(.66) contrast(1.18) saturate(.88)', graph: 'brightness(.62) contrast(1.2) saturate(.8)', core: 'brightness(.88) contrast(1.08)' };
const Plate = ({ src, from, to }: { src: string; from: number; to: number }) => (
  <Sequence from={Math.round(from * FPS)} durationInFrames={Math.round((to - from) * FPS) + 1}>
    <OffthreadVideo muted src={staticFile(`agent/${src}.mp4`)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: GRADE[src] }} />
  </Sequence>
);

// 1 و 2: ممر السيرفرات ثم موت الشبكة
export const Opening = () => {
  const t = useT();
  const slam = enter(t, 3.2, 0.2);
  const shake = hit(t, 3.3, 0.14);
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 95) * 22 * shake}px, ${Math.cos(t * 81) * 16 * shake}px) scale(${1 + 0.05 * shake})` }}>
      <Plate src="corridor" from={0} to={1.98} />
      <Plate src="graph" from={1.98} to={4.3} />
      {t > 0.7 && t < 1.98 ? (
        <div style={{ position: 'absolute', right: 150, top: 1000, display: 'flex', direction: 'rtl', alignItems: 'center', gap: 26, opacity: 1 - leave(t, 1.75, 0.2) }}>
          <div style={{ width: 12, height: 130 * enter(t, 1.1, 0.35), backgroundColor: RED, boxShadow: `0 0 40px ${RED}` }} />
          <div style={{ fontFamily: arabic, fontSize: 130, fontWeight: 900, color: 'white', lineHeight: 1.4, textShadow: '0 8px 40px black', clipPath: `inset(-20% -20% -20% ${100 - 120 * enter(t, 1.2, 0.45)}%)` }}>عمر</div>
        </div>
      ) : null}
      {t > 3.2 ? (
        <AbsoluteFill style={{ alignItems: 'center', paddingTop: 560 }}>
          <div style={{ fontFamily: arabic, fontWeight: 900, fontSize: 350, lineHeight: 1.2, color: 'white', opacity: slam * (1 - leave(t, 4.1, 0.2)), transform: `scale(${mix(2.6, 1, slam) + (t - 3.2) * 0.04})`, filter: `blur(${(1 - slam) * 16}px)`, textShadow: `0 0 90px ${RED}, 0 20px 60px rgba(0,0,0,.8)` }}>ماتت</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const NAMES = ['Webhook', 'HTTP Request', 'IF', 'Code', 'Merge', 'Switch', 'Set', 'Wait', 'Cron', 'Sheets', 'Email', 'Filter', 'Loop', 'Parse JSON', 'Retry', 'Router'];
const COLORS = ['#ff8a3d', '#49a7ff', '#b07cff', '#ff5d8f', '#3fd2c7'];
const NODES = Array.from({ length: 46 }, (_, i) => {
  if (i === 0) return { x: -235, y: -150 };
  if (i === 1) return { x: 225, y: 170 };
  const a = i * 2.39996, r = 215 * Math.sqrt(i + 0.6);
  return { x: Math.cos(a) * r * 1.12 + (random(`nx${i}`) - 0.5) * 80, y: Math.sin(a) * r * 1.2 + (random(`ny${i}`) - 0.5) * 70 };
});
const born = (i: number) => (i === 0 ? 4.35 : i === 1 ? 4.7 : 5.5 + 3.6 * Math.pow((i - 2) / 43, 0.62));
const EDGES = NODES.flatMap((_, i) => (i < 2 ? [] : [[i, Math.max(0, i - 1 - Math.floor(random(`e${i}`) * 3))], [i, Math.floor(random(`f${i}`) * i)]]));
const NW = 320, NH = 130;

// 3: التشابك اليدوي
export const Tangle = () => {
  const t = useT();
  const zoom = mix(1.12, 0.4, move(t, 5.5, 3.7));
  const gone = leave(t, 9.75, 0.52);
  const wire = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const x1 = a.x + NW / 2, x2 = b.x - NW / 2, c = Math.max(120, Math.abs(x2 - x1) * 0.6);
    return `M${x1} ${a.y} C${x1 + c} ${a.y} ${x2 - c} ${b.y} ${x2} ${b.y}`;
  };
  // أول سلك يسحبه المؤشر بنفسه
  const drag = move(t, 5.2, 0.75);
  const start = { x: NODES[0].x + NW / 2, y: NODES[0].y }, end = { x: NODES[1].x - NW / 2, y: NODES[1].y };
  const tip = { x: mix(start.x, end.x, drag), y: mix(start.y, end.y, drag) };
  const manual = `M${start.x} ${start.y} C${start.x + 170} ${start.y} ${tip.x - 170} ${tip.y} ${tip.x} ${tip.y}`;
  const alarm = linear(t, 7.6, 1.6);
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Backdrop tint={alarm > 0.5 ? RED : '#5a7dff'} level={0.12 + 0.12 * alarm} />
      <AbsoluteFill style={{ perspective: 1700, opacity: enter(t, 4.3, 0.3) }}>
        <div style={{ position: 'absolute', left: 540, top: mix(720, 960, gone), filter: gone > 0.02 ? `blur(${gone * 7}px) brightness(${1 + gone * 2.5})` : undefined,
          transform: `rotateX(${mix(8, 24, move(t, 5.5, 3.7))}deg) rotateY(${-7 + (t - 4.3) * 2.2}deg) rotate(${gone * 130}deg) scale(${zoom * (1 - gone * 0.995)})` }}>
          <svg style={{ position: 'absolute', overflow: 'visible' }} width={1} height={1}>
            <path d={manual} fill="none" stroke={MINT} strokeWidth={7} opacity={drag > 0 ? 1 : 0} strokeLinecap="round" />
            {EDGES.map(([i, j], k) => {
              const p = enter(t, born(i) + 0.08, 0.4);
              if (!p) return null;
              const bad = random(`b${k}`) < 0.42 * alarm;
              return <path key={k} d={wire(NODES[j], NODES[i])} pathLength={1} fill="none" stroke={bad ? RED : '#8fa0c4'} strokeOpacity={bad ? 0.95 : 0.55} strokeWidth={bad ? 8 : 5} strokeDasharray={1} strokeDashoffset={1 - p} />;
            })}
          </svg>
          {NODES.map((n, i) => {
            const p = enter(t, born(i), 0.4);
            if (!p) return null;
            const c = COLORS[i % 5], bad = random(`c${i}`) < 0.4 * alarm;
            return (
              <div key={i} style={{ position: 'absolute', left: n.x - NW / 2, top: n.y - NH / 2, width: NW, height: NH, borderRadius: 26, opacity: p, transform: `scale(${mix(0.5, 1, p)})`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', boxSizing: 'border-box',
                backgroundImage: 'linear-gradient(160deg, #222b3d, #111722)', boxShadow: `0 0 0 3px ${bad ? RED : 'rgba(255,255,255,.14)'}, 0 24px 50px rgba(0,0,0,.6)${bad ? `, 0 0 60px ${RED}88` : ''}`, fontFamily: mono, fontSize: 30, fontWeight: 700, color: INK }}>
                <div style={{ width: 66, height: 66, flex: 'none', borderRadius: 18, backgroundColor: bad ? RED : c, display: 'grid', placeItems: 'center', color: BG, fontSize: 42 }}>{bad ? '!' : NAMES[i % 16][0]}</div>
                {NAMES[i % 16]}
                {[-11, NW - 13].map((x) => <span key={x} style={{ position: 'absolute', left: x, top: NH / 2 - 12, width: 24, height: 24, borderRadius: 12, backgroundColor: '#cfd9ee' }} />)}
              </div>
            );
          })}
          {t > 4.6 && t < 6.5 ? <Cursor x={mix(60, tip.x, enter(t, 4.65, 0.5))} y={mix(420, tip.y, enter(t, 4.65, 0.5))} press={t > 5.15 && t < 5.95 ? 1 : 0} /> : null}
        </div>
      </AbsoluteFill>
      {['n8n', 'make.com'].map((name, i) => {
        const p = enter(t, [5.68, 6.84][i], 0.4) * (1 - leave(t, 9.6, 0.2));
        return <div key={name} style={{ position: 'absolute', top: 190, left: i ? 470 : 130, opacity: p, transform: `translateY(${(1 - p) * -60}px)`, padding: '14px 44px', borderRadius: 24, border: '3px solid rgba(255,255,255,.2)', backgroundColor: 'rgba(10,14,22,.85)', color: 'white', fontFamily: mono, fontWeight: 700, fontSize: 58 }}>{name}</div>;
      })}
      <AbsoluteFill style={{ opacity: gone, background: `radial-gradient(circle 190px at 50% 50%, white, ${MINT} 12%, transparent 70%)` }} />
    </AbsoluteFill>
  );
};

const GLUE = ['const res = await fetch(url, { headers })', 'if (res.status !== 200) return retry(res, 5)', 'const map = items.map(i => i.json.body?.id)', "await merge(map, await parse(res), 'left')", '// TODO: fix this again'];

// 4: ولادة الوكيل
export const Birth = () => {
  const t = useT();
  const red = enter(t, 11.95, 0.2) * (1 - leave(t, 12.75, 0.15));
  const ok = enter(t, 12.9, 0.3) * (1 - leave(t, 13.5, 0.25));
  const cut = move(t, 14.45, 0.35), fall = leave(t, 14.75, 0.4);
  const lock = mix(900, 620, enter(t, 11.95, 0.35));
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Plate src="core" from={10.28} to={15.2} />
      <AbsoluteFill style={{ mixBlendMode: 'screen', background: `radial-gradient(circle 1000px at 50% 50%, white, ${MINT} 28%, transparent)`, opacity: 0.6 * hit(t, 10.28, 0.09) + 0.18 * hit(t, 12.86, 0.1) }} />
      {[{ k: red, c: RED, en: 'THREAT DETECTED', size: lock }, { k: ok, c: MINT, en: 'PATCHED', size: 620 }].map(({ k, c, en, size }) => k > 0 ? (
        <div key={en} style={{ position: 'absolute', left: 540 - size / 2, top: 960 - size / 2, width: size, height: size, opacity: k }}>
          {[0, 90, 180, 270].map((a) => <div key={a} style={{ position: 'absolute', inset: 0, transform: `rotate(${a}deg)` }}><div style={{ width: 90, height: 90, borderLeft: `9px solid ${c}`, borderTop: `9px solid ${c}`, filter: `drop-shadow(0 0 14px ${c})` }} /></div>)}
          <div style={{ position: 'absolute', top: size / 2 - 590, left: -200, right: -200, textAlign: 'center' }}><span style={{ display: 'inline-block', whiteSpace: 'nowrap', padding: '12px 36px', borderRadius: 18, backgroundColor: c, color: BG, fontFamily: mono, fontWeight: 700, fontSize: 46, letterSpacing: 4, boxShadow: `0 0 70px ${c}88` }}>{en}</span></div>
        </div>
      ) : null)}
      <div style={{ position: 'absolute', left: 70, top: 215, opacity: 1 - fall, transform: `translateY(${fall * 160}px) rotate(${fall * 5}deg)`, fontFamily: mono, fontSize: 33, lineHeight: 1.75 }}>
        {GLUE.map((line, i) => {
          const shown = Math.round(linear(t, 13.5 + i * 0.12, 0.45) * line.length);
          return <div key={i} style={{ position: 'relative', opacity: 1 - 0.45 * cut }}><Code>{line.slice(0, shown) || ' '}</Code><div style={{ position: 'absolute', left: -10, top: '50%', height: 6, width: `${cut * 100}%`, backgroundColor: RED, boxShadow: `0 0 24px ${RED}` }} /></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const row = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } as const;

// 5: ثلاث تنبيهات
export const Alerts = () => {
  const t = useT();
  const times = [15.2, 17.5, 18.95];
  const focus = move(t, 17.45, 0.5) + move(t, 18.9, 0.5);
  const jolt = times.reduce((s, a) => s + hit(t, a + 0.1, 0.09), 0);
  const events = Math.round(mix(1, 1284, enter(t, 15.8, 1.4)));
  const cards = [
    <Panel key={0} title="Sentry" glow={`${RED}44`} style={{ position: 'relative' }}>
      <div style={{ padding: '38px 44px 44px' }}>
        <div style={{ ...row, fontSize: 30 }}><span style={{ color: RED, fontWeight: 700 }}>● 500 · production</span><span style={{ color: DIM }}>api-gateway</span></div>
        <div style={{ fontSize: 58, fontWeight: 700, margin: '26px 0 12px' }}>TypeError</div>
        <div style={{ fontSize: 33, lineHeight: 1.5, color: '#b9c4d8' }}>Cannot read properties of undefined (reading 'token')</div>
        <div style={{ ...row, alignItems: 'flex-end', marginTop: 38 }}>
          <div><div style={{ fontSize: 82, fontWeight: 700, lineHeight: 1, color: RED }}>{events.toLocaleString('en')}</div><div style={{ fontSize: 28, color: DIM, marginTop: 10 }}>events</div></div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 9, height: 130 }}>{Array.from({ length: 22 }, (_, i) => <div key={i} style={{ width: 13, borderRadius: 4, backgroundColor: i > 13 ? RED : '#39445a', height: (i > 13 ? 60 + random(`h${i}`) * 70 : 12 + random(`h${i}`) * 26) * enter(t, 15.6 + i * 0.03, 0.4) }} />)}</div>
        </div>
      </div>
    </Panel>,
    <Panel key={1} title="GitHub" glow="#8f7bff44" style={{ position: 'relative' }}>
      <div style={{ padding: '38px 44px 44px' }}>
        <div style={{ ...row, fontSize: 30, color: DIM }}><span>push → <b style={{ color: INK }}>main</b></span><span>a41f9c2</span></div>
        <div style={{ fontSize: 46, fontWeight: 700, margin: '28px 0 34px' }}>"quick fix, will clean later"</div>
        {[['config/auth.js', 1, 2], ['routes/admin.js', 14, 6]].map(([f, a, d], i) => (
          <div key={f} style={{ ...row, fontSize: 34, padding: '20px 0', borderTop: '2px solid rgba(255,255,255,.08)', opacity: enter(t, 17.85 + i * 0.12) }}><span>{f}</span><span><b style={{ color: MINT }}>+{a}</b> <b style={{ color: RED }}>−{d}</b></span></div>
        ))}
      </div>
    </Panel>,
    <Panel key={2} title="access.log" glow={`${RED}66`} style={{ position: 'relative' }}>
      <div style={{ padding: '34px 44px 44px', fontSize: 35 }}>
        {[['/.env', 403], ['/admin/../../etc/passwd', 403], ['/.git/config', 403], ['/api/internal/keys', 401]].map(([path, code], i) => {
          const k = enter(t, 19.3 + i * 0.17, 0.35);
          return <div key={path} style={{ ...row, padding: '23px 24px', marginTop: 12, borderRadius: 16, opacity: k, transform: `translateX(${(1 - k) * 90}px)`, backgroundColor: `rgba(255,66,87,${0.1 + 0.25 * hit(t, 20.13, 0.35)})`, boxShadow: `inset 6px 0 0 ${RED}` }}><span><span style={{ color: DIM }}>GET </span>{path}</span><b style={{ color: RED }}>{code}</b></div>;
        })}
      </div>
    </Panel>,
  ];
  return (
    <AbsoluteFill>
      <Backdrop tint={RED} level={0.2 + 0.2 * Math.min(1, jolt)} />
      <AbsoluteFill style={{ perspective: 1500, transform: `translateY(${jolt * 14}px)` }}>
        {cards.map((card, i) => {
          const k = enter(t, times[i], 0.6), back = Math.max(0, focus - i);
          return k > 0 ? (
            <div key={i} style={{ position: 'absolute', left: 70, width: 940, top: 430, zIndex: i, opacity: k * (1 - 0.32 * back), filter: back > 0.02 ? `blur(${back * 3}px)` : undefined,
              transform: `translate3d(0, ${(1 - k) * 900 - back * 195}px, ${-back * 330}px) rotateX(${(1 - k) * -38 + 4}deg) rotateY(${Math.sin(t * 1.3 + i) * 4}deg)` }}>{card}</div>
          ) : null;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
