import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';

/**
 * Photographic depth plane for the hero.
 * A real aerial photograph is drawn full-screen (cover-fit) and re-projected with a depth model of
 * the scene: the foreground (bottom of frame: rooftops, nearest arrays) moves and scales more than
 * the horizon (towers, sky). Scrolling drives a dolly; the pointer adds a few pixels of parallax.
 * This gives genuine perspective shift on real photography instead of stylised 3D geometry.
 */
type Props = { src: string; progress: React.MutableRefObject<number>; intro: React.MutableRefObject<number>; pointer: boolean; horizon?: number };

export function HeroDepth({ src, progress, intro, pointer, horizon = 0.62 }: Props) {
  const tex = useTexture(src);
  const { size, invalidate } = useThree();
  const mouse = useMemo(() => new THREE.Vector2(), []);
  const target = useMemo(() => new THREE.Vector2(), []);

  useEffect(() => {
    tex.colorSpace = THREE.NoColorSpace; // raw sRGB in → sRGB out: this shader writes display values directly
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    invalidate();
  }, [tex, invalidate]);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: {
      uTex: { value: tex },
      uImgAspect: { value: 1 },
      uViewAspect: { value: 1 },
      uZoom: { value: 1.15 },
      uDolly: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uHorizon: { value: horizon },
      uWarm: { value: 0 },
      uFade: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D uTex; uniform float uImgAspect, uViewAspect, uZoom, uDolly, uHorizon, uWarm, uFade; uniform vec2 uMouse;
      void main(){
        // cover-fit
        vec2 uv = vUv; float r = uViewAspect / uImgAspect;
        if (r > 1.0) uv.y = (uv.y - 0.5) / r + 0.5; else uv.x = (uv.x - 0.5) * r + 0.5;
        // depth model: 1 at the bottom of the frame (near), 0 at and above the horizon (far)
        float d = smoothstep(uHorizon, 0.0, uv.y);
        vec2 c = vec2(0.5, 0.42);
        float z = uZoom + d * uDolly;                 // near things grow faster: perspective dolly
        uv = c + (uv - c) / z + uMouse * (0.004 + d * 0.014);
        vec3 col = texture2D(uTex, clamp(uv, 0.001, 0.999)).rgb;
        // grade: gentle contrast, a touch of warmth that rises with scroll, soft vignette
        col = (col - 0.5) * 1.1 + 0.5;
        col *= 1.06;                                        // lift the hazy video still slightly
        col *= mix(vec3(1.0), vec3(1.06, 1.0, 0.9), uWarm);
        float v = smoothstep(1.25, 0.35, length((vUv - 0.5) * vec2(1.3, 1.0)));
        col *= mix(0.9, 1.0, v);
        gl_FragColor = vec4(mix(col, vec3(0.043, 0.114, 0.2), uFade), 1.0);
      }`,
  }), [tex, horizon]);
  useEffect(() => () => mat.dispose(), [mat]);

  useEffect(() => {
    const img = tex.image as HTMLImageElement | undefined;
    if (img?.width) mat.uniforms.uImgAspect.value = img.width / img.height;
    mat.uniforms.uViewAspect.value = size.width / size.height;
  }, [tex, mat, size]);

  useEffect(() => {
    if (!pointer) return;
    const on = (e: PointerEvent) => target.set(e.clientX / innerWidth - 0.5, -(e.clientY / innerHeight - 0.5));
    addEventListener('pointermove', on, { passive: true });
    return () => removeEventListener('pointermove', on);
  }, [pointer, target]);

  useFrame((_, dt) => {
    const p = progress.current, i = intro.current;
    const u = mat.uniforms;
    mouse.lerp(target, 1 - Math.pow(0.002, dt));
    u.uMouse.value.copy(mouse);
    u.uZoom.value = 1.16 - 0.1 * i + 0.1 * p;          // load: settle in from 1.16 → 1.06; scroll: push back in
    u.uDolly.value = 0.04 * i + 0.2 * p;                // depth separation grows as the camera travels (kept within the photo's sharp range)
    u.uWarm.value = Math.min(1, p * 1.4);
    u.uFade.value = 0;
  });

  return (
    <mesh frustumCulled={false} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
