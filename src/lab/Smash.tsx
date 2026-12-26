import { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, random } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { arabic, enter, hit, useT } from '../agent/kit';

// فيزياء حقيقية: جدار ينكسر. المحاكاة تنحسب مرة وحدة كاملة وبعدها كل فريم يقرأ منها، فالرندر ثابت
const COLS = 9, ROWS = 17, STEP = 1 / 120, STEPS = 420, N = COLS * ROWS + 1, HIT = 1.05;
let sim: Float32Array | null = null;
const simulate = async () => {
  if (sim) return;
  await RAPIER.init();
  const w = new RAPIER.World({ x: 0, y: -9.8, z: 0 });
  w.timestep = STEP;
  w.createCollider(RAPIER.ColliderDesc.cuboid(40, 0.1, 40).setTranslation(0, -0.1, 0).setFriction(0.9));
  const bodies = Array.from({ length: N - 1 }, (_, i) => {
    const r = Math.floor(i / COLS), c = i % COLS;
    const b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation((c - (COLS - 1) / 2) * 1.02 + (r % 2 ? 0.25 : -0.25), 0.25 + r * 0.5, 0));
    w.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 0.248, 0.3).setDensity(1).setFriction(0.7).setRestitution(0.05), b);
    return b;
  });
  const ball = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0.3, 5.1, 9).setLinvel(0, 0.6, -34).setCcdEnabled(true));
  w.createCollider(RAPIER.ColliderDesc.ball(0.62).setDensity(9).setRestitution(0.1), ball);
  bodies.push(ball);
  const out = new Float32Array(STEPS * N * 7);
  for (let s = 0; s < STEPS; s++) {
    bodies.forEach((b, i) => { const p = b.translation(), q = b.rotation(); out.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], (s * N + i) * 7); });
    w.step();
  }
  w.free();
  sim = out;
};

// زمن المحاكاة: عادي لين الضربة، بعدها بطيء جداً، ثم يرجع
const simTime = (t: number) => interpolate(t, [0, HIT - 0.27, HIT, 2.5, 4], [0, 0, 0.27, 0.62, 2.6], { extrapolateRight: 'clamp' });

const Scene = ({ t }: { t: number }) => {
  const cam = useThree((s) => s.camera);
  const k = interpolate(t, [0, 4], [0, 1], { easing: Easing.bezier(0.3, 0, 0.3, 1) }), shake = hit(t, HIT, 0.16) * 0.35;
  cam.position.set(3.4 - 5.5 * k + shake * Math.sin(t * 90), 3.2 + shake * Math.cos(t * 77), 13.5 - 1.5 * k);
  cam.lookAt(0, 4.7, 0);
  const [bricks] = useState(() => {
    const m = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.485, 0.6, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.38, metalness: 0.25 }), N - 1);
    for (let i = 0; i < N - 1; i++) m.setColorAt(i, new THREE.Color().setHSL(0.995, 0.75, 0.1 + 0.13 * random(`b${i}`)));
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    return m;
  });
  const f = Math.min(simTime(t) / STEP, STEPS - 2), s0 = Math.floor(f), u = f - s0;
  const at = (i: number) => {
    const a = (s0 * N + i) * 7, b = a + N * 7, d = sim!;
    return { p: new THREE.Vector3(d[a], d[a + 1], d[a + 2]).lerp(new THREE.Vector3(d[b], d[b + 1], d[b + 2]), u), q: new THREE.Quaternion(d[a + 3], d[a + 4], d[a + 5], d[a + 6]).slerp(new THREE.Quaternion(d[b + 3], d[b + 4], d[b + 5], d[b + 6]), u) };
  };
  const mx = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < N - 1; i++) { const { p, q } = at(i); bricks.setMatrixAt(i, mx.compose(p, q, one)); }
  bricks.instanceMatrix.needsUpdate = true;
  const ball = at(N - 1).p, flash = hit(t, HIT, 0.25);
  return (
    <>
      <color attach="background" args={['#050406']} />
      <fog attach="fog" args={['#050406', 14, 34]} />
      <ambientLight intensity={0.25} />
      <spotLight position={[7, 13, 9]} angle={0.55} penumbra={0.8} intensity={900} color="#ffd9c2" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <pointLight position={[-7, 5, -5]} intensity={260} color="#ff2d3f" />
      <pointLight position={[ball.x, ball.y, ball.z]} intensity={120 + 900 * flash} color="#5affc8" distance={16} />
      <primitive object={bricks} />
      <mesh position={ball}><sphereGeometry args={[0.62, 48, 48]} /><meshBasicMaterial color={new THREE.Color('#5affc8').multiplyScalar(2.4)} toneMapped={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#0b080a" roughness={0.45} metalness={0.5} /></mesh>
      <EffectComposer multisampling={4}><Bloom intensity={0.9} luminanceThreshold={0.6} mipmapBlur /><Vignette offset={0.25} darkness={0.75} /></EffectComposer>
    </>
  );
};

export const Smash = () => {
  const t = useT(), [ready, setReady] = useState(!!sim), [handle] = useState(() => delayRender('rapier'));
  useEffect(() => { simulate().then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#050406' }}>
      {ready ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 46, near: 0.1, far: 100 }} gl={{ antialias: false }}><Scene t={t} /></ThreeCanvas> : null}
      <AbsoluteFill style={{ backgroundColor: '#d9fff0', opacity: 0.55 * hit(t, HIT, 0.05) }} />
      <div dir="rtl" style={{ position: 'absolute', top: 230, left: 60, right: 140, display: 'flex', gap: 28, justifyContent: 'center', fontFamily: arabic, fontSize: 118, color: 'white', textShadow: '0 10px 60px #000' }}>
        {['طاح', 'الجدار'].map((w, i) => { const k = enter(t, HIT + 0.12 + i * 0.16, 0.5); return <span key={w} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 60}px) scale(${1.25 - 0.25 * k})`, filter: `blur(${(1 - k) * 14}px)`, color: i ? '#5affc8' : 'white' }}>{w}</span>; })}
      </div>
    </AbsoluteFill>
  );
};
