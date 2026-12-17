import { loadFont } from '@remotion/google-fonts/Cairo';

// هوية الفيديو: خط واحد ولون مميز واحد
export const { fontFamily } = loadFont('normal', { weights: ['900'], subsets: ['arabic', 'latin'] });
export const ACCENT = '#ffd23f';
