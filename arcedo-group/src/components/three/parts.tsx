import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { geo, useMats } from './materials';

type V3 = [number, number, number];
const tmp = new THREE.Object3D();

/* ----------------------------------------------------------------
   SolarRows: instanced PV tables (modules + posts), one draw call each.
   rows × cols tables; each table carries `stack` modules in portrait.
------------------------------------------------------------------- */
export function SolarRows({
  position = [0, 0, 0], rotation = 0, rows = 6, cols = 10, tilt = 0.32, pitch = 4.2, colGap = 1.08,
  height = 0.9, stack = 2, legs = true, castShadow = true,
}: { position?: V3; rotation?: number; rows?: number; cols?: number; tilt?: number; pitch?: number; colGap?: number; height?: number; stack?: number; legs?: boolean; castShadow?: boolean }) {
  const m = useMats();
  const panels = useRef<THREE.InstancedMesh>(null);
  const posts = useRef<THREE.InstancedMesh>(null);
  const count = rows * cols * stack;
  const postCount = legs ? rows * Math.ceil(cols / 3) * 2 : 0;
  const mats = useMemo(() => [m.frame, m.frame, m.panelTop, m.frame, m.frame, m.frame], [m]);

  useLayoutEffect(() => {
    const pw = 1.0, ph = 1.7, depth = stack * ph;
    let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (let s = 0; s < stack; s++) {
      const x = (c - (cols - 1) / 2) * colGap;
      const along = (s - (stack - 1) / 2) * ph;
      const z = r * pitch - ((rows - 1) * pitch) / 2 + along * Math.cos(tilt);
      const y = height + Math.sin(tilt) * -along + 0.02;
      tmp.position.set(x, y, z); tmp.rotation.set(tilt, 0, 0); tmp.scale.set(pw * 0.98, 0.04, ph * 0.985);
      tmp.updateMatrix(); panels.current!.setMatrixAt(i++, tmp.matrix);
    }
    panels.current!.instanceMatrix.needsUpdate = true;
    if (legs && posts.current) {
      let j = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c += 3) for (const side of [-1, 1]) {
        const x = (c - (cols - 1) / 2) * colGap;
        const z = r * pitch - ((rows - 1) * pitch) / 2 + side * depth * 0.32;
        const h = height + Math.sin(tilt) * -side * depth * 0.32;
        tmp.position.set(x, h / 2, z); tmp.rotation.set(0, 0, 0); tmp.scale.set(0.07, h, 0.07);
        tmp.updateMatrix(); posts.current.setMatrixAt(j++, tmp.matrix);
      }
      posts.current.instanceMatrix.needsUpdate = true;
    }
  }, [rows, cols, tilt, pitch, colGap, height, stack, legs]);

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <instancedMesh ref={panels} args={[geo.box, mats as unknown as THREE.Material, count]} castShadow={castShadow} receiveShadow />
      {legs && <instancedMesh ref={posts} args={[geo.box, m.steel, postCount]} castShadow={castShadow} />}
    </group>
  );
}

