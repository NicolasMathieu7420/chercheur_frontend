// skyMath.ts — calculs d'orientation et de projection pour le viseur céleste
// Repère "monde" : E (est), N (nord), U (zénith).
// Repère "appareil" (portrait) : x vers la droite de l'écran, y vers le haut de l'écran,
// z sortant de l'écran vers l'utilisateur. La caméra arrière regarde donc vers -z.

export type Vec3 = { x: number; y: number; z: number };
export type WorldVec = { e: number; n: number; u: number };
export type Frame = { E: Vec3; N: Vec3; U: Vec3 };
export type Horizontal = { az: number; alt: number };
export type Projection =
  | { visible: true; inFront: true; screenAngle: number; xN: number; yN: number }
  | { visible: false; inFront: true; screenAngle: number; xN: number; yN: number }
  | { visible: false; inFront: false; screenAngle: number };

const DEG = Math.PI / 180;

export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;

export const cross = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

export function normalize(v: Vec3): Vec3 {
  const n = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / n, y: v.y / n, z: v.z / n };
}

const scale = (v: Vec3, k: number): Vec3 => ({ x: v.x * k, y: v.y * k, z: v.z * k });
const add = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });

// Filtre passe-bas pour lisser les capteurs (k petit = plus lisse, plus lent)
export function lowPass(prev: Vec3 | null | undefined, next: Vec3, k = 0.15): Vec3 {
  if (!prev) return next;
  return {
    x: prev.x + k * (next.x - prev.x),
    y: prev.y + k * (next.y - prev.y),
    z: prev.z + k * (next.z - prev.z),
  };
}

// Construit les axes E, N, U exprimés dans le repère de l'appareil
// up  : vecteur pointant vers le ciel (opposé à la gravité), en coordonnées appareil
// mag : champ magnétique, en coordonnées appareil
// declinationDeg : déclinaison magnétique (positive vers l'est) pour passer au nord vrai
export function deviceFrame(up: Vec3, mag: Vec3, declinationDeg = 0): Frame {
  const U = normalize(up);
  const Em = normalize(cross(mag, U)); // est magnétique
  const Nm = cross(U, Em);             // nord magnétique
  const d = declinationDeg * DEG;
  const N = add(scale(Nm, Math.cos(d)), scale(Em, -Math.sin(d)));
  const E = add(scale(Em, Math.cos(d)), scale(Nm, Math.sin(d)));
  return { E, N, U };
}

// Azimut (0 = nord, 90 = est) et hauteur (en degrés) -> vecteur monde (E, N, U)
export function horizontalToVector(azDeg: number, altDeg: number): WorldVec {
  const az = azDeg * DEG;
  const alt = altDeg * DEG;
  return {
    e: Math.cos(alt) * Math.sin(az),
    n: Math.cos(alt) * Math.cos(az),
    u: Math.sin(alt),
  };
}

// Inverse de horizontalToVector : vecteur monde (E, N, U) -> azimut et hauteur (en degrés)
export function vectorToHorizontal({ e, n, u }: WorldVec): Horizontal {
  let az = Math.atan2(e, n) / DEG;
  if (az < 0) az += 360;
  const alt = Math.asin(Math.max(-1, Math.min(1, u))) / DEG;
  return { az, alt };
}

// Direction dans laquelle pointe la caméra arrière (axe -z de l'appareil)
export function pointingDirection({ E, N, U }: Frame): Horizontal {
  const dE = -E.z;
  const dN = -N.z;
  const dU = -U.z;
  let az = Math.atan2(dE, dN) / DEG;
  if (az < 0) az += 360;
  const alt = Math.asin(Math.max(-1, Math.min(1, dU))) / DEG;
  return { az, alt };
}

// Projette un objet (vecteur monde) sur l'écran, modèle sténopé.
// Le roulis est pris en compte automatiquement.
// Retour : xN, yN dans [-1, 1] si visible ; screenAngle = direction de l'objet
// à l'écran (radians, 0 = droite, sens horaire car l'axe y de l'écran descend).
export function project(frame: Frame, w: WorldVec, fovHDeg: number, fovVDeg: number): Projection {
  const { E, N, U } = frame;
  const v = add(add(scale(E, w.e), scale(N, w.n)), scale(U, w.u)); // coordonnées appareil
  const screenAngle = Math.atan2(-v.y, v.x);
  if (v.z >= 0) return { visible: false, inFront: false, screenAngle };
  const xN = v.x / -v.z / Math.tan((fovHDeg * DEG) / 2);
  const yN = v.y / -v.z / Math.tan((fovVDeg * DEG) / 2);
  const visible = Math.abs(xN) <= 1 && Math.abs(yN) <= 1;
  return visible
    ? { visible: true, inFront: true, xN, yN, screenAngle }
    : { visible: false, inFront: true, xN, yN, screenAngle };
}

// Ramène un angle dans ]-180, 180]
export function wrap180(a: number): number {
  const x = ((a + 180) % 360 + 360) % 360 - 180;
  return x === -180 ? 180 : x;
}
