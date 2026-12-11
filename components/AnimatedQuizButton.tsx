import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Circle,
  Ellipse,
  Path,
  G,
} from "react-native-svg";
import AnimatedBorderGlow from "./AnimatedBorderGlow";

type Props = {
  onPress?: () => void;
  title?: string;
  showSubtitle?: boolean;
  showBorderGlow?: boolean;
};

export default function AnimatedQuizButton({
  onPress,
  title = "Faire un quiz",
  showSubtitle = true,
  showBorderGlow = false,
}: Props) {
  const progress = useRef(new Animated.Value(0)).current;
  const [buttonWidth, setButtonWidth] = useState(0);
  const [buttonHeight, setButtonHeight] = useState(0);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );

    animation.start();

    return () => animation.stop();
  }, [progress]);

  const translateX = progress.interpolate({
    inputRange: [0, 0.15, 0.8, 1],
    outputRange: [-150, -150, buttonWidth + 150, buttonWidth + 150],
  });

  const button = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Faire un quiz"
      onPress={onPress}
      disabled={!onPress}
      onLayout={(event) => {
        setButtonWidth(event.nativeEvent.layout.width);
        setButtonHeight(event.nativeEvent.layout.height);
      }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={styles.background} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient
              id="quizBackground"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <Stop offset="0%" stopColor="#211C50" />
              <Stop offset="100%" stopColor="#493575" />
            </LinearGradient>
          </Defs>

          <Rect width="100%" height="100%" fill="url(#quizBackground)" />
        </Svg>
      </View>

      <Svg
        width={75}
        height={80}
        viewBox="0 0 90 90"
        fill="none"
        stroke="#D8CBFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Circle cx={40} cy={47} r={23} fill="#584185" />

        <Ellipse
          cx={40}
          cy={47}
          rx={35}
          ry={12}
          transform="rotate(-25 40 47)"
          stroke="#B6A0ED"
        />

        <Path
          d="M32 38C32 29 49 29 49 38C49 44 40 45 40 51"
          stroke="#FFFFFF"
          strokeWidth={3.5}
        />

        <Circle cx={40} cy={58} r={2} fill="#FFFFFF" stroke="none" />

        <Path d="M70 5A11 11 0 1 0 82 20A13 13 0 0 1 70 5Z" fill="#C4B5FD" />

        <Path d="M8 16L22 7L33 13" strokeWidth={1} />

        <G fill="#F4EEFF" stroke="none">
          <Circle cx={8} cy={16} r={2} />
          <Circle cx={22} cy={7} r={2.5} />
          <Circle cx={33} cy={13} r={1.8} />
        </G>

        <Path d="M75 48V58M70 53H80M15 72V80M11 76H19" strokeWidth={1.2} />

        <Circle cx={67} cy={76} r={1.5} fill="#C4B5FD" />
      </Svg>

      <View style={styles.words}>
        <Text style={styles.title}>{title}</Text>

        {showSubtitle && (
          <Text style={styles.subtitle}>Teste tes connaissances</Text>
        )}
      </View>

      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path
          d="M9 6L15 12L9 18"
          stroke="#D8CBFF"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.shine,
          {
            transform: [{ translateX }, { skewX: "-20deg" }],
          },
        ]}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="quizShine" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.16} />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>
          </Defs>

          <Rect width="100%" height="100%" fill="url(#quizShine)" />
        </Svg>
      </Animated.View>
    </Pressable>
  );
  if (!showBorderGlow) {
    return button;
  }

  return (
    <View style={{ width: "100%" }}>
      {button}

      <AnimatedBorderGlow width={buttonWidth} height={buttonHeight} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    minHeight: 100,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#A187D7",
    backgroundColor: "#211C50",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 10,
    overflow: "hidden",
  },

  background: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },

  words: {
    flex: 1,
    gap: 6,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  subtitle: {
    color: "#DDD0FF",
    fontSize: 11,
  },

  shine: {
    position: "absolute",
    top: -35,
    bottom: -35,
    left: 0,
    width: 90,
  },

  pressed: {
    transform: [{ scale: 0.98 }],
  },
});
