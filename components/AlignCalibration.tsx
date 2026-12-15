// AlignCalibration.tsx — étape 2 : alignement fin sur un astre connu
// L'utilisateur centre un astre dans le réticule et valide : on corrige l'azimut et la hauteur.
// Il peut aussi ajuster le champ de vision pour que le tracé colle à l'image de la caméra.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';
import { horizontalToVector, pointingDirection, project, wrap180 } from './skyMath';
import { computeSky } from './skyStars';
import SkyLayer, { type Sky } from './SkyLayer';
import { computePositions, LABELS, type BodyPosition } from './skyBodies';
import { useObserverLocation, useSkyFrame } from './useSkyFrame';
import { BASE_FOV_H, BASE_FOV_V, saveCalibration, type Calibration } from './calibration';

const DEG = 180 / Math.PI;
const BODY_ORDER = ['Moon', 'Venus', 'Jupiter', 'Mars', 'Saturn', 'Mercury'];

type Target = { id: string; label: string; az: number; alt: number };

type Props = {
  calibration: Calibration;
  onDone: () => void;
};

export default function AlignCalibration({ calibration, onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const [camPermission, requestCamPermission] = useCameraPermissions();
  const { location, error, declRef } = useObserverLocation();
  const frame = useSkyFrame(calibration, declRef);
  const [positions, setPositions] = useState<BodyPosition[]>([]);
  const [sky, setSky] = useState<Sky | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!location) return;
    const update = () => {
      const now = new Date();
      setPositions(computePositions(location, now));
      setSky(computeSky(location, now, 4.5));
    };
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, [location]);

  // Astres utilisables : Lune, planètes brillantes et étoiles brillantes au-dessus de l'horizon
  // (le Soleil est exclu : ne pas viser le Soleil avec la caméra)
  const targets = useMemo<Target[]>(() => {
    const list: Target[] = [];
    for (const name of BODY_ORDER) {
      const p = positions.find((b) => b.name === name);
      if (p && p.alt > 3) list.push({ id: p.name, label: LABELS[p.name], az: p.az, alt: p.alt });
    }
    const stars = (sky?.stars ?? [])
      .filter((s) => s.name && s.mag < 1.6)
      .map((s) => {
        let az = Math.atan2(s.w.e, s.w.n) * DEG;
        if (az < 0) az += 360;
        return { id: s.id, label: s.name as string, az, alt: Math.asin(s.w.u) * DEG, mag: s.mag };
      })
      .filter((s) => s.alt > 3)
      .sort((a, b) => a.mag - b.mag);
    list.push(...stars);
    return list;
  }, [positions, sky]);

  useEffect(() => {
    if (targets.length > 0 && !targets.some((t) => t.id === targetId)) setTargetId(targets[0].id);
  }, [targets, targetId]);

  // Historique de la visée sur ~1,5 s : on recale sur une moyenne, pas sur une seule image
  // (l'appui sur le bouton fait bouger le téléphone, et une image isolée est bruitée).
  const historyRef = useRef<{ t: number; az: number; alt: number }[]>([]);
  useEffect(() => {
    if (!frame) return;
    const now = Date.now();
    const h = historyRef.current;
    h.push({ t: now, ...pointingDirection(frame) });
    while (h.length && now - h[0].t > 1500) h.shift();
  }, [frame]);

  if (!camPermission) return <View style={styles.center} />;
  if (!camPermission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>L'accès à la caméra est nécessaire pour l'alignement.</Text>
        <Pressable style={styles.primary} onPress={requestCamPermission}>
          <Text style={styles.primaryText}>Autoriser la caméra</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={onDone}>
          <Text style={styles.secondaryText}>Passer cette étape</Text>
        </Pressable>
      </View>
    );
  }

  const fovH = BASE_FOV_H * calibration.fovScale;
  const fovV = BASE_FOV_V * calibration.fovScale;
  const cx = width / 2;
  const cy = height / 2;
  const cam = frame ? pointingDirection(frame) : null;
  const target = targets.find((t) => t.id === targetId) ?? null;

  let marker: { x: number; y: number } | null = null;
  let arrow: { x: number; y: number; deg: number } | null = null;
  if (frame && target) {
    const pr = project(frame, horizontalToVector(target.az, target.alt), fovH, fovV);
    if (pr.visible) {
      marker = { x: cx + pr.xN * cx, y: cy - pr.yN * cy };
    } else {
      const r = Math.min(width, height) * 0.35;
      arrow = { x: cx + Math.cos(pr.screenAngle) * r, y: cy + Math.sin(pr.screenAngle) * r, deg: pr.screenAngle * DEG };
    }
  }

  // L'astre est centré dans le réticule : on corrige la visée pour qu'elle corresponde
  const align = () => {
    if (!cam || !target) return;
    if (target.alt > 75) {
      // près du zénith l'azimut n'a plus de sens : la correction serait fausse
      setMessage('Astre trop haut (proche du zénith) : choisis-en un plus bas sur l\'horizon.');
      return;
    }
    // Visée moyenne sur la seconde qui précède l'appui (sans les 150 dernières ms : le doigt)
    const now = Date.now();
    const recent = historyRef.current.filter((p) => now - p.t <= 1150 && now - p.t >= 150);
    if (recent.length < 5) {
      setMessage('Garde le téléphone immobile une seconde, puis réessaie.');
      return;
    }
    // moyenne circulaire pour l'azimut (359° et 1° doivent donner 0°, pas 180°)
    const sx = recent.reduce((a, p) => a + Math.sin(p.az / DEG), 0);
    const cx2 = recent.reduce((a, p) => a + Math.cos(p.az / DEG), 0);
    const camAz = Math.atan2(sx, cx2) * DEG;
    const camAlt = recent.reduce((a, p) => a + p.alt, 0) / recent.length;
    const spread = Math.max(...recent.map((p) =>
      Math.hypot(wrap180(p.az - camAz) * Math.cos(camAlt / DEG), p.alt - camAlt)));
    if (spread > 2) {
      setMessage('Le téléphone bougeait trop : tiens-le immobile (appuie-le contre un support) et réessaie.');
      return;
    }
    const dAz = wrap180(target.az - camAz);
    const dAlt = target.alt - camAlt;
    // Un écart de hauteur supérieur à 30° ne vient pas d'un défaut de capteur ordinaire :
    // on refuse plutôt que d'enregistrer une correction tronquée (donc fausse).
    const pitch = calibration.pitchOffset - dAlt;
    if (Math.abs(pitch) > 30) {
      setMessage(`Écart de hauteur trop grand (${dAlt.toFixed(0)}°) : vérifie que c'est bien ${target.label} que tu vises, puis réessaie.`);
      return;
    }
    saveCalibration({
      headingOffset: wrap180(calibration.headingOffset + dAz),
      pitchOffset: pitch,
    });
    setMessage(`Recalé : ${dAz >= 0 ? '+' : ''}${dAz.toFixed(1)}° en azimut, ${dAlt >= 0 ? '+' : ''}${dAlt.toFixed(1)}° en hauteur`);
  };

  const changeFov = (delta: number) => {
    const next = Math.max(0.6, Math.min(1.6, Math.round((calibration.fovScale + delta) * 100) / 100));
    saveCalibration({ fovScale: next });
  };

  const resetOffsets = () => {
    saveCalibration({ headingOffset: 0, pitchOffset: 0, fovScale: 1 });
    setMessage('Alignement remis à zéro');
  };

  return (
    <View style={styles.container}>
      <CameraView style={StyleSheet.absoluteFill} facing="back" />

      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        <SkyLayer frame={frame} sky={sky} width={width} height={height} fovH={fovH} fovV={fovV} showLines />

        {/* réticule de précision */}
        <Circle cx={cx} cy={cy} r={26} stroke="#ffd23f" strokeWidth={1.5} fill="none" />
        <Line x1={cx - 40} y1={cy} x2={cx - 8} y2={cy} stroke="#ffd23f" strokeWidth={1.5} />
        <Line x1={cx + 8} y1={cy} x2={cx + 40} y2={cy} stroke="#ffd23f" strokeWidth={1.5} />
        <Line x1={cx} y1={cy - 40} x2={cx} y2={cy - 8} stroke="#ffd23f" strokeWidth={1.5} />
        <Line x1={cx} y1={cy + 8} x2={cx} y2={cy + 40} stroke="#ffd23f" strokeWidth={1.5} />

        {marker && target && (
          <G>
            <Circle cx={marker.x} cy={marker.y} r={16} stroke="#ff7ad9" strokeWidth={2} fill="none" strokeDasharray="4 4" />
            <SvgText x={marker.x + 20} y={marker.y + 5} fill="#ff7ad9" fontSize={14} fontWeight="bold">
              {target.label} (calculé)
            </SvgText>
          </G>
        )}
        {arrow && (
          <G transform={`translate(${arrow.x}, ${arrow.y}) rotate(${arrow.deg})`}>
            <Polygon points="-10,-16 22,0 -10,16" fill="#ff7ad9" opacity={0.9} />
          </G>
        )}
      </Svg>

      <View style={styles.topPanel}>
        <Text style={styles.title}>Alignement fin</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        {!location && !error && <Text style={styles.text}>Localisation en cours…</Text>}
        {location && targets.length === 0 && (
          <Text style={styles.text}>Aucun astre brillant au-dessus de l'horizon pour l'instant. Tu peux passer cette étape.</Text>
        )}
        {target && (
          <Text style={styles.text}>
            Vise le vrai <Text style={styles.bold}>{target.label}</Text> dans le ciel et place-le au centre du réticule
            jaune, puis appuie sur « Centré ». Le cercle rose montre où l'appli le calcule.
          </Text>
        )}
        {message && <Text style={styles.message}>{message}</Text>}
      </View>

      <View style={styles.bottom}>
        <ScrollView horizontal contentContainerStyle={styles.chips} showsHorizontalScrollIndicator={false}>
          {targets.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setTargetId(t.id)}
              style={[styles.chip, t.id === targetId && styles.chipActive]}
            >
              <Text style={styles.chipText}>{t.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.fovRow}>
          <Text style={styles.text}>Champ de vision</Text>
          <Pressable style={styles.round} onPress={() => changeFov(-0.05)}><Text style={styles.roundText}>−</Text></Pressable>
          <Text style={styles.fovValue}>{Math.round(calibration.fovScale * 100)} %</Text>
          <Pressable style={styles.round} onPress={() => changeFov(0.05)}><Text style={styles.roundText}>+</Text></Pressable>
          <Pressable onPress={resetOffsets}><Text style={styles.link}>Réinitialiser</Text></Pressable>
        </View>

        <View style={styles.row}>
          <Pressable style={styles.secondary} onPress={onDone}>
            <Text style={styles.secondaryText}>Terminer</Text>
          </Pressable>
          <Pressable style={[styles.primary, (!cam || !target) && styles.disabled]} disabled={!cam || !target} onPress={align}>
            <Text style={styles.primaryText}>Centré !</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#0d0820' },
  title: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  text: { color: 'white', fontSize: 14, lineHeight: 19 },
  bold: { fontWeight: 'bold', color: '#ff7ad9' },
  error: { color: '#ff6b6b', fontSize: 14 },
  message: { color: '#5fd068', fontSize: 14, fontWeight: 'bold', marginTop: 6 },
  topPanel: {
    position: 'absolute', top: 50, left: 16, right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, padding: 12,
  },
  bottom: {
    position: 'absolute', bottom: 24, left: 0, right: 0, gap: 10,
  },
  chips: { paddingHorizontal: 12, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.6)' },
  chipActive: { backgroundColor: '#845AD6' },
  chipText: { color: 'white', fontSize: 14 },
  fovRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 6,
  },
  fovValue: { color: 'white', fontWeight: 'bold', width: 48, textAlign: 'center' },
  round: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#845AD6', alignItems: 'center', justifyContent: 'center' },
  roundText: { color: 'white', fontSize: 20, fontWeight: 'bold', lineHeight: 22 },
  link: { color: '#b9b4ff', textDecorationLine: 'underline', fontSize: 13 },
  row: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  primary: { backgroundColor: '#845AD6', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 10 },
  primaryText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  secondary: { backgroundColor: 'rgba(0,0,0,0.6)', borderColor: '#845AD6', borderWidth: 1, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 10 },
  secondaryText: { color: '#e1daee', fontWeight: 'bold', fontSize: 15 },
  disabled: { opacity: 0.4 },
});