/* ---------------- Battery energy storage container ---------------- */
export function BessContainer({ position = [0, 0, 0], rotation = 0, length = 6.1, castShadow = true }: { position?: V3; rotation?: number; length?: number; castShadow?: boolean }) {
  const m = useMats();
  const doors = Math.floor(length / 1.25);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo.box} material={m.concrete} position={[0, 0.12, 0]} scale={[length + 0.6, 0.24, 3]} receiveShadow />
      <mesh geometry={geo.box} material={m.container} position={[0, 1.54, 0]} scale={[length, 2.6, 2.44]} castShadow={castShadow} receiveShadow />
      <mesh geometry={geo.box} material={m.containerSeam} position={[0, 2.88, 0]} scale={[length + 0.04, 0.08, 2.48]} />
      {Array.from({ length: doors }).map((_, i) => (
        <mesh key={i} geometry={geo.box} material={m.containerSeam} position={[-length / 2 + (i + 0.5) * (length / doors), 1.5, 1.225]} scale={[0.03, 2.3, 0.02]} />
      ))}
      {Array.from({ length: doors }).map((_, i) => (
        <mesh key={'v' + i} geometry={geo.box} material={m.vent} position={[-length / 2 + (i + 0.5) * (length / doors), 2.35, 1.228]} scale={[0.6, 0.22, 0.02]} />
      ))}
      <mesh geometry={geo.box} material={m.hvac} position={[length / 2 + 0.35, 1.7, 0]} scale={[0.7, 1.6, 1.6]} castShadow={castShadow} />
      <mesh geometry={geo.cyl} material={m.vent} position={[length / 2 + 0.71, 1.95, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.9, 0.02, 0.9]} />
      <mesh geometry={geo.box} material={m.wallBlue} position={[-length / 2 + 0.9, 2.55, 1.23]} scale={[1.2, 0.18, 0.01]} />
    </group>
  );
}

/* ---------------- Industrial building with rooftop PV ---------------- */
export function Factory({ position = [0, 0, 0], rotation = 0, w = 22, d = 14, h = 6, castShadow = true }: { position?: V3; rotation?: number; w?: number; d?: number; h?: number; castShadow?: boolean }) {
  const m = useMats();
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo.box} material={m.wall} position={[0, h / 2, 0]} scale={[w, h, d]} castShadow={castShadow} receiveShadow />
      <mesh geometry={geo.box} material={m.roofMetal} position={[0, h + 0.1, 0]} scale={[w + 0.3, 0.2, d + 0.3]} receiveShadow />
      <mesh geometry={geo.box} material={m.wallBlue} position={[0, h * 0.78, d / 2 + 0.01]} scale={[w, 0.5, 0.02]} />
      <mesh geometry={geo.box} material={m.glass} position={[-w * 0.22, h * 0.36, d / 2 + 0.02]} scale={[w * 0.4, h * 0.42, 0.02]} />
      <mesh geometry={geo.box} material={m.containerSeam} position={[w * 0.25, h * 0.3, d / 2 + 0.02]} scale={[3.2, h * 0.6, 0.02]} />
      <SolarRows position={[0, h + 0.2, 0]} rows={Math.floor(d / 2.6)} cols={Math.floor(w / 1.12) - 1} tilt={0.18} pitch={2.4} height={0.35} stack={1} legs={false} castShadow={false} />
    </group>
  );
}

/* ---------------- Modern home with elevated rooftop PV (Suryon) ---------------- */
export function House({ position = [0, 0, 0], rotation = 0, castShadow = true }: { position?: V3; rotation?: number; castShadow?: boolean }) {
  const m = useMats();
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo.box} material={m.wall} position={[0, 1.6, 0]} scale={[7, 3.2, 6]} castShadow={castShadow} receiveShadow />
      <mesh geometry={geo.box} material={m.wall} position={[1.2, 4.4, -0.6]} scale={[4.6, 2.4, 4.8]} castShadow={castShadow} receiveShadow />
      <mesh geometry={geo.box} material={m.glassWarm} position={[-1.4, 1.5, 3.01]} scale={[3.2, 2, 0.02]} />
      <mesh geometry={geo.box} material={m.glass} position={[1.2, 4.3, 1.81]} scale={[3.2, 1.4, 0.02]} />
      <mesh geometry={geo.box} material={m.concrete} position={[0, 3.25, 0]} scale={[7.3, 0.12, 6.3]} />
      {/* elevated PV pergola on roof */}
      {[[-0.9, 5.6], [3.3, 5.6]].map(([x], i) => (
        <mesh key={i} geometry={geo.box} material={m.steel} position={[x, 6.2, 0.9]} scale={[0.08, 1.2, 0.08]} />
      ))}
      <SolarRows position={[1.2, 6.0, -0.6]} rows={1} cols={4} stack={2} tilt={0.2} pitch={3} height={0.8} legs={false} castShadow={castShadow} />
    </group>
  );
}

