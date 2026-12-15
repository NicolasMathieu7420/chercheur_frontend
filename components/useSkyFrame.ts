// useSkyFrame.ts — hooks partagés : position de l'observateur et orientation calibrée du téléphone
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { Accelerometer, Magnetometer } from 'expo-sensors';
import { deviceFrame, lowPass, wrap180, type Frame, type Vec3 } from './skyMath';
import { applyPitchOffset, MIN_FIELD_UT, type Calibration } from './calibration';
import type { ObserverLocation } from './skyBodies';

// Signe de l'accéléromètre, téléphone posé à plat écran vers le haut. expo-sensors transmet
// la valeur native sans l'harmoniser entre plateformes :
//  - iOS (CMAccelerometer) : z ≈ -1 (gravité)       → le « ciel » est l'opposé de la mesure
//  - Android (TYPE_ACCELEROMETER) : z ≈ +1 (réaction) → le « ciel » est la mesure elle-même
// Avec le mauvais signe, hauteur et azimut sont inversés : les astres apparaissent « à l'opposé ».
const ACC_SIGN = Platform.OS === 'ios' ? -1 : 1;

const SENSOR_INTERVAL_MS = 50;
const RENDER_INTERVAL_MS = 66; // ~15 images/s pour l'overlay

// Localisation + déclinaison magnétique (trueHeading - magHeading)
export function useObserverLocation() {
  const [location, setLocation] = useState<ObserverLocation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const declRef = useRef(0);

  useEffect(() => {
    let headingSub: Location.LocationSubscription | undefined;
    let cancelled = false;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Localisation refusée : impossible de calculer la position des astres.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (cancelled) return;
      setLocation(pos.coords);

      headingSub = await Location.watchHeadingAsync(({ trueHeading, magHeading }) => {
        if (trueHeading >= 0) declRef.current = wrap180(trueHeading - magHeading);
      });
      if (cancelled) headingSub.remove();
    })();
    return () => { cancelled = true; headingSub?.remove(); };
  }, []);

  return { location, error, declRef };
}

// Orientation du téléphone (repère E, N, U en coordonnées appareil), calibration appliquée.
export function useSkyFrame(calibration: Calibration, declRef: { current: number }): Frame | null {
  const [frame, setFrame] = useState<Frame | null>(null);
  const upRef = useRef<Vec3 | null>(null);
  const magRef = useRef<Vec3 | null>(null);
  const calRef = useRef(calibration);
  calRef.current = calibration;

  useEffect(() => {
    Accelerometer.setUpdateInterval(SENSOR_INTERVAL_MS);
    Magnetometer.setUpdateInterval(SENSOR_INTERVAL_MS);
    const accSub = Accelerometer.addListener(({ x, y, z }) => {
      const up = { x: ACC_SIGN * x, y: ACC_SIGN * y, z: ACC_SIGN * z };
      upRef.current = lowPass(upRef.current, up, 0.15);
    });
    const magSub = Magnetometer.addListener(({ x, y, z }) => {
      // Valeurs déjà calibrées par le système (voir calibration.ts) : on ne fait que lisser.
      // iOS renvoie (0, 0, 0) tant que sa boussole n'est pas calibrée : on ignore.
      if (Math.hypot(x, y, z) < MIN_FIELD_UT) return;
      magRef.current = lowPass(magRef.current, { x, y, z }, 0.15);
    });
    const id = setInterval(() => {
      if (upRef.current && magRef.current) {
        const cal = calRef.current;
        const f = deviceFrame(upRef.current, magRef.current, declRef.current + cal.headingOffset);
        setFrame(applyPitchOffset(f, cal.pitchOffset));
      }
    }, RENDER_INTERVAL_MS);
    return () => { accSub.remove(); magSub.remove(); clearInterval(id); };
  }, [declRef]);

  return frame;
}
