// starCatalog.js — catalogue de départ : étoiles brillantes (coordonnées J2000) et tracés
// Format :
//   STARS          : { id, name?, ra (degrés), dec (degrés), mag }
//   CONSTELLATIONS : { id, name, lines: [ [point, point, ...], ... ] }
//     un point = l'id d'une étoile ('Betelgeuse') OU une coordonnée [raDeg, decDeg]
//   -> ce second format permet d'importer plus tard un catalogue complet (voir convert-d3-celestial.js)

export type CatalogStar = { id: string; name?: string; ra: number; dec: number; mag: number };
export type CatalogPoint = string | [number, number];
export type CatalogConstellation = { id: string; name: string; lines: CatalogPoint[][] };

const ra = (s: string): number => { const [h, m = 0, sec = 0] = s.split(' ').map(Number); return (h + m / 60 + sec / 3600) * 15; };
const dec = (s: string): number => { const neg = s.trim().startsWith('-'); const [d, m = 0] = s.replace('-', '').split(' ').map(Number); const v = d + m / 60; return neg ? -v : v; };
const S = (id: string, raStr: string, decStr: string, mag: number, name?: string): CatalogStar => ({ id, name, ra: ra(raStr), dec: dec(decStr), mag });

export const STARS: CatalogStar[] = [
  // Orion
  S('Betelgeuse', '5 55 10', '7 24', 0.5, 'Bételgeuse'),
  S('Rigel', '5 14 32', '-8 12', 0.13, 'Rigel'),
  S('Bellatrix', '5 25 08', '6 21', 1.64, 'Bellatrix'),
  S('Saiph', '5 47 45', '-9 40', 2.06),
  S('Alnitak', '5 40 46', '-1 57', 1.77),
  S('Alnilam', '5 36 13', '-1 12', 1.69),
  S('Mintaka', '5 32 00', '-0 18', 2.23),
  S('Meissa', '5 35 08', '9 56', 3.39),
  // Grande Ourse
  S('Dubhe', '11 03 44', '61 45', 1.8),
  S('Merak', '11 01 50', '56 23', 2.37),
  S('Phecda', '11 53 50', '53 42', 2.44),
  S('Megrez', '12 15 26', '57 02', 3.31),
  S('Alioth', '12 54 02', '55 58', 1.77),
  S('Mizar', '13 23 56', '54 56', 2.23),
  S('Alkaid', '13 47 32', '49 19', 1.86),
  // Petite Ourse
  S('Polaris', '2 31 49', '89 16', 1.98, 'Polaire'),
  S('Yildun', '17 32 13', '86 35', 4.36),
  S('epsUMi', '16 45 58', '82 02', 4.2),
  S('zetUMi', '15 44 04', '77 48', 4.3),
  S('etaUMi', '16 17 30', '75 45', 4.95),
  S('Kochab', '14 50 42', '74 09', 2.08),
  S('Pherkad', '15 20 44', '71 50', 3.05),
  // Cassiopée
  S('Caph', '0 09 11', '59 09', 2.27),
  S('Schedar', '0 40 30', '56 32', 2.24),
  S('gamCas', '0 56 43', '60 43', 2.47),
  S('Ruchbah', '1 25 49', '60 14', 2.68),
  S('Segin', '1 54 24', '63 40', 3.37),
  // Cygne
  S('Deneb', '20 41 26', '45 17', 1.25, 'Deneb'),
  S('Sadr', '20 22 14', '40 15', 2.23),
  S('Gienah', '20 46 13', '33 58', 2.48),
  S('delCyg', '19 44 58', '45 08', 2.87),
  S('Albireo', '19 30 43', '27 58', 3.08),
  S('zetCyg', '21 12 56', '30 14', 3.2),
  S('etaCyg', '19 56 18', '35 05', 3.89),
  // Lyre
  S('Vega', '18 36 56', '38 47', 0.03, 'Véga'),
  S('epsLyr', '18 44 20', '39 40', 4.7),
  S('zetLyr', '18 44 46', '37 36', 4.3),
  S('delLyr', '18 54 30', '36 54', 4.3),
  S('Sulafat', '18 58 56', '32 41', 3.24),
  S('Sheliak', '18 50 05', '33 22', 3.52),
  // Aigle
  S('Altair', '19 50 47', '8 52', 0.77, 'Altaïr'),
  S('Tarazed', '19 46 15', '10 37', 2.72),
  S('Alshain', '19 55 19', '6 24', 3.71),
  S('zetAql', '19 05 25', '13 52', 2.99),
  S('delAql', '19 25 30', '3 07', 3.36),
  S('etaAql', '19 52 28', '1 00', 3.9),
  S('thetAql', '20 11 18', '-0 49', 3.23),
  S('lamAql', '19 06 15', '-4 53', 3.43),
  // Lion
  S('Regulus', '10 08 22', '11 58', 1.35, 'Régulus'),
  S('etaLeo', '10 07 20', '16 46', 3.5),
  S('Algieba', '10 19 58', '19 50', 2.0),
  S('Adhafera', '10 16 41', '23 25', 3.4),
  S('muLeo', '9 52 46', '26 00', 3.9),
  S('epsLeo', '9 45 51', '23 46', 3.0),
  S('Zosma', '11 14 06', '20 31', 2.56),
  S('Chertan', '11 14 14', '15 26', 3.33),
  S('Denebola', '11 49 04', '14 34', 2.14),
  // Gémeaux
  S('Castor', '7 34 36', '31 53', 1.58, 'Castor'),
  S('Pollux', '7 45 19', '28 02', 1.14, 'Pollux'),
  S('Alhena', '6 37 43', '16 24', 1.93),
  S('Mebsuta', '6 43 56', '25 08', 2.98),
  S('Tejat', '6 22 58', '22 31', 2.88),
  S('Wasat', '7 20 07', '21 59', 3.53),
  S('zetGem', '7 04 07', '20 34', 3.9),
  S('tauGem', '7 11 08', '30 15', 4.4),
  S('upsGem', '7 35 55', '26 54', 4.06),
  // Taureau
  S('Aldebaran', '4 35 55', '16 31', 0.85, 'Aldébaran'),
  S('Elnath', '5 26 18', '28 36', 1.65),
  S('zetTau', '5 37 39', '21 09', 3.0),
  S('thetTau', '4 28 40', '15 52', 3.4),
  S('gamTau', '4 19 48', '15 38', 3.65),
  S('delTau', '4 22 56', '17 33', 3.76),
  S('epsTau', '4 28 37', '19 11', 3.53),
  S('Alcyone', '3 47 29', '24 06', 2.87, 'Pléiades'),
  // Scorpion
  S('Antares', '16 29 24', '-26 26', 1.06, 'Antarès'),
  S('sigSco', '16 21 11', '-25 36', 2.9),
  S('Dschubba', '16 00 20', '-22 37', 2.29),
  S('Acrab', '16 05 26', '-19 48', 2.6),
  S('piSco', '15 58 51', '-26 07', 2.9),
  S('tauSco', '16 35 53', '-28 13', 2.8),
  S('epsSco', '16 50 10', '-34 18', 2.29),
  S('muSco', '16 51 52', '-38 03', 3.0),
  S('zetSco', '16 54 35', '-42 22', 3.6),
  S('etaSco', '17 12 09', '-43 14', 3.3),
  S('Sargas', '17 37 19', '-43 00', 1.86),
  S('iotSco', '17 47 35', '-40 08', 3.0),
  S('kapSco', '17 42 29', '-39 02', 2.4),
  S('Shaula', '17 33 36', '-37 06', 1.62),
  // Bouvier
  S('Arcturus', '14 15 40', '19 11', -0.05, 'Arcturus'),
  S('Izar', '14 44 59', '27 04', 2.37),
  S('etaBoo', '13 54 41', '18 24', 2.68),
  S('Seginus', '14 32 05', '38 18', 3.04),
  S('delBoo', '15 15 30', '33 19', 3.47),
  S('Nekkar', '15 01 57', '40 23', 3.5),
  S('rhoBoo', '14 31 50', '30 22', 3.6),
  S('zetBoo', '14 41 09', '13 44', 3.8),
  // Grand Chien
  S('Sirius', '6 45 09', '-16 43', -1.46, 'Sirius'),
  S('Mirzam', '6 22 42', '-17 57', 1.98),
  S('Adhara', '6 58 38', '-28 58', 1.5),
  S('Wezen', '7 08 23', '-26 24', 1.84),
  S('Aludra', '7 24 06', '-29 18', 2.45),
  S('Furud', '6 20 19', '-30 04', 3.0),
  S('omi2CMa', '7 03 01', '-23 50', 3.0),
  // Croix du Sud + Centaure (ciel austral)
  S('Acrux', '12 26 36', '-63 06', 0.77, 'Acrux'),
  S('Mimosa', '12 47 43', '-59 41', 1.25),
  S('Gacrux', '12 31 10', '-57 07', 1.6),
  S('delCru', '12 15 09', '-58 45', 2.8),
  S('Rigil Kentaurus', '14 39 36', '-60 50', -0.27, 'Alpha du Centaure'),
  S('Hadar', '14 03 49', '-60 22', 0.61),
  // Pégase + Andromède
  S('Markab', '23 04 46', '15 12', 2.48),
  S('Scheat', '23 03 46', '28 05', 2.42),
  S('Algenib', '0 13 14', '15 11', 2.83),
  S('Alpheratz', '0 08 23', '29 05', 2.06),
  S('Enif', '21 44 11', '9 52', 2.4),
  S('delAnd', '0 39 20', '30 52', 3.27),
  S('Mirach', '1 09 44', '35 37', 2.06),
  S('Almach', '2 03 54', '42 20', 2.1),
  // Étoiles brillantes isolées
  S('Capella', '5 16 41', '46 00', 0.08, 'Capella'),
  S('Procyon', '7 39 18', '5 14', 0.34, 'Procyon'),
  S('Spica', '13 25 12', '-11 10', 0.97, 'Spica'),
  S('Fomalhaut', '22 57 39', '-29 37', 1.16, 'Fomalhaut'),
  S('Canopus', '6 23 57', '-52 42', -0.74, 'Canopus'),
  S('Achernar', '1 37 43', '-57 14', 0.46, 'Achernar'),
  S('Miaplacidus', '9 13 12', '-69 43', 1.67),
  S('Alnair', '22 08 14', '-46 58', 1.74),
];

