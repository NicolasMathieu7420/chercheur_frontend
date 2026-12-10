// SkyFinder.tsx — viseur céleste : caméra + capteurs + positions des astres
//
// Fonctionnement :
//   1. Le GPS donne le lieu : on calcule où se trouve chaque astre dans le ciel.
//   2. Les capteurs (accéléromètre + boussole) donnent la direction visée par le téléphone.
//   3. En comparant les deux, on dessine les astres au bon endroit sur l'image de la caméra
//      et on guide l'utilisateur vers sa cible.
//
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
import { horizontalToVector, vectorToHorizontal, project, pointingDirection, wrap180 } from './skyMath';
import { computeSky } from './skyStars';
import { STARS } from './starCatalog';
import SkyLayer, { type Sky } from './SkyLayer';
import { computePositions, LABELS, type BodyName, type BodyPosition } from './skyBodies';
import { useObserverLocation, useSkyFrame } from './useSkyFrame';
import { BASE_FOV_H, BASE_FOV_V, useCalibration } from './calibration';
import type { RootStackParamList } from '../types';
import { useSelector } from 'react-redux';
import type { TargetState } from '../reducers/target';

// Astre affichable dans le viseur : Soleil, Lune, planète ou étoile
type SkyObject = { name: string; label: string; az: number; alt: number };
// Astre visible à l'écran : (x, y) = sa position en pixels
type Marker = SkyObject & { isTarget: boolean; x: number; y: number };
// Flèche de guidage quand la cible est hors champ : position en pixels et rotation en degrés
type Arrow = { x: number; y: number; deg: number };

