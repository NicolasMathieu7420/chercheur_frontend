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
  Path,
  G,
} from "react-native-svg";

type Props = {
  onPress: () => void;
};

export default function AnimatedExploreButton({ onPress }: Props) {
  const progress = useRef(new Animated.Value(0)).current;
  const [buttonWidth, setButtonWidth] = useState(0);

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

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Commencer à explorer"
      onPress={onPress}
      onLayout={(event) => setButtonWidth(event.nativeEvent.layout.width)}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={styles.background} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient
              id="backgroundGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <Stop offset="0%" stopColor="#392366" />
              <Stop offset="100%" stopColor="#583990" />
            </LinearGradient>
          </Defs>

          <Rect width="100%" height="100%" fill="url(#backgroundGradient)" />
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
        <G transform="rotate(32 45 45)">
          <Path d="M33 51L23 61V72L38 64M57 51L67 61V72L52 64" fill="#8064BB" />

          <Path
            d="M45 8C32 19 29 34 31 48L37 65H53L59 48C61 34 58 19 45 8Z"
            fill="#A187D7"
          />

          <Path d="M35 23Q45 27 55 23" stroke="#E9D5FF" />

          <Circle
            cx={45}
            cy={38}
            r={8}
            fill="#241C51"
            stroke="#F0E7FF"
            strokeWidth={2.5}
          />

          <Path d="M37 67Q34 78 45 87Q56 78 53 67Z" fill="#8064BB" />

          <Path d="M42 68L45 80L48 68" fill="#E9D5FF" />
        </G>

        <Path
          d="M12 12V24M6 18H18M77 42V52M72 47H82M22 66V74M18 70H26"
          strokeWidth={1.2}
        />

        <G fill="#F4EEFF" stroke="none">
          <Circle cx={73} cy={10} r={2} />
          <Circle cx={10} cy={43} r={1.5} />
          <Circle cx={72} cy={76} r={1.5} />
        </G>
      </Svg>

      <View style={styles.words}>
        <Text style={styles.title}>Commencer à explorer</Text>

        <Text style={styles.subtitle}>À la découverte du ciel</Text>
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
            <LinearGradient
              id="shineGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
              <Stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.16} />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </LinearGradient>
          </Defs>

          <Rect width="100%" height="100%" fill="url(#shineGradient)" />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    minHeight: 100,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#A187D7",
    backgroundColor: "#392366",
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
