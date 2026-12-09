// SkyFinder.js — viseur céleste : caméra + capteurs + positions des planètes
// Dépendances :
//   npx expo install expo-camera expo-sensors expo-location react-native-svg
//   npm install astronomy-engine
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Circle, G, Polygon, Text as SvgText } from 'react-native-svg';
import { FontAwesome6 } from '@expo/vector-icons';
import { horizontalToVector, project, pointingDirection, wrap180 } from './skyMath';
import { computeSky } from './skyStars';
import SkyLayer, { type Sky } from './SkyLayer';
import { computePositions, LABELS, type BodyName, type BodyPosition } from './skyBodies';
import { useObserverLocation, useSkyFrame } from './useSkyFrame';
import { BASE_FOV_H, BASE_FOV_V, useCalibration } from './calibration';
import type { RootStackParamList } from '../types';
import { useSelector } from 'react-redux';
import type { TargetState } from '../reducers/target';

type Marker = BodyPosition & { isTarget: boolean; x: number; y: number };
type Arrow = { x: number; y: number; deg: number };

export default function SkyFinder() {
  // Nom français choisi ailleurs dans l'appli (ex. 'Lune', 'Vénus'), "" si aucun
  const selectedTarget = useSelector((state: { target: TargetState }) => state.target.value.target);
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [camPermission, requestCamPermission] = useCameraPermissions();
  const { calibration, ready: calibrationReady } = useCalibration();
  const { location, error, declRef } = useObserverLocation();
  const frame = useSkyFrame(calibration, declRef);
  const [positions, setPositions] = useState<BodyPosition[]>([]);
  const [target, setTarget] = useState<BodyName>('Mars');
  const [sky, setSky] = useState<Sky | null>(null);
  const [showLines, setShowLines] = useState(true);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const isFocused = useIsFocused();

  // Vise l'astre choisi dans l'appli : on retrouve son nom anglais (BodyName) via LABELS.
  // Les noms sans astre correspondant (ex. 'Terre') sont ignorés.
  useEffect(() => {
    const body = (Object.keys(LABELS) as BodyName[]).find((b) => LABELS[b] === selectedTarget);
    if (body) setTarget(body);
  }, [selectedTarget]);

  // Champ de vision de l'aperçu caméra, corrigé par la calibration
  const FOV_H = BASE_FOV_H * calibration.fovScale;
  const FOV_V = BASE_FOV_V * calibration.fovScale;

  // Positions des astres et des étoiles, recalculées toutes les 10 s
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
      {/* caméra coupée quand l'écran de calibration (qui a sa propre caméra) est au premier plan */}
      {isFocused && <CameraView style={StyleSheet.absoluteFill} facing="back" />}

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
        <TouchableOpacity onPress={() => navigation.goBack()} >
                        <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
                    </TouchableOpacity>
        <Pressable style={styles.calibButton} onPress={() => navigation.navigate('Calibration')} hitSlop={8}>
          <FontAwesome6 name="compass" size={16} color="white" />
          <Text style={styles.calibButtonText}>Calibrer</Text>
        </Pressable>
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

      {/* Première utilisation : on propose la calibration */}
      {calibrationReady && !calibration.date && !promptDismissed && (
        <View style={styles.promptBackdrop}>
          <View style={styles.prompt}>
            <FontAwesome6 name="compass" size={40} color="#B46EA6" />
            <Text style={styles.promptTitle}>Calibrer la boussole ?</Text>
            <Text style={styles.promptText}>
              Sans calibration, les étoiles peuvent être décalées de plusieurs dizaines de degrés.
              Cela prend environ 30 secondes.
            </Text>
            <Pressable
              style={styles.button}
              onPress={() => { setPromptDismissed(true); navigation.navigate('Calibration'); }}
            >
              <Text style={styles.buttonText}>Calibrer maintenant</Text>
            </Pressable>
            <Pressable onPress={() => setPromptDismissed(true)} hitSlop={8}>
              <Text style={styles.promptLater}>Plus tard</Text>
            </Pressable>
          </View>
        </View>
      )}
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
  calibButton: {
    position: 'absolute', top: 8, right: 8, zIndex: 1, flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#845AD6', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14,
  },
  calibButtonText: { color: 'white', fontSize: 13, fontWeight: 'bold' },
  promptBackdrop: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center', padding: 24,
  },
  prompt: { backgroundColor: '#1a1233', borderRadius: 16, padding: 22, alignItems: 'center', gap: 10, maxWidth: 360 },
  promptTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  promptText: { color: '#e1daee', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  promptLater: { color: '#b2b2b2', fontSize: 14, marginTop: 8 },
  button: { marginTop: 16, backgroundColor: '#845AD6', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8 },
  buttonText: { color: 'white', fontWeight: 'bold' },
});
