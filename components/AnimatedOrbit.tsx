import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Animated,
  StyleSheet,
  Easing,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import Svg, { Ellipse, Path } from "react-native-svg";

type AnimatedOrbitProps = {
  label: string;
  onPress?: () => void;
  size?: number;
  fontSize?: number;
  loading?: boolean;
  disabled?: boolean;
};

export default function AnimatedOrbit({
  label,
  onPress,
  size = 260,
  fontSize = 16,
  loading = false,
  disabled = false,
}: AnimatedOrbitProps) {
  const { width } = useWindowDimensions();

  const orbitWidth = Math.min(size, width - 48);
  const orbitHeight = orbitWidth * 0.65;
  const diameter = orbitWidth * 0.52;

  const cx = orbitWidth / 2;
  const cy = orbitHeight / 2;
  const rx = orbitWidth * 0.46;
  const ry = orbitWidth * 0.15;

  const progress = useRef(new Animated.Value(0)).current;
  const floating = useRef(new Animated.Value(0)).current;

  // Animation du satellite et du rond central
  useEffect(() => {
    const rotation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );

    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(floating, {
          toValue: -6,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(floating, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );

    rotation.start();
    float.start();

    return () => {
      rotation.stop();
      float.stop();
    };
  }, [progress, floating]);

  // Calcul de la trajectoire sur l'anneau incliné
  const angle = (-14 * Math.PI) / 180;

  const steps = Array.from({ length: 65 }, (_, i) => i / 64);

  const points = steps.map((step) => {
    const t = step * 2 * Math.PI;
    const x = rx * Math.cos(t);
    const y = ry * Math.sin(t);

    return {
      x: x * Math.cos(angle) - y * Math.sin(angle),
      y: x * Math.sin(angle) + y * Math.cos(angle),
    };
  });

  const translateX = progress.interpolate({
    inputRange: steps,
    outputRange: points.map((point) => point.x),
  });

  const translateY = progress.interpolate({
    inputRange: steps,
    outputRange: points.map((point) => point.y),
  });

  // Passage devant et derrière le rond central
  const frontOpacity = progress.interpolate({
    inputRange: [0, 0.49, 0.5, 0.99, 1],
    outputRange: [1, 1, 0, 0, 1],
  });

  const backOpacity = progress.interpolate({
    inputRange: [0, 0.49, 0.5, 0.99, 1],
    outputRange: [0, 0, 1, 1, 0],
  });

  const satelliteStyle = {
    left: cx - 5,
    top: cy - 5,
    transform: [{ translateX }, { translateY }],
  };

  return (
    <View
      style={[
        styles.container,
        {
          width: orbitWidth,
          height: orbitHeight,
        },
      ]}
    >
      {/* Partie arrière de l'anneau */}
      <View style={styles.layer} pointerEvents="none">
        <Svg width={orbitWidth} height={orbitHeight}>
          <Ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            stroke="#8B7CF6"
            strokeWidth={1.5}
            strokeOpacity={0.55}
            fill="none"
            transform={`rotate(-14 ${cx} ${cy})`}
          />
        </Svg>
      </View>

      {/* Satellite derrière le rond */}
      <Animated.View
        pointerEvents="none"
        style={[styles.satellite, satelliteStyle, { opacity: backOpacity }]}
      />

      {/* Rond central flottant et cliquable */}
      <Animated.View
        style={[
          styles.center,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            transform: [{ translateY: floating }],
          },
        ]}
      >
        <Pressable
          onPress={onPress}
          disabled={!onPress || disabled || loading}
          accessibilityRole={onPress ? "button" : undefined}
          accessibilityLabel={label}
          style={({ pressed }) => [
            styles.button,
            {
              borderRadius: diameter / 2,
              paddingHorizontal: diameter < 40 ? 0 : 10,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text
              style={[
                styles.label,
                {
                  fontSize,
                  transform: [{ translateY: label === "Rejouer" ? 14 : 0 }],
                },
              ]}
            >
              {label}
            </Text>
          )}
        </Pressable>
      </Animated.View>

      {/* Partie avant de l'anneau */}
      <View style={styles.layer} pointerEvents="none">
        <Svg width={orbitWidth} height={orbitHeight}>
          <Path
            d={`M ${cx + rx} ${cy}
                A ${rx} ${ry} 0 0 1 ${cx - rx} ${cy}`}
            stroke="#C4B5FD"
            strokeWidth={1.5}
            fill="none"
            transform={`rotate(-14 ${cx} ${cy})`}
          />
        </Svg>
      </View>

      {/* Satellite devant le rond */}
      <Animated.View
        pointerEvents="none"
        style={[styles.satellite, satelliteStyle, { opacity: frontOpacity }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
  },

  layer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },

  center: {
    backgroundColor: "#1B1850",
    shadowColor: "#8B7CF6",
    shadowOpacity: 0.8,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
  },

  button: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#A187D7",
    paddingHorizontal: 10,
  },

  label: {
    color: "#FFFFFF",
    fontWeight: "600",
    textAlign: "center",
  },

  satellite: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#C4B5FD",
    shadowColor: "#C4B5FD",
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
});
