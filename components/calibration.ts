// calibration.ts — calibration des capteurs du viseur céleste
//
// 1. Magnétomètre (« fer dur » / « fer doux ») : l'utilisateur fait tourner son téléphone
//    dans tous les sens (mouvement en 8). Les mesures devraient décrire une sphère centrée
//    sur 0 ; on ajuste une sphère pour trouver le décalage (offset) et une échelle par axe.
// 2. Alignement fin (optionnel) : l'utilisateur centre un astre connu dans le réticule.
//    On en déduit une correction d'azimut (headingOffset) et de hauteur (pitchOffset).
// 3. Champ de vision (fovScale) : facteur appliqué à FOV_H / FOV_V.
//
// La calibration est gardée en mémoire et enregistrée dans un fichier JSON.
import { useEffect, useState } from 'react';
import { File, Paths } from 'expo-file-system';
import type { Frame, Vec3 } from './skyMath';

export type MagCalibration = {
  offset: Vec3;   // décalage « fer dur », en µT
  scale: Vec3;    // correction « fer doux » simplifiée (diagonale)
  radius: number; // intensité du champ mesurée après correction, en µT
  quality: number; // 0..1 (1 = mesures parfaitement sphériques)
};

export type Calibration = {
  mag: MagCalibration | null;
  headingOffset: number; // degrés, ajouté à la déclinaison magnétique
  pitchOffset: number;   // degrés, rotation autour de l'axe x de l'appareil
  fovScale: number;      // multiplie le champ de vision
  date: string | null;   // date ISO de la dernière calibration
};

export const DEFAULT_CALIBRATION: Calibration = {
  mag: null,
  headingOffset: 0,
  pitchOffset: 0,
  fovScale: 1,
  date: null,
};

// Champ de vision de l'aperçu caméra en portrait (en degrés), avant correction par fovScale
export const BASE_FOV_H = 50;
export const BASE_FOV_V = 66;

const DEG = Math.PI / 180;

// ---------------------------------------------------------------------------
// Stockage : un petit « store » global + fichier JSON
// ---------------------------------------------------------------------------

const file = new File(Paths.document, 'sky-calibration.json');
let current: Calibration = DEFAULT_CALIBRATION;
let loaded = false;
const listeners = new Set<(c: Calibration) => void>();

async function loadCalibration(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    if (file.exists) {
      const data = JSON.parse(await file.text());
      current = { ...DEFAULT_CALIBRATION, ...data };
      listeners.forEach((l) => l(current));
    }
  } catch (e) {
    console.warn('Calibration illisible, valeurs par défaut utilisées', e);
  }
}

export function getCalibration(): Calibration {
  return current;
}

export async function saveCalibration(patch: Partial<Calibration>): Promise<void> {
  current = { ...current, ...patch, date: new Date().toISOString() };
  listeners.forEach((l) => l(current));
  try {
    if (!file.exists) file.create();
    await file.write(JSON.stringify(current));
  } catch (e) {
    console.warn("Impossible d'enregistrer la calibration", e);
  }
}

export async function resetCalibration(): Promise<void> {
  current = DEFAULT_CALIBRATION;
  listeners.forEach((l) => l(current));
  try {
    if (file.exists) file.delete();
  } catch (e) {
    console.warn('Impossible de supprimer la calibration', e);
  }
}

// Hook : renvoie la calibration courante et se met à jour quand elle change.
// `ready` passe à true une fois le fichier lu.
export function useCalibration(): { calibration: Calibration; ready: boolean } {
  const [calibration, setCalibration] = useState<Calibration>(current);
  const [ready, setReady] = useState(loaded);
  useEffect(() => {
    listeners.add(setCalibration);
    loadCalibration().finally(() => {
      setCalibration(current);
      setReady(true);
    });
    return () => { listeners.delete(setCalibration); };
  }, []);
  return { calibration, ready };
}

// ---------------------------------------------------------------------------
// Application de la calibration
// ---------------------------------------------------------------------------

export function applyMagCalibration(m: Vec3, cal: MagCalibration | null): Vec3 {
  if (!cal) return m;
  return {
    x: (m.x - cal.offset.x) * cal.scale.x,
    y: (m.y - cal.offset.y) * cal.scale.y,
    z: (m.z - cal.offset.z) * cal.scale.z,
  };
}

// Rotation du repère autour de l'axe x de l'appareil (corrige la hauteur visée)
export function applyPitchOffset(frame: Frame, pitchDeg: number): Frame {
  if (!pitchDeg) return frame;
  const c = Math.cos(pitchDeg * DEG);
  const s = Math.sin(pitchDeg * DEG);
  const rot = (v: Vec3): Vec3 => ({ x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c });
  return { E: rot(frame.E), N: rot(frame.N), U: rot(frame.U) };
}

