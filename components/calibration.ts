// calibration.ts — calibration des capteurs du viseur céleste
//
// 1. Magnétomètre : l'utilisateur fait tourner son téléphone dans tous les sens (mouvement en 8).
//    ATTENTION : expo-sensors `Magnetometer` renvoie déjà des valeurs calibrées par le système
//    (Android : TYPE_MAGNETIC_FIELD ; iOS : CMDeviceMotion.magneticField). Le mouvement en 8 sert
//    à déclencher cette calibration système ; on se contente ensuite de VÉRIFIER sa qualité
//    (intensité du champ constante quelle que soit l'orientation). On n'applique surtout pas
//    un second décalage par-dessus : le système recalibre en continu, et une correction figée
//    ajoutée par l'appli devient fausse dès qu'il le fait (les étoiles « glissent » à l'écran).
// 2. Alignement fin (optionnel) : l'utilisateur centre un astre connu dans le réticule.
//    On en déduit une correction d'azimut (headingOffset) et de hauteur (pitchOffset).
// 3. Champ de vision (fovScale) : facteur appliqué à FOV_H / FOV_V.
//
// La calibration est gardée en mémoire et enregistrée dans un fichier JSON.
import { useEffect, useState } from 'react';
import { File, Paths } from 'expo-file-system';
import type { Frame, Vec3 } from './skyMath';

// Résultat de la vérification de la boussole (rien n'est appliqué aux mesures)
export type MagCalibration = {
  radius: number;  // intensité moyenne du champ mesuré, en µT
  quality: number; // 0..1 (1 = intensité parfaitement constante dans toutes les orientations)
};

// Version du format enregistré. On ignore les recalages des versions précédentes :
//  - v1 : décalage magnétique appliqué en double, headingOffset réglé pour compenser
//  - v2 : sur Android, accéléromètre de signe inversé (repère retourné) : headingOffset
//         et pitchOffset ont été mesurés dans ce repère faux
const CALIBRATION_VERSION = 3;

export type Calibration = {
  version?: number;
  mag: MagCalibration | null;
  headingOffset: number; // degrés, ajouté à la déclinaison magnétique
  pitchOffset: number;   // degrés, rotation autour de l'axe x de l'appareil
  fovScale: number;      // multiplie le champ de vision
  date: string | null;   // date ISO de la dernière calibration
};

export const DEFAULT_CALIBRATION: Calibration = {
  version: CALIBRATION_VERSION,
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
      if (data.version !== CALIBRATION_VERSION) {
        // ancien format : les recalages d'azimut et de hauteur sont faux, seul le champ de vision reste valable
        current = { ...DEFAULT_CALIBRATION, fovScale: data.fovScale ?? 1 };
      } else {
        current = { ...DEFAULT_CALIBRATION, ...data };
      }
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
  current = { ...current, ...patch, version: CALIBRATION_VERSION, date: new Date().toISOString() };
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

// Rotation du repère autour de l'axe x de l'appareil (corrige la hauteur visée)
export function applyPitchOffset(frame: Frame, pitchDeg: number): Frame {
  if (!pitchDeg) return frame;
  const c = Math.cos(pitchDeg * DEG);
  const s = Math.sin(pitchDeg * DEG);
  const rot = (v: Vec3): Vec3 => ({ x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c });
  return { E: rot(frame.E), N: rot(frame.N), U: rot(frame.U) };
}

// ---------------------------------------------------------------------------
// Vérification de la boussole
// ---------------------------------------------------------------------------

// Une direction est « couverte » quand le champ mesuré s'en approche à moins de 45°.
// (35° était trop exigeant : l'inclinaison du champ terrestre, ~60° en France, impose
// des positions inconfortables pour atteindre certains axes.)
const COVER_COS = Math.cos(45 * DEG);

// Mesures en dessous de cette intensité ignorées (iOS renvoie 0 tant que la boussole
// système n'est pas encore calibrée)
export const MIN_FIELD_UT = 5;

const AXES: Vec3[] = [
  { x: 1, y: 0, z: 0 }, { x: -1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 },
  { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: -1 },
];

// Met à jour, pour chacune des 6 directions ±x, ±y, ±z, le meilleur cosinus atteint
// par une mesure. `best` est modifié sur place. Les mesures sont déjà centrées sur 0
// (calibrées par le système) : pas besoin d'estimer un centre.
export function updateCoverage(best: number[], m: Vec3): void {
  const n = Math.hypot(m.x, m.y, m.z);
  if (n < MIN_FIELD_UT) return;
  AXES.forEach((a, i) => {
    const d = (m.x * a.x + m.y * a.y + m.z * a.z) / n;
    if (d > best[i]) best[i] = d;
  });
}

// Convertit les meilleurs cosinus en progression 0..1 par direction (1 = couverte)
export function coverageProgress(best: number[]): number[] {
  return best.map((d) => Math.max(0, Math.min(1, (d + 0.2) / (COVER_COS + 0.2))));
}

// Qualité de la calibration système, mesurée sur les mesures RÉCENTES uniquement
// (le système peut changer sa correction pendant le mouvement en 8 : les premières
// mesures ne sont alors plus représentatives). Si la boussole est bien calibrée,
// l'intensité du champ est la même quelle que soit l'orientation du téléphone.
export function computeMagCalibration(samples: Vec3[]): MagCalibration | null {
  const norms = samples
    .map((p) => Math.hypot(p.x, p.y, p.z))
    .filter((n) => n >= MIN_FIELD_UT);
  if (norms.length < 100) return null;
  const mean = norms.reduce((a, n) => a + n, 0) / norms.length;
  const std = Math.sqrt(norms.reduce((a, n) => a + (n - mean) ** 2, 0) / norms.length);
  const quality = Math.max(0, Math.min(1, 1 - (std / mean) / 0.15)); // 15 % de dispersion -> 0
  return { radius: mean, quality };
}
