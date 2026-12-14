import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import land from 'world-atlas/land-110m.json';
import countries from 'world-atlas/countries-110m.json';
import indiaOfficial from '../../data/indiaOfficial.json';

/*
 * Global footprint globe.
 * - Land as a fine dot matrix with a faint graticule (technical, not cartoon).
 * - The five footprint countries are sampled more densely. Each one lights the same way: its city marker beacons,
 *   then orange spreads from that city out to every border. A lit country stays orange for good (no fading back).
 * - Markers pulse while idle; the selected one holds a steady halo and a label (hidden on the far side).
 * - India is drawn to the official Survey of India boundary (scripts/build-india.cjs), denser, with a crisp outline.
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
  const INDIA = { id: '356', geometry: { type: 'MultiPolygon', coordinates: indiaOfficial.coordinates as number[][][][] } };
  const inC = points.map((p) => raster(p.iso === '356' ? [INDIA] : all.filter((f) => f.id === p.iso)));
  const owner = (lon: number, lat: number) => inC.findIndex((t) => t(lon, lat));
  const ki = points.findIndex((p) => p.iso === '356');

  const base: THREE.Vector3[] = [];
  for (let lat = -58; lat <= 82; lat += 1.5) {
    const n = Math.max(1, Math.round((360 / 1.5) * Math.cos(lat * D2R)));
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i / n) * 360;
      if (isLand(lon, lat) && owner(lon, lat) < 0) base.push(toVec(lat, lon, R * 1.001));
    }
  }
  // footprint countries: denser sampling, each dot tagged with its country
  const fp: { v: THREE.Vector3; k: number; s?: number; d?: number }[] = [];
  const step = 0.36; // the same fine dot spacing as India, so every country lights the same way
  for (let lat = -10; lat <= 72; lat += step) {
    const n = Math.round((360 / step) * Math.cos(lat * D2R));
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i / n) * 360;
      const k = owner(lon, lat);
      if (k >= 0 && k !== ki) fp.push({ v: toVec(lat, lon, R * 1.002), k });
    }
  }
  // India: finer dots so the official outline reads clearly; every island group keeps at least one dot
  if (ki >= 0) {
    const si = 0.36;
    for (let lat = 6; lat <= 37.5; lat += si) {
      const n = Math.round((360 / si) * Math.cos(lat * D2R));
      for (let i = 0; i < n; i++) {
        const lon = -180 + (i / n) * 360;
        if (lon > 67 && lon < 98 && inC[ki](lon, lat)) fp.push({ v: toVec(lat, lon, R * 1.002), k: ki, s: 0.98 });
      }
    }
    (indiaOfficial.coordinates as number[][][][]).forEach((poly, pi) => {
      if (pi === indiaOfficial.main) return;
      const ring = poly[0], c = ring.reduce((a, q) => [a[0] + q[0] / ring.length, a[1] + q[1] / ring.length], [0, 0]);
      fp.push({ v: toVec(c[1], c[0], R * 1.002), k: ki, s: 0.98 });
    });
  }
  // every country: each dot's distance from its city marker (0 at the city, 1 at the farthest border), for the spread
  points.forEach((p, k) => {
    const c = toVec(p.lat, p.lon).normalize();
    let max = 0;
    fp.forEach((q) => { if (q.k === k) { q.d = Math.acos(Math.min(1, q.v.clone().normalize().dot(c))); max = Math.max(max, q.d); } });
    fp.forEach((q) => { if (q.k === k) q.d = max > 0 ? q.d! / max : 1; });
  });
  // the official outline of mainland India
  const ringPts = ki >= 0 ? (indiaOfficial.coordinates[indiaOfficial.main][0] as number[][]) : [];
  const outline = ringPts.map(([lon, lat]) => toVec(lat, lon, R * 1.003));
  if (outline.length) outline.push(outline[0].clone()); // closed, drawn as a line so it can trace itself
  return { base, fp, outline };
}

/* lat/lon lines */
function graticule() {
  const pts: THREE.Vector3[] = [];
  for (let lon = -180; lon < 180; lon += 20) for (let lat = -80; lat < 80; lat += 2) pts.push(toVec(lat, lon, R * 1.0005), toVec(lat + 2, lon, R * 1.0005));
  for (let lat = -60; lat <= 60; lat += 20) for (let lon = -180; lon < 180; lon += 2) pts.push(toVec(lat, lon, R * 1.0005), toVec(lat, lon + 2, R * 1.0005));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

const C_BASE = new THREE.Color('#99c0f9');
const Z_AXIS = new THREE.Vector3(0, 0, 1); // markers face outward along the local surface normal
const C_SEL = new THREE.Color('#fe9732');
const C_DIM = new THREE.Color('#5aa2e6');   // a country before it lights reads as ordinary land, so only its city beacon stands out
const C_WHITE = new THREE.Color('#ffffff');
const CAM_Z = { hq: 3.9, india: 4.75, world: 6.2 };
/* how close the camera comes for each country (small Gulf countries closer, the USA further out) */
const CAM_ISO: Record<string, number> = { '784': 4.1, '512': 4.3, '682': 4.6, '840': 5.0 };
const BEACON = 0.8; // s the city beacons before its country starts to light (India: the head-office stop does this)
const DIM_S = 0.62;

type Props = {
  points: FootprintPoint[]; arcs: [FootprintPoint, FootprintPoint][]; selected: string; reduced: boolean; onPick: (id: string) => void;
  /** false: spotlight only the selected marker (the head office), not its country */
  tintCountry?: boolean;
  /** label for the selected marker (defaults to the point's own label) */
  selLabel?: string;
  /** where the globe should face (defaults to the selected point) */
  view?: { lat: number; lon: number };
};

export function FootprintGlobe({ points, arcs, selected, reduced, onPick, tintCountry = true, selLabel, view }: Props) {
  const { camera, gl } = useThree();
  const globe = useRef<THREE.Group>(null);
  const baseMesh = useRef<THREE.InstancedMesh>(null);
  const fpMesh = useRef<THREE.InstancedMesh>(null);
  const { base, fp, outline } = useMemo(() => build(points), [points]);
  const outlineGeo = useMemo(() => new THREE.BufferGeometry().setFromPoints(outline), [outline]);
  const outlineMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false }), []);
  const outlineObj = useMemo(() => new THREE.Line(outlineGeo, outlineMat), [outlineGeo, outlineMat]);
  const grat = useMemo(graticule, []);
  const dotGeo = useMemo(() => new THREE.CircleGeometry(0.0105, 6), []);
  const fpGeo = useMemo(() => new THREE.CircleGeometry(0.0068, 6), []);
  const baseMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C_BASE, transparent: true, opacity: 0.5, toneMapped: false }), []);
  const fpMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), []);
  const gratMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#99c0f9', transparent: true, opacity: 0.16 }), []);
  const selIdx = points.findIndex((p) => p.id === selected);
  const indiaIdx = points.findIndex((p) => p.iso === '356');
  const tintIdx = tintCountry ? selIdx : -1;

  const quats = useRef<THREE.Quaternion[]>([]);
  // per country: how far the orange has spread (0 → 1); once lit, a country never fades back
  const spread = useRef<number[]>([]);
  const lit = useRef(new Set<number>());
  const age = useRef(0); // seconds the current country has been selected
  // place instances
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const place = (m: THREE.InstancedMesh, v: THREE.Vector3, i: number) => { o.position.copy(v); o.lookAt(v.clone().multiplyScalar(2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
    base.forEach((v, i) => place(baseMesh.current!, v, i));
    fp.forEach((d, i) => {
      o.position.copy(d.v); o.lookAt(d.v.clone().multiplyScalar(2));
      quats.current[i] = o.quaternion.clone();
      o.scale.setScalar(DIM_S); o.updateMatrix(); fpMesh.current!.setMatrixAt(i, o.matrix); o.scale.setScalar(1);
      fpMesh.current!.setColorAt(i, C_DIM);
    });
    spread.current = points.map(() => -1); // repaint every country for the current state
    baseMesh.current!.instanceMatrix.needsUpdate = true;
    fpMesh.current!.instanceMatrix.needsUpdate = true;
    if (fpMesh.current!.instanceColor) fpMesh.current!.instanceColor.needsUpdate = true;
  }, [base, fp]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { age.current = 0; }, [selIdx, tintIdx]);
  const tmp = useMemo(() => new THREE.Color(), []);
  const obj = useMemo(() => new THREE.Object3D(), []);

  // arcs (head office → other offices)
  const arcData = useMemo(() => arcs.map(([a, b]) => {
    const va = toVec(a.lat, a.lon), vb = toVec(b.lat, b.lon);
    const mid = va.clone().add(vb).multiplyScalar(0.5).normalize().multiplyScalar(R * (1 + Math.min(0.32, va.distanceTo(vb) * 0.16)));
    const curve = new THREE.QuadraticBezierCurve3(va, mid, vb);
    const geo = new THREE.TubeGeometry(curve, 96, 0.0045, 6, false);
    geo.setDrawRange(0, 0);
    return { curve, geo, to: b.id, count: geo.index ? geo.index.count : 0 };
  }), [arcs]);
  // one arc at a time: only the arc to the selected country shows; it draws out from India, and clears when the tour moves on
  const arcGrow = useRef<number[]>([]);
  const arcMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const arcMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fe9732', transparent: true, opacity: 0.55, toneMapped: false }), []);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);

  useEffect(() => () => { [dotGeo, fpGeo, baseMat, fpMat, gratMat, grat, arcMat, outlineGeo, outlineMat].forEach((x) => x.dispose()); arcData.forEach((a) => a.geo.dispose()); }, [dotGeo, fpGeo, baseMat, fpMat, gratMat, grat, arcMat, arcData, outlineGeo, outlineMat]);

  // rotation: face the selected point; drag adds an offset that settles back
  const target = useRef({ y: 0, x: 0 });
  const drag = useRef({ on: false, lx: 0, ly: 0, oy: 0, ox: 0, idle: 0 });
  useEffect(() => {
    const p = view ?? points[selIdx];
    if (!p) return;
    const v = toVec(p.lat, p.lon);
    let y = -Math.atan2(v.x, v.z);
    const cur = globe.current?.rotation.y ?? y;
    while (y - cur > Math.PI) y -= Math.PI * 2;
    while (y - cur < -Math.PI) y += Math.PI * 2;
    target.current = { y, x: THREE.MathUtils.clamp(p.lat * D2R * 0.85, -0.6, 0.75) };
    if (reduced && globe.current) globe.current.rotation.set(target.current.x, y, 0);
  }, [selIdx, points, reduced, view?.lat, view?.lon]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const ripples = useRef<(THREE.Mesh | null)[]>([]);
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

    // camera: close in on the head office, pull back for India, out for the world
    const zT = !tintCountry && selIdx === indiaIdx ? CAM_Z.hq : tintIdx === indiaIdx && indiaIdx >= 0 ? CAM_Z.india : (CAM_ISO[points[selIdx]?.iso] ?? CAM_Z.world);
    camera.position.z += (zT - camera.position.z) * (reduced ? 1 : 1 - Math.pow(0.02, dt));

    // the selected country lights after its city has beaconed (India straight away: the head-office stop was its beacon)
    age.current += dt;
    if (tintIdx >= 0 && (reduced || tintIdx === indiaIdx || age.current > BEACON)) lit.current.add(tintIdx);
    // each lit country: light spreads out from its city to every border (about 1.9 s) with a bright wavefront
    const m = fpMesh.current;
    if (m && quats.current.length) {
      let dirty = false;
      points.forEach((_, k) => {
        const prev = spread.current[k] ?? -1, goal = lit.current.has(k) ? 1 : 0;
        const t = prev < 0 || reduced ? goal : prev < goal ? Math.min(goal, prev + dt / 1.9) : prev;
        if (t === prev) return;
        spread.current[k] = t; dirty = true;
        const front = t * 1.35;
        fp.forEach((dd, i) => {
          if (dd.k !== k) return;
          const w = THREE.MathUtils.clamp((front - dd.d!) / 0.35, 0, 1);
          const e = 1 - Math.pow(1 - w, 3);
          m.setColorAt(i, tmp.copy(C_DIM).lerp(C_SEL, e).lerp(C_WHITE, Math.sin(w * Math.PI) * 0.75));
          const pop = w > 0 && w < 1 ? Math.sin(w * Math.PI) * 0.45 : 0;
          obj.position.copy(dd.v); obj.quaternion.copy(quats.current[i]); obj.scale.setScalar(DIM_S + (1.12 - DIM_S) * e + pop); obj.updateMatrix();
          m.setMatrixAt(i, obj.matrix);
        });
        if (k === indiaIdx) { // then India's official border traces itself
          const tr = THREE.MathUtils.clamp((t - 0.4) / 0.6, 0, 1);
          outlineGeo.setDrawRange(0, Math.floor(outline.length * tr));
          outlineMat.opacity = 0.95 * Math.min(1, tr * 3);
        }
      });
      if (dirty) { m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; }
    }

    // marker halos: idle pulse every 2 s; the selected marker holds a steady halo
    const time = state.clock.elapsedTime;
    halos.current.forEach((h, i) => {
      if (!h) return;
      const m = h.material as THREE.MeshBasicMaterial;
      if (i === selIdx && !(tintCountry && i === indiaIdx) && !reduced) { h.scale.setScalar(1.5 + Math.sin(time * 2.4) * 0.15); m.opacity = 0.22; } // head-office glow (the rings carry the pulse)
      else if (i === selIdx || reduced) { h.scale.setScalar(1.25); m.opacity = i === selIdx ? 0.28 : 0.15; }
      else { const p = ((time + i * 0.37) % 2) / 2; h.scale.setScalar(0.4 + p * 1.4); m.opacity = 0.45 * (1 - p); }
    });
    // head office: a second ripple ring, half a beat behind the beacon
    ripples.current.forEach((rg, i) => {
      if (!rg) return;
      const m = rg.material as THREE.MeshBasicMaterial;
      if (i !== selIdx || (tintCountry && i === indiaIdx) || reduced) { m.opacity = 0; return; }
      const p = (time % 1.6) / 1.6;
      rg.scale.setScalar(0.6 + p * 3.2); m.opacity = 0.95 * Math.pow(1 - p, 1.6);
    });
    // the arc to the selected country draws out (about 1.3 s, after the globe has turned); the others clear quickly
    const selId = points[selIdx]?.id;
    arcData.forEach((a, i) => {
      const prev = arcGrow.current[i] ?? 0;
      const on = a.to === selId && age.current > (reduced ? 0 : 0.5);
      const g2 = reduced ? (on ? 1 : 0) : on ? Math.min(1, prev + dt / 1.3) : Math.max(0, prev - dt / 0.35);
      arcGrow.current[i] = g2;
      const eased = on ? 1 - Math.pow(1 - g2, 3) : g2;
      a.geo.setDrawRange(0, Math.floor((a.count * eased) / 3) * 3);
      const mesh = arcMeshes.current[i]; if (mesh) mesh.visible = g2 > 0;
      // a light runs along the arc once it is drawn
      const s = pulses.current[i]; if (!s) return;
      s.visible = on && g2 >= 1 && !reduced;
      if (!s.visible) return;
      const p = (time * 0.35) % 1;
      s.position.copy(a.curve.getPoint(p));
      (s.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI);
    });
    // hide labels on the far side
    camDir.copy(camera.position).normalize();
    points.forEach((p, i) => {
      const el = labels.current[i]; if (!el) return;
      wp.copy(toVec(p.lat, p.lon)).applyEuler(g.rotation).normalize();
      el.style.opacity = i === selIdx && wp.dot(camDir) > 0.25 ? '1' : '0';
      // the label sits right of its dot; it flips left when it would run past the canvas edge, and on small globes
      // (phones) where it fits neither side it sits centred above the dot
      const sx = ((toVec(p.lat, p.lon).applyEuler(g.rotation).project(camera).x + 1) / 2) * state.size.width;
      const w = el.offsetWidth, W = state.size.width;
      const right = sx + 14 + w <= W - 6, left = sx - 14 - w >= 6;
      if (right || !left) el.removeAttribute('data-flip'); else el.setAttribute('data-flip', '');
      if (!right && !left) el.setAttribute('data-up', ''); else el.removeAttribute('data-up');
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
      {outline.length > 0 && <primitive object={outlineObj} />}
      {arcData.map((a, i) => (
        <group key={i}>
          <mesh ref={(m) => { arcMeshes.current[i] = m; }} geometry={a.geo} material={arcMat} visible={false} />
          <mesh ref={(m) => { pulses.current[i] = m; }}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshBasicMaterial toneMapped={false} color="#fe9732" transparent />
          </mesh>
        </group>
      ))}
      {points.map((p, i) => {
        const v = toVec(p.lat, p.lon, R * 1.006);
        const on = i === selIdx;
        const col = '#fe9732'; // every Arcedo location is marked in orange
        return (
          <group key={p.id} position={v} quaternion={new THREE.Quaternion().setFromUnitVectors(Z_AXIS, v.clone().normalize())} scale={on && !tintCountry ? 1.15 : p.hub ? 1.35 : 1}>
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
            <mesh ref={(m) => { ripples.current[i] = m; }} position={[0, 0, 0.0012]}>
              <ringGeometry args={[0.062, 0.068, 48]} />
              <meshBasicMaterial toneMapped={false} color="#fe9732" transparent opacity={0} depthWrite={false} />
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
                <span>{on && selLabel ? selLabel : p.label}</span>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

