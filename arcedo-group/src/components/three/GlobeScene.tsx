import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OC } from 'three-stdlib';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import land from 'world-atlas/land-110m.json';

const R = 2;
export const toVec = (lat: number, lon: number, r = R) => {
  const phi = THREE.MathUtils.degToRad(90 - lat), th = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

/** Rasterise world land (Natural Earth 110m via world-atlas) and sample it into a dot matrix. */
function landDots(step = 1.6) {
  const W = 720, H = 360;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const topo = land as unknown as Topology<{ land: GeometryCollection }>;
  const geojson = feature(topo, topo.objects.land) as unknown as { features: { geometry: { type: string; coordinates: number[][][] | number[][][][] } }[] };
  g.fillStyle = '#fff';
  const px = (lon: number, lat: number): [number, number] => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];
  for (const f of geojson.features) {
    const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][];
    for (const poly of polys) {
      g.beginPath();
      for (const ring of poly) ring.forEach(([lon, lat], i) => { const [x, y] = px(lon, lat); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      g.fill('evenodd');
    }
  }
  const data = g.getImageData(0, 0, W, H).data;
  const pts: THREE.Vector3[] = [];
  for (let lat = -58; lat <= 82; lat += step) {
    const n = Math.max(1, Math.round((360 / step) * Math.cos(THREE.MathUtils.degToRad(lat))));
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i / n) * 360;
      const [x, y] = px(lon, lat);
      if (data[(Math.floor(y) * W + Math.floor(x)) * 4] > 128) pts.push(toVec(lat, lon, R * 1.001));
    }
  }
  return pts;
}

export type GlobePoint = { id: string; lat: number; lon: number; kind: 'office' | 'activity' };
type Props = { points: GlobePoint[]; arcs: [GlobePoint, GlobePoint][]; selected: string | null; reduced: boolean; onPick: (id: string) => void };

export function GlobeScene({ points, arcs, selected, reduced, onPick }: Props) {
  const dots = useRef<THREE.InstancedMesh>(null);
  const controls = useRef<OC>(null);
  const { camera } = useThree();
  const pts = useMemo(() => landDots(), []);
  const dotGeo = useMemo(() => new THREE.CircleGeometry(0.011, 6), []);
  const dotMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#0b79bf', transparent: true, opacity: 0.85 }), []);
  const arcMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fe9732', transparent: true, opacity: 0.85 }), []);
  const anim = useRef<{ from: THREE.Vector3; to: THREE.Vector3; t: number } | null>(null);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    pts.forEach((p, i) => { o.position.copy(p); o.lookAt(p.clone().multiplyScalar(2)); o.updateMatrix(); dots.current!.setMatrixAt(i, o.matrix); });
    dots.current!.instanceMatrix.needsUpdate = true;
  }, [pts]);

  const arcGeos = useMemo(() => arcs.map(([a, b]) => {
    const va = toVec(a.lat, a.lon), vb = toVec(b.lat, b.lon);
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const lift = 1 + va.distanceTo(vb) * 0.32;
    mid.normalize().multiplyScalar(R * lift);
    const curve = new THREE.QuadraticBezierCurve3(va, mid, vb);
    return new THREE.TubeGeometry(curve, 64, 0.006, 6, false);
  }), [arcs]);

  useEffect(() => () => { dotGeo.dispose(); dotMat.dispose(); arcMat.dispose(); arcGeos.forEach((g) => g.dispose()); }, [dotGeo, dotMat, arcMat, arcGeos]);

  // fly the camera to the selected location
  useEffect(() => {
    const p = points.find((x) => x.id === selected);
    if (!p) return;
    const dist = camera.position.length();
    const to = toVec(p.lat + 8, p.lon, dist);
    if (reduced) { camera.position.copy(to); controls.current?.update(); return; }
    anim.current = { from: camera.position.clone(), to, t: 0 };
  }, [selected, points, camera, reduced]);

  useFrame((_, dt) => {
    const a = anim.current;
    if (!a) return;
    a.t = Math.min(1, a.t + dt / 1.4);
    const e = a.t < 0.5 ? 4 * a.t ** 3 : 1 - Math.pow(-2 * a.t + 2, 3) / 2;
    const len = a.from.length();
    camera.position.copy(a.from.clone().normalize().lerp(a.to.clone().normalize(), e).normalize().multiplyScalar(len));
    controls.current?.update();
    if (a.t >= 1) anim.current = null;
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={[R * 0.995, 64, 64]} />
        <meshBasicMaterial color="#0262a6" />
      </mesh>
      {/* atmosphere rim */}
      <mesh scale={1.08}>
        <sphereGeometry args={[R, 48, 48]} />
        <shaderMaterial
          transparent side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending}
          vertexShader="varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }"
          fragmentShader="varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0,0,1.0)), 3.0); gl_FragColor = vec4(0.11,0.46,0.73,1.0)*i; }"
        />
      </mesh>
      <instancedMesh ref={dots} args={[dotGeo, dotMat, pts.length]} />
      {arcGeos.map((g, i) => <mesh key={i} geometry={g} material={arcMat} />)}
      {points.map((p) => {
        const v = toVec(p.lat, p.lon, R * 1.004);
        const on = selected === p.id;
        const office = p.kind === 'office';
        return (
          <group key={p.id} position={v} onUpdate={(g) => g.lookAt(v.clone().multiplyScalar(2))}>
            <mesh onClick={(e) => { e.stopPropagation(); onPick(p.id); }}>
              <circleGeometry args={[on ? 0.05 : 0.036, 24]} />
              <meshBasicMaterial color={office ? '#fe9732' : '#99c0f9'} />
            </mesh>
            {(office || on) && (
              <mesh position={[0, 0, 0.001]}>
                <ringGeometry args={[on ? 0.085 : 0.062, on ? 0.095 : 0.07, 32]} />
                <meshBasicMaterial color={office ? '#fe9732' : '#99c0f9'} transparent opacity={0.7} />
              </mesh>
            )}
          </group>
        );
      })}
      <OrbitControls ref={controls} enablePan={false} enableZoom={false} rotateSpeed={0.5} enableDamping dampingFactor={0.08} minPolarAngle={0.5} maxPolarAngle={Math.PI - 0.5} />
    </>
  );
}
