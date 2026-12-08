// skyStars.js — convertit le catalogue (ascension droite / déclinaison) en directions locales E, N, U
import * as Astronomy from 'astronomy-engine';
import { STARS, CONSTELLATIONS, type CatalogPoint } from './starCatalog';
import type { WorldVec } from './skyMath';
import type { Sky } from './SkyLayer';

const DEG = Math.PI / 180;

type GeoLocation = { latitude: number; longitude: number };

// Équatorial (degrés) -> vecteur local { e, n, u } pour une latitude et un temps sidéral local donnés
export function equatorialToENU(raDeg: number, decDeg: number, lstDeg: number, latDeg: number): WorldVec {
  const H = (lstDeg - raDeg) * DEG; // angle horaire
  const d = decDeg * DEG;
  const p = latDeg * DEG;
  return {
    e: -Math.cos(d) * Math.sin(H),
    n: Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(H) * Math.sin(p),
    u: Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H),
  };
}

// Calcule les directions de toutes les étoiles et de tous les tracés pour un lieu et une date.
// À rappeler toutes les ~10 s : la rotation de la Terre fait bouger le ciel de 0,25°/min.
// (Coordonnées J2000 non précessées : écart d'environ 0,4° en 2026, invisible face à la boussole.)
export function computeSky(location: GeoLocation, date = new Date(), maxMag = 4.5): Sky {
  const lst = Astronomy.SiderealTime(date) * 15 + location.longitude; // degrés
  const lat = location.latitude;
  const toW = (raDeg: number, decDeg: number) => equatorialToENU(raDeg, decDeg, lst, lat);

  const all = STARS.map((s) => ({ ...s, w: toW(s.ra, s.dec) }));
  const byId: Record<string, (typeof all)[number] | undefined> = Object.fromEntries(all.map((s) => [s.id, s]));
  const point = (p: CatalogPoint): WorldVec | undefined =>
    typeof p === 'string' ? byId[p]?.w : toW(p[0], p[1]);

  const constellations = CONSTELLATIONS.map((c) => {
    const lines = c.lines.map((l) =>
      l.map(point).filter((w): w is WorldVec => w !== undefined),
    );
    // Centre approximatif (moyenne des points) pour placer le nom
    const pts = lines.flat();
    const sum = pts.reduce((a, w) => ({ e: a.e + w.e, n: a.n + w.n, u: a.u + w.u }), { e: 0, n: 0, u: 0 });
    const len = Math.hypot(sum.e, sum.n, sum.u) || 1;
    return { id: c.id, name: c.name, lines, center: { e: sum.e / len, n: sum.n / len, u: sum.u / len } };
  });

  return { stars: all.filter((s) => s.mag <= maxMag), constellations };
}
