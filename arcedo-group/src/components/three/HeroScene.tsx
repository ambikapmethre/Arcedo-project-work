import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { BessContainer, EnergyPath, Skyline, SolarRows, Trees, Tower } from './parts';
import { useMats, geo } from './materials';

/* Blue-hour sky dome: navy zenith → corporate blue → warm horizon glow around the low sun. */
const SUN_DIR = new THREE.Vector3(-0.62, 0.075, -0.78).normalize();
function SkyDome({ radius = 600 }: { radius?: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN_DIR } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      varying vec3 vDir; uniform vec3 uSun;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 zenith = vec3(0.035,0.09,0.17);
        vec3 mid = vec3(0.09,0.29,0.52);
        vec3 horizon = vec3(0.62,0.62,0.66);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.22, h));
        col = mix(col, zenith, smoothstep(0.2, 0.75, h));
        float s = max(dot(normalize(vDir), uSun), 0.0);
        col += vec3(1.0,0.55,0.18) * pow(s, 6.0) * 0.55 * (1.0 - smoothstep(0.0,0.5,h));
        col += vec3(1.0,0.72,0.42) * pow(s, 64.0) * 1.4;
        col = mix(col, vec3(0.96,0.6,0.3), (1.0 - smoothstep(-0.02, 0.07, h)) * 0.35 * pow(s,1.5));
        gl_FragColor = vec4(col, 1.0);
      }`,
  }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  return <mesh geometry={geo.sphere} material={mat} scale={radius * 2} />;
}

type Props = { progress: React.MutableRefObject<number>; intro: boolean; pointer: boolean; reduced: boolean; lowTier: boolean };

/**
 * Hero: a solar field in blue hour, storage yard mid-ground, city on the horizon.
 * Camera: short dolly-in on load, gentle pointer parallax, rises and tilts down as the page scrolls.
 */
export function HeroScene({ progress, intro, pointer, reduced, lowTier }: Props) {
  const m = useMats();
  const { camera, scene } = useThree();
  const t0 = useRef<number | null>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    scene.fog = new THREE.Fog('#8d94a3', 90, 460);
    scene.background = new THREE.Color('#0b1d33');
    if (!pointer) return;
    const on = (e: PointerEvent) => { mouse.current.x = e.clientX / innerWidth - 0.5; mouse.current.y = e.clientY / innerHeight - 0.5; };
    addEventListener('pointermove', on, { passive: true });
    return () => removeEventListener('pointermove', on);
  }, [scene, pointer]);

  useFrame((state, dt) => {
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - t0.current;
    const k = reduced || !intro ? 1 : 1 - Math.pow(1 - Math.min(1, t / 3.2), 3); // intro dolly ease-out
    const p = progress.current; // 0..1 scroll through hero
    const mx = mouse.current.x, my = mouse.current.y;
    const x = 6 + mx * 2.2;
    const y = THREE.MathUtils.lerp(9, 5.2, k) + p * 16 - my * 0.8;
    const z = THREE.MathUtils.lerp(64, 42, k) - p * 10;
    const damp = reduced ? 1 : 1 - Math.pow(0.0015, dt);
    camera.position.x += (x - camera.position.x) * damp;
    camera.position.y += (y - camera.position.y) * damp;
    camera.position.z += (z - camera.position.z) * damp;
    look.set(-4 + mx * 1.2, 3.2 - p * 7, -30 - p * 6);
    camera.lookAt(look);
  });

  const trees = useMemo(() => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 26; i++) pts.push([-70 + i * 6 + Math.sin(i * 3.1) * 2, -58 + Math.cos(i * 1.7) * 3]);
    for (let i = 0; i < 10; i++) pts.push([44 + Math.sin(i) * 4, -10 - i * 5]);
    return pts;
  }, []);

  return (
    <>
      <SkyDome />
      <Environment resolution={128} frames={1}>
        <SkyDome radius={50} />
      </Environment>
      <hemisphereLight args={['#9cc1e6', '#2a3442', 0.55]} />
      <directionalLight
        position={[SUN_DIR.x * 120, 34, SUN_DIR.z * 120]} intensity={2.6} color="#ffc48a" castShadow={!lowTier}
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={60} shadow-camera-bottom={-60} shadow-camera-far={300} shadow-bias={-0.0004}
      />
      <directionalLight position={[40, 30, 60]} intensity={0.35} color="#9fc6ff" />

      {/* ground */}
      <mesh geometry={geo.box} material={m.ground} position={[0, -0.5, -60]} scale={[700, 1, 400]} receiveShadow />
      <mesh geometry={geo.box} material={m.gravel} position={[-6, 0.01, 0]} scale={[90, 0.02, 60]} receiveShadow />

      {/* foreground PV field: two blocks either side of a service road */}
      <SolarRows position={[-26, 0, 6]} rows={lowTier ? 6 : 8} cols={lowTier ? 14 : 20} pitch={5} height={1.1} castShadow={!lowTier} />
      <SolarRows position={[14, 0, 6]} rows={lowTier ? 6 : 8} cols={lowTier ? 12 : 18} pitch={5} height={1.1} castShadow={!lowTier} />
      <mesh geometry={geo.box} material={m.asphalt} position={[-4.5, 0.03, 4]} scale={[3.2, 0.04, 60]} receiveShadow />

      {/* storage yard */}
      {[-30, -20, -10, 0].map((x, i) => <BessContainer key={x} position={[x, 0, -30 - (i % 2) * 0.4]} castShadow={!lowTier} />)}
      {[-30, -20, -10, 0].map((x) => <BessContainer key={'b' + x} position={[x, 0, -36]} castShadow={false} />)}
      <mesh geometry={geo.box} material={m.concrete} position={[-15, 0.02, -33]} scale={[44, 0.04, 14]} receiveShadow />

      {/* grid connection */}
      <Tower position={[18, 0, -40]} />
      <Tower position={[46, 0, -70]} />
      <EnergyPath points={[[-4.5, 0.4, 30], [-4.5, 0.4, 0], [-6, 0.6, -24], [-15, 0.6, -33], [10, 4, -38], [18, 12.5, -40], [46, 12.5, -70]]} radius={0.09} speed={0.05} active={!reduced} />

      <Trees points={trees} scale={1.3} />
      <group scale={[1, 0.55, 1]}><Skyline position={[-30, 0, -330]} count={lowTier ? 50 : 90} spread={420} /></group>
    </>
  );
}
