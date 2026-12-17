import { AbsoluteFill, useRemotionEnvironment } from 'remotion';

// حدود تقريبية لأزرار تيك توك. تظهر في المعاينة فقط، ولا تطلع في الفيديو النهائي
export const SafeZone = () => {
  const { isStudio } = useRemotionEnvironment();
  if (!isStudio) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 130, bottom: 370, left: 60, right: 140, border: '3px dashed rgba(0,255,200,.5)' }} />
    </AbsoluteFill>
  );
};