// ---------------------------------------------------------------------------
// Calcul de la calibration du magnétomètre
// ---------------------------------------------------------------------------

// Résout un système linéaire 4x4 (élimination de Gauss avec pivot partiel)
function solve4(A: number[][], b: number[]): number[] | null {
  const n = 4;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) < 1e-9) return null;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      for (let k = col; k <= n; k++) M[r][k] -= f * M[col][k];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

// Ajustement d'une sphère par moindres carrés : x²+y²+z² = 2ax + 2by + 2cz + d
function fitSphere(samples: Vec3[]): { center: Vec3; radius: number } | null {
  const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const b = [0, 0, 0, 0];
  for (const p of samples) {
    const row = [2 * p.x, 2 * p.y, 2 * p.z, 1];
    const rhs = p.x * p.x + p.y * p.y + p.z * p.z;
    for (let i = 0; i < 4; i++) {
      b[i] += row[i] * rhs;
      for (let j = 0; j < 4; j++) A[i][j] += row[i] * row[j];
    }
  }
  const s = solve4(A, b);
  if (!s) return null;
  const [cx, cy, cz, d] = s;
  const r2 = d + cx * cx + cy * cy + cz * cz;
  if (r2 <= 0) return null;
  return { center: { x: cx, y: cy, z: cz }, radius: Math.sqrt(r2) };
}

const AXES: Vec3[] = [
  { x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 },
  { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: -1 },
];

// Couverture des directions : pour chacune des 6 directions ±x, ±y, ±z, à quel point
// une mesure (centrée) s'en est approchée. Renvoie 6 valeurs entre 0 et 1.
export function magCoverage(samples: Vec3[], center: Vec3): number[] {
  const best = AXES.map(() => -1);
  for (const p of samples) {
    const v = { x: p.x - center.x, y: p.y - center.y, z: p.z - center.z };
    const n = Math.hypot(v.x, v.y, v.z) || 1;
    AXES.forEach((a, i) => {
      const d = (v.x * a.x + v.y * a.y + v.z * a.z) / n;
      if (d > best[i]) best[i] = d;
    });
  }
  // cos(35°) ≈ 0,82 : s'approcher à 35° d'un axe suffit
  return best.map((d) => Math.max(0, Math.min(1, (d + 0.2) / (0.82 + 0.2))));
}

// Centre approximatif (milieu des min/max) : utilisé pendant la collecte
export function roughCenter(samples: Vec3[]): Vec3 {
  if (samples.length === 0) return { x: 0, y: 0, z: 0 };
  const min = { ...samples[0] };
  const max = { ...samples[0] };
  for (const p of samples) {
    min.x = Math.min(min.x, p.x); max.x = Math.max(max.x, p.x);
    min.y = Math.min(min.y, p.y); max.y = Math.max(max.y, p.y);
    min.z = Math.min(min.z, p.z); max.z = Math.max(max.z, p.z);
  }
  return { x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2 };
}

export function computeMagCalibration(samples: Vec3[]): MagCalibration | null {
  if (samples.length < 100) return null;
  const fit = fitSphere(samples);
  if (!fit) return null;
  const { center } = fit;

  // Échelle par axe (fer doux simplifié) : demi-étendue de chaque axe autour du centre.
  // On utilise les percentiles 2 % / 98 % pour ignorer les mesures aberrantes.
  const half = (key: 'x' | 'y' | 'z') => {
    const vals = samples.map((p) => p[key] - center[key]).sort((a, b) => a - b);
    const lo = vals[Math.floor(vals.length * 0.02)];
    const hi = vals[Math.ceil(vals.length * 0.98) - 1];
    return (hi - lo) / 2;
  };
  const hx = half('x');
  const hy = half('y');
  const hz = half('z');
  const avg = (hx + hy + hz) / 3;
  const clampScale = (h: number) => Math.max(0.8, Math.min(1.25, h > 0 ? avg / h : 1));
  const scale = { x: clampScale(hx), y: clampScale(hy), z: clampScale(hz) };

  // Qualité : dispersion du rayon après correction (une sphère parfaite donne 0)
  const radii = samples.map((p) =>
    Math.hypot((p.x - center.x) * scale.x, (p.y - center.y) * scale.y, (p.z - center.z) * scale.z),
  );
  const mean = radii.reduce((a, r) => a + r, 0) / radii.length;
  const std = Math.sqrt(radii.reduce((a, r) => a + (r - mean) ** 2, 0) / radii.length);
  const quality = Math.max(0, Math.min(1, 1 - (std / mean) / 0.15)); // 15 % de dispersion -> 0

  return { offset: center, scale, radius: mean, quality };
}