/* ---------------- Transmission tower (lattice abstraction) ---------------- */
export function Tower({ position = [0, 0, 0], h = 14 }: { position?: V3; h?: number }) {
  const m = useMats();
  const legs: V3[] = [[-1, 0, -1], [1, 0, -1], [-1, 0, 1], [1, 0, 1]];
  return (
    <group position={position}>
      {legs.map(([x, , z], i) => (
        <mesh key={i} geometry={geo.box} material={m.tower} position={[x * 0.55, h / 2, z * 0.55]} rotation={[z * -0.06, 0, x * 0.06]} scale={[0.12, h, 0.12]} castShadow />
      ))}
      {[0.55, 0.75, 0.92].map((f, i) => (
        <mesh key={'a' + i} geometry={geo.box} material={m.tower} position={[0, h * f, 0]} scale={[i === 2 ? 3.2 : 5 - i, 0.12, 0.16]} castShadow />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={'x' + i} geometry={geo.box} material={m.tower} position={[0, (h * (i + 0.5)) / 7, 0]} rotation={[0, (i % 2) * (Math.PI / 2), 0.7]} scale={[2 - i * 0.18, 0.05, 0.05]} />
      ))}
    </group>
  );
}

/* ---------------- Substation yard ---------------- */
export function Substation({ position = [0, 0, 0] }: { position?: V3 }) {
  const m = useMats();
  return (
    <group position={position}>
      <mesh geometry={geo.box} material={m.gravel} position={[0, 0.05, 0]} scale={[12, 0.1, 9]} receiveShadow />
      {[-3, 0, 3].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={geo.box} material={m.hvac} position={[0, 1.1, -1.5]} scale={[1.8, 2.2, 1.4]} castShadow />
          <mesh geometry={geo.box} material={m.vent} position={[0, 1.1, -0.78]} scale={[1.4, 1.6, 0.04]} />
          <mesh geometry={geo.cyl} material={m.tower} position={[-0.5, 3, -1.5]} scale={[0.12, 1.8, 0.12]} />
          <mesh geometry={geo.cyl} material={m.tower} position={[0.5, 3, -1.5]} scale={[0.12, 1.8, 0.12]} />
        </group>
      ))}
      <mesh geometry={geo.box} material={m.wall} position={[0, 1.4, 2.6]} scale={[7, 2.8, 3]} castShadow receiveShadow />
    </group>
  );
}

/* ---------------- Solar carport with EV chargers and cars ---------------- */
export function Carport({ position = [0, 0, 0], rotation = 0, bays = 6, cars = 4, castShadow = true }: { position?: V3; rotation?: number; bays?: number; cars?: number; castShadow?: boolean }) {
  const m = useMats();
  const span = bays * 2.8;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo.box} material={m.asphalt} position={[0, 0.03, 0]} scale={[span + 3, 0.06, 12]} receiveShadow />
      {Array.from({ length: bays + 1 }).map((_, i) => (
        <mesh key={i} geometry={geo.box} material={m.concrete} position={[-span / 2 + i * 2.8, 0.07, -1.6]} scale={[0.08, 0.02, 4.6]} />
      ))}
      {Array.from({ length: Math.ceil(bays / 2) + 1 }).map((_, i) => (
        <mesh key={'c' + i} geometry={geo.box} material={m.steel} position={[-span / 2 + i * 5.6, 1.8, -0.4]} scale={[0.22, 3.6, 0.22]} castShadow={castShadow} />
      ))}
      <mesh geometry={geo.box} material={m.steel} position={[0, 3.55, -0.4]} scale={[span + 0.4, 0.22, 0.25]} />
      <SolarRows position={[0, 3.3, -1.8]} rows={1} cols={Math.round(span / 1.04)} stack={4} tilt={0.1} pitch={3} height={0.35} legs={false} castShadow={castShadow} />
      {Array.from({ length: bays }).map((_, i) => (
        <group key={'ch' + i} position={[-span / 2 + 1.4 + i * 2.8, 0, 1.1]}>
          <mesh geometry={geo.box} material={m.charger} position={[0, 0.85, 0]} scale={[0.5, 1.7, 0.32]} castShadow={castShadow} />
          <mesh geometry={geo.box} material={m.chargerGlow} position={[0, 1.2, 0.17]} scale={[0.32, 0.5, 0.01]} />
        </group>
      ))}
      {Array.from({ length: cars }).map((_, i) => (
        <Car key={'car' + i} position={[-span / 2 + 1.4 + i * 2.8 * (bays / cars), 0, -1.9]} dark={i % 3 === 1} />
      ))}
    </group>
  );
}

