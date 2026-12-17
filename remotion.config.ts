import { Config } from '@remotion/cli/config';

Config.setChromiumOpenGlRenderer('angle'); // لازم لانتقالات WebGL
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setColorSpace('bt709'); // ألوان ثابتة على كل الجوالات
