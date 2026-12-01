import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Sky } from '@react-three/drei';
import { geo, useMats } from './materials';
import { BessContainer, Substation, Tower } from './parts';

/*
 * "Follow the sun": a utility-scale field of single-axis trackers at sunrise.
 *  • Rows of 2P module tables on torque tubes (axis north-south = z); every row turns to face the sun.
 *  • The pointer steers the sun's azimuth; trackers follow with damping, as real trackers do.
 *  • `progress` (0→1, from the page scroll) drives one camera move: macro on a module → reveal the
 *    rows → aerial over the plant, while the sun climbs and energy flows to the substation.
 */
type Props = {
  progress: React.MutableRefObject<number>;
  intro: React.MutableRefObject<number>;
  pointer: React.MutableRefObject<number>;   // −1 … 1 (left … right)
  onTilt?: (deg: number) => void;
  lowTier: boolean;
  reduced: boolean;
};

const ROW_SPACING = 5.2, TUBE_H = 1.75, MOD_W = 1.02, MOD_L = 2.0, ROW_Z0 = 6;
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: THREE.Vector3, b: THREE.Vector3, t: number, out: THREE.Vector3) => out.copy(a).lerp(b, t);

/* camera keyframes: [position, look-at] */
const K = [
  [new THREE.Vector3(1.6, 2.35, 9.5), new THREE.Vector3(-0.4, 1.55, -40)],   // macro: down the first row, glass in the foreground
  [new THREE.Vector3(14, 11, 26), new THREE.Vector3(-2, 0, -38)],             // reveal: rows to the horizon
  [new THREE.Vector3(30, 27, 34), new THREE.Vector3(2, 0, -84)],              // drone: low over the rows, plant + substation + grid in haze
] as const;

/* a small seeded random, so the forest is the same on every load */
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* A tree line with depth: instanced crowns in several rows, varied size and green, softened by the haze.
   (Replaces the single row of identical blobs.) */
function Forest({ z, count }: { z: number; count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }), []);
  const geom = useMemo(() => new THREE.IcosahedronGeometry(0.5, 1), []);
  useEffect(() => () => { mat.dispose(); geom.dispose(); }, [mat, geom]);
  useLayoutEffect(() => {
    const im = ref.current; if (!im) return;
    const r = rng(7), o = new THREE.Object3D(), c = new THREE.Color();
    const greens = ['#4f6b45', '#5d7a4c', '#6c8657', '#47603f', '#7a8f5c', '#3f5638'];
    for (let i = 0; i < count; i++) {
      const band = r();                                    // 0 = front of the tree line, 1 = back
      const x = -420 + r() * 840, zz = z - band * 70 - r() * 8;
      const s = 5 + r() * 7 + band * 3;
      o.position.set(x, s * 0.42, zz);
      o.scale.set(s * (0.9 + r() * 0.4), s * (0.75 + r() * 0.5), s * (0.9 + r() * 0.4));
      o.rotation.set(0, r() * Math.PI, 0);
      o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, c.set(greens[Math.floor(r() * greens.length)]).multiplyScalar(0.85 + r() * 0.3));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [count, z]);
  return <instancedMesh ref={ref} args={[geom, mat, count]} frustumCulled={false} />;
}

function groundTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#8f8a6e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const v = 110 + Math.random() * 70;
    g.fillStyle = `rgba(${v + 18},${v + 12},${v - 18},${0.25 + Math.random() * 0.35})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 160); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* energy streaming along a polyline (additive, pulse moving forward) */
function EnergyTrail({ points, strength }: { points: THREE.Vector3[]; strength: React.MutableRefObject<number> }) {
  // a bright core and a soft outer glow, with pulses of light travelling towards the grid
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.05), [points]);
  const core = useMemo(() => new THREE.TubeGeometry(curve, 240, 0.16, 8, false), [curve]);
  const glow = useMemo(() => new THREE.TubeGeometry(curve, 240, 0.55, 8, false), [curve]);
  const make = (base: number, gain: number) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uT, uA;
      void main(){ float p = fract(vUv.x * 4.0 - uT); float pulse = smoothstep(0.0,0.1,p) * (1.0 - smoothstep(0.1,0.5,p));
        float edge = 1.0 - abs(vUv.y - 0.5) * 2.0;
        gl_FragColor = vec4(vec3(1.0,0.64,0.24) * (1.0 + pulse), (${base.toFixed(2)} + pulse * ${gain.toFixed(2)}) * uA * mix(0.6, 1.0, edge)); }`,
  });
  const coreMat = useMemo(() => make(0.45, 1.6), []); // eslint-disable-line react-hooks/exhaustive-deps
  const glowMat = useMemo(() => make(0.05, 0.28), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { core.dispose(); glow.dispose(); coreMat.dispose(); glowMat.dispose(); }, [core, glow, coreMat, glowMat]);
  useFrame((_, dt) => {
    for (const mm of [coreMat, glowMat]) { mm.uniforms.uT.value += dt * 0.38; mm.uniforms.uA.value = strength.current; }
  });
  return (<><mesh geometry={glow} material={glowMat} /><mesh geometry={core} material={coreMat} /></>);
}

/* A high cloud deck: animated fbm on a large plane, lit warm on the sun side, darker underneath.
   Seen at a grazing angle from the low camera it reads as a real morning sky. */
