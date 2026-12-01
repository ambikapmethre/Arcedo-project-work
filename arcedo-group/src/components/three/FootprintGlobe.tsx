import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import land from 'world-atlas/land-110m.json';
import countries from 'world-atlas/countries-110m.json';

/*
 * Global footprint globe.
 * - Land as a fine dot matrix with a faint graticule (technical, not cartoon).
 * - The five footprint countries are sampled more densely and tint in when selected (fade, ~0.6 s).
 * - Markers pulse while idle; the selected one holds a steady halo and a label (hidden on the far side).
 * - Arcs from the Hyderabad head office to the Dubai and Raleigh offices carry a travelling pulse.
 * - The globe turns to face the selected country (eased, shortest path); drag adds an offset that settles back.
 */
const R = 2;
const D2R = Math.PI / 180;
export const toVec = (lat: number, lon: number, r = R) => {
  const phi = (90 - lat) * D2R, th = (lon + 180) * D2R;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

type Geo = { features: { id?: string; geometry: { type: string; coordinates: number[][][] | number[][][][] } }[] };
const W = 1440, H = 720;
const px = (lon: number, lat: number): [number, number] => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

function raster(feats: Geo['features']) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#fff';
  for (const f of feats) {
    const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][];
    for (const poly of polys) {
      g.beginPath();
      for (const ring of poly) ring.forEach(([lon, lat], i) => { const [x, y] = px(lon, lat); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      g.fill('evenodd');
    }
  }
  const d = g.getImageData(0, 0, W, H).data;
  return (lon: number, lat: number) => { const [x, y] = px(lon, lat); return d[(Math.min(H - 1, Math.floor(y)) * W + Math.min(W - 1, Math.floor(x))) * 4] > 128; };
}

export type FootprintPoint = { id: string; iso: string; lat: number; lon: number; kind: 'office' | 'activity'; label: string; hub?: boolean };

function build(points: FootprintPoint[]) {
  const lt = land as unknown as Topology<{ land: GeometryCollection }>;
  const ct = countries as unknown as Topology<{ countries: GeometryCollection }>;
  const isLand = raster((feature(lt, lt.objects.land) as unknown as Geo).features);
  const all = (feature(ct, ct.objects.countries) as unknown as Geo).features;
  const inC = points.map((p) => raster(all.filter((f) => f.id === p.iso)));
  const owner = (lon: number, lat: number) => inC.findIndex((t) => t(lon, lat));

  const base: THREE.Vector3[] = [];
  for (let lat = -58; lat <= 82; lat += 1.5) {
    const n = Math.max(1, Math.round((360 / 1.5) * Math.cos(lat * D2R)));
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i / n) * 360;
      if (isLand(lon, lat) && owner(lon, lat) < 0) base.push(toVec(lat, lon, R * 1.001));
    }
  }
  // footprint countries: denser sampling, each dot tagged with its country
  const fp: { v: THREE.Vector3; k: number }[] = [];
  const step = 0.55;
  for (let lat = -10; lat <= 72; lat += step) {
    const n = Math.round((360 / step) * Math.cos(lat * D2R));
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i / n) * 360;
      const k = owner(lon, lat);
      if (k >= 0) fp.push({ v: toVec(lat, lon, R * 1.002), k });
    }
  }
  return { base, fp };
}

