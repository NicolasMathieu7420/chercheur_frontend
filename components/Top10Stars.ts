import { Observer, Body, AstroTime, Equator, Horizon, Illumination } from 'astronomy-engine';

export const BRIGHT_STARS = [
  { name: 'Sirius',          ra: 6.7525,  dec: -16.716, mag: -1.46 },
  { name: 'Canopus',         ra: 6.3992,  dec: -52.696, mag: -0.74 },
  { name: 'Rigil Kentaurus', ra: 14.6601, dec: -60.834, mag: -0.27 },
  { name: 'Arcturus',        ra: 14.2610, dec: 19.182,  mag: -0.05 },
  { name: 'Vega',            ra: 18.6156, dec: 38.784,  mag: 0.03 },
  { name: 'Capella',         ra: 5.2782,  dec: 45.998,  mag: 0.08 },
  { name: 'Rigel',           ra: 5.2423,  dec: -8.202,  mag: 0.13 },
  { name: 'Procyon',         ra: 7.6550,  dec: 5.225,   mag: 0.34 },
  { name: 'Achernar',        ra: 1.6286,  dec: -57.237, mag: 0.46 },
  { name: 'Betelgeuse',      ra: 5.9195,  dec: 7.407,   mag: 0.50 }, // variable (0.0 à 1.6)
  { name: 'Hadar',           ra: 14.0637, dec: -60.373, mag: 0.61 },
  { name: 'Altair',          ra: 19.8464, dec: 8.868,   mag: 0.76 },
  { name: 'Acrux',           ra: 12.4433, dec: -63.099, mag: 0.76 },
  { name: 'Aldebaran',       ra: 4.5987,  dec: 16.509,  mag: 0.86 },
  { name: 'Antares',         ra: 16.4901, dec: -26.432, mag: 0.96 }, // variable
  { name: 'Spica',           ra: 13.4199, dec: -11.161, mag: 0.97 },
  { name: 'Pollux',          ra: 7.7553,  dec: 28.026,  mag: 1.14 },
  { name: 'Fomalhaut',       ra: 22.9608, dec: -29.622, mag: 1.16 },
  { name: 'Deneb',           ra: 20.6905, dec: 45.280,  mag: 1.25 },
  { name: 'Mimosa',          ra: 12.7954, dec: -59.689, mag: 1.25 },
  { name: 'Regulus',         ra: 10.1395, dec: 11.967,  mag: 1.40 },
  { name: 'Adhara',          ra: 6.9771,  dec: -28.972, mag: 1.50 },
  { name: 'Castor',          ra: 7.5767,  dec: 31.888,  mag: 1.58 },
  { name: 'Shaula',          ra: 17.5601, dec: -37.104, mag: 1.62 },
  { name: 'Gacrux',          ra: 12.5194, dec: -57.113, mag: 1.64 },
  { name: 'Bellatrix',       ra: 5.4189,  dec: 6.350,   mag: 1.64 },
  { name: 'Elnath',          ra: 5.4382,  dec: 28.608,  mag: 1.65 },
  { name: 'Miaplacidus',     ra: 9.2200,  dec: -69.717, mag: 1.67 },
  { name: 'Alnilam',         ra: 5.6036,  dec: -1.202,  mag: 1.69 },
  { name: 'Alnair',          ra: 22.1372, dec: -46.961, mag: 1.74 },
];

const SOLAR_BODIES = [Body.Moon, Body.Mercury, Body.Venus, Body.Mars,
                      Body.Jupiter, Body.Saturn, Body.Uranus, Body.Neptune];

export function top10Visible(lat: number, lon: number, elevation = 0, date = new Date()) {
  const time = new AstroTime(date);
  const obs = new Observer(lat, lon, elevation);

  const solar = SOLAR_BODIES.map(body => {
    const eq = Equator(body, time, obs, true, true);
    const hor = Horizon(time, obs, eq.ra, eq.dec, 'normal');
    return { name: body, mag: Illumination(body, time).mag, alt: hor.altitude, az: hor.azimuth };
  });

  const stars = BRIGHT_STARS.map(s => {
    const hor = Horizon(time, obs, s.ra, s.dec, 'normal');
    return { name: s.name, mag: s.mag, alt: hor.altitude, az: hor.azimuth };
  });

  return [...solar, ...stars]
    .filter(o => o.alt > 0)             // au-dessus de l'horizon
    .sort((a, b) => a.mag - b.mag)      // magnitude basse = plus brillant
    .slice(0, 10);
}
