import { useMemo } from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Bloom, ChromaticAberration, DepthOfField, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { arabic, enter, hit, linear, mono, useT } from '../agent/kit';
import city from './kafd.json';

// مدينة حقيقية من OpenStreetMap: مباني بنوافذ مضيئة + سيارات على الشوارع + عدسة سينمائية
const HOT = '#ff7a2f', ICE = '#bfe6ff';
const target = city.b.reduce((a, b) => (b.h > a.h ? b : a));
const TX = target.p.reduce((s, p) => s + p[0], 0) / target.p.length, TZ = -target.p.reduce((s, p) => s + p[1], 0) / target.p.length;

const camera = (t: number, cam: THREE.PerspectiveCamera) => {
  const k = interpolate(t, [0, 4.2], [0, 1], { extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const a = 0.5 + k * 1.75 + t * 0.03, r = 1500 - 560 * k, y = 1000 - 480 * k;
  cam.position.set(TX + Math.sin(a) * r, y, TZ + Math.cos(a) * r);
  cam.lookAt(TX, 60 + 75 * k, TZ);
  cam.updateMatrixWorld();
  return cam;
};

const buildings = () => {
  const geos = city.b.map((b, i) => {
    const s = new THREE.Shape(b.p.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: b.h, bevelEnabled: false }).rotateX(-Math.PI / 2);
    g.setAttribute('seed', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(b === target ? -1 : (i * 0.6180339) % 1), 1));
    return g;
  });
  return mergeGeometries(geos);
};

const facade = { uniforms: { uT: { value: 0 } }, vertexShader: `
  attribute float seed; varying vec3 vP, vN; varying float vS, vD;
  void main(){ vP=position; vN=normal; vS=seed; vec4 m=modelViewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`,
fragmentShader: `
  varying vec3 vP, vN; varying float vS, vD; uniform float uT;
  float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
  void main(){
    float hero=step(vS,-.5), wall=1.-smoothstep(.4,.6,abs(vN.y));
    vec2 t=normalize(vec2(vN.z,-vN.x)+1e-5); vec2 g=vec2(dot(vP.xz,t)/3.4, vP.y/4.);
    vec2 w=fwidth(g), f=abs(fract(g)-.5), a=1.-smoothstep(vec2(.3),vec2(.3)+w+.02,f);
    float r=h(vec3(floor(g),floor(vS*97.))), on=step(hero>.5?.6:.78,r)*step(.25,h(vec3(floor(g.y/3.),vS,7.)))*(.55+.45*h(vec3(floor(g.yx),3.)));
    float win=mix(.12*on+.05, a.x*a.y*on, 1.-smoothstep(.35,.9,max(w.x,w.y)))*wall;
    vec3 warm=mix(vec3(1.,.55,.22),vec3(.75,.9,1.),step(.6,h(vec3(floor(g.y),vS,1.))));
    if(hero>.5) warm=mix(vec3(1.,.42,.12),vec3(1.,.8,.6),r);
    vec3 c=vec3(.02,.03,.048)*(1.+1.4*max(dot(vN,normalize(vec3(.5,.7,.4))),0.));
    c+=warm*win*(hero>.5?1.7:1.05); c+=vec3(.05,.08,.12)*pow(1.-abs(vN.y),2.)*smoothstep(0.,1.,vP.y/300.)*wall; c+=vec3(.20,.09,.03)*exp(-max(vP.y,0.)*.05)*wall;
    float scan=exp(-abs(vP.y-mod(uT*170.,460.))*.09)*hero; c+=vec3(1.,.4,.1)*scan*1.6;
    c=mix(c,vec3(.016,.026,.045),1.-exp(-vD*.00055)); gl_FragColor=vec4(clamp(c,0.,4.),1.); // بدون clamp تطلع ومضة بيضاء بفريم واحد على حواف المباني
  }` };

const roads = city.r.map((r) => {
  const v = r.p.map(([x, y]) => new THREE.Vector3(x, 1.5, -y)), at = [0];
  for (let i = 1; i < v.length; i++) at.push(at[i - 1] + v[i].distanceTo(v[i - 1]));
  return { v, at, len: at[at.length - 1], big: r.big };
});
const streets = mergeGeometries(roads.flatMap((r) => r.v.slice(1).map((b, i) => {
  const a = r.v[i], d = b.clone().sub(a), g = new THREE.PlaneGeometry(r.big ? 20 : 11, d.length() + 6).rotateX(-Math.PI / 2).rotateY(Math.atan2(d.x, d.z));
  return g.translate((a.x + b.x) / 2, 0.6, (a.z + b.z) / 2);
})));
const cars = roads.flatMap((r, i) => Array.from({ length: Math.floor(r.len / (r.big ? 26 : 60)) }, (_, j) => ({ r, o: (j * 0.7548777 + i * 0.31) % 1, s: 14 + ((i * 7 + j * 13) % 9), dir: (i + j) % 2 })));

