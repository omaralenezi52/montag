import { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender } from 'remotion';
import { getAvailableFonts } from '@remotion/google-fonts';

// لوحة الخطوط العربية المتوفرة: npx remotion still src/index.ts Fonts library/looks/fonts.png
const NAMES = 'Alexandria Almarai Alyamama Amiri ArefRuqaa ArefRuqaaInk BadeenDisplay BalooBhaijaan2 Beiruti Blaka BlakaHollow Cairo CairoPlay Changa ElMessiri Estedad Fustat Gulzar Handjet Harmattan IBMPlexSansArabic Jomhuria Katibeh Kufam Lalezar Lateef Lemonada Mada Marhey MarkaziText Mirza NotoKufiArabic NotoNaskhArabic NotoNastaliqUrdu Oi PlaypenSansArabic Qahiri Rakkas ReadexPro ReemKufi ReemKufiFun Rubik Ruwudu ScheherazadeNew Tajawal Vazirmatn Vibes Zain'.split(' ');

export const Fonts = () => {
  const [css, setCss] = useState<Record<string, [string, string]>>({}), [h] = useState(() => delayRender('fonts', { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    Promise.all(getAvailableFonts().filter((f) => NAMES.includes(f.importName)).map(async (f) => {
      const m: any = await f.load(), w = Object.keys(m.getInfo().fonts.normal).at(-1)!;
      const l = m.loadFont('normal', { weights: [w], subsets: ['arabic'] }) as { fontFamily: string; waitUntilDone: () => Promise<undefined> };
      await l.waitUntilDone();
      return [f.importName, [l.fontFamily, w]] as [string, [string, string]];
    })).then((r) => { setCss(Object.fromEntries(r)); continueRender(h); });
  }, [h]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#f4f1ea', padding: 40, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, alignContent: 'start' }}>
      {Object.keys(css).sort().map((n) => (
        <div key={n} style={{ backgroundColor: 'white', borderRadius: 14, padding: '10px 18px', height: 168, overflow: 'hidden', position: 'relative' }}>
          <div dir="rtl" style={{ fontFamily: css[n][0], fontWeight: Number(css[n][1]), fontSize: 52, lineHeight: 2.1, whiteSpace: 'nowrap', color: '#111' }}>انكشفت كلمتك</div>
          <div style={{ position: 'absolute', left: 18, bottom: 8, fontFamily: 'Arial', fontSize: 20, color: '#b3261e', backgroundColor: 'white', paddingRight: 8 }}>{n} · {css[n][1]}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
