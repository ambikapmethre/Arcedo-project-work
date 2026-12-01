import { useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/*
 * HERO LANDSCAPE: a 2.5D camera through the official Arcedo cover scene (solar canopy, battery storage,
 * EV charging, skyline at sunrise). The photograph is paired with a hand-authored depth map, so a "dolly"
 * moves near objects more than far ones (real perspective, not a flat zoom). The same pass grades the
 * light from blue hour to sunrise and, at the end, into the brand blue of the section below.
 *
 * Everything is driven by a plain mutable object (`cam`) that GSAP tweens; no React re-renders per frame.
 */
export const HERO_IMG = { src: '/hero/cover-1920.webp', small: '/hero/cover-1280.webp', depth: '/hero/depth.png', w: 1920, h: 966 };

export type HeroCam = {
  zoom: number;      // 1 = image covers the viewport; < 1 = closer
  ax: number; ay: number;   // image point at the centre of the frame (0..1, y from the top)
  dolly: number;     // depth-weighted push toward the focus (0 = none)
  fx: number; fy: number;   // dolly focus (0..1, y from the top)
  px: number;        // lateral camera move (near layers shift more)
  warm: number;      // 0 blue hour → 1 sunrise
  dusk: number;      // 0 → 1 hand-over to brand blue
  intro: number;     // 0 → 1 load move (kept apart from the scroll values so neither overrides the other)
};

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex, uDepth;
uniform vec2 uAnchor, uSpan, uFocus, uPan, uSun;
uniform float uDolly, uWarm, uDusk, uTime, uAspect;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
void main(){
  // screen → image (y up in texture space)
  vec2 p = uAnchor + (vUv - 0.5) * uSpan;
  vec2 q = p;
  for (int i = 0; i < 6; i++) {
    float d = texture2D(uDepth, q).r;
    q = uFocus + (p - uFocus) / (1.0 + uDolly * d) + uPan * d;
  }
  q = clamp(q, vec2(0.0015), vec2(0.9985));
  vec3 c = texture2D(uTex, q).rgb;
  float d = texture2D(uDepth, q).r;

  // light: blue hour (cool, lower exposure) → sunrise (neutral with a warm low sun)
  vec3 blue = c * vec3(0.60, 0.70, 0.92) + vec3(0.01, 0.03, 0.08);
  c = mix(blue, c, uWarm);
  vec2 sd = (q - uSun) * vec2(uAspect, 1.0);
  float glow = exp(-dot(sd, sd) * 9.0);
  float horizon = smoothstep(0.55, 0.30, q.y) * (1.0 - d);          // haze sits low, behind the objects
  c += vec3(1.0, 0.60, 0.26) * (glow * 0.28 + horizon * glow * 0.25) * uWarm;
  c = mix(c, c * vec3(1.04, 1.0, 0.96), uWarm * 0.6);               // a touch of warmth overall

  // hand-over: the sky deepens into the brand blue (#0262a6), top first
  vec3 brand = vec3(0.008, 0.384, 0.651);
  float k = clamp(uDusk * 1.35 - (1.0 - vUv.y) * 0.35, 0.0, 1.0);
  c = mix(c, brand, k);

  // soft vignette + fine grain (keeps large flat sky from banding)
  vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.28;
  c += (hash(vUv * 1000.0 + uTime) - 0.5) * 0.012;
  gl_FragColor = vec4(c, 1.0);
}`;

function Plane({ cam }: { cam: React.MutableRefObject<HeroCam> }) {
  const { size, invalidate } = useThree();
  const tex = useMemo(() => {
    const l = new THREE.TextureLoader();
    const mk = (url: string) => {
      const t = l.load(url, () => invalidate());
      t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      return t;
    };
    return { img: mk(HERO_IMG.src), depth: mk(HERO_IMG.depth) };
  }, [invalidate]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, depthTest: false, depthWrite: false,
    uniforms: {
      uTex: { value: tex.img }, uDepth: { value: tex.depth },
      uAnchor: { value: new THREE.Vector2() }, uSpan: { value: new THREE.Vector2(1, 1) },
      uFocus: { value: new THREE.Vector2() }, uPan: { value: new THREE.Vector2() },
      uSun: { value: new THREE.Vector2(330 / HERO_IMG.w, 1 - 640 / HERO_IMG.h) },
      uDolly: { value: 0 }, uWarm: { value: 0 }, uDusk: { value: 0 }, uTime: { value: 0 },
      uAspect: { value: HERO_IMG.w / HERO_IMG.h },
    },
  }), [tex]);
  useEffect(() => () => { mat.dispose(); tex.img.dispose(); tex.depth.dispose(); }, [mat, tex]);

  useFrame((state) => {
    const c = cam.current, u = mat.uniforms;
    const va = size.width / size.height, ia = HERO_IMG.w / HERO_IMG.h;
    const zoom = c.zoom * (0.86 + 0.14 * c.intro);
    const sx = (va > ia ? 1 : va / ia) * zoom, sy = (va > ia ? ia / va : 1) * zoom;
    // keep the frame inside the photograph
    const ax = THREE.MathUtils.clamp(c.ax, sx / 2, 1 - sx / 2), ay = THREE.MathUtils.clamp(c.ay, sy / 2, 1 - sy / 2);
    const drift = Math.sin(state.clock.elapsedTime * 0.16) * 0.0025;   // the camera breathes, very slightly
    u.uSpan.value.set(sx, sy);
    u.uAnchor.value.set(ax, 1 - ay);
    u.uFocus.value.set(c.fx, 1 - c.fy);
    u.uPan.value.set(c.px + drift, 0);
    u.uDolly.value = c.dolly + 0.16 * (1 - c.intro); u.uWarm.value = c.warm * c.intro; u.uDusk.value = c.dusk;
    u.uTime.value = state.clock.elapsedTime % 10;
  });

  return (
    <mesh frustumCulled={false} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

export function HeroLandscape({ cam, active, dpr }: { cam: React.MutableRefObject<HeroCam>; active: boolean; dpr: number }) {
  return (
    <Canvas
      flat linear orthographic dpr={[1, dpr]} frameloop={active ? 'always' : 'never'}
      gl={{ antialias: false, alpha: true, stencil: false, depth: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 1] }} style={{ position: 'absolute', inset: 0 }}
    >
      <Plane cam={cam} />
    </Canvas>
  );
}
