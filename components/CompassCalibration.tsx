// CompassCalibration.tsx — étape 1 : calibration du magnétomètre par mouvements en « 8 »
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Easing } from 'react-native';
import { Magnetometer } from 'expo-sensors';
import Svg, { Circle } from 'react-native-svg';
import { FontAwesome6 } from '@expo/vector-icons';
import type { Vec3 } from './skyMath';
import {
  computeMagCalibration, coverageProgress, updateCoverage, type MagCalibration,
} from './calibration';

// On ne garde que les ~12 dernières secondes : la qualité est jugée sur l'état ACTUEL
// de la calibration système, qui peut changer pendant le mouvement en 8.
const MAX_SAMPLES = 300;
// Nombre minimum de mesures pour pouvoir terminer (~10 s à 25 mesures/s)
const MIN_SAMPLES = 250;
// Anneau de progression : diamètre et épaisseur, en pixels
const RING = 180;
const STROKE = 12;

type Props = {
  // appelé avec le résultat quand l'utilisateur valide la calibration
  onDone: (result: MagCalibration) => void;
  // appelé si l'utilisateur passe l'étape (ou si le téléphone n'a pas de boussole)
  onSkip: () => void;
};

// Petit téléphone animé qui dessine un 8 (lemniscate) pour montrer le geste
function FigureEight() {
  // t va de 0 à 1 en boucle : un tour complet du 8 toutes les 3 secondes
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(t, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true }),
    );
    anim.start();
    return () => anim.stop();
  }, [t]);

  // Animated ne sait pas calculer un sinus : on découpe le tour en 32 étapes,
  // et interpolate() relie les points entre eux.
  const steps = 32;
  const input = Array.from({ length: steps + 1 }, (_, i) => i / steps);
  // Le mouvement vertical (4π) est deux fois plus rapide que l'horizontal (2π) : cela dessine un 8
  const tx = t.interpolate({ inputRange: input, outputRange: input.map((s) => 55 * Math.sin(2 * Math.PI * s)) });
  const ty = t.interpolate({ inputRange: input, outputRange: input.map((s) => 22 * Math.sin(4 * Math.PI * s)) });
  // Le téléphone s'incline en même temps, de -35° à +35°
  const rot = t.interpolate({
    inputRange: input,
    outputRange: input.map((s) => `${35 * Math.sin(2 * Math.PI * s)}deg`),
  });

  return (
    <View style={styles.anim}>
      <Animated.View style={{ transform: [{ translateX: tx }, { translateY: ty }, { rotate: rot }] }}>
        <FontAwesome6 name="mobile-screen-button" size={46} color="#e1daee" />
      </Animated.View>
    </View>
  );
}

