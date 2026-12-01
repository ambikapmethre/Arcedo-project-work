import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { BessContainer, Carport, EnergyPath, Factory, FloatingArray, House, RecyclingPlant, SolarRows, Substation, Tower, Trees } from './parts';
import { geo, useMats } from './materials';

type V3 = [number, number, number];

/** Zone centres, in continuum order: Arcedo Systems → Suryon → Alt+ → Storen → Vigor EV → EcoLoop. */
export const ZONES: V3[] = [
  [-46, 0, 8],   // C&I solar: factory, rooftop + ground arrays, floating pond
  [-24, 0, -16], // residential
  [0, 0, 12],    // generation: utility field + substation
  [24, 0, -14],  // storage yard
  [44, 0, 12],   // EV carport + chargers
  [64, 0, -12],  // recycling
];

/** Camera stops: 0 = overview, 1..6 = zones, 7 = closing overview. [position, target] */
export const STOPS: [V3, V3][] = [
  [[8, 92, 104], [8, 0, -2]],
  [[-30, 24, 40], [-46, 2, 4]],
  [[-10, 18, 10], [-24, 3, -16]],
  [[18, 30, 46], [0, 0, 8]],
  [[40, 18, 10], [24, 2, -14]],
  [[58, 16, 36], [44, 2, 10]],
  [[80, 22, 14], [64, 2, -12]],
  [[2, 74, 96], [10, 0, -2]],
];

const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), lookCur = new THREE.Vector3(8, 0, -2);
const ease = (t: number) => t * t * (3 - 2 * t);

type Props = { stage: React.MutableRefObject<number>; reduced: boolean; lowTier: boolean; active: number };

export function EcosystemScene({ stage, reduced, lowTier, active }: Props) {
  const m = useMats();
  const { camera, scene } = useThree();

  useEffect(() => {
    scene.background = new THREE.Color('#f2f7fb');
    scene.fog = new THREE.Fog('#f2f7fb', 120, 300);
  }, [scene]);

  useFrame((_, dt) => {
    const s = THREE.MathUtils.clamp(stage.current, 0, STOPS.length - 1);
    const i = Math.min(STOPS.length - 2, Math.floor(s));
    const f = ease(s - i);
    pos.set(...STOPS[i][0]).lerp(new THREE.Vector3(...STOPS[i + 1][0]), f);
    tgt.set(...STOPS[i][1]).lerp(new THREE.Vector3(...STOPS[i + 1][1]), f);
    const k = reduced ? 1 : 1 - Math.pow(0.002, dt);
    camera.position.lerp(pos, k);
    lookCur.lerp(tgt, k);
    camera.lookAt(lookCur);
  });

  const path = useMemo<V3[]>(() => [
    [-62, 0.3, 14], ...ZONES.flatMap(([x, , z], i) => [[x, 0.3, z + (i % 2 ? 9 : -9)] as V3, [x + 11, 0.3, z + (i % 2 ? -2 : 2)] as V3]), [80, 0.3, -14],
  ], []);

  const trees = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i < 46; i++) { const a = i * 2.39996; const r = 70 + (i % 7) * 6; out.push([8 + Math.cos(a) * r * 1.25, -2 + Math.sin(a) * r * 0.62]); }
    [[-34, -28], [-14, -28], [-30, -6], [-18, -4], [12, -28], [34, 2], [54, -28], [74, 2]].forEach((p) => out.push(p as [number, number]));
    return out;
  }, []);

  const sh = !lowTier;
  return (
    <>
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2} position={[0, 6, 6]} scale={[12, 6, 1]} color="#ffffff" />
        <Lightformer intensity={1} position={[-6, 3, -6]} scale={[10, 4, 1]} color="#cfe0f5" />
        <Lightformer intensity={0.8} position={[6, 1, -4]} scale={[8, 3, 1]} color="#ffd9b0" />
      </Environment>
      <hemisphereLight args={['#ffffff', '#c9d3de', 0.9]} />
      <directionalLight
        position={[-50, 80, 60]} intensity={2.1} color="#fff4e6" castShadow={sh}
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-100} shadow-camera-right={100} shadow-camera-top={70} shadow-camera-bottom={-70} shadow-camera-far={260} shadow-bias={-0.0004}
      />

      {/* base plate: a crisp architectural model sitting in fog */}
      <mesh geometry={geo.box} material={m.ground} position={[8, -0.5, -2]} scale={[420, 1, 260]} receiveShadow />
      <mesh geometry={geo.box} material={m.asphalt} position={[8, 0.02, -2]} scale={[150, 0.03, 2.4]} receiveShadow />

      {/* 1 Arcedo Systems: C&I */}
      <group position={ZONES[0]}>
        <Factory position={[0, 0, -6]} castShadow={sh} />
        <SolarRows position={[-2, 0, 10]} rows={3} cols={18} pitch={4.2} castShadow={sh} />
        <FloatingArray position={[-20, 0, 2]} w={12} d={10} />
        <Carport position={[16, 0, 4]} rotation={-Math.PI / 2} bays={4} cars={2} castShadow={sh} />
      </group>

      {/* 2 Suryon: homes with elevated rooftop PV */}
      <group position={ZONES[1]}>
        {[[-9, 0, 0], [1, 0, -2], [11, 0, 0], [-4, 0, 11], [7, 0, 10]].map((p, i) => <House key={i} position={p as V3} rotation={i * 0.18 - 0.2} castShadow={sh} />)}
      </group>

      {/* 3 Alt+: utility-scale generation + grid */}
      <group position={ZONES[2]}>
        <SolarRows position={[0, 0, 0]} rows={lowTier ? 5 : 7} cols={lowTier ? 18 : 26} pitch={4.4} castShadow={sh} />
        <Substation position={[-4, 0, -22]} />
        <Tower position={[8, 0, -24]} />
        <Tower position={[26, 0, -30]} />
      </group>

      {/* 4 Storen: BESS yard */}
      <group position={ZONES[3]}>
        <mesh geometry={geo.box} material={m.concrete} position={[0, 0.04, 0]} scale={[30, 0.08, 20]} receiveShadow />
        {[-9, 0, 9].flatMap((x) => [-5, 1, 7].map((z) => <BessContainer key={`${x}${z}`} position={[x, 0, z]} castShadow={sh} />))}
      </group>

      {/* 5 Vigor EV: solar carport with chargers */}
      <group position={ZONES[4]}>
        <Carport position={[0, 0, -4]} bays={6} cars={4} castShadow={sh} />
        <Carport position={[0, 0, 9]} bays={6} cars={3} castShadow={sh} />
      </group>

      {/* 6 EcoLoop: recycling */}
      <RecyclingPlant position={ZONES[5]} />

      <EnergyPath points={path} radius={0.22} speed={0.04} active={!reduced} />
      {/* active zone marker ring */}
      {active > 0 && active <= 6 && (
        <mesh position={[ZONES[active - 1][0], 0.08, ZONES[active - 1][2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[19, 19.4, 96]} />
          <meshBasicMaterial color="#fe9732" transparent opacity={0.9} />
        </mesh>
      )}
      <Trees points={trees} scale={1.4} />
    </>
  );
}
