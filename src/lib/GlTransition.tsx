import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useRemotionEnvironment, useVideoConfig } from 'remotion';
import transitions from 'gl-transitions';
import type { Camera } from './cards';

type Shot = { frame: number; image: CanvasImageSource; camera: Camera };

export type FrameStore = {
  push: (index: number, shot: Shot) => void;
  get: (index: number) => Shot | undefined;
  subscribe: (listener: () => void) => () => void;
};

export const createStore = (): FrameStore => {
  const shots = new Map<number, Parameters<FrameStore['push']>[1]>();
  const listeners = new Set<() => void>();
  return {
    push: (i, shot) => { shots.set(i, shot); listeners.forEach((l) => l()); },
    get: (i) => shots.get(i),
    subscribe: (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
  };
};

export type Params = Record<string, number | number[] | boolean>;
export const createRenderer = (canvas: HTMLCanvasElement, name: string, params: Params = {}) => {
  const t = transitions.find((x) => x.name.toLowerCase() === name.toLowerCase());
  if (!t) throw new Error(`Unknown gl-transition: ${name}`);
  for (const k of Object.keys(params)) if (!(k in t.params)) throw new Error(`${t.name}: unknown param "${k}". Available: ${Object.keys(t.params).join(', ') || 'none'}`);
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });
  if (!gl) throw new Error('WebGL is not available');
  const { width, height } = canvas;

  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`${t.name}: ${gl.getShaderInfoLog(s)}`);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }'));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 uv;
uniform sampler2D from, to; uniform float progress, ratio;
vec4 getFromColor(vec2 p){ return texture2D(from,p); }
vec4 getToColor(vec2 p){ return texture2D(to,p); }
${t.glsl}
void main(){ gl_FragColor=transition(uv); }`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`${t.name}: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const loc = (n: string) => gl.getUniformLocation(program, n);
  gl.uniform1f(loc('ratio'), width / height);
  for (const [key, { type, default: initial }] of Object.entries(t.params)) {
    const value = params[key] ?? initial;
    if (value === undefined) continue;
    const v = Array.isArray(value) ? value : [Number(value)];
    if (type.startsWith('mat')) {
      const size = type.slice(3) as '2' | '3' | '4';
      gl[`uniformMatrix${size}fv`](loc(key), false, v);
    } else if (type === 'int' || type === 'bool' || type.startsWith('ivec')) {
      gl[`uniform${v.length as 1 | 2 | 3 | 4}iv`](loc(key), v);
    } else {
      gl[`uniform${v.length as 1 | 2 | 3 | 4}fv`](loc(key), v);
    }
  }

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const units = ['from', 'to'].map((n, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    gl.uniform1i(loc(n), i);
    return i;
  });

  const scratch = document.createElement('canvas');
  scratch.width = width;
  scratch.height = height;
  const ctx = scratch.getContext('2d')!;
  const upload = (unit: number, { image, camera }: Shot) => {
    const el = image as HTMLVideoElement & HTMLImageElement & HTMLCanvasElement;
    const w = el.videoWidth || el.naturalWidth || el.width;
    const h = el.videoHeight || el.naturalHeight || el.height;
    if (!w || !h) return;
    const scale = Math.max(width / w, height / h); // نفس objectFit: cover
    // نفس حركة الكاميرا، عشان ما تنط الصورة عند بداية الانتقال
    ctx.setTransform(camera.zoom, 0, 0, camera.zoom, width / 2 - camera.x * width * camera.zoom, height / 2 - camera.y * height * camera.zoom);
    ctx.drawImage(image, (width - w * scale) / 2, (height - h * scale) / 2, w * scale, h * scale);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratch);
  };

  return {
    draw: (from: Shot, to: Shot, progress: number) => {
      upload(units[0], from);
      upload(units[1], to);
      gl.uniform1f(loc('progress'), progress);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
};

export const GlTransition = ({ name, params, store, a, b, start, duration }: {
  name: string; params?: Params; store: FrameStore; a: number; b: number; start: number; duration: number;
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { isRendering } = useRemotionEnvironment();
  const host = useRef<HTMLDivElement>(null);
  const renderer = useRef<ReturnType<typeof createRenderer> | null>(null);

  useLayoutEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.style.cssText = 'width:100%;height:100%';
    host.current!.appendChild(canvas);
    renderer.current = createRenderer(canvas, name, params);
    return () => { renderer.current?.dispose(); renderer.current = null; canvas.remove(); };
  }, [name, JSON.stringify(params), width, height]);

  const draw = useCallback(() => {
    const from = store.get(a), to = store.get(b);
    if (!from || !to || !renderer.current) return false;
    // وقت الرندر ننتظر الفريم المضبوط من المقطعين
    if (isRendering && (from.frame !== start + frame || to.frame !== start + frame)) return false;
    renderer.current.draw(from, to, (frame + 1) / (duration + 1));
    return true;
  }, [store, a, b, start, frame, duration, isRendering]);

  useEffect(() => {
    const handle = isRendering ? delayRender(`gl-transition ${name} @${frame}`) : null;
    let pending = handle !== null;
    const tick = () => {
      if (draw() && pending) { pending = false; continueRender(handle!); }
    };
    const unsubscribe = store.subscribe(tick);
    tick();
    return () => { unsubscribe(); if (pending) continueRender(handle!); };
  }, [draw, isRendering, store, name, frame]);

  return <AbsoluteFill ref={host} />;
};
