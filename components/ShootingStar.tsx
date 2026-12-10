import React, { useEffect, useRef } from "react";
import {
  Animated,
  StyleSheet,
  Easing,
  View,
  useWindowDimensions,
} from "react-native";

export default function ShootingStar() {
  const progress = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      }),
    );

    animation.start();

    return () => animation.stop();
  }, [progress]);

  const distance = Math.min(width * 0.65, 260);

  const translateX = progress.interpolate({
    inputRange: [0, 0.07, 0.32, 1],
    outputRange: [0, 0, -distance, -distance],
  });

  const translateY = progress.interpolate({
    inputRange: [0, 0.07, 0.32, 1],
    outputRange: [0, 0, distance * 0.577, distance * 0.577],
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.07, 0.1, 0.27, 0.32, 1],
    outputRange: [0, 0, 1, 1, 0, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.shootingStar,
        {
          opacity,
          transform: [{ translateX }, { translateY }, { rotate: "-30deg" }],
        },
      ]}
    >
      {Array.from({ length: 20 }, (_, index) => (
        <View
          key={index}
          style={{
            width: 6,
            height: 2,
            backgroundColor: "#FFFFFF",
            opacity: 1 - index / 20,
          }}
        />
      ))}

      <View style={styles.head} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shootingStar: {
    position: "absolute",
    top: 24,
    right: -40,
    width: 120,
    height: 2,
    flexDirection: "row",
  },

  head: {
    position: "absolute",
    left: 0,
    top: -1,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FFFFFF",
    shadowColor: "#FFFFFF",
    shadowOpacity: 1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
});
