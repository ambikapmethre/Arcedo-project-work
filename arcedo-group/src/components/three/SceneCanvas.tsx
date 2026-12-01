import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuality, webglAvailable } from '../../hooks';
import { MaterialsProvider } from './materials';

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? this.props.fallback : this.props.children; }
}

type Props = {
  children: ReactNode;
  fallback: ReactNode;          // static image / content shown without WebGL or on context loss
  active: boolean;              // render loop only while the section is (near) on screen
  mode: 'dusk' | 'day';
  camera?: { position: [number, number, number]; fov: number; near?: number; far?: number };
  className?: string;
  label: string;                // accessible description of the visual (canvas is decorative; content lives in HTML)
};

/**
 * Shared WebGL host: device-aware DPR, shadows on capable devices only, demand rendering
 * while off-screen, graceful fallback for no-WebGL / context loss / runtime error.
 */
export function SceneCanvas({ children, fallback, active, mode, camera, className = '', label }: Props) {
  const q = useQuality();
  const [lost, setLost] = useState(false);
  const [ok] = useState(() => webglAvailable());
  const [mounted, setMounted] = useState(false);
  useEffect(() => { if (active) setMounted(true); }, [active]); // lazy: mount the first time it approaches the viewport

  if (!ok || lost) return <div className={className}>{fallback}</div>;
  return (
    <div className={className} role="img" aria-label={label}>
      {!mounted ? fallback : (
        <Boundary fallback={fallback}>
          <Canvas
            dpr={q.dpr}
            shadows={q.shadows ? 'soft' : false}
            frameloop={active ? 'always' : 'never'}
            camera={{ position: camera?.position ?? [0, 10, 30], fov: camera?.fov ?? 35, near: camera?.near ?? 0.5, far: camera?.far ?? 900 }}
            gl={{ antialias: q.tier === 'high', powerPreference: 'high-performance', alpha: false, stencil: false }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = mode === 'day' ? 1.0 : 1.05;
              gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setLost(true); }, { once: true });
            }}
          >
            <MaterialsProvider mode={mode}>
              <Suspense fallback={null}>{children}</Suspense>
            </MaterialsProvider>
          </Canvas>
        </Boundary>
      )}
    </div>
  );
}