export default function CompassCalibration({ onDone, onSkip }: Props) {
  // Mesures du magnétomètre. useRef et non useState : il en arrive 25 par seconde,
  // et on ne veut pas redessiner l'écran à chaque fois.
  const samplesRef = useRef<Vec3[]>([]);
  // Meilleur cosinus atteint pour chacune des 6 directions (cumulé depuis le début)
  const bestRef = useRef<number[]>([-1, -1, -1, -1, -1, -1]);
  // Nombre total de mesures valides reçues
  const totalRef = useRef(0);
  // true = collecte des mesures, false = affichage du résultat
  const [running, setRunning] = useState(true);
  // Progression (0 à 1) pour chacune des 6 directions : +x, -x, +y, -y, +z, -z
  const [coverage, setCoverage] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  // Nombre de mesures reçues
  const [count, setCount] = useState(0);
  const [result, setResult] = useState<MagCalibration | null>(null);
  // true si le calcul n'a pas pu aboutir
  const [failed, setFailed] = useState(false);
  // false si le téléphone n'a pas de magnétomètre
  const [available, setAvailable] = useState(true);

  // Arrête la collecte et calcule la calibration
  const finish = useCallback(() => {
    setRunning(false);
    const r = computeMagCalibration(samplesRef.current);
    if (r) setResult(r);
    else setFailed(true);
  }, []);

  useEffect(() => {
    // Vérifie au démarrage que le téléphone a une boussole
    Magnetometer.isAvailableAsync().then(setAvailable);
  }, []);

  useEffect(() => {
    // Collecte des mesures, tant que running est true
    if (!running) return;
    samplesRef.current = [];
    bestRef.current = [-1, -1, -1, -1, -1, -1];
    totalRef.current = 0;
    // Une mesure toutes les 40 ms : x, y, z = champ magnétique en microteslas (µT),
    // déjà calibré par le système (voir calibration.ts)
    Magnetometer.setUpdateInterval(40);
    const sub = Magnetometer.addListener(({ x, y, z }) => {
      const m = { x, y, z };
      // ignore les mesures nulles (boussole système pas encore prête)
      if (Math.hypot(x, y, z) < 5) return;
      updateCoverage(bestRef.current, m);
      totalRef.current++;
      const s = samplesRef.current;
      s.push(m);
      if (s.length > MAX_SAMPLES) s.shift();
    });
    // 4 fois par seconde : met à jour la progression à l'écran
    const id = setInterval(() => {
      const cov = coverageProgress(bestRef.current);
      setCoverage(cov);
      setCount(totalRef.current);
      // Assez de mesures et les 6 directions couvertes : on termine automatiquement
      if (totalRef.current >= MIN_SAMPLES && cov.every((c) => c >= 1)) finish();
    }, 250);
    // Nettoyage : on arrête le capteur et le minuteur
    return () => { sub.remove(); clearInterval(id); };
  }, [running, finish]);

  // Remet tout à zéro pour recommencer. Passer running à true relance la collecte.
  const restart = () => {
    setResult(null);
    setFailed(false);
    setCoverage([0, 0, 0, 0, 0, 0]);
    setCount(0);
    setRunning(true);
  };

  // ---- Pas de magnétomètre ----
  if (!available) {
    return (
      <View style={styles.box}>
        <Text style={styles.title}>Boussole indisponible</Text>
        <Text style={styles.text}>Ce téléphone n'a pas de magnétomètre accessible.</Text>
        <Pressable style={styles.primary} onPress={onSkip}>
          <Text style={styles.primaryText}>Continuer</Text>
        </Pressable>
      </View>
    );
  }

  // ---- Résultat ----
  if (!running) {
    // q : qualité des mesures, de 0 à 1
    const q = result?.quality ?? 0;
    // Le champ magnétique terrestre fait environ 25 à 65 µT.
    // Une valeur très différente indique un aimant ou du métal à proximité.
    const fieldOk = result ? result.radius > 20 && result.radius < 80 : false;
    const good = result && q >= 0.6 && fieldOk;
    return (
      <View style={styles.box}>
        <FontAwesome6
          name={good ? 'circle-check' : 'triangle-exclamation'}
          size={56} color={good ? '#5fd068' : '#ffd23f'}
        />
        <Text style={styles.title}>{good ? 'Boussole calibrée' : 'Calibration imparfaite'}</Text>
        {result && (
          <Text style={styles.text}>
            Qualité : {Math.round(q * 100)} % · champ mesuré : {result.radius.toFixed(0)} µT
          </Text>
        )}
        {/* Explique le problème : échec du calcul, champ anormal ou mesures irrégulières */}
        {!good && (
          <Text style={styles.text}>
            {failed
              ? 'Pas assez de mesures exploitables.'
              : !fieldOk
                ? 'Le champ magnétique mesuré est anormal : un objet métallique ou un aimant (coque, enceinte, ordinateur…) est sans doute trop près.'
                : 'Les mesures sont irrégulières. Éloigne-toi des objets métalliques et fais des mouvements plus amples et plus lents.'}
          </Text>
        )}
        <View style={styles.row}>
          <Pressable style={styles.secondary} onPress={restart}>
            <Text style={styles.secondaryText}>Recommencer</Text>
          </Pressable>
          {result && (
            <Pressable style={styles.primary} onPress={() => onDone(result)}>
              <Text style={styles.primaryText}>{good ? 'Continuer' : 'Garder quand même'}</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  // ---- Collecte ----
  // Progression globale : moyenne des 6 directions
  const progress = coverage.reduce((a, c) => a + c, 0) / coverage.length;
  // Rayon et longueur du cercle, pour dessiner l'anneau
  const r = (RING - STROKE) / 2;
  const circumference = 2 * Math.PI * r;

  return (
    <View style={styles.box}>
      <Text style={styles.title}>Calibration de la boussole</Text>
      <Text style={styles.text}>
        Tiens le téléphone et dessine de grands « 8 » dans l'air en tournant le poignet,
        pour que le téléphone passe par toutes les orientations (écran vers le haut, vers le bas, sur la tranche…).
      </Text>

      <View style={styles.ringWrap}>
        <Svg width={RING} height={RING}>
          {/* Anneau gris de fond */}
          <Circle cx={RING / 2} cy={RING / 2} r={r} stroke="rgba(255,255,255,0.15)" strokeWidth={STROKE} fill="none" />
          <Circle
            cx={RING / 2} cy={RING / 2} r={r}
            stroke="#B46EA6" strokeWidth={STROKE} fill="none" strokeLinecap="round"
            // L'anneau est un seul long tiret que l'on décale pour n'en montrer qu'une partie
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - progress)}
            // Commence en haut du cercle et non à droite
            transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
          />
        </Svg>
        <View style={StyleSheet.absoluteFill}>
          <FigureEight />
        </View>
      </View>

      <Text style={styles.percent}>{Math.round(progress * 100)} %</Text>
      {/* Un point par direction : il devient vert quand elle est couverte */}
      <View style={styles.dots}>
        {coverage.map((c, i) => (
          <View key={i} style={[styles.dot, { opacity: 0.25 + 0.75 * c }, c >= 1 && styles.dotDone]} />
        ))}
      </View>
      <Text style={styles.small}>Éloigne-toi des objets métalliques, aimants et appareils électriques.</Text>

      <View style={styles.row}>
        <Pressable style={styles.secondary} onPress={onSkip}>
          <Text style={styles.secondaryText}>Passer</Text>
        </Pressable>
        <Pressable
          style={[styles.primary, count < MIN_SAMPLES && styles.disabled]}
          disabled={count < MIN_SAMPLES}
          onPress={finish}
        >
          <Text style={styles.primaryText}>Terminer</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  title: { color: 'white', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  text: { color: '#e1daee', fontSize: 15, textAlign: 'center', lineHeight: 21 },
  small: { color: '#b2b2b2', fontSize: 12, textAlign: 'center' },
  ringWrap: { width: RING, height: RING, marginTop: 10 },
  anim: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  percent: { color: 'white', fontSize: 28, fontWeight: 'bold' },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#845AD6' },
  dotDone: { backgroundColor: '#5fd068' },
  row: { flexDirection: 'row', gap: 12, marginTop: 10 },
  primary: { backgroundColor: '#845AD6', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  primaryText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  secondary: { borderColor: '#845AD6', borderWidth: 1, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  secondaryText: { color: '#e1daee', fontWeight: 'bold', fontSize: 15 },
  disabled: { opacity: 0.4 },
});