const World = ({ t }: { t: number }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera(t, cam);
  const geo = useMemo(buildings, []);
  const mat = useMemo(() => new THREE.ShaderMaterial(facade), []);
  mat.uniforms.uT.value = t;
  const inst = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 1.6, 7), new THREE.MeshBasicMaterial({ toneMapped: false }), cars.length);
    cars.forEach((c, i) => m.setColorAt(i, new THREE.Color(c.dir ? '#ff3a1c' : '#ffe2b8').multiplyScalar(2.2)));
    m.frustumCulled = false;
    return m;
  }, []);
  const o = new THREE.Object3D();
  cars.forEach((c, i) => {
    const raw = (c.o * c.r.len + c.s * t) % c.r.len, d = c.dir ? raw : c.r.len - raw;
    let k = 1; while (k < c.r.at.length - 1 && c.r.at[k] < d) k++;
    const a = c.r.v[k - 1], b = c.r.v[k];
    o.position.lerpVectors(a, b, (d - c.r.at[k - 1]) / Math.max(c.r.at[k] - c.r.at[k - 1], 0.01)); o.lookAt(b.x + 0.01, b.y, b.z);
    o.translateX(c.dir ? 4 : -4); o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  return (
    <>
      <color attach="background" args={['#04070c']} />
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[9000, 9000]} /><meshBasicMaterial color="#070b12" /></mesh>
      <mesh geometry={streets}><meshBasicMaterial color="#3a1d0d" /></mesh>
      <mesh geometry={geo} material={mat} />
      <primitive object={inst} />
      <EffectComposer multisampling={4}>
        <DepthOfField target={[TX, 180, TZ]} focalLength={0.02} bokehScale={1.1} />
        <Bloom intensity={1.1} luminanceThreshold={0.35} luminanceSmoothing={0.3} mipmapBlur />
        <ChromaticAberration offset={new THREE.Vector2(0.0011, 0.0004)} radialModulation modulationOffset={0.35} />
        <Vignette offset={0.25} darkness={0.8} />
      </EffectComposer>
    </>
  );
};

const FOV = 38;
const project = (t: number, y: number) => {
  const c = camera(t, new THREE.PerspectiveCamera(FOV, 1080 / 1920, 1, 8000));
  const p = new THREE.Vector3(TX, y, TZ).project(c);
  return { x: (p.x + 1) * 540, y: (1 - p.y) * 960 };
};

export const City = () => {
  const t = useT(), top = project(t, target.h), bot = project(t, 0), lock = enter(t, 2.3, 0.5);
  const bh = bot.y - top.y, pad = 60 * (1 - lock) + 34, bw = bh * 0.34 + pad * 2;
  const meters = Math.round(target.h * linear(t, 2.6, 0.8));
  return (
    <AbsoluteFill style={{ backgroundColor: '#04070c' }}>
      <ThreeCanvas width={1080} height={1920} camera={{ fov: FOV, near: 1, far: 8000 }} gl={{ antialias: false }}><World t={t} /></ThreeCanvas>
      <div style={{ position: 'absolute', left: top.x - bw / 2, top: top.y - pad, width: bw, height: bh + pad * 2, opacity: lock, background: ['0 0', '100% 0', '0 100%', '100% 100%'].map((p) => `linear-gradient(${HOT},${HOT}) ${p}/44px 4px no-repeat, linear-gradient(${HOT},${HOT}) ${p}/4px 44px no-repeat`).join(',') }} />
      <AbsoluteFill style={{ opacity: lock, background: 'radial-gradient(ellipse 70% 20% at 66% 72%, rgba(2,4,8,.85), transparent)' }} />
      <div dir="rtl" style={{ position: 'absolute', right: 150, top: 1230, fontFamily: arabic, color: 'white', textShadow: '0 6px 40px #000' }}>
        <div style={{ fontSize: 60, opacity: enter(t, 2.45), transform: `translateY(${(1 - enter(t, 2.45)) * 40}px)` }}>أطول برج في الحي</div>
        <div dir="ltr" style={{ textAlign: 'right', fontFamily: mono, fontWeight: 700, fontSize: 150, lineHeight: 1.05, color: HOT, opacity: enter(t, 2.6), textShadow: `0 0 ${50 + 60 * hit(t, 3.4)}px ${HOT}88` }}>{meters}<span style={{ fontSize: 64, color: ICE }}> m</span></div>
      </div>
      <div style={{ position: 'absolute', left: 64, top: 150, fontFamily: mono, color: ICE, fontSize: 28, lineHeight: 1.5, opacity: enter(t, 0.2) }}>
        <div style={{ fontWeight: 700, fontSize: 44, color: 'white' }}>KAFD / RIYADH</div>
        <div>{city.lat.toFixed(4)}°N {city.lon.toFixed(4)}°E</div>
        <div style={{ color: HOT }}>{city.b.length} BUILDINGS</div>
      </div>
      <div style={{ position: 'absolute', left: 64, bottom: 380, fontFamily: mono, fontSize: 22, color: '#8fa5b8' }}>© OpenStreetMap</div>
    </AbsoluteFill>
  );
};