export function Car({ position = [0, 0, 0], rotation = 0, dark = false }: { position?: V3; rotation?: number; dark?: boolean }) {
  const m = useMats();
  const body = dark ? m.carDark : m.car;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo.box} material={body} position={[0, 0.55, 0]} scale={[1.8, 0.62, 4.2]} castShadow />
      <mesh geometry={geo.box} material={m.glass} position={[0, 1.08, -0.2]} scale={[1.6, 0.5, 2.3]} castShadow />
      {[[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].map(([x, z], i) => (
        <mesh key={i} geometry={geo.cyl} material={m.vent} position={[x, 0.32, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.64, 0.24, 0.64]} />
      ))}
    </group>
  );
}

/* ---------------- Recycling facility (EcoLoop) ---------------- */
export function RecyclingPlant({ position = [0, 0, 0], rotation = 0 }: { position?: V3; rotation?: number }) {
  const m = useMats();
  const teeth = 6;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo.box} material={m.concrete} position={[0, 0.05, 2]} scale={[24, 0.1, 18]} receiveShadow />
      <mesh geometry={geo.box} material={m.wall} position={[0, 3, -2]} scale={[18, 6, 9]} castShadow receiveShadow />
      {Array.from({ length: teeth }).map((_, i) => (
        <mesh key={i} geometry={geo.box} material={m.roofMetal} position={[-7.5 + i * 3, 6.7, -2]} rotation={[0, 0, 0.5]} scale={[3.4, 0.14, 9]} castShadow />
      ))}
      <mesh geometry={geo.box} material={m.recycle} position={[0, 4.9, 2.51]} scale={[18, 0.5, 0.02]} />
      <mesh geometry={geo.box} material={m.vent} position={[4, 2, 2.52]} scale={[4, 4, 0.02]} />
      {/* pallets of end-of-life modules */}
      {Array.from({ length: 6 }).map((_, i) => (
        <group key={'p' + i} position={[-8 + (i % 3) * 2.6, 0, 6 + Math.floor(i / 3) * 2.8]}>
          <mesh geometry={geo.box} material={m.trunk} position={[0, 0.1, 0]} scale={[2, 0.2, 1.2]} />
          {Array.from({ length: 3 + (i % 3) }).map((_, k) => (
            <mesh key={k} geometry={geo.box} material={m.panelTop} position={[0, 0.25 + k * 0.08, 0]} scale={[1.85, 0.06, 1.1]} castShadow />
          ))}
        </group>
      ))}
      {/* sorted battery modules */}
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh key={'b' + i} geometry={geo.box} material={i % 2 ? m.hvac : m.vent} position={[2 + i * 1.5, 0.5, 7]} scale={[1.1, 1, 1.1]} castShadow />
      ))}
      <BessContainer position={[8, 0, 7]} rotation={Math.PI / 2} length={5} />
    </group>
  );
}

