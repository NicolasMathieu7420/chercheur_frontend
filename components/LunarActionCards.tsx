import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Circle,
  Path,
  G,
} from "react-native-svg";

import AnimatedQuizButton from "./AnimatedQuizButton";

type Props = {
  onLanding: () => void;
  onPhases: () => void;
  onQuiz: () => void;
};

// Illustration du module lunaire
function LandingIcon() {
  return (
    <Svg width={55} height={55} viewBox="0 0 64 64">
      <G
        stroke="#DDD0FF"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <Rect x={24} y={5} width={16} height={14} rx={3} fill="#A187D7" />

        <Rect x={28} y={9} width={8} height={6} rx={1} fill="#34204F" />

        <Path d="M22 18 H42 L49 36 H15 Z" fill="#A187D7" />

        <Path d="M20 36 L9 54 H19" />
        <Path d="M44 36 L55 54 H45" />
        <Path d="M26 36 V47 H38 V36" />
        <Path d="M5 61 Q32 51 59 61" />
      </G>
    </Svg>
  );
}

// Illustration des phases lunaires
function MoonIcon() {
  return (
    <Svg width={55} height={55} viewBox="0 0 64 64">
      <Circle
        cx={30}
        cy={32}
        r={25}
        fill="#392366"
        stroke="#DDD0FF"
        strokeWidth={1.2}
      />

      <Path d="M36 8 A25 25 0 1 0 52 44 A22 22 0 0 1 36 8Z" fill="#C4B5FD" />

      <Circle cx={57} cy={8} r={2.5} fill="#FFFFFF" />
    </Svg>
  );
}

// Petite flèche de navigation
function Arrow() {
  return (
    <Svg width={20} height={24} viewBox="0 0 24 24">
      <Path
        d="M9 5 L16 12 L9 19"
        fill="none"
        stroke="#DDD0FF"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// Fond dégradé mauve
// Fond dégradé mauve
export function CardBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="cardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#60428D" />
            <Stop offset="100%" stopColor="#7552A2" />
          </LinearGradient>
        </Defs>

        <Rect width="100%" height="100%" fill="url(#cardGradient)" />
      </Svg>
    </View>
  );
}

// Les trois cases de la page La Lune
export default function LunarActionCards({
  onLanding,
  onPhases,
  onQuiz,
}: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.card}
        onPress={onLanding}
        activeOpacity={0.85}
      >
        <CardBackground />

        <Text style={styles.title}>Sites d'atterrissage sur la Lune</Text>

        <Text style={styles.description}>
          Découvrez les sites des missions lunaires.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={onPhases}
        activeOpacity={0.85}
      >
        <CardBackground />

        <Text style={styles.title}>Découvrir les phases de la Lune</Text>

        <Text style={styles.description}>
          Explorez les différentes phases lunaires.
        </Text>
      </TouchableOpacity>

      <View style={styles.quizContainer}>
        <AnimatedQuizButton onPress={onQuiz} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 14,
    marginTop: 10,
  },

  card: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#A187D7",
    backgroundColor: "#392366",
    padding: 16,
    overflow: "hidden",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: "Manrope_800ExtraBold",
    marginBottom: 6,
  },

  description: {
    color: "#e1daee",
    fontSize: 10,
    fontFamily: "Manrope_400Regular",
  },

  quizContainer: {
    width: "100%",
    marginTop: 8,
  },
});
