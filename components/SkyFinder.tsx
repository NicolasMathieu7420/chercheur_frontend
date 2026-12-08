// SkyFinder.js — viseur céleste : caméra + capteurs + positions des planètes
// Dépendances :
//   npx expo install expo-camera expo-sensors expo-location react-native-svg
//   npm install astronomy-engine
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { Accelerometer, Magnetometer } from 'expo-sensors';
import Svg, { Circle, G, Polygon, Text as SvgText } from 'react-native-svg';
import * as Astronomy from 'astronomy-engine';
import {
  deviceFrame, lowPass, horizontalToVector, project, pointingDirection, wrap180,
  type Frame, type Vec3,
} from './skyMath';
import { computeSky } from './skyStars';
import SkyLayer, { type Sky } from './SkyLayer';

const BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as const;
type BodyName = (typeof BODIES)[number];
type BodyPosition = { name: BodyName; az: number; alt: number };
type Marker = BodyPosition & { isTarget: boolean; x: number; y: number };
type Arrow = { x: number; y: number; deg: number };
type ObserverLocation = { latitude: number; longitude: number; altitude?: number | null };

const LABELS: Record<BodyName, string> = {
  Sun: 'Soleil', Moon: 'Lune', Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars',
  Jupiter: 'Jupiter', Saturn: 'Saturne', Uranus: 'Uranus', Neptune: 'Neptune',
};

// Champ de vision de l'aperçu caméra en portrait (en degrés) : À CALIBRER sur ton téléphone
const FOV_H = 50;
const FOV_V = 66;

// Signe de l'accéléromètre : Expo renvoie environ z = -1 téléphone posé à plat écran vers le haut.
// Le vecteur "ciel" est donc l'opposé de la mesure. Si la hauteur affichée est inversée, mets +1.
const ACC_SIGN = -1;

const SENSOR_INTERVAL_MS = 50;
const RENDER_INTERVAL_MS = 66; // ~15 images/s pour l'overlay

function computePositions(loc: ObserverLocation): BodyPosition[] {
  const observer = new Astronomy.Observer(loc.latitude, loc.longitude, loc.altitude ?? 0);
  const date = new Date();
  return BODIES.map((name) => {
    const eq = Astronomy.Equator(Astronomy.Body[name], date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec, 'normal');
    return { name, az: hor.azimuth, alt: hor.altitude };
  });
}