/* ---------------- Floating array on water ---------------- */
export function FloatingArray({ position = [0, 0, 0], w = 16, d = 10 }: { position?: V3; w?: number; d?: number }) {
  const m = useMats();
  return (
    <group position={position}>
      <mesh geometry={geo.box} material={m.water} position={[0, 0.02, 0]} scale={[w + 8, 0.04, d + 8]} receiveShadow />
      <mesh geometry={geo.box} material={m.float} position={[0, 0.12, 0]} scale={[w, 0.12, d]} receiveShadow />
      <SolarRows position={[0, 0.1, 0]} rows={Math.floor(d / 2)} cols={Math.floor(w / 1.1)} stack={1} tilt={0.22} pitch={2} height={0.3} legs={false} />
    </group>
  );
}

/* ---------------- Trees (instanced) ---------------- */
export function Trees({ points, scale = 1 }: { points: [number, number][]; scale?: number }) {
  const m = useMats();
  const crowns = useRef<THREE.InstancedMesh>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    points.forEach(([x, z], i) => {
      const s = scale * (0.8 + ((i * 37) % 10) / 20);
      tmp.position.set(x, 1.0 * s, z); tmp.rotation.set(0, i, 0); tmp.scale.set(0.3 * s, 2 * s, 0.3 * s);
      tmp.updateMatrix(); trunks.current!.setMatrixAt(i, tmp.matrix);
      tmp.position.set(x, 2.4 * s, z); tmp.scale.set(1.7 * s, 2.4 * s, 1.7 * s);
      tmp.updateMatrix(); crowns.current!.setMatrixAt(i, tmp.matrix);
    });
    crowns.current!.instanceMatrix.needsUpdate = true; trunks.current!.instanceMatrix.needsUpdate = true;
  }, [points, scale]);
  return (
    <group>
      <instancedMesh ref={trunks} args={[geo.cyl, m.trunk, points.length]} />
      <instancedMesh ref={crowns} args={[geo.sphere, m.tree, points.length]} castShadow />
    </group>
  );
}

/* ---------------- Distant skyline (instanced, emissive windows) ---------------- */
export function Skyline({ position = [0, 0, -160], count = 70, spread = 260, seed = 3 }: { position?: V3; count?: number; spread?: number; seed?: number }) {
  const m = useMats();
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    let s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < count; i++) {
      const x = (rnd() - 0.5) * spread;
      const centre = 1 - Math.min(1, Math.abs(x) / (spread * 0.5));
      const h = 8 + rnd() * 26 + centre * centre * 46 * rnd();
      const w = 5 + rnd() * 7;
      tmp.position.set(x, h / 2, (rnd() - 0.5) * 40); tmp.rotation.set(0, 0, 0); tmp.scale.set(w, h, w * (0.7 + rnd() * 0.6));
      tmp.updateMatrix(); ref.current!.setMatrixAt(i, tmp.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [count, spread, seed]);
  return <instancedMesh ref={ref} args={[geo.box, m.city, count]} position={position} />;
}

/* ----------------------------------------------------------------
   EnergyPath: tube along a curve with a travelling pulse (custom shader).
   Additive orange: the one "energy" accent of every scene.
------------------------------------------------------------------- */
export function EnergyPath({ points, radius = 0.12, speed = 0.08, active = true, color = '#fe9732', opacity = 1 }: { points: V3[]; radius?: number; speed?: number; active?: boolean; color?: string; opacity?: number }) {
  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    return new THREE.TubeGeometry(curve, 400, radius, 8, false);
  }, [points, radius]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uTime; uniform vec3 uColor; uniform float uOpacity;
      void main(){
        float base = 0.28;
        float p = fract(vUv.x * 6.0 - uTime);
        float pulse = smoothstep(0.0, 0.18, p) * (1.0 - smoothstep(0.18, 0.5, p));
        float a = (base + pulse * 1.6) * uOpacity;
        gl_FragColor = vec4(uColor * (0.8 + pulse), a);
      }`,
  }), [color, opacity]);
  useFrame((_, dt) => { if (active) mat.uniforms.uTime.value += dt * speed * 6; });
  useLayoutEffect(() => () => { geom.dispose(); mat.dispose(); }, [geom, mat]);
  return <mesh geometry={geom} material={mat} />;
}
