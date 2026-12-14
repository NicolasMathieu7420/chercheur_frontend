// CalibrationScreen.tsx — assistant de calibration du viseur céleste
//   1. intro      : explications
//   2. compass    : calibration du magnétomètre (mouvements en 8)
//   3. align      : alignement fin sur un astre connu (facultatif)
import React, { JSX, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome6 } from '@expo/vector-icons';
import { resetCalibration, saveCalibration, useCalibration } from '../components/calibration';

import CompassCalibration from '../components/CompassCalibration';
import AlignCalibration from '../components/AlignCalibration';
import StarryBackground from "../components/StarryBackground";

type Step = 'intro' | 'compass' | 'alignIntro' | 'align';

export default function CalibrationScreen(): JSX.Element {
  const navigation = useNavigation();
  const { calibration } = useCalibration();
  const [step, setStep] = useState<Step>('intro');

  const close = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

  if (step === 'align') {
    return <AlignCalibration calibration={calibration} onDone={close} />;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StarryBackground />
      <View style={styles.header}>
        <Pressable onPress={close} hitSlop={12}>
          <FontAwesome6 name="xmark" size={22} color="#e1daee" />
        </Pressable>
        <View style={styles.steps}>
          {(['intro', 'compass', 'alignIntro'] as Step[]).map((s, i) => (
            <View key={s} style={[styles.stepDot, step === s && styles.stepDotActive]}>
              <Text style={styles.stepText}>{i + 1}</Text>
            </View>
          ))}
        </View>
        <View style={{ width: 22 }} />
      </View>

      {step === 'intro' && (
        <View style={styles.box}>
          <FontAwesome6 name="compass" size={64} color="#B46EA6" />
          <Text style={styles.title}>Calibrer le viseur</Text>
          <Text style={styles.text}>
            La boussole du téléphone est perturbée par ses propres composants et par les objets métalliques
            autour de toi. Une calibration rapide rend la position des étoiles et des planètes bien plus précise.
          </Text>
          <View style={styles.list}>
            <Text style={styles.item}>1. Boussole : dessine des « 8 » avec le téléphone (≈ 20 s)</Text>
            <Text style={styles.item}>2. Alignement fin : centre un astre connu dans le viseur (facultatif)</Text>
          </View>
          {calibration.date && (
            <Text style={styles.small}>
              Dernière calibration : {new Date(calibration.date).toLocaleString('fr-FR')}
            </Text>
          )}
          <Pressable style={styles.primary} onPress={() => setStep('compass')}>
            <Text style={styles.primaryText}>Commencer</Text>
          </Pressable>
          {calibration.date && (
            <Pressable onPress={() => resetCalibration()}>
              <Text style={styles.link}>Effacer la calibration</Text>
            </Pressable>
          )}
        </View>
      )}

      {step === 'compass' && (
        <CompassCalibration
          onDone={async (mag) => {
            // La boussole a changé : l'ancien recalage d'azimut n'est plus valable
            await saveCalibration({ mag, headingOffset: 0 });
            setStep('alignIntro');
          }}
          onSkip={() => setStep('alignIntro')}
        />
      )}

      {step === 'alignIntro' && (
        <View style={styles.box}>
          <FontAwesome6 name="crosshairs" size={64} color="#B46EA6" />
          <Text style={styles.title}>Alignement fin</Text>
          <Text style={styles.text}>
            Pour une précision maximale, vise un astre que tu reconnais (la Lune, une planète brillante ou une
            étoile brillante), place-le au centre du réticule et valide. À faire de nuit, en tenant le téléphone
            en portrait.
          </Text>
          <Pressable style={styles.primary} onPress={() => setStep('align')}>
            <Text style={styles.primaryText}>Aligner sur un astre</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={close}>
            <Text style={styles.secondaryText}>Plus tard, terminer</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0d0820' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8 },
  steps: { flexDirection: 'row', gap: 10 },
  stepDot: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: '#845AD6',
    alignItems: 'center', justifyContent: 'center',
  },
  stepDotActive: { backgroundColor: '#845AD6' },
  stepText: { color: 'white', fontSize: 13, fontWeight: 'bold' },
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  title: { color: 'white', fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  text: { color: '#e1daee', fontSize: 15, textAlign: 'center', lineHeight: 21 },
  list: { alignSelf: 'stretch', gap: 6, backgroundColor: 'rgba(132,90,214,0.15)', borderRadius: 10, padding: 14 },
  item: { color: 'white', fontSize: 14 },
  small: { color: '#b2b2b2', fontSize: 12 },
  link: { color: '#b9b4ff', textDecorationLine: 'underline', fontSize: 13 },
  primary: { backgroundColor: '#845AD6', paddingHorizontal: 24, paddingVertical: 13, borderRadius: 10, marginTop: 6 },
  primaryText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  secondary: { borderColor: '#845AD6', borderWidth: 1, paddingHorizontal: 24, paddingVertical: 13, borderRadius: 10 },
  secondaryText: { color: '#e1daee', fontWeight: 'bold', fontSize: 15 },
});
