import { Audio, getStaticFiles, staticFile } from 'remotion';

// تسجيلات صاحب القناة غير مرفقة في الريبو، فالمشاهد تشتغل بدونها
export const hasMedia = (name: string) => getStaticFiles().some((f) => f.name === name);
export const OptionalAudio = ({ name }: { name: string }) => (hasMedia(name) ? <Audio src={staticFile(name)} /> : null);