/* lat/lon lines */
function graticule() {
  const pts: THREE.Vector3[] = [];
  for (let lon = -180; lon < 180; lon += 20) for (let lat = -80; lat < 80; lat += 2) pts.push(toVec(lat, lon, R * 1.0005), toVec(lat + 2, lon, R * 1.0005));
  for (let lat = -60; lat <= 60; lat += 20) for (let lon = -180; lon < 180; lon += 2) pts.push(toVec(lat, lon, R * 1.0005), toVec(lat, lon + 2, R * 1.0005));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

const C_BASE = new THREE.Color('#99c0f9');
const C_FOOT = new THREE.Color('#ffffff');
const C_SEL = new THREE.Color('#fe9732');
const C_HUB = new THREE.Color('#ef9033'); // hub countries keep a warm tint even when not selected

type Props = { points: FootprintPoint[]; arcs: [FootprintPoint, FootprintPoint][]; selected: string; reduced: boolean; onPick: (id: string) => void };

export function FootprintGlobe({ points, arcs, selected, reduced, onPick }: Props) {
  const { camera, gl } = useThree();
  const globe = useRef<THREE.Group>(null);
  const baseMesh = useRef<THREE.InstancedMesh>(null);
  const fpMesh = useRef<THREE.InstancedMesh>(null);
  const { base, fp } = useMemo(() => build(points), [points]);
  const grat = useMemo(graticule, []);
  const dotGeo = useMemo(() => new THREE.CircleGeometry(0.0105, 6), []);
  const fpGeo = useMemo(() => new THREE.CircleGeometry(0.0068, 6), []);
  const baseMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C_BASE, transparent: true, opacity: 0.5, toneMapped: false }), []);
  const fpMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), []);
  const gratMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#99c0f9', transparent: true, opacity: 0.16 }), []);
  const selIdx = points.findIndex((p) => p.id === selected);
  const rest = (k: number) => (points[k]?.hub ? C_HUB : C_FOOT);

  // place instances
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const place = (m: THREE.InstancedMesh, v: THREE.Vector3, i: number) => { o.position.copy(v); o.lookAt(v.clone().multiplyScalar(2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
    base.forEach((v, i) => place(baseMesh.current!, v, i));
    fp.forEach((d, i) => { place(fpMesh.current!, d.v, i); fpMesh.current!.setColorAt(i, rest(d.k)); });
    baseMesh.current!.instanceMatrix.needsUpdate = true;
    fpMesh.current!.instanceMatrix.needsUpdate = true;
    if (fpMesh.current!.instanceColor) fpMesh.current!.instanceColor.needsUpdate = true;
  }, [base, fp]); // eslint-disable-line react-hooks/exhaustive-deps

  // country tint: fade the selected country to orange, the previous back to blue
  const tint = useRef({ t: 1, from: -1, to: selIdx });
  useEffect(() => { tint.current = { t: reduced ? 1 : 0, from: tint.current.to, to: selIdx }; }, [selIdx, reduced]);
  const tmp = useMemo(() => new THREE.Color(), []);

  // arcs (head office → other offices)
  const arcData = useMemo(() => arcs.map(([a, b]) => {
    const va = toVec(a.lat, a.lon), vb = toVec(b.lat, b.lon);
    const mid = va.clone().add(vb).multiplyScalar(0.5).normalize().multiplyScalar(R * (1 + Math.min(0.32, va.distanceTo(vb) * 0.16)));
    const curve = new THREE.QuadraticBezierCurve3(va, mid, vb);
    return { curve, geo: new THREE.TubeGeometry(curve, 96, 0.0045, 6, false) };
  }), [arcs]);
  const arcMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fe9732', transparent: true, opacity: 0.55, toneMapped: false }), []);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);

  useEffect(() => () => { [dotGeo, fpGeo, baseMat, fpMat, gratMat, grat, arcMat].forEach((x) => x.dispose()); arcData.forEach((a) => a.geo.dispose()); }, [dotGeo, fpGeo, baseMat, fpMat, gratMat, grat, arcMat, arcData]);

  // rotation: face the selected point; drag adds an offset that settles back
  const target = useRef({ y: 0, x: 0 });
  const drag = useRef({ on: false, lx: 0, ly: 0, oy: 0, ox: 0, idle: 0 });
  useEffect(() => {
    const p = points[selIdx];
    if (!p) return;
    const v = toVec(p.lat, p.lon);
    let y = -Math.atan2(v.x, v.z);
    const cur = globe.current?.rotation.y ?? y;
    while (y - cur > Math.PI) y -= Math.PI * 2;
    while (y - cur < -Math.PI) y += Math.PI * 2;
    target.current = { y, x: THREE.MathUtils.clamp(p.lat * D2R * 0.85, -0.6, 0.75) };
    if (reduced && globe.current) globe.current.rotation.set(target.current.x, y, 0);
  }, [selIdx, points, reduced]);

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => { drag.current.on = true; drag.current.lx = e.clientX; drag.current.ly = e.clientY; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      const d = drag.current; if (!d.on) return;
      d.oy += (e.clientX - d.lx) * 0.006; d.ox = THREE.MathUtils.clamp(d.ox + (e.clientY - d.ly) * 0.004, -0.5, 0.5);
      d.lx = e.clientX; d.ly = e.clientY; d.idle = 0;
    };
    const up = () => { drag.current.on = false; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [gl]);

  const halos = useRef<(THREE.Mesh | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const wp = useMemo(() => new THREE.Vector3(), []);
  const camDir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const g = globe.current; if (!g) return;
    if (!g.userData.init) { g.rotation.set(target.current.x, target.current.y, 0); g.userData.init = true; }
    const d = drag.current;
    // settle the drag offset back after a pause (eased)
    if (!d.on) { d.idle += dt; if (d.idle > 1.6) { d.oy *= 1 - Math.min(1, dt * 2.2); d.ox *= 1 - Math.min(1, dt * 2.2); } }
    const drift = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.18) * 0.05;
    const k = reduced ? 1 : 1 - Math.pow(0.0015, dt);   // ~1 s ease to target
    g.rotation.y += (target.current.y + d.oy + drift - g.rotation.y) * k;
    g.rotation.x += (target.current.x + d.ox - g.rotation.x) * k;

    // tint fade (0.6 s)
    const tt = tint.current;
    if (tt.t < 1 && fpMesh.current) {
      tt.t = Math.min(1, tt.t + dt / 0.6);
      const e = 1 - Math.pow(1 - tt.t, 3);
      fp.forEach((dd, i) => {
        if (dd.k === tt.to) fpMesh.current!.setColorAt(i, tmp.copy(rest(dd.k)).lerp(C_SEL, e));
        else if (dd.k === tt.from) fpMesh.current!.setColorAt(i, tmp.copy(C_SEL).lerp(rest(dd.k), e));
      });
      fpMesh.current.instanceColor!.needsUpdate = true;
    } else if (tt.t >= 1 && fpMesh.current && fpMesh.current.userData.sel !== tt.to) {
      fp.forEach((dd, i) => fpMesh.current!.setColorAt(i, dd.k === tt.to ? C_SEL : rest(dd.k)));
      fpMesh.current.instanceColor!.needsUpdate = true; fpMesh.current.userData.sel = tt.to;
    }

    // marker halos: idle pulse every 2 s; the selected marker holds a steady halo
    const time = state.clock.elapsedTime;
    halos.current.forEach((h, i) => {
      if (!h) return;
      const m = h.material as THREE.MeshBasicMaterial;
      if (i === selIdx || reduced) { h.scale.setScalar(1.25); m.opacity = i === selIdx ? 0.28 : 0.15; }
      else { const p = ((time + i * 0.37) % 2) / 2; h.scale.setScalar(0.4 + p * 1.4); m.opacity = 0.45 * (1 - p); }
    });
    // arc pulses
    arcData.forEach((a, i) => {
      const s = pulses.current[i]; if (!s) return;
      const p = reduced ? 0.5 : ((time * 0.28 + i * 0.5) % 1);
      s.position.copy(a.curve.getPoint(p));
      (s.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI);
    });
    // hide labels on the far side
    camDir.copy(camera.position).normalize();
    points.forEach((p, i) => {
      const el = labels.current[i]; if (!el) return;
      wp.copy(toVec(p.lat, p.lon)).applyEuler(g.rotation).normalize();
      el.style.opacity = i === selIdx && wp.dot(camDir) > 0.25 ? '1' : '0';
      // flip the label to the left when it would run past the canvas edge
      const sx = ((toVec(p.lat, p.lon).applyEuler(g.rotation).project(camera).x + 1) / 2) * state.size.width;
      if (sx + 14 + el.offsetWidth > state.size.width - 6) el.setAttribute('data-flip', ''); else el.removeAttribute('data-flip');
    });
  });

  return (
    <group ref={globe}>
      <mesh>
        <sphereGeometry args={[R * 0.996, 64, 64]} />
        <meshBasicMaterial toneMapped={false} color="#0b79bf" />
      </mesh>
      {/* soft limb light */}
      <mesh scale={1.06}>
        <sphereGeometry args={[R, 48, 48]} />
        <shaderMaterial transparent side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending}
          vertexShader="varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }"
          fragmentShader="varying vec3 vN; void main(){ float i = pow(0.6 - dot(vN, vec3(0,0,1.0)), 3.0); gl_FragColor = vec4(0.6,0.753,0.976,1.0)*i*0.7; }" />
      </mesh>
      <lineSegments geometry={grat} material={gratMat} />
      <instancedMesh ref={baseMesh} args={[dotGeo, baseMat, base.length]} />
      <instancedMesh ref={fpMesh} args={[fpGeo, fpMat, fp.length]} />
      {arcData.map((a, i) => (
        <group key={i}>
          <mesh geometry={a.geo} material={arcMat} />
          <mesh ref={(m) => { pulses.current[i] = m; }}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshBasicMaterial toneMapped={false} color="#fe9732" transparent />
          </mesh>
        </group>
      ))}
      {points.map((p, i) => {
        const v = toVec(p.lat, p.lon, R * 1.006);
        const on = i === selIdx;
        const col = p.kind === 'office' ? '#fe9732' : '#99c0f9';
        return (
          <group key={p.id} position={v} scale={p.hub ? 1.35 : 1} onUpdate={(gr) => gr.lookAt(v.clone().multiplyScalar(2))}>
            {p.hub && (
              <mesh position={[0, 0, 0.0015]}>
                <ringGeometry args={[0.05, 0.054, 40]} />
                <meshBasicMaterial toneMapped={false} color="#fe9732" transparent opacity={0.85} />
              </mesh>
            )}
            <mesh onClick={(e) => { e.stopPropagation(); onPick(p.id); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
              <circleGeometry args={[0.075, 20]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
            <mesh ref={(m) => { halos.current[i] = m; }} position={[0, 0, 0.001]}>
              <circleGeometry args={[0.07, 32]} />
              <meshBasicMaterial toneMapped={false} color={col} transparent opacity={0.3} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <ringGeometry args={[on ? 0.03 : 0.022, on ? 0.038 : 0.029, 32]} />
              <meshBasicMaterial toneMapped={false} color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.003]}>
              <circleGeometry args={[on ? 0.03 : 0.022, 24]} />
              <meshBasicMaterial toneMapped={false} color={col} />
            </mesh>
            <Html position={[0, 0, 0.01]} center={false} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
              <div ref={(el) => { labels.current[i] = el; }} className="gfp-label transition-opacity duration-300" style={{ opacity: 0 }} data-on={on || undefined}>
                <span>{p.label}</span>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