function CloudDeck({ sun }: { sun: THREE.Vector3 }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0.1, -1) }, uWarm: { value: 1 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec2 vUv; varying vec3 vW; uniform float uT, uWarm; uniform vec3 uSun;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 6; k++){ s += a * n(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
      void main(){
        vec2 p = vW.xz * 0.0011 + vec2(uT * 0.006, uT * 0.0025);
        float base = fbm(p);
        float d = smoothstep(0.43, 0.70, base);                          // cloud coverage
        float lit = smoothstep(0.45, 0.85, fbm(p + uSun.xz * 0.06));     // brighter on the sun side
        vec3 shade = vec3(0.36, 0.40, 0.50);
        vec3 bright = mix(vec3(1.0, 0.86, 0.70), vec3(0.98, 0.97, 0.95), 1.0 - uWarm);
        vec3 col = mix(shade, bright, clamp(lit * 1.2 + 0.15, 0.0, 1.0));
        float toSun = max(dot(normalize(vW - cameraPosition), normalize(uSun)), 0.0);
        col += vec3(1.0, 0.62, 0.3) * pow(toSun, 10.0) * 0.6 * uWarm;  // silver lining near the sun
        float r = length(vUv - 0.5) * 2.0;
        float a = d * (1.0 - smoothstep(0.6, 1.0, r)) * 0.96;
        gl_FragColor = vec4(col, a);
      }`,
  }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((_, dt) => { mat.uniforms.uT.value += dt; mat.uniforms.uSun.value.copy(sun); mat.uniforms.uWarm.value = THREE.MathUtils.clamp(1 - sun.y * 2.2, 0, 1); });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 230, -600]} material={mat} renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[7000, 7000, 1, 1]} />
    </mesh>
  );
}

/* soft halo around the sun disc (additive sprite) */
function SunHalo({ sun }: { sun: THREE.Vector3 }) {
  const ref = useRef<THREE.Sprite>(null);
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d')!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,240,210,1)'); r.addColorStop(0.12, 'rgba(255,200,130,.85)'); r.addColorStop(0.4, 'rgba(255,150,70,.22)'); r.addColorStop(1, 'rgba(255,140,60,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  useFrame(() => {
    const s = ref.current; if (!s) return;
    s.position.copy(sun).multiplyScalar(2600);
    const up = THREE.MathUtils.clamp((sun.y + 0.03) * 8, 0, 1);
    s.scale.setScalar(520 + 260 * up);
    (s.material as THREE.SpriteMaterial).opacity = 0.25 + 0.6 * up;
  });
  return (
    <sprite ref={ref} renderOrder={-1}>
      <spriteMaterial map={tex} transparent depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}

export function SolarFieldScene({ progress, intro, pointer, onTilt, lowTier, reduced }: Props) {
  const m = useMats();
  const { camera, scene, gl } = useThree();
  const baseExposure = 0.62;
  const ROWS = lowTier ? 18 : 30, MODS = lowTier ? 36 : 56;      // modules per row along z (2P: two across)
  const modules = useRef<THREE.InstancedMesh>(null);
  const tubes = useRef<THREE.InstancedMesh>(null);
  const posts = useRef<THREE.InstancedMesh>(null);
  const sun = useMemo(() => new THREE.Vector3(), []);
  const light = useRef<THREE.DirectionalLight>(null);
  const sky = useRef<THREE.Mesh>(null);
  const tilt = useRef(0), lastTilt = useRef(99), az = useRef(0), lastReport = useRef(0);
  const energy = useRef(0);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []), look = useMemo(() => new THREE.Vector3(), []), lookCur = useMemo(() => new THREE.Vector3(-0.4, 1.55, -40), []);
  const a = useMemo(() => new THREE.Vector3(), []), b = useMemo(() => new THREE.Vector3(), []);
  const groundTex = useMemo(groundTexture, []);
  const groundMat = useMemo(() => new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1, color: '#d9d2bd' }), [groundTex]);
  const fogDawn = useMemo(() => new THREE.Color('#c7b7a4'), []), fogDay = useMemo(() => new THREE.Color('#b4c3d3'), []);
  const panelMats = useMemo(() => [m.frame, m.frame, m.panelTop, m.frame, m.frame, m.frame], [m]);
  // the service road: compacted earth a shade darker than the field (the shared light gravel read as a white strip)
  const roadMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#857d62', roughness: 1 }), []);
  useEffect(() => () => { groundTex.dispose(); groundMat.dispose(); roadMat.dispose(); }, [groundTex, groundMat, roadMat]);
  /* dark blue glass with highlights, not a mirror (this canvas owns its own materials) */
  useEffect(() => {
    const pm = m.panelTop as THREE.MeshPhysicalMaterial;
    const prev = [pm.envMapIntensity, pm.clearcoatRoughness, pm.roughness];
    pm.envMapIntensity = 0.5; pm.clearcoatRoughness = 0.16; pm.roughness = 0.32;
    return () => { [pm.envMapIntensity, pm.clearcoatRoughness, pm.roughness] = prev; };
  }, [m]);

  const rowX = (r: number) => (r - (ROWS - 1) / 2) * ROW_SPACING;
  const modZ = (j: number) => ROW_Z0 - j * MOD_W - 0.5;

  useEffect(() => {
    scene.fog = new THREE.Fog(fogDawn.clone(), 70, 330); scene.background = null;
    const prev = gl.toneMappingExposure; gl.toneMappingExposure = reduced ? baseExposure : 0.4; // dawn breaks during the intro
    return () => { gl.toneMappingExposure = prev; };
  }, [scene, fogDawn, gl, reduced]);

  /* static parts: torque tubes and posts */
  useLayoutEffect(() => {
    const len = MODS * MOD_W;
    for (let r = 0; r < ROWS; r++) {
      tmp.position.set(rowX(r), TUBE_H, ROW_Z0 - len / 2); tmp.rotation.set(Math.PI / 2, 0, 0); tmp.scale.set(0.16, len, 0.16);
      tmp.updateMatrix(); tubes.current!.setMatrixAt(r, tmp.matrix);
    }
    tubes.current!.instanceMatrix.needsUpdate = true;
    let k = 0;
    const per = Math.ceil(len / 7);
    for (let r = 0; r < ROWS; r++) for (let p = 0; p <= per; p++) {
      tmp.position.set(rowX(r), TUBE_H / 2, ROW_Z0 - Math.min(len, p * 7)); tmp.rotation.set(0, 0, 0); tmp.scale.set(0.12, TUBE_H, 0.12);
      tmp.updateMatrix(); posts.current!.setMatrixAt(k++, tmp.matrix);
    }
    posts.current!.count = k; posts.current!.instanceMatrix.needsUpdate = true;
  }, [ROWS, MODS, tmp]);

  /* trackers: rebuild module matrices only when the tilt actually changes */
  const placeModules = (t: number) => {
    const im = modules.current!;
    const s = Math.sin(t), c = Math.cos(t);
    let i = 0;
    for (let r = 0; r < ROWS; r++) {
      const x = rowX(r);
      for (let j = 0; j < MODS; j++) for (const side of [-1, 1]) {
        // module centre sits on the tube, offset across the table by ±MOD_L/2, then rotated about the tube axis
        const ox = side * (MOD_L / 2 + 0.02), oy = 0.09;
        tmp.position.set(x + ox * c - oy * s, TUBE_H + ox * s + oy * c, modZ(j));
        tmp.rotation.set(0, 0, t);
        tmp.scale.set(MOD_L * 0.985, 0.04, MOD_W * 0.97);
        tmp.updateMatrix(); im.setMatrixAt(i++, tmp.matrix);
      }
    }
    im.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => { placeModules(0); lastTilt.current = 0; }, [ROWS, MODS]); // eslint-disable-line react-hooks/exhaustive-deps

  /* energy routes: along three tubes to the substation, then out to the grid */
  const routes = useMemo(() => [-6, 0, 7].map((r) => {
    const x = rowX(Math.round((ROWS - 1) / 2) + r);
    return [new THREE.Vector3(x, TUBE_H + 0.05, ROW_Z0), new THREE.Vector3(x, TUBE_H + 0.05, ROW_Z0 - MODS * MOD_W), new THREE.Vector3(x * 0.4, 1.2, -MODS * MOD_W - 18), new THREE.Vector3(0, 2, -MODS * MOD_W - 40), new THREE.Vector3(0, 13, -MODS * MOD_W - 70), new THREE.Vector3(26, 13, -MODS * MOD_W - 120)];
  }), [ROWS, MODS]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((state, dt) => {
    const p = reduced ? 0.42 : progress.current, i = reduced ? 1 : intro.current;
    const d = reduced ? 1 : 1 - Math.pow(0.0025, dt);

    /* sun: climbs with scroll, azimuth steered by the pointer (or a slow sweep) */
    const steer = reduced ? 0.15 : pointer.current;
    az.current += ((steer * 0.32) - az.current) * (1 - Math.pow(0.05, dt));
    // sunrise: the sun clears the horizon during the intro, then climbs with scroll
    const elev = THREE.MathUtils.degToRad(-2.5 + 8.5 * ease(i) + 15 * ease(Math.min(1, p * 1.3)));
    gl.toneMappingExposure = 0.4 + (baseExposure - 0.4) * ease(i) + 0.06 * p;
    const azim = az.current;                                   // 0 = straight ahead (−z), ± turns east/west
    sun.set(Math.sin(azim) * Math.cos(elev), Math.sin(elev), -Math.cos(azim) * Math.cos(elev));
    if (sky.current) (sky.current.material as THREE.ShaderMaterial).uniforms.sunPosition.value.copy(sun).multiplyScalar(4000);
    if (light.current) {
      light.current.position.copy(sun).multiplyScalar(160).add(new THREE.Vector3(0, 0, -20));
      light.current.intensity = Math.max(0.2, 1.6 + 1.6 * Math.min(1, elev * 4));
      light.current.color.setHSL(0.08, 0.75, 0.62 + 0.18 * p);
    }
    const fog = scene.fog as THREE.Fog;
    fog.color.copy(fogDawn).lerp(fogDay, Math.min(1, p * 1.2));
    // morning haze: the far edges of the world dissolve instead of showing
    fog.near = 80 + 70 * p; fog.far = 330 + 210 * p;

    /* trackers face the sun (single-axis about z), within mechanical limits */
    const target = THREE.MathUtils.clamp(-Math.atan2(sun.x, sun.y), -0.62, 0.62); // ±35°: keeps the glass facing the camera
    tilt.current += (target - tilt.current) * (1 - Math.pow(0.12, dt));
    if (Math.abs(tilt.current - lastTilt.current) > 0.0015) { placeModules(tilt.current); lastTilt.current = tilt.current; }
    if (onTilt && state.clock.elapsedTime - lastReport.current > 0.15) { lastReport.current = state.clock.elapsedTime; onTilt(Math.round(THREE.MathUtils.radToDeg(-tilt.current))); }

    /* camera: macro → reveal → aerial (two smooth segments), intro dolly on load */
    if (p < 0.5) { const t = ease(p / 0.5); lerp3(K[0][0], K[1][0], t, pos); lerp3(K[0][1], K[1][1], t, look); }
    else { const t = ease((p - 0.5) / 0.5); lerp3(K[1][0], K[2][0], t, pos); lerp3(K[1][1], K[2][1], t, look); }
    pos.add(a.set(0, 0.9 * (1 - i), 6 * (1 - i)));             // settle in from slightly further back
    pos.x += pointer.current * 0.6 * (1 - p);                    // a little parallax while close
    const tt = state.clock.elapsedTime;                          // slow drone hover, never frozen
    if (!reduced) {
      pos.y += Math.sin(tt * 0.35) * 0.12 * (1 - p * 0.5); pos.x += Math.sin(tt * 0.21) * 0.18;
      // at drone height: a slow orbit around the plant and a gentle lean with the pointer
      const o = Math.max(0, p - 0.5) * 2;
      pos.x += (Math.sin(tt * 0.12) * 6 + pointer.current * 4) * o; pos.z += Math.cos(tt * 0.12) * 3 * o;
    }
    camera.position.lerp(pos, d);
    lookCur.lerp(b.copy(look), d);
    camera.lookAt(lookCur);

    energy.current += ((p > 0.42 ? Math.min(1, (p - 0.42) * 3) : 0) - energy.current) * d;
  });

  const len = MODS * MOD_W;
  const postCount = ROWS * (Math.ceil(len / 7) + 1);
  return (
    <>
      <Sky ref={sky as unknown as React.Ref<never>} distance={4500} sunPosition={[0, 0.1, -1]} turbidity={4.5} rayleigh={3} mieCoefficient={0.005} mieDirectionalG={0.88} />
      {/* the glass reflects a dawn sky (generated once, cheap) */}
      <Environment resolution={128} frames={1}>
        <Sky distance={4500} sunPosition={[0.2, 0.12, -1]} turbidity={4.5} rayleigh={3} mieCoefficient={0.005} mieDirectionalG={0.88} />
      </Environment>
      <CloudDeck sun={sun} />
      <SunHalo sun={sun} />
      <hemisphereLight args={['#cfe0f2', '#6b6250', 0.75]} />
      <directionalLight
        ref={light} castShadow={!lowTier} color="#ffd2a1" intensity={2}
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={45} shadow-camera-bottom={-45} shadow-camera-near={10} shadow-camera-far={400} shadow-bias={-0.0005} shadow-normalBias={0.04}
      />
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -150]} receiveShadow material={groundMat}>
        <planeGeometry args={[1600, 1600]} />
      </mesh>
      {/* trackers */}
      <instancedMesh ref={modules} args={[geo.box, panelMats as unknown as THREE.Material, ROWS * MODS * 2]} castShadow={!lowTier} receiveShadow frustumCulled={false} />
      <instancedMesh ref={tubes} args={[geo.cyl, m.steel, ROWS]} castShadow={!lowTier} frustumCulled={false} />
      <instancedMesh ref={posts} args={[geo.box, m.steel, postCount]} castShadow={!lowTier} frustumCulled={false} />
      {/* service road along the field edge, lined with inverter stations */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[rowX(ROWS - 1) + 9, 0.02, ROW_Z0 - len / 2 - 20]} receiveShadow material={roadMat}>
        <planeGeometry args={[6, len + 80]} />
      </mesh>
      {Array.from({ length: Math.floor(len / 28) }).map((_, k) => (
        <BessContainer key={k} position={[rowX(ROWS - 1) + 15.5, 0, ROW_Z0 - 14 - k * 28]} rotation={Math.PI / 2} length={4.2} castShadow={!lowTier} />
      ))}
      {/* grid connection beyond the field */}
      <Substation position={[0, 0, -len - 40]} />
      <Tower position={[0, 0, -len - 70]} h={16} />
      <Tower position={[26, 0, -len - 120]} h={16} />
      <Tower position={[52, 0, -len - 170]} h={16} />
      {/* distant tree line with depth */}
      <Forest z={-len - 205} count={lowTier ? 160 : 300} />
      {routes.map((pts, k) => <EnergyTrail key={k} points={pts} strength={energy} />)}
    </>
  );
}
