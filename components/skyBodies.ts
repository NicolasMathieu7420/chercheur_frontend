// skyBodies.ts — positions du Soleil, de la Lune et des planètes (partagé par le viseur et la calibration)
import * as Astronomy from 'astronomy-engine';

export const BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as const;
export type BodyName = (typeof BODIES)[number];
export type BodyPosition = { name: BodyName; az: number; alt: number };
export type ObserverLocation = { latitude: number; longitude: number; altitude?: number | null };

export const LABELS: Record<BodyName, string> = {
  Sun: 'Soleil', Moon: 'Lune', Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars',
  Jupiter: 'Jupiter', Saturn: 'Saturne', Uranus: 'Uranus', Neptune: 'Neptune',
};

export function computePositions(loc: ObserverLocation, date = new Date()): BodyPosition[] {
  const observer = new Astronomy.Observer(loc.latitude, loc.longitude, loc.altitude ?? 0);
  return BODIES.map((name) => {
    const eq = Astronomy.Equator(Astronomy.Body[name], date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec, 'normal');
    return { name, az: hor.azimuth, alt: hor.altitude };
  });
}