export const CONSTELLATIONS: CatalogConstellation[] = [
  { id: 'Ori', name: 'Orion', lines: [
    ['Meissa', 'Betelgeuse', 'Alnitak', 'Alnilam', 'Mintaka', 'Bellatrix', 'Meissa'],
    ['Alnitak', 'Saiph'], ['Mintaka', 'Rigel'], ['Betelgeuse', 'Bellatrix'],
  ] },
  { id: 'UMa', name: 'Grande Ourse', lines: [
    ['Dubhe', 'Merak', 'Phecda', 'Megrez', 'Dubhe'],
    ['Megrez', 'Alioth', 'Mizar', 'Alkaid'],
  ] },
  { id: 'UMi', name: 'Petite Ourse', lines: [
    ['Polaris', 'Yildun', 'epsUMi', 'zetUMi', 'Kochab', 'Pherkad', 'etaUMi', 'zetUMi'],
  ] },
  { id: 'Cas', name: 'Cassiopée', lines: [['Caph', 'Schedar', 'gamCas', 'Ruchbah', 'Segin']] },
  { id: 'Cyg', name: 'Cygne', lines: [
    ['Deneb', 'Sadr', 'etaCyg', 'Albireo'],
    ['delCyg', 'Sadr', 'Gienah', 'zetCyg'],
  ] },
  { id: 'Lyr', name: 'Lyre', lines: [
    ['Vega', 'epsLyr', 'zetLyr', 'Vega'],
    ['zetLyr', 'delLyr', 'Sulafat', 'Sheliak', 'zetLyr'],
  ] },
  { id: 'Aql', name: 'Aigle', lines: [
    ['zetAql', 'Altair', 'delAql', 'zetAql'],
    ['delAql', 'lamAql'], ['delAql', 'etaAql', 'thetAql', 'Alshain', 'Altair', 'Tarazed'],
  ] },
  { id: 'Leo', name: 'Lion', lines: [
    ['Regulus', 'etaLeo', 'Algieba', 'Adhafera', 'muLeo', 'epsLeo'],
    ['Algieba', 'Zosma', 'Denebola', 'Chertan', 'Regulus'], ['Zosma', 'Chertan'],
  ] },
  { id: 'Gem', name: 'Gémeaux', lines: [
    ['Castor', 'tauGem', 'Mebsuta', 'Tejat'],
    ['Pollux', 'upsGem', 'Wasat', 'zetGem', 'Alhena'], ['Castor', 'Pollux'],
  ] },
  { id: 'Tau', name: 'Taureau', lines: [
    ['Elnath', 'epsTau', 'delTau', 'gamTau', 'thetTau', 'Aldebaran', 'zetTau'],
  ] },
  { id: 'Sco', name: 'Scorpion', lines: [
    ['Acrab', 'Dschubba', 'piSco'],
    ['Dschubba', 'sigSco', 'Antares', 'tauSco', 'epsSco', 'muSco', 'zetSco', 'etaSco', 'Sargas', 'iotSco', 'kapSco', 'Shaula'],
  ] },
  { id: 'Boo', name: 'Bouvier', lines: [
    ['Arcturus', 'Izar', 'delBoo', 'Nekkar', 'Seginus', 'rhoBoo', 'Arcturus'],
    ['Arcturus', 'etaBoo'], ['Arcturus', 'zetBoo'],
  ] },
  { id: 'CMa', name: 'Grand Chien', lines: [
    ['Mirzam', 'Sirius', 'omi2CMa', 'Wezen', 'Aludra'], ['Wezen', 'Adhara', 'Furud'],
  ] },
  { id: 'Cru', name: 'Croix du Sud', lines: [['Acrux', 'Gacrux'], ['Mimosa', 'delCru']] },
  { id: 'Peg', name: 'Pégase', lines: [
    ['Markab', 'Scheat', 'Alpheratz', 'Algenib', 'Markab'], ['Markab', 'Enif'],
  ] },
  { id: 'And', name: 'Andromède', lines: [['Alpheratz', 'delAnd', 'Mirach', 'Almach']] },
];
