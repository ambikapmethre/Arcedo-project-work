import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';

/** Procedural PV module texture: 6×12 half-cut cells, busbars, aluminium frame. */
function panelTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c9cfd6'; g.fillRect(0, 0, 256, 512);
  const pad = 6, cols = 6, rows = 12;
  const cw = (256 - pad * 2) / cols, ch = (512 - pad * 2) / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const px = pad + x * cw, py = pad + y * ch;
    const grd = g.createLinearGradient(px, py, px + cw, py + ch);
    grd.addColorStop(0, '#13284a'); grd.addColorStop(1, '#0c1d38');
    g.fillStyle = grd; g.fillRect(px + 1, py + 1, cw - 2, ch - 2);
    g.fillStyle = 'rgba(160,180,210,.18)';
    for (let b = 1; b <= 3; b++) g.fillRect(px + (cw * b) / 4, py + 1, 0.8, ch - 2);
  }
  g.fillStyle = 'rgba(200,210,225,.35)'; g.fillRect(pad, 256 - 1, 256 - pad * 2, 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** Faint window grid for distant buildings (emissive). */
function windowTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) {
    if (Math.random() > 0.55) { g.fillStyle = `rgba(255,${190 + Math.random() * 50},${120 + Math.random() * 60},${0.4 + Math.random() * 0.6})`; g.fillRect(x, y, 4, 4); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function createMaterials(mode: 'dusk' | 'day') {
  const tex = panelTexture();
  const win = windowTexture();
  const day = mode === 'day';
  const m = {
    panelTop: new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.22, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: day ? 0.9 : 1.4 }),
    frame: new THREE.MeshStandardMaterial({ color: '#b9c2cc', roughness: 0.35, metalness: 0.85 }),
    steel: new THREE.MeshStandardMaterial({ color: day ? '#9aa6b2' : '#6d7885', roughness: 0.45, metalness: 0.7 }),
    container: new THREE.MeshStandardMaterial({ color: '#eef1f4', roughness: 0.55, metalness: 0.15 }),
    containerSeam: new THREE.MeshStandardMaterial({ color: '#aab3bd', roughness: 0.6, metalness: 0.2 }),
    hvac: new THREE.MeshStandardMaterial({ color: '#d9dee4', roughness: 0.5, metalness: 0.3 }),
    vent: new THREE.MeshStandardMaterial({ color: '#2a3442', roughness: 0.7 }),
    concrete: new THREE.MeshStandardMaterial({ color: day ? '#e4e2dc' : '#c9ccd1', roughness: 0.92 }),
    wall: new THREE.MeshStandardMaterial({ color: day ? '#f4f3ef' : '#dfe3e8', roughness: 0.8 }),
    wallBlue: new THREE.MeshStandardMaterial({ color: '#1d75b9', roughness: 0.55, metalness: 0.1 }),
    roofMetal: new THREE.MeshStandardMaterial({ color: '#c3c9d0', roughness: 0.45, metalness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#21364f', roughness: 0.08, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 1 }),
    glassWarm: new THREE.MeshStandardMaterial({ color: day ? '#33475e' : '#2b2a28', emissive: '#ffb469', emissiveIntensity: day ? 0 : 1.1, roughness: 0.3 }),
    ground: new THREE.MeshStandardMaterial({ color: day ? '#e9ece9' : '#2a3442', roughness: 1 }),
    gravel: new THREE.MeshStandardMaterial({ color: day ? '#d8d9d4' : '#3d4652', roughness: 1 }),
    asphalt: new THREE.MeshStandardMaterial({ color: day ? '#c5c9cd' : '#1f2833', roughness: 0.95 }),
    water: new THREE.MeshPhysicalMaterial({ color: day ? '#8fb4d6' : '#1b3553', roughness: 0.08, metalness: 0.1, envMapIntensity: 1.2, transparent: true, opacity: 0.95 }),
    float: new THREE.MeshStandardMaterial({ color: '#f1f3f5', roughness: 0.7 }),
    tree: new THREE.MeshStandardMaterial({ color: day ? '#7d9779' : '#2d4a3a', roughness: 0.95 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#7d7466', roughness: 1 }),
    sun: new THREE.MeshStandardMaterial({ color: '#fe9732', emissive: '#fe9732', emissiveIntensity: 1.6, roughness: 0.4 }),
    charger: new THREE.MeshStandardMaterial({ color: '#f5f7fa', roughness: 0.35, metalness: 0.2 }),
    chargerGlow: new THREE.MeshStandardMaterial({ color: '#1d75b9', emissive: '#3b9bea', emissiveIntensity: 2, roughness: 0.3 }),
    car: new THREE.MeshPhysicalMaterial({ color: '#dfe5ec', roughness: 0.25, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.1 }),
    carDark: new THREE.MeshPhysicalMaterial({ color: '#283849', roughness: 0.25, metalness: 0.6, clearcoat: 1 }),
    tower: new THREE.MeshStandardMaterial({ color: day ? '#8d98a5' : '#56616e', roughness: 0.5, metalness: 0.7 }),
    recycle: new THREE.MeshStandardMaterial({ color: '#4f9a6b', roughness: 0.6 }),
    city: new THREE.MeshStandardMaterial({ color: day ? '#c6d3e0' : '#1a2c44', emissive: '#ffffff', emissiveMap: win, emissiveIntensity: day ? 0 : 0.55, roughness: 0.8 }),
  };
  const dispose = () => { Object.values(m).forEach((x) => x.dispose()); tex.dispose(); win.dispose(); };
  return { ...m, dispose };
}
export type Materials = ReturnType<typeof createMaterials>;

const Ctx = createContext<Materials | null>(null);
export function MaterialsProvider({ mode, children }: { mode: 'dusk' | 'day'; children: ReactNode }) {
  const mats = useMemo(() => createMaterials(mode), [mode]);
  useEffect(() => () => mats.dispose(), [mats]);
  return <Ctx.Provider value={mats}>{children}</Ctx.Provider>;
}
export function useMats() {
  const m = useContext(Ctx);
  if (!m) throw new Error('useMats outside MaterialsProvider');
  return m;
}

/* Shared geometries (module singletons, tiny) */
export const geo = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  cone: new THREE.ConeGeometry(0.5, 1, 7),
  sphere: new THREE.IcosahedronGeometry(0.5, 1),
};
