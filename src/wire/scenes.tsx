import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, random, staticFile } from 'remotion';
import { BG, Backdrop, Check, DIM, INK, MINT, Panel, RED, arabic, enter, hit, leave, linear, mix, mono, move, useT } from '../agent/kit';
import { hasMedia } from '../lib/media';
import { Plate, Severity, Stage, row } from '../trivy/scenes';

export const CYAN = '#38c8ff';
const CLAUDE = '#e8875f', SHARK = '#4aa3ff', AMBER = '#ffb454';
const W = (src: string, from: number, to: number, filter?: string) => <Plate dir="wire" src={src} from={from} to={to} filter={filter} />;
const typed = (s: string, t: number, at: number, d: number) => s.slice(0, Math.round(linear(t, at, d) * s.length));
const Caret = ({ t }: { t: number }) => <span style={{ display: 'inline-block', width: 20, height: 42, verticalAlign: -7, backgroundColor: MINT, opacity: Math.floor(t * 5) % 2 ? 1 : 0.2 }} />;
const Big = ({ children, k, color = 'white', glow = RED, size = 300, top = 520, style }: { children: ReactNode; k: number; color?: string; glow?: string; size?: number; top?: number; style?: CSSProperties }) =>
  k > 0 ? <div style={{ position: 'absolute', top, width: 1080, textAlign: 'center', fontFamily: arabic, fontWeight: 900, fontSize: size, lineHeight: 1.35, color, opacity: Math.min(1, k * 1.5), transform: `scale(${mix(2.3, 1, k)})`, textShadow: `0 0 110px ${glow}, 0 20px 70px black`, ...style }}>{children}</div> : null;
const Chip = ({ children, color, style }: { children: ReactNode; color: string; style?: CSSProperties }) => (
  <div style={{ position: 'absolute', whiteSpace: 'nowrap', padding: '12px 30px', borderRadius: 18, fontFamily: mono, fontWeight: 700, fontSize: 40, color, backgroundColor: 'rgba(6,10,16,.88)', boxShadow: `0 0 0 3px ${color}, 0 0 60px ${color}55, 0 20px 50px rgba(0,0,0,.7)`, ...style }}>{children}</div>
);
const Stamp = ({ children, k, color = RED, style }: { children: ReactNode; k: number; color?: string; style?: CSSProperties }) =>
  k > 0 ? <div style={{ position: 'absolute', padding: '14px 36px', borderRadius: 20, backgroundColor: color, color: color === RED ? 'white' : BG, fontFamily: mono, fontWeight: 700, fontSize: 46, whiteSpace: 'nowrap', opacity: k, transform: `scale(${mix(1.9, 1, k)}) rotate(-3deg)`, boxShadow: `0 16px 70px ${color}99`, ...style }}>{children}</div> : null;
