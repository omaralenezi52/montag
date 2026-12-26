import { useEffect, useRef, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { createRenderer } from '../lib/GlTransition';
import families from './families.json';

const PER = 84, W = 124, H = 220, P = [0.35, 0.65];
export const PAGES = Object.entries(families).flatMap(([f, names]) => Array.from({ length: Math.ceil(names.length / PER) }, (_, i) => ({ f, names: names.slice(i * PER, (i + 1) * PER) })));
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = staticFile(src); });

// كل انتقالية عند 35% و65%. اللي ما تشتغل ينكتب عليها السبب
export const Transitions = () => {
  const frame = useCurrentFrame(), page = PAGES[frame], cells = useRef<(HTMLCanvasElement | null)[]>([]), [bad, setBad] = useState<Record<string, string>>({});
  useEffect(() => {
    const h = delayRender('transitions', { timeoutInMilliseconds: 300000 }), cam = { zoom: 1, x: 0.5, y: 0.5, blur: 0 }, err: Record<string, string> = {};
    Promise.all([load('looks/a.jpg'), load('looks/b.jpg')]).then(([a, b]) => {
      page.names.forEach((name, i) => {
        try {
          const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
          const r = createRenderer(c, name), ctx = cells.current[i]!.getContext('2d')!;
          P.forEach((p, j) => { r.draw({ frame: 0, image: a, camera: cam }, { frame: 0, image: b, camera: cam }, p); ctx.drawImage(c, j * (W * 2 + 8), 0); });
          r.dispose();
        } catch (e) { err[name] = String(e).slice(0, 80); console.log(`FAILED ${name}: ${e}`); }
      });
      setBad(err); requestAnimationFrame(() => continueRender(h));
    });
  }, [page]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#15161a', padding: 20, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10, alignContent: 'start', fontFamily: 'Arial', color: 'white' }}>
      {page.names.map((n, i) => (
        <div key={`${frame}${n}`}><canvas ref={(el) => { cells.current[i] = el; }} width={W * 4 + 8} height={H * 2} style={{ width: W * 2 + 4, height: H, display: 'block' }} />
          <div style={{ fontSize: 21, fontWeight: 700, padding: '4px 0', color: bad[n] ? '#ff6a6a' : 'white' }}>{bad[n] ?? n}</div></div>
      ))}
    </AbsoluteFill>
  );
};