export default function SkyFinder() {
  // Nom choisi ailleurs dans l'appli (ex. 'Lune', 'Vénus', 'Sirius'), "" si aucun
  const selectedTarget = useSelector((state: { target: TargetState }) => state.target.value.target);
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // ---- Capteurs et autorisations ----
  const [camPermission, requestCamPermission] = useCameraPermissions();
  const { calibration, ready: calibrationReady } = useCalibration();
  // location : position GPS ; declRef : écart entre nord magnétique et nord géographique
  const { location, error, declRef } = useObserverLocation();
  // frame : orientation du téléphone (axes Est, Nord, Zénith), mise à jour ~15 fois par seconde.
  // C'est elle qui redessine l'écran quand on bouge le téléphone.
  const frame = useSkyFrame(calibration, declRef);
  // ---- État de l'écran ----
  // Azimut (az) : direction sur l'horizon, 0° = nord, 90° = est.
  // Hauteur (alt) : angle au-dessus de l'horizon, 90° = au-dessus de la tête, négatif = sous l'horizon.
  const [positions, setPositions] = useState<BodyPosition[]>([]);
  // Nom de l'astre visé : nom anglais pour le système solaire, id du catalogue pour une étoile
  const [target, setTarget] = useState<string>('Mars');
  // Étoiles et constellations à dessiner
  const [sky, setSky] = useState<Sky | null>(null);
  const [showLines, setShowLines] = useState(true);
  // true si l'utilisateur a fermé la proposition de calibration
  const [promptDismissed, setPromptDismissed] = useState(false);
  // true si cet écran est affiché au premier plan
  const isFocused = useIsFocused();

  // Étoile du catalogue correspondant au nom choisi (par id 'Vega' ou par nom français 'Véga')
  const selectedStar = STARS.find((s) => s.id === selectedTarget || s.name === selectedTarget);
  const selectedStarId = selectedStar?.id;

  // Vise l'astre choisi dans l'appli : on retrouve son nom anglais (BodyName) via LABELS,
  // sinon on cherche une étoile du catalogue.
  // Les noms sans astre correspondant (ex. 'Terre') sont ignorés.
  useEffect(() => {
    const body = (Object.keys(LABELS) as BodyName[]).find((b) => LABELS[b] === selectedTarget);
    if (body) setTarget(body);
    else if (selectedStarId) setTarget(selectedStarId);
  }, [selectedTarget, selectedStarId]);

  // Champ de vision de l'aperçu caméra, corrigé par la calibration
  const FOV_H = BASE_FOV_H * calibration.fovScale;
  const FOV_V = BASE_FOV_V * calibration.fovScale;

  // Positions des astres et des étoiles, recalculées toutes les 10 s
  useEffect(() => {
    if (!location) return;
    const update = () => {
      const now = new Date();
      setPositions(computePositions(location, now));
      // 4.5 = magnitude maximale : on ne garde que les étoiles assez brillantes
      setSky(computeSky(location, now, 4.5));
    };
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, [location]);

  // Autorisation caméra : en cours de chargement, puis refusée ou pas encore demandée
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

  // À partir d'ici, tout est recalculé à chaque rendu.
  // Direction vers laquelle pointe la caméra (null tant que les capteurs n'ont rien envoyé)
  const cam = frame ? pointingDirection(frame) : null;
  // Astres du système solaire + l'étoile choisie dans l'appli, s'il y en a une
  const objects: SkyObject[] = positions.map((p) => ({ ...p, label: LABELS[p.name] }));
  const skyStar = sky?.stars.find((s) => s.id === selectedStarId);
  if (skyStar) {
    objects.push({ name: skyStar.id, label: skyStar.name ?? skyStar.id, ...vectorToHorizontal(skyStar.w) });
  }
  // Position de la cible dans le ciel
  const targetPos = objects.find((p) => p.name === target);
  // Centre de l'écran en pixels
  const cx = width / 2;
  const cy = height / 2;

  // ---- Où dessiner chaque astre ? ----
  // Astre dans le champ de la caméra -> un marqueur ; cible hors champ -> une flèche au bord.
  const markers: Marker[] = [];
  let arrow: Arrow | null = null;
  if (frame) {
    // boucle for...of (et non forEach) pour que TypeScript voie l'affectation de `arrow`
    for (const p of objects) {
      // Passe d'une direction dans le ciel à une position sur l'écran
      const pr = project(frame, horizontalToVector(p.az, p.alt), FOV_H, FOV_V);
      const isTarget = p.name === target;
      if (pr.visible) {
        markers.push({
          ...p, isTarget,
          // xN et yN vont de -1 à 1, on les convertit en pixels.
          // "-" pour y car à l'écran l'axe vertical descend.
          x: cx + pr.xN * cx,
          y: cy - pr.yN * cy,
        });
      } else if (isTarget) {
        // La flèche est placée sur un cercle autour du centre, dans la direction de la cible
        const r = Math.min(width, height) * 0.35;
        arrow = {
          x: cx + Math.cos(pr.screenAngle) * r,
          y: cy + Math.sin(pr.screenAngle) * r,
          deg: (pr.screenAngle * 180) / Math.PI,
        };
      }
    }
  }

  // ---- Texte de guidage, ex. "droite 25° · monte 10°" ----
  let hint = '';
  if (cam && targetPos) {
    // Écart entre la cible et la visée. wrap180 donne le chemin le plus court
    // (de 350° à 10° : +20° et non -340°).
    const dAz = wrap180(targetPos.az - cam.az);
    const dAlt = targetPos.alt - cam.alt;
    // À moins de 3° d'écart, on considère que c'est aligné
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

        {/* Un cercle et un nom par astre visible : jaune pour la cible, bleu pour les autres */}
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
              {m.label}
            </SvgText>
          </G>
        ))}

        {/* Flèche vers la cible quand elle est hors champ */}
        {arrow && (
          <G transform={`translate(${arrow.x}, ${arrow.y}) rotate(${arrow.deg})`}>
            <Polygon points="-10,-16 22,0 -10,16" fill="#ffd23f" opacity={0.9} />
          </G>
        )}
      </Svg>

      {/* Panneau du haut : retour, calibration, visée actuelle et guidage */}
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
            {targetPos.label} : az {targetPos.az.toFixed(0)}° · haut. {targetPos.alt.toFixed(0)}°
          </Text>
        )}
        <Text style={styles.hint}>{hint}</Text>
      </View>

      {/* Barre du bas : affichage des constellations et choix de l'astre visé */}
      <ScrollView horizontal style={styles.bottomBar} contentContainerStyle={styles.bottomContent}>
        <Pressable
          onPress={() => setShowLines((v) => !v)}
          style={[styles.chip, showLines && styles.chipActive]}
        >
          <Text style={styles.chipText}>Constellations</Text>
        </Pressable>
        {objects.map((p) => (
          <Pressable
            key={p.name}
            onPress={() => setTarget(p.name)}
            // bouton doré = cible, transparent = astre sous l'horizon
            style={[styles.chip, p.name === target && styles.chipActive, p.alt < 0 && styles.chipBelow]}
          >
            <Text style={styles.chipText}>{p.label}</Text>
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