export default function SkyFinder() {
  const { width, height } = useWindowDimensions();
  const [camPermission, requestCamPermission] = useCameraPermissions();
  const [location, setLocation] = useState<ObserverLocation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [positions, setPositions] = useState<BodyPosition[]>([]);
  const [target, setTarget] = useState<BodyName>('Mars');
  const [frame, setFrame] = useState<Frame | null>(null);
  const [sky, setSky] = useState<Sky | null>(null);
  const [showLines, setShowLines] = useState(true);

  const upRef = useRef<Vec3 | null>(null);
  const magRef = useRef<Vec3 | null>(null);
  const declRef = useRef(0);

  // 1. Localisation + déclinaison magnétique (trueHeading - magHeading)
  useEffect(() => {
    let headingSub: Location.LocationSubscription | undefined;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Localisation refusée : impossible de calculer la position des astres.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation(pos.coords);
      headingSub = await Location.watchHeadingAsync(({ trueHeading, magHeading }) => {
        if (trueHeading >= 0) declRef.current = wrap180(trueHeading - magHeading);
      });
    })();
    return () => headingSub?.remove();
  }, []);

  // 2. Positions des astres et des étoiles, recalculées toutes les 10 s
  useEffect(() => {
    if (!location) return;
    const update = () => {
      const now = new Date();
      setPositions(computePositions(location));
      setSky(computeSky(location, now, 4.5));
    };
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, [location]);

  // 3. Capteurs : on écrit dans des refs (pas de re-render à chaque mesure)
  useEffect(() => {
    Accelerometer.setUpdateInterval(SENSOR_INTERVAL_MS);
    Magnetometer.setUpdateInterval(SENSOR_INTERVAL_MS);
    const accSub = Accelerometer.addListener(({ x, y, z }) => {
      const up = { x: ACC_SIGN * x, y: ACC_SIGN * y, z: ACC_SIGN * z };
      upRef.current = lowPass(upRef.current, up, 0.15);
    });
    const magSub = Magnetometer.addListener((m) => {
      magRef.current = lowPass(magRef.current, m, 0.15);
    });
    const id = setInterval(() => {
      if (upRef.current && magRef.current) {
        setFrame(deviceFrame(upRef.current, magRef.current, declRef.current));
      }
    }, RENDER_INTERVAL_MS);
    return () => { accSub.remove(); magSub.remove(); clearInterval(id); };
  }, []);

  if (!camPermission) return <View style={styles.center} />;
  if (!camPermission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>L'accès à la caméra est nécessaire pour le viseur.</Text>
        <Pressable style={styles.button} onPress={requestCamPermission}>
          <Text style={styles.buttonText}>Autoriser la caméra</Text>
        </Pressable>
      </View>
    );
  }

  const cam = frame ? pointingDirection(frame) : null;
  const targetPos = positions.find((p) => p.name === target);
  const cx = width / 2;
  const cy = height / 2;

  const markers: Marker[] = [];
  let arrow: Arrow | null = null;
  if (frame) {
    // boucle for...of (et non forEach) pour que TypeScript voie l'affectation de `arrow`
    for (const p of positions) {
      const pr = project(frame, horizontalToVector(p.az, p.alt), FOV_H, FOV_V);
      const isTarget = p.name === target;
      if (pr.visible) {
        markers.push({
          ...p, isTarget,
          x: cx + pr.xN * cx,
          y: cy - pr.yN * cy,
        });
      } else if (isTarget) {
        const r = Math.min(width, height) * 0.35;
        arrow = {
          x: cx + Math.cos(pr.screenAngle) * r,
          y: cy + Math.sin(pr.screenAngle) * r,
          deg: (pr.screenAngle * 180) / Math.PI,
        };
      }
    }
  }

  let hint = '';
  if (cam && targetPos) {
    const dAz = wrap180(targetPos.az - cam.az);
    const dAlt = targetPos.alt - cam.alt;
    const h = Math.abs(dAz) < 3 ? '' : `${dAz > 0 ? 'droite' : 'gauche'} ${Math.abs(dAz).toFixed(0)}°`;
    const v = Math.abs(dAlt) < 3 ? '' : `${dAlt > 0 ? 'monte' : 'descends'} ${Math.abs(dAlt).toFixed(0)}°`;
    hint = h || v ? [h, v].filter(Boolean).join(' · ') : 'Dans le viseur !';
    if (targetPos.alt < 0) hint += ' (sous l\'horizon)';
  }

  return (
    <View style={styles.container}>
      <CameraView style={StyleSheet.absoluteFill} facing="back" />

      <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
        {/* étoiles et constellations, sous les planètes */}
        <SkyLayer
          frame={frame} sky={sky} width={width} height={height}
          fovH={FOV_H} fovV={FOV_V} showLines={showLines}
        />

        {/* réticule central */}
        <Circle cx={cx} cy={cy} r={22} stroke="white" strokeWidth={1.5} fill="none" opacity={0.7} />

        {markers.map((m) => (
          <G key={m.name}>
            <Circle
              cx={m.x} cy={m.y} r={m.isTarget ? 18 : 10}
              stroke={m.isTarget ? '#ffd23f' : '#9ad1ff'} strokeWidth={2} fill="none"
            />
            <SvgText
              x={m.x + 22} y={m.y + 5} fill={m.isTarget ? '#ffd23f' : '#9ad1ff'}
              fontSize={m.isTarget ? 18 : 14} fontWeight="bold"
            >
              {LABELS[m.name]}
            </SvgText>
          </G>
        ))}

        {arrow && (
          <G transform={`translate(${arrow.x}, ${arrow.y}) rotate(${arrow.deg})`}>
            <Polygon points="-10,-16 22,0 -10,16" fill="#ffd23f" opacity={0.9} />
          </G>
        )}
      </Svg>

      <View style={styles.topPanel}>
        {error && <Text style={styles.error}>{error}</Text>}
        {cam && (
          <Text style={styles.text}>
            Visée : az {cam.az.toFixed(0)}° · haut. {cam.alt.toFixed(0)}°
          </Text>
        )}
        {targetPos && (
          <Text style={styles.text}>
            {LABELS[target]} : az {targetPos.az.toFixed(0)}° · haut. {targetPos.alt.toFixed(0)}°
          </Text>
        )}
        <Text style={styles.hint}>{hint}</Text>
      </View>

      <ScrollView horizontal style={styles.bottomBar} contentContainerStyle={styles.bottomContent}>
        <Pressable
          onPress={() => setShowLines((v) => !v)}
          style={[styles.chip, showLines && styles.chipActive]}
        >
          <Text style={styles.chipText}>Constellations</Text>
        </Pressable>
        {positions.map((p) => (
          <Pressable
            key={p.name}
            onPress={() => setTarget(p.name)}
            style={[styles.chip, p.name === target && styles.chipActive, p.alt < 0 && styles.chipBelow]}
          >
            <Text style={styles.chipText}>{LABELS[p.name]}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: 'black' },
  text: { color: 'white', fontSize: 14 },
  error: { color: '#ff6b6b', fontSize: 14, marginBottom: 4 },
  hint: { color: '#ffd23f', fontSize: 18, fontWeight: 'bold', marginTop: 6 },
  topPanel: {
    position: 'absolute', top: 50, left: 16, right: 16,
    backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 10, padding: 10,
  },
  bottomBar: { position: 'absolute', bottom: 30, left: 0, right: 0 },
  bottomContent: { paddingHorizontal: 12, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.6)' },
  chipActive: { backgroundColor: '#b8860b' },
  chipBelow: { opacity: 0.45 },
  chipText: { color: 'white', fontSize: 14 },
  button: { marginTop: 16, backgroundColor: '#1e6fd9', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  buttonText: { color: 'white', fontWeight: 'bold' },
});