// بطاقة أداة: اسمها ووصف صغير
const Box = ({ name, sub, color, k, x, y, w = 420, h = 170, hot = 0 }: { name: string; sub?: string; color: string; k: number; x: number; y: number; w?: number; h?: number; hot?: number }) =>
  k > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontFamily: mono, backgroundImage: 'linear-gradient(160deg, #142030, #070b12)', opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * 90}px) scale(${mix(0.8, 1, k) + 0.05 * hot})`, boxShadow: `0 0 0 4px ${color}${k > 0.9 ? '' : '55'}, 0 30px 70px rgba(0,0,0,.7), 0 0 ${60 + 60 * hot}px ${color}55` }}>
      <div style={{ fontSize: name.length > 10 ? 46 : 58, fontWeight: 700, color }}>{name}</div>
      {sub ? <div style={{ marginTop: 8, fontSize: 27, color: DIM }}>{sub}</div> : null}
    </div>
  ) : null;
// خط بين نقطتين تمشي عليه باكتات
const Wire = ({ d, k, color = MINT, pulse = 0, speed = 1.2 }: { d: string; k: number; color?: string; pulse?: number; speed?: number }) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={7} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: `drop-shadow(0 0 14px ${color})` }} />
      {pulse > 0 ? [0, 0.33, 0.66].map((q) => <path key={q} d={d} pathLength={1} fill="none" stroke="white" strokeWidth={15} strokeLinecap="round" strokeDasharray="0.05 0.95" strokeDashoffset={-((t * speed + q) % 1)} opacity={pulse} />) : null}
    </svg>
  );
};
// عنوان القسم: رقم كبير مفرغ واسم الأداة
const Title = ({ n, name, at, color, sub }: { n: string; name: string; at: number; color: string; sub?: string }) => {
  const t = useT();
  const k = enter(t, at, 0.5), s = enter(t, at + 0.25, 0.45);
  return (
    <AbsoluteFill style={{ alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 300, fontFamily: mono, fontWeight: 700, fontSize: 420, lineHeight: 1, color: 'transparent', WebkitTextStroke: `4px ${color}`, opacity: 0.55 * k, transform: `scale(${mix(1.6, 1, k) + 0.04 * linear(t, at, 2)})`, filter: `drop-shadow(0 0 30px ${color})` }}>{n}</div>
      <div style={{ position: 'absolute', top: 560, fontFamily: mono, fontWeight: 700, fontSize: 150, color: 'white', letterSpacing: -3, opacity: s, transform: `translateY(${(1 - s) * 60}px)`, textShadow: `0 0 90px ${color}` }}>{name}</div>
      {sub ? <div style={{ position: 'absolute', top: 760, fontFamily: mono, fontSize: 40, color, opacity: enter(t, at + 0.5, 0.4) }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

// الانتقالية: الكاميرا تفقد الفوكس وتنفصل ألوانها وتتكسر لبكسلات، والمشهد الجاي يطلع من البلور. p من 0 إلى 1
const Defocus = ({ cam, at, p, base, world }: { cam: string; at: number; p: number; base: number; world: ReactNode }) => {
  const t = useT();
  const from = Math.round(at * 30), name = `wire/${cam}.mp4`;
  const b = Math.pow(Math.min(1, p / 0.7), 1.6), w = linear(p, 0.4, 0.6), mid = Math.sin(Math.PI * Math.min(1, p / 0.85));
  const v = (style: CSSProperties) => <Sequence from={from}>{hasMedia(name) ? <OffthreadVideo muted src={staticFile(name)} style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }} /> : <Backdrop level={0.3} />}</Sequence>;
  const box = mix(520, 1300, b), cx = 650, cy = 760;
  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      <AbsoluteFill style={{ transform: `scale(${base * (1 + 0.22 * b)})`, transformOrigin: `${cx}px ${cy}px`, opacity: 1 - w }}>
        <AbsoluteFill style={{ filter: `blur(${42 * b}px) brightness(${1 + 0.5 * b}) saturate(${1 + b})` }}>{v({})}</AbsoluteFill>
        {b > 0.02 ? [[RED, -1], [CYAN, 1]].map(([c, d]) => (
          <AbsoluteFill key={c as string} style={{ mixBlendMode: 'screen', opacity: 0.55 * mid, transform: `translateX(${(d as number) * 34 * mid}px) scale(${1 + 0.03 * mid})` }}>
            <AbsoluteFill style={{ filter: `blur(${30 * b + 4}px)` }}>{v({})}</AbsoluteFill>
            <AbsoluteFill style={{ backgroundColor: c as string, mixBlendMode: 'multiply' }} />
          </AbsoluteFill>
        )) : null}
      </AbsoluteFill>
      {/* شبكة بكسلات وخطوط مسح */}
      <AbsoluteFill style={{ opacity: 0.55 * mid, mixBlendMode: 'screen', backgroundImage: `linear-gradient(${CYAN}33 2px, transparent 2px), linear-gradient(90deg, ${CYAN}33 2px, transparent 2px)`, backgroundSize: `${mix(90, 24, b)}px ${mix(90, 24, b)}px` }} />
      {Array.from({ length: 9 }, (_, j) => {
        const f = Math.floor(t * 30), y = random(`d${j}${f}`) * 1920;
        return <div key={j} style={{ position: 'absolute', left: 0, right: 0, top: y, height: 3 + random(`e${j}${f}`) * 40, backgroundColor: j % 2 ? 'white' : CYAN, opacity: 0.35 * mid * mid, mixBlendMode: 'screen' }} />;
      })}
      <AbsoluteFill style={{ opacity: w, transform: `scale(${mix(1.12, 1, w)})`, filter: w < 1 ? `blur(${36 * (1 - w)}px) brightness(${mix(1.8, 1, w)})` : undefined }}>{world}</AbsoluteFill>
      {/* إطار فوكس رقمي يتوسع ويضيع */}
      {mid > 0.02 ? (
        <div style={{ position: 'absolute', left: cx - box / 2, top: cy - box * 0.6, width: box, height: box * 1.2, opacity: mid }}>
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => <div key={`${x}${y}`} style={{ position: 'absolute', [x ? 'right' : 'left']: 0, [y ? 'bottom' : 'top']: 0, width: 70, height: 70, borderColor: 'white', borderStyle: 'solid', borderWidth: 0, [y ? 'borderBottomWidth' : 'borderTopWidth']: 5, [x ? 'borderRightWidth' : 'borderLeftWidth']: 5, filter: `drop-shadow(0 0 12px ${CYAN})` }} />)}
          <div style={{ position: 'absolute', left: 0, right: 0, top: -64, textAlign: 'center', fontFamily: mono, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: 'white', textShadow: `0 0 20px ${CYAN}` }}>DEFOCUS {Math.round(b * 100)}%</div>
        </div>
      ) : null}
      <AbsoluteFill style={{ backgroundColor: 'white', mixBlendMode: 'screen', opacity: 0.35 * Math.exp(-(((p - 0.62) / 0.07) ** 2)) }} />
    </AbsoluteFill>
  );
};

// 1: السلام عليكم، ثم الكاميرا تضيع بالبلور ويطلع المشهد
export const Intro = () => {
  const t = useT();
  const p = linear(t, 0.95, 0.75);
  const base = t < 1.388 ? 1.02 + t * 0.03 : 1.09 + (t - 1.388) * 0.06;
  return p < 1 ? <Defocus cam="cam-in" at={0} p={p} base={base} world={<Mistake />} /> : <Mistake />;
};

// 2: أكبر غلطة: تربط Claude بـWireshark
export const Mistake = () => {
  const t = useT();
  const word = enter(t, 1.22, 0.25) * (1 - leave(t, 2.3, 0.2));
  const shake = hit(t, 1.25, 0.14);
  const k = enter(t, 2.35, 0.5), link = move(t, 3.29, 0.5), out = leave(t, 4.55, 0.12);
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 95) * 18 * shake}px, ${Math.cos(t * 83) * 14 * shake}px)` }}>
      <Backdrop tint={t < 2.35 ? RED : CYAN} level={0.2 + 0.2 * shake} />
      <Big k={word} size={250} top={560}>أكبر غلطة</Big>
      {t > 2.3 ? (
        <Stage ry={mix(-8, 6, linear(t, 2.3, 2.3))} s={mix(0.9, 1.03, linear(t, 2.3, 2.3)) + out * 0.8} o={k * (1 - out)}>
          <Wire d="M330 640 L750 640" k={link} color={AMBER} pulse={enter(t, 3.85, 0.3)} />
          <Box name="Claude" sub="LLM" color={CLAUDE} k={enter(t, 3.55, 0.4)} x={60} y={555} w={380} />
          <Box name="Wireshark" sub="packets" color={SHARK} k={enter(t, 3.8, 0.4)} x={640} y={555} w={380} />
          <div style={{ position: 'absolute', top: 420, width: 1080, textAlign: 'center', fontFamily: mono, fontSize: 40, color: DIM, opacity: k }}>{'$ connect claude <-> wireshark'}</div>
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

// 3: ملف الـpcap كامل يغرق الموديل
export const Flood = () => {
  const t = useT();
  const fly = move(t, 5.3, 0.9), boom = enter(t, 8.39, 0.25), out = leave(t, 8.75, 0.12);
  return (
    <AbsoluteFill style={{ backgroundColor: BG, transform: `scale(${1 + 0.05 * hit(t, 7.25, 0.2) + out * 0.5})`, opacity: 1 - out }}>
      {t < 4.9 ? <Freeze frame={0}>{W('flood', 0, 1)}</Freeze> : W('flood', 4.9, 8.9)}
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 58%, rgba(0,0,0,.85) 70%, rgba(0,0,0,.6))' }} />
      {fly < 1 ? (
        <div style={{ position: 'absolute', left: 540 - 300, top: 560, width: 600, transform: `translateY(${-fly * 120}px) scale(${mix(1, 0.08, fly)})`, opacity: enter(t, 4.75, 0.3) * (1 - linear(t, 5.95, 0.25)) }}>
          <Panel title="capture.pcap" glow={`${CYAN}55`}>
            <div style={{ padding: '24px 34px', fontSize: 30, lineHeight: 1.6, color: DIM }}>
              {Array.from({ length: 6 }, (_, i) => <div key={i}>{`${String(i * 7 + 1).padStart(6, '0')}  0x${Math.floor(random(`h${i}`) * 0xffffff).toString(16).padStart(6, '0')}  TCP  1514`}</div>)}
            </div>
          </Panel>
        </div>
      ) : null}
      <Chip color={CYAN} style={{ left: 300, top: 300, opacity: enter(t, 6.3, 0.3) * (1 - leave(t, 7.2, 0.2)), transform: `scale(${mix(1.5, 1, enter(t, 6.3, 0.3))})` }}>FULL .pcap → LLM</Chip>
      <Stamp k={boom} style={{ left: 330, top: 330 }}>✕ ما ينفع</Stamp>
      <AbsoluteFill style={{ mixBlendMode: 'screen', background: `radial-gradient(circle 800px at 50% 40%, ${RED}, transparent)`, opacity: 0.5 * hit(t, 7.25, 0.25) }} />
    </AbsoluteFill>
  );
};

// 4: الـContext Window يطفح، والموديل يهلوس
export const Context = () => {
  const t = useT();
  const k = enter(t, 8.85, 0.45), fill = Math.pow(linear(t, 8.95, 1.1), 0.7), over = t > 10.0, out = leave(t, 11.42, 0.12);
  const pct = Math.round(fill * 100 + Math.max(0, t - 10.0) * 160);
  const g = enter(t, 10.47, 0.2), jit = over ? (random(`j${Math.floor(t * 30)}`) - 0.5) : 0;
  return (
    <AbsoluteFill>
      <Backdrop tint={over ? RED : CYAN} level={0.18 + 0.1 * hit(t, 10.0, 0.3)} />
      <Stage rx={mix(30, 4, k)} ry={mix(-9, 5, linear(t, 8.85, 2.6))} y={(1 - k) * 400} s={1 + 0.04 * linear(t, 8.85, 2.6) + out * 0.8} o={k * (1 - out)}>
        <Panel title="context window" style={{ left: 60, top: 260, width: 960 }} glow={over ? `${RED}55` : `${CYAN}33`}>
          <div style={{ padding: '34px 44px 40px' }}>
            <div style={{ ...row, fontSize: 38 }}><span style={{ color: DIM }}>tokens</span><span style={{ fontSize: 86, fontWeight: 700, color: over ? RED : 'white' }}>{pct}%</span></div>
            <div style={{ position: 'relative', marginTop: 24, height: 44, borderRadius: 14, backgroundColor: '#141c2a', boxShadow: over ? `0 0 0 3px ${RED}` : undefined }}>
              <div style={{ height: 44, borderRadius: 14, width: `${Math.min(1, fill) * 100}%`, backgroundImage: over ? `linear-gradient(90deg, ${AMBER}, ${RED})` : `linear-gradient(90deg, ${MINT}, ${CYAN})`, boxShadow: `0 0 40px ${over ? RED : CYAN}` }} />
              {over ? <div style={{ position: 'absolute', right: -10 - Math.min(80, (t - 10) * 150), top: -14, width: Math.min(80, (t - 10) * 150), height: 72, backgroundColor: RED, borderRadius: 14, filter: 'blur(3px)', opacity: 0.8 }} /> : null}
            </div>
            <div style={{ marginTop: 18, fontSize: 30, color: over ? RED : DIM, fontWeight: 700 }}>{over ? 'OVERFLOW' : 'loading capture.pcap …'}</div>
          </div>
        </Panel>
        {g > 0 ? (
          <div style={{ position: 'absolute', left: 60, top: 760, width: 960, opacity: g, transform: `translate(${jit * 26}px, ${(1 - g) * 80}px)` }}>
            <Panel title="claude" glow={`${RED}44`}>
              <div style={{ padding: '30px 40px', fontSize: 38, lineHeight: 1.7 }}>
                {['Port 22 open on 10.0.0.999', 'Attacker found: 300.1.1.7', 'CVE-20??-?????'].map((l, i) => (
                  <div key={l} style={{ position: 'relative', opacity: linear(t, 10.55 + i * 0.12, 0.1), textShadow: `${4 * jit}px 0 ${RED}, ${-4 * jit}px 0 ${CYAN}` }}>{l}</div>
                ))}
              </div>
            </Panel>
          </div>
        ) : null}
        <Stamp k={enter(t, 10.6, 0.25)} style={{ right: 90, top: 700 }}>HALLUCINATING</Stamp>
        <Chip color={AMBER} style={{ left: 90, top: 1120, opacity: enter(t, 10.8, 0.25), fontSize: 46 }}>⏱ 00:03</Chip>
      </Stage>
    </AbsoluteFill>
  );
};

// 5: بنيت MCP Server بالـPython فوق Nmap وTshark
export const Build = () => {
  const t = useT();
  const right = enter(t, 11.99, 0.35) * (1 - leave(t, 12.8, 0.2));
  const k = enter(t, 12.85, 0.5), out = leave(t, 18.3, 0.12);
  const mcp = enter(t, 13.85, 0.45), py = enter(t, 15.1, 0.35), wrap = move(t, 16.33, 0.55);
  const nm = enter(t, 17.45, 0.4), ts = enter(t, 17.95, 0.4);
  return (
    <AbsoluteFill>
      <Backdrop level={0.17} />
      <Big k={right} color={MINT} glow={MINT} size={210} top={560}>صح</Big>
      {t > 12.8 ? (
        <Stage ry={mix(-7, 6, linear(t, 12.8, 5.6))} s={mix(0.92, 1.03, linear(t, 12.8, 5.6)) + out * 0.8} o={k * (1 - out)}>
          <Box name="Claude" color={CLAUDE} k={enter(t, 12.9, 0.4)} x={330} y={170} w={420} h={140} />
          <Wire d="M540 310 L540 470" k={move(t, 13.75, 0.3)} color={CLAUDE} pulse={mcp} />
          <Box name="MCP Server" sub="tools · filters · rules" color={MINT} k={mcp} x={190} y={470} w={700} h={210} hot={hit(t, 13.9, 0.3)} />
          <Chip color={'#ffd84a'} style={{ left: 700, top: 445, fontSize: 34, opacity: py, transform: `scale(${mix(1.8, 1, py)}) rotate(5deg)` }}>Python</Chip>
          {wrap > 0 ? <div style={{ position: 'absolute', left: 120, top: 430, width: 840, height: mix(290, 660, wrap), borderRadius: 46, border: `4px dashed ${MINT}`, opacity: 0.8 * wrap, boxShadow: `0 0 50px ${MINT}33` }} /> : null}
          <div style={{ position: 'absolute', left: 150, top: 395, fontFamily: mono, fontSize: 30, color: MINT, opacity: wrap, backgroundColor: BG, padding: '0 14px' }}>wrapper</div>
          <Wire d="M400 680 L300 850" k={move(t, 17.35, 0.3)} color={MINT} pulse={nm} />
          <Wire d="M680 680 L780 850" k={move(t, 17.85, 0.3)} color={MINT} pulse={ts} />
          <Box name="Nmap" sub="ports · services" color={CYAN} k={nm} x={140} y={850} w={360} h={150} hot={hit(t, 17.47, 0.3)} />
          <Box name="Tshark" sub="packets" color={SHARK} k={ts} x={580} y={850} w={360} h={150} hot={hit(t, 18.0, 0.3)} />
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

// 6: الحيلة كلها في الفلترة
export const Filter = () => {
  const t = useT();
  const word = enter(t, 19.75, 0.3) * (1 - leave(t, 20.6, 0.2));
  const outp = enter(t, 20.85, 0.4), go = move(t, 21.35, 0.45), out = leave(t, 21.95, 0.1);
  return (
    <AbsoluteFill style={{ backgroundColor: BG, opacity: 1 - out }}>
      {W('filter', 18.4, 21.5)}
      {t > 21.5 ? <Freeze frame={91}>{W('filter', 0, 4)}</Freeze> : null}
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 58%, rgba(0,0,0,.85) 70%, rgba(0,0,0,.6))' }} />
      <Chip color={RED} style={{ left: 70, top: 210, fontSize: 34, opacity: enter(t, 18.6, 0.3) * (1 - leave(t, 20.6, 0.2)) }}>noise</Chip>
      <Chip color={MINT} style={{ right: 150, top: 1010, fontSize: 34, opacity: enter(t, 19.3, 0.3) * (1 - leave(t, 20.6, 0.2)) }}>signal</Chip>
      <div style={{ position: 'absolute', top: 760, width: 1080, textAlign: 'center', fontFamily: mono, fontWeight: 700, fontSize: 150, letterSpacing: 6, color: 'white', opacity: word, transform: `scale(${mix(1.7, 1, word)})`, textShadow: `0 0 80px ${MINT}, 0 10px 40px black` }}>FILTER</div>
      {outp > 0 ? (
        <div style={{ position: 'absolute', left: 120, top: 300, width: 840, opacity: outp * (1 - go * 0.9), transform: `translateY(${(1 - outp) * 120 - go * 160}px) scale(${mix(1, 0.4, go)})` }}>
          <Panel title="output.json" glow={`${MINT}44`}>
            <div style={{ padding: '26px 38px', fontSize: 33, lineHeight: 1.6, whiteSpace: 'pre', color: INK }}>
              {['{ "host": "10.10.0.23",', '  "port": 53,', '  "dns": "update.example" }'].map((l) => <div key={l}>{l}</div>)}
            </div>
          </Panel>
        </div>
      ) : null}
      <Box name="Claude" color={CLAUDE} k={enter(t, 21.25, 0.3)} x={330} y={120} w={420} h={130} hot={hit(t, 21.75, 0.3)} />
    </AbsoluteFill>
  );
};

const PORTS: [string, string, string][] = [['22/tcp', 'ssh', 'OpenSSH 8.9p1'], ['80/tcp', 'http', 'nginx 1.18.0'], ['445/tcp', 'smb', 'Samba 4.15'], ['3306/tcp', 'mysql', 'MySQL 8.0.36']];
// 7: أولاً Nmap بفلاق -sV
export const Nmap = () => {
  const t = useT();
  const title = 1 - leave(t, 23.3, 0.2);
  const k = enter(t, 23.4, 0.45), call = enter(t, 23.5, 0.4), term = enter(t, 25.4, 0.4), tbl = enter(t, 27.45, 0.4), out = leave(t, 31.35, 0.1);
  const cmd = 'nmap -sV 10.10.0.0/24';
  const shown = typed(cmd, t, 25.6, 0.6);
  const flag = enter(t, 26.37, 0.25), svc = enter(t, 27.87, 0.3), ver = enter(t, 28.25, 0.3), port = enter(t, 29.15, 0.3);
  const dim = enter(t, 30.0, 0.3);
  return (
    <AbsoluteFill>
      <Backdrop tint={CYAN} level={0.17} />
      {title > 0 && t < 23.6 ? <AbsoluteFill style={{ opacity: title }}><Title n="01" name="Nmap" at={22.08} color={CYAN} sub="ports · services · versions" /></AbsoluteFill> : null}
      {t > 23.35 ? (
        <Stage rx={mix(26, 3, k)} ry={mix(-9, 5, linear(t, 23.4, 8))} y={(1 - k) * 380} s={1 + 0.03 * linear(t, 23.4, 8) + out * 0.8} o={k * (1 - out)}>
          <div style={{ position: 'absolute', left: 60, top: 170, width: 960, opacity: call, transform: `translateY(${(1 - call) * -60}px)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '22px 30px', borderRadius: 26, backgroundColor: '#0e1420', boxShadow: `0 0 0 2px ${CLAUDE}88, 0 20px 50px rgba(0,0,0,.6)`, fontFamily: mono, fontSize: 32, color: INK, whiteSpace: 'nowrap' }}>
              <span style={{ color: CLAUDE, fontWeight: 700 }}>claude →</span><span>nmap_scan(</span><span style={{ color: '#ffd28a' }}>"10.10.0.0/24"</span><span>,</span>
              <span style={{ color: MINT, fontWeight: 700, padding: '2px 10px', borderRadius: 10, backgroundColor: `rgba(61,255,176,${0.2 * enter(t, 24.83, 0.3)})` }}>"-sV"</span><span>)</span>
            </div>
          </div>
          <Panel title="terminal" style={{ left: 60, top: 330, width: 960, opacity: term, transform: `translateY(${(1 - term) * 120}px)` }} glow={`${CYAN}33`}>
            <div style={{ padding: '26px 36px 30px', fontSize: 40 }}>
              <div style={{ whiteSpace: 'pre' }}><span style={{ color: MINT, fontWeight: 700 }}>$ </span>{shown.slice(0, 5)}<span style={{ color: flag > 0 ? 'white' : INK, fontWeight: flag > 0 ? 700 : 400, padding: '0 4px', borderRadius: 8, backgroundColor: `rgba(61,255,176,${0.35 * flag})`, boxShadow: flag > 0 ? `0 0 ${40 * flag}px ${MINT}` : undefined }}>{shown.slice(5, 8)}</span>{shown.slice(8)}{shown.length < cmd.length ? <Caret t={t} /> : null}</div>
              {tbl > 0 ? (
                <div style={{ marginTop: 26, fontSize: 33, opacity: tbl }}>
                  <div style={{ display: 'flex', color: DIM, paddingBottom: 12, borderBottom: '2px solid rgba(255,255,255,.1)' }}><span style={{ width: 200, color: port > 0.5 ? CYAN : DIM }}>PORT</span><span style={{ width: 150 }}>STATE</span><span style={{ width: 170, color: svc > 0.5 ? MINT : DIM }}>SERVICE</span><span style={{ color: ver > 0.5 ? MINT : DIM }}>VERSION</span></div>
                  {PORTS.map(([p, s, v], i) => {
                    const r = linear(t, 27.5 + i * 0.12, 0.15);
                    return (
                      <div key={p} style={{ display: 'flex', alignItems: 'center', height: 74, opacity: r, borderBottom: '2px solid rgba(255,255,255,.05)' }}>
                        <span style={{ width: 200, color: port > 0.5 ? CYAN : INK, fontWeight: port > 0.5 ? 700 : 400, textShadow: port ? `0 0 ${30 * hit(t, 29.15 + i * 0.06, 0.3)}px ${CYAN}` : undefined }}>{p}</span>
                        <span style={{ width: 150, color: MINT }}>open</span>
                        <span style={{ width: 170, opacity: mix(0.25, 1, svc) }}>{s}</span>
                        <span style={{ opacity: mix(0.15, 1, ver), color: ver > 0.5 ? 'white' : INK, fontWeight: 700 }}>{v}</span>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </Panel>
          {dim > 0 ? (
            <div style={{ position: 'absolute', left: 90, top: 1010, opacity: dim, transform: `translateY(${(1 - dim) * 60}px)`, display: 'flex', gap: 22, alignItems: 'center' }}>
              <div style={{ position: 'relative', padding: '18px 30px', borderRadius: 22, backgroundColor: '#0e1420', fontFamily: mono, fontSize: 30, color: DIM, lineHeight: 1.45, boxShadow: '0 0 0 2px rgba(255,255,255,.12)' }}>
                {['10.10.0.7', '10.10.0.23', '10.10.0.41'].map((ip) => <div key={ip}>{ip}</div>)}
                <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 7, backgroundColor: RED, transform: 'rotate(-14deg)', width: `${linear(t, 30.75, 0.25) * 110}%`, boxShadow: `0 0 20px ${RED}` }} />
              </div>
              <div style={{ fontFamily: arabic, fontWeight: 900, fontSize: 56, color: 'white' }}>مو بس IPs</div>
            </div>
          ) : null}
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

const RAW = ['TCP 10.10.0.7 → 10.10.0.1 [ACK] Seq=4113 Win=501', 'TLSv1.3 Application Data', 'TCP [TCP Retransmission] 52814 → 443', 'ARP Who has 10.10.0.1? Tell 10.10.0.41', 'UDP 5353 → 5353 Len=196', 'TCP 443 → 52814 [PSH, ACK] Len=1448', 'ICMPv6 Neighbor Solicitation', 'DNS Standard query 0x1f2c A update.example', 'TCP Dup ACK 1182#3', 'SSDP M-SEARCH * HTTP/1.1'];
const CMD: [string, string | null][] = [['tshark -i eth0', null], [' -f "udp port 53"', 'bpf'], [' -T fields', 'fmt'], [' -e ip.src -e ip.dst', 'f1'], [' -e _ws.col.Protocol', 'f2'], [' -e dns.qry.name', 'f3']];
const ROWS = [['10.10.0.23', '10.10.0.1', 'DNS', 'update.example'], ['10.10.0.41', '10.10.0.1', 'DNS', 'x9f2.example.net'], ['10.10.0.7', '10.10.0.1', 'DNS', 'repo.example.org']];
// 8: ثانياً Tshark: من سطور خام إلى حقول محددة
export const Tshark = () => {
  const t = useT();
  const title = 1 - leave(t, 33.3, 0.2);
  const k = enter(t, 33.45, 0.45), out = leave(t, 45.28, 0.1);
  const phase = t < 35.8 ? 0 : 1;
  const bpf = enter(t, 36.43, 0.3), fmt = enter(t, 40.25, 0.3), json = enter(t, 38.37, 0.3);
  const cols = [41.49, 41.71, 42.93, 44.21].map((a) => enter(t, a, 0.3));
  const parts: Record<string, number> = { bpf: enter(t, 36.0, 0.3), fmt: enter(t, 40.25, 0.3), f1: enter(t, 41.4, 0.3), f2: enter(t, 42.85, 0.3), f3: enter(t, 44.1, 0.3) };
  const scroll = t * 900;
  return (
    <AbsoluteFill>
      <Backdrop tint={phase ? MINT : RED} level={0.17} />
      {title > 0 && t < 33.6 ? <AbsoluteFill style={{ opacity: title }}><Title n="02" name="Tshark" at={31.45} color={SHARK} sub="packets → fields" /></AbsoluteFill> : null}
      {t > 33.4 ? (
        <Stage rx={mix(26, 3, k)} ry={mix(-8, 5, linear(t, 33.4, 12))} y={(1 - k) * 380} s={1 + 0.03 * linear(t, 33.4, 12) + out * 0.8} o={k * (1 - out)}>
          {phase === 0 ? (
            <>
              <Panel title="tshark -r capture.pcap" style={{ left: 60, top: 200, width: 960, height: 900 }} glow={`${RED}44`}>
                <div style={{ position: 'relative', height: 822, overflow: 'hidden', fontSize: 27, lineHeight: '46px', padding: '0 26px', color: '#9fb0c8' }}>
                  <div style={{ transform: `translateY(${-(scroll % (46 * 40))}px)` }}>
                    {Array.from({ length: 80 }, (_, i) => <div key={i} style={{ whiteSpace: 'nowrap' }}><span style={{ color: '#4d5a72' }}>{String(i * 37 + 1000).padStart(6, ' ')} </span>{RAW[(i * 7) % RAW.length]}</div>)}
                  </div>
                  <AbsoluteFill style={{ background: 'linear-gradient(#06080d, transparent 18%, transparent 82%, #06080d)' }} />
                </div>
              </Panel>
              <Stamp k={enter(t, 35.3, 0.25)} style={{ left: 280, top: 140 }}>∞ لا نهاية</Stamp>
            </>
          ) : (
            <>
              <Panel title="mcp · tshark_query" style={{ left: 60, top: 190, width: 960 }} glow={`${MINT}33`}>
                <div style={{ padding: '26px 34px 30px', fontSize: 34, lineHeight: 1.55 }}>
                  <span style={{ color: MINT, fontWeight: 700 }}>$ </span>
                  {CMD.map(([s, id]) => {
                    const on = id ? parts[id] : 1;
                    return on > 0 ? <span key={s} style={{ opacity: on, color: id === 'bpf' ? '#ffd28a' : id ? MINT : INK, backgroundColor: id === 'bpf' ? `rgba(255,210,138,${0.18 * bpf})` : undefined, borderRadius: 8 }}>{s}</span> : null;
                  })}
                </div>
              </Panel>
              <Chip color={'#ffd28a'} style={{ left: 90, top: 120, fontSize: 32, opacity: bpf, transform: `scale(${mix(1.7, 1, bpf)})` }}>BPF filter</Chip>
              <div style={{ position: 'absolute', left: 60, top: 560, width: 960, display: 'flex', gap: 20, opacity: enter(t, 37.3, 0.35) }}>
                {[['-T json', json, fmt < 0.5], ['-T fields', fmt, true]].map(([n, v, on]) => (
                  <div key={n as string} style={{ flex: 1, height: 100, borderRadius: 24, display: 'grid', placeItems: 'center', fontFamily: mono, fontWeight: 700, fontSize: 40, color: (v as number) > 0.5 && on ? BG : DIM, backgroundColor: (v as number) > 0.5 && on ? MINT : '#0e1420', boxShadow: `0 0 0 2px ${(v as number) > 0.5 ? MINT : 'rgba(255,255,255,.15)'}${(v as number) > 0.5 && on ? `, 0 0 50px ${MINT}77` : ''}` }}>{n as string}</div>
                ))}
              </div>
              {t > 40.9 ? (
                <Panel style={{ left: 60, top: 700, width: 960 }} glow={`${MINT}22`}>
                  <div style={{ padding: '18px 26px 22px', fontSize: 27 }}>
                    <div style={{ display: 'flex', height: 64, alignItems: 'center', color: DIM, borderBottom: '2px solid rgba(255,255,255,.1)' }}>
                      {['Source', 'Dest IP', 'Protocol', 'DNS Query'].map((h, i) => <span key={h} style={{ width: [220, 220, 170, 330][i], color: cols[i] > 0.5 ? MINT : DIM, fontWeight: 700, textShadow: `0 0 ${30 * hit(t, [41.49, 41.71, 42.93, 44.21][i], 0.3)}px ${MINT}` }}>{h}</span>)}
                    </div>
                    {ROWS.map((r, j) => (
                      <div key={j} style={{ display: 'flex', height: 62, alignItems: 'center', borderBottom: '2px solid rgba(255,255,255,.04)' }}>
                        {r.map((c, i) => <span key={i} style={{ width: [220, 220, 170, 330][i], opacity: mix(0.08, 1, cols[i]) * linear(t, 41.0 + j * 0.1, 0.15), color: i === 3 ? '#ffd28a' : INK, whiteSpace: 'nowrap' }}>{c}</span>)}
                      </div>
                    ))}
                  </div>
                </Panel>
              ) : null}
            </>
          )}
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

// 9: النويز والتوكنز تنزل
export const Tokens = () => {
  const t = useT();
  const k = enter(t, 45.36, 0.45), out = leave(t, 48.16, 0.1), cut = move(t, 46.9, 0.7), calm = move(t, 46.4, 0.8);
  const wave = (amp: number) => `M${Array.from({ length: 121 }, (_, i) => { const x = i * 7.5; const y = 120 + amp * (Math.sin(i * 0.9 + t * 14) * 0.6 + (random(`n${i}${Math.floor(t * 20)}`) - 0.5) * 1.4) + (1 - amp / 90) * 30 * Math.sin(i * 0.12 + t * 3); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' L')}`;
  return (
    <AbsoluteFill>
      <Backdrop tint={cut > 0.5 ? MINT : RED} level={0.17 + 0.12 * hit(t, 47.92, 0.3)} />
      <Stage rx={mix(26, 3, k)} ry={mix(-8, 5, linear(t, 45.3, 3))} y={(1 - k) * 380} s={1 + 0.04 * linear(t, 45.3, 3) + out * 0.8} o={k * (1 - out)}>
        <Panel title="noise" style={{ left: 60, top: 220, width: 960, height: 330 }} glow={calm > 0.5 ? `${MINT}33` : `${RED}33`}>
          <svg width={960} height={250} style={{ position: 'absolute', top: 78 }}>
            <path d={wave(mix(90, 6, calm))} fill="none" stroke={calm > 0.5 ? MINT : RED} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 12px ${calm > 0.5 ? MINT : RED})` }} />
          </svg>
        </Panel>
        <Panel title="tokens" style={{ left: 60, top: 600, width: 960 }}>
          <div style={{ padding: '30px 40px 40px', fontSize: 32 }}>
            {[['raw', 1, RED], ['filtered', mix(1, 0.1, cut), MINT]].map(([n, w, c], i) => (
              <div key={n as string} style={{ marginTop: i ? 30 : 0 }}>
                <div style={{ ...row, color: DIM, marginBottom: 12 }}><span>{n as string}</span>{i ? <span style={{ color: MINT, fontWeight: 700, opacity: cut }}>↓</span> : null}</div>
                <div style={{ height: 54, borderRadius: 16, backgroundColor: '#141c2a' }}><div style={{ height: 54, borderRadius: 16, width: `${(w as number) * 100}%`, backgroundColor: c as string, boxShadow: `0 0 40px ${c as string}` }} /></div>
              </div>
            ))}
          </div>
        </Panel>
      </Stage>
    </AbsoluteFill>
  );
};

const Lock = ({ k, size = 120 }: { k: number; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter: `drop-shadow(0 0 18px ${MINT})` }}>
    <path d={`M7 11V${mix(4, 7.5, k)}a5 5 0 0 1 10 0V11`} fill="none" stroke={MINT} strokeWidth={2} transform={`translate(${mix(3, 0, k)} 0)`} />
    <rect x={4.5} y={11} width={15} height={10} rx={2.5} fill={MINT} fillOpacity={0.2} stroke={MINT} strokeWidth={2} />
    <circle cx={12} cy={16} r={1.6} fill={MINT} />
  </svg>
);
// 10: ثالثاً الصلاحيات: Read-only، Subnet واحد، وبدون Shell
export const Guard = () => {
  const t = useT();
  const title = 1 - leave(t, 49.95, 0.2);
  const k = enter(t, 50.0, 0.45), out = leave(t, 59.9, 0.1);
  const ro = enter(t, 51.85, 0.35), sub = enter(t, 52.45, 0.4), ring = move(t, 53.4, 0.5), files = enter(t, 54.6, 0.4);
  const danger = enter(t, 55.95, 0.3), shell = enter(t, 58.55, 0.3), net = move(t, 58.8, 0.6), deny = enter(t, 59.37, 0.25);
  const dots = Array.from({ length: 26 }, (_, i) => { const a = random(`a${i}`) * Math.PI * 2, r = i < 9 ? 40 + random(`r${i}`) * 120 : 220 + random(`r${i}`) * 200; return [540 + r * Math.cos(a), 640 + r * Math.sin(a) * 0.8, i < 9] as const; });
  return (
    <AbsoluteFill>
      <Backdrop tint={danger > 0.5 ? RED : MINT} level={0.17 + 0.15 * hit(t, 59.37, 0.3)} />
      {title > 0 && t < 50.2 ? <AbsoluteFill style={{ opacity: title }}><Title n="03" name="Security" at={48.28} color={MINT} sub="permissions first" /></AbsoluteFill> : null}
      {t > 49.95 && t < 56.15 ? (
        <Stage ry={mix(-7, 6, linear(t, 50, 6))} s={mix(0.92, 1.03, linear(t, 50, 6)) + leave(t, 56.0, 0.12) * 0.8} o={k * (1 - leave(t, 56.0, 0.12))}>
          <div style={{ position: 'absolute', left: 60, top: 160, width: 960, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box', padding: '0 40px', borderRadius: 34, backgroundImage: 'linear-gradient(160deg, #142030, #070b12)', boxShadow: `0 0 0 4px ${MINT}, 0 0 70px ${MINT}44` }}>
            <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 54, color: MINT }}>MCP Server</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: mix(0.2, 1, ro), transform: `scale(${mix(1.5, 1, ro)})` }}><Lock k={ro} size={86} /><span style={{ fontFamily: mono, fontWeight: 700, fontSize: 40, color: 'white' }}>READ-ONLY</span></span>
          </div>
          {sub > 0 ? (
            <div style={{ opacity: sub * (1 - 0.7 * files) }}>
              <svg width={1080} height={1200} style={{ position: 'absolute', top: 0 }}>
                <ellipse cx={540} cy={640} rx={200 * ring} ry={160 * ring} fill={`${MINT}14`} stroke={MINT} strokeWidth={5} strokeDasharray="14 10" style={{ filter: `drop-shadow(0 0 16px ${MINT})` }} />
                {dots.map(([x, y, inside], i) => <circle key={i} cx={x} cy={y} r={inside ? 13 : 10} fill={inside ? MINT : '#3a4458'} opacity={linear(t, 52.5 + i * 0.02, 0.2) * (inside ? 1 : mix(1, 0.45, ring))} />)}
              </svg>
              <Chip color={MINT} style={{ left: 330, top: 870, fontSize: 38, opacity: ring }}>10.10.0.0/24</Chip>
            </div>
          ) : null}
          {files > 0 ? (
            <div style={{ position: 'absolute', left: 180, top: 420, width: 720, opacity: files, transform: `translateY(${(1 - files) * 80}px)` }}>
              <Panel title="./captures (read-only)" glow={`${MINT}33`}>
                <div style={{ padding: '18px 34px 24px', fontSize: 34, lineHeight: 1.8 }}>
                  {['lab-01.pcap', 'lab-02.pcap', 'dns-test.pcap'].map((f, i) => <div key={f} style={{ ...row, opacity: linear(t, 54.8 + i * 0.12, 0.15) }}><span>{f}</span><span style={{ color: DIM, fontSize: 28 }}>r--</span></div>)}
                </div>
              </Panel>
            </div>
          ) : null}
        </Stage>
      ) : null}
      {t > 55.95 ? (
        <Stage ry={mix(6, -5, linear(t, 56.1, 3.9))} s={mix(0.94, 1.03, linear(t, 56.1, 3.9)) + out * 0.8} o={danger * (1 - out)}>
          <Box name="LLM" color={CLAUDE} k={enter(t, 56.15, 0.35)} x={330} y={170} w={420} h={130} />
          <Wire d="M540 300 L540 430" k={move(t, 56.45, 0.4)} color={RED} pulse={shell} />
          <Panel title="shell" style={{ left: 140, top: 430, width: 800, opacity: enter(t, 56.6, 0.35) }} glow={`${RED}55`}>
            <div style={{ padding: '26px 34px', fontSize: 38, color: INK }}><span style={{ color: RED, fontWeight: 700 }}>$ </span>{typed('rm -rf / && curl … | sh', t, 58.0, 0.8)}<Caret t={t} /></div>
          </Panel>
          {net > 0 ? Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2, x = 540 + 380 * Math.cos(a), y = 900 + 190 * Math.sin(a);
            return <div key={i} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 16, backgroundColor: RED, opacity: linear(net, i / 10, 0.2), boxShadow: `0 0 40px ${RED}` }} />;
          }) : null}
          {net > 0 ? <Wire d="M540 600 L540 900" k={net} color={RED} pulse={net} speed={2} /> : null}
          <Stamp k={deny} style={{ left: 250, top: 820, fontSize: 58 }}>✕ SHELL DENIED</Stamp>
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

const ANOM: [string, string, 'CRITICAL' | 'HIGH' | 'MEDIUM', number][] = [['10.10.0.7', 'old OpenSSH version', 'MEDIUM', 66.5], ['10.10.0.23', 'DNS to unknown domain', 'CRITICAL', 67.15], ['10.10.0.41', 'telnet open 23/tcp', 'HIGH', 67.85]];
const RANK = { CRITICAL: 0, HIGH: 1, MEDIUM: 2 };
// 11: النتيجة: سؤال، أداة، وترتيب حسب الخطر
export const Result = () => {
  const t = useT();
  const word = enter(t, 60.08, 0.25) * (1 - leave(t, 60.65, 0.15));
  const k = enter(t, 60.7, 0.45), out = leave(t, 69.12, 0.1);
  const ask = enter(t, 60.75, 0.4), tools = enter(t, 62.2, 0.35), pick = enter(t, 63.6, 0.3), json = enter(t, 64.3, 0.35), list = enter(t, 65.75, 0.4), sort = move(t, 68.3, 0.5);
  return (
    <AbsoluteFill>
      <Backdrop tint={list > 0.5 ? RED : MINT} level={0.17} />
      <Big k={word} color={MINT} glow={MINT} size={230} top={580}>النتيجة؟</Big>
      {t > 60.65 ? (
        <Stage ry={mix(-6, 5, linear(t, 60.7, 8.5))} s={mix(0.94, 1.03, linear(t, 60.7, 8.5)) + out * 0.8} o={k * (1 - out)}>
          <div style={{ position: 'absolute', right: 60, top: 150, maxWidth: 820, padding: '24px 36px', borderRadius: '34px 34px 8px 34px', backgroundColor: '#1b2435', fontFamily: arabic, fontWeight: 700, fontSize: 46, color: 'white', direction: 'rtl', opacity: ask, transform: `translateY(${(1 - ask) * 50}px)`, boxShadow: '0 20px 50px rgba(0,0,0,.6)' }}>
            {typed('وش الأجهزة اللي سوت اتصال غريب؟', t, 60.9, 0.9)}
          </div>
          <div style={{ position: 'absolute', left: 60, top: 330, display: 'flex', gap: 18, opacity: tools }}>
            {['nmap_scan', 'tshark_query', 'read_pcap'].map((n, i) => {
              const on = i === 1 ? pick : 0;
              return <div key={n} style={{ padding: '16px 26px', borderRadius: 18, fontFamily: mono, fontWeight: 700, fontSize: 32, color: on > 0.5 ? BG : DIM, backgroundColor: on > 0.5 ? MINT : '#0e1420', transform: `scale(${1 + 0.1 * hit(t, 63.6, 0.3) * (i === 1 ? 1 : 0)})`, boxShadow: `0 0 0 2px ${on > 0.5 ? MINT : 'rgba(255,255,255,.15)'}${on > 0.5 ? `, 0 0 50px ${MINT}88` : ''}`, opacity: i === 1 ? 1 : mix(1, 0.35, pick) }}>{n}</div>;
            })}
          </div>
          {json > 0 && list < 1 ? (
            <div style={{ position: 'absolute', left: 60, top: 470, width: 960, opacity: json * (1 - list) }}>
              <Panel title="structured output" glow={`${MINT}22`}>
                <div style={{ padding: '24px 36px', fontSize: 31, lineHeight: 1.6, whiteSpace: 'pre', color: INK }}>{['[{ "src": "10.10.0.23", "proto": "DNS",', '   "query": "x9f2.example.net" }, …]'].map((l) => <div key={l}>{l}</div>)}</div>
              </Panel>
            </div>
          ) : null}
          {list > 0 ? (
            <div style={{ position: 'absolute', left: 60, top: 470, width: 960, opacity: list }}>
              <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 40, color: 'white', marginBottom: 18 }}>Anomalies <span style={{ color: DIM, fontSize: 30 }}>· by risk</span></div>
              {ANOM.map(([ip, what, lv, at], i) => {
                const a = enter(t, at, 0.4), y = mix(i, RANK[lv], sort) * 150;
                const c = lv === 'CRITICAL' ? RED : lv === 'HIGH' ? '#ff7a3d' : AMBER;
                return (
                  <div key={ip} style={{ position: 'absolute', top: 70 + y, left: 0, width: 960, height: 132, boxSizing: 'border-box', padding: '0 30px', borderRadius: 28, display: 'flex', alignItems: 'center', gap: 24, backgroundColor: '#0f1522', opacity: a, transform: `translateX(${(1 - a) * 120}px)`, boxShadow: `inset 8px 0 0 ${c}, 0 0 0 2px rgba(255,255,255,.08), 0 20px 50px rgba(0,0,0,.6), 0 0 ${70 * hit(t, at, 0.4)}px ${c}` }}>
                    <div style={{ fontFamily: mono, fontSize: 52, fontWeight: 700, color: c, width: 50 }}>{RANK[lv] + 1}</div>
                    <div style={{ flex: 1, fontFamily: mono }}><div style={{ fontSize: 38, fontWeight: 700, color: 'white' }}>{ip}</div><div style={{ fontSize: 27, color: DIM }}>{what}</div></div>
                    <Severity level={lv} />
                  </div>
                );
              })}
            </div>
          ) : null}
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

const LabWorld = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {t < 72.5 ? W('lab', 69.2, 72.6) : <Freeze frame={99}>{W('lab', 0, 4)}</Freeze>}
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 58%, rgba(0,0,0,.85) 70%, rgba(0,0,0,.6))' }} />
      <Chip color={MINT} style={{ left: 290, top: 200, fontSize: 50, opacity: enter(t, 70.7, 0.3), transform: `scale(${mix(1.6, 1, enter(t, 70.7, 0.3))})` }}>ISOLATED LAB</Chip>
      <div style={{ position: 'absolute', top: 320, width: 1080, textAlign: 'center', fontFamily: mono, fontSize: 34, color: DIM, opacity: enter(t, 71.9, 0.3) }}>10.10.0.0/24 · offline · private</div>
    </AbsoluteFill>
  );
};

// 12: اللاب المعزول، ثم نفس البلور معكوس ونرجع لك
export const Outro = () => {
  const t = useT();
  const CAM = 72.4;
  const p = 1 - linear(t, CAM, 0.7);
  return (
    <AbsoluteFill>
      {t < CAM ? <LabWorld /> : <Defocus cam="cam-out" at={CAM} p={p} base={1.1 - 0.04 * linear(t, CAM, 1.9)} world={<LabWorld />} />}
      <AbsoluteFill style={{ backgroundColor: 'black', opacity: leave(t, 73.95, 0.35) }} />
    </AbsoluteFill>
  );
};

// انتقالية بين المشاهد: شرائح ضوء وإزاحة ألوان سريعة
export const Glitch = ({ cuts }: { cuts: number[] }) => {
  const t = useT();
  const i = cuts.findIndex((c) => t > c - 0.1 && t < c + 0.14);
  if (i < 0) return null;
  const q = 1 - Math.abs(t - cuts[i]) / 0.14, f = Math.floor(t * 30);
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}>
      {Array.from({ length: 7 }, (_, j) => {
        const y = random(`g${i}${j}${f}`) * 1920, h = 6 + random(`h${i}${j}${f}`) * 70;
        return <div key={j} style={{ position: 'absolute', left: (random(`x${i}${j}${f}`) - 0.5) * 300, top: y, width: 1400, height: h, backgroundColor: j % 3 === 0 ? 'white' : j % 3 === 1 ? MINT : CYAN, opacity: 0.55 * q }} />;
      })}
      <AbsoluteFill style={{ background: `radial-gradient(circle 900px at 50% 45%, ${MINT}, transparent)`, opacity: 0.35 * q }} />
    </AbsoluteFill>
  );
};

// إطار HUD ثابت فوق المشاهد
export const Hud = () => {
  const t = useT();
  const o = linear(t, 1.8, 0.5) * (1 - linear(t, 72.3, 0.3));
  if (o <= 0) return null;
  const c = (s: CSSProperties) => <div style={{ position: 'absolute', width: 54, height: 54, borderColor: `${MINT}88`, borderStyle: 'solid', borderWidth: 0, ...s }} />;
  return (
    <AbsoluteFill style={{ opacity: o * 0.8, pointerEvents: 'none' }}>
      {c({ left: 70, top: 140, borderTopWidth: 3, borderLeftWidth: 3 })}{c({ right: 150, top: 140, borderTopWidth: 3, borderRightWidth: 3 })}
      {c({ left: 70, bottom: 380, borderBottomWidth: 3, borderLeftWidth: 3 })}{c({ right: 150, bottom: 380, borderBottomWidth: 3, borderRightWidth: 3 })}
      <div style={{ position: 'absolute', left: 140, top: 150, fontFamily: mono, fontSize: 22, color: `${MINT}cc`, letterSpacing: 2 }}><span style={{ color: RED, opacity: Math.floor(t * 2) % 2 ? 1 : 0.3 }}>●</span> LIVE · eth0</div>
      <div style={{ position: 'absolute', right: 220, top: 150, fontFamily: mono, fontSize: 22, color: `${MINT}99`, letterSpacing: 2 }}>PKT {String(Math.floor(t * 30 * 47)).padStart(6, '0')}</div>
      <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 3px, rgba(0,0,0,.16) 3px 4px)', opacity: 0.5 }} />
    </AbsoluteFill>
  );
};
export { Check };
