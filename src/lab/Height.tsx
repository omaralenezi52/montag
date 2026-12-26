import { AbsoluteFill } from 'remotion';
import { arabic } from '../agent/kit';

// خريطة ارتفاع لختم 3D: الأبيض بارز والأسود محفور. المتصفح يشكّل العربي صح، وBlender ياخذ الصورة جاهزة
export const Height = ({ word }: { word: string }) => {
  const ring = (r: number, v: number) => <circle cx={1024} cy={1024} r={r} fill={`rgb(${v},${v},${v})`} />;
  return (
    <AbsoluteFill style={{ backgroundColor: 'rgb(70,70,70)', filter: 'blur(4px)' }}>
      <svg width={2048} height={2048} style={{ position: 'absolute' }}>
        {ring(1000, 230)}{ring(905, 60)}
        {Array.from({ length: 120 }, (_, i) => <rect key={i} x={1024 - (i % 10 ? 4 : 9)} y={1024 - 882} width={i % 10 ? 8 : 18} height={52} fill="rgb(200,200,200)" transform={`rotate(${i * 3} 1024 1024)`} />)}
        {ring(800, 190)}{ring(774, 95)}
      </svg>
      <AbsoluteFill dir="rtl" style={{ justifyContent: 'center', alignItems: 'center', fontFamily: arabic, fontWeight: 900, fontSize: 1500 / Math.max(2.1, word.length * 0.72), color: 'white', lineHeight: 1, paddingBottom: 60 }}>{word}</AbsoluteFill>
    </AbsoluteFill>
  );
};
