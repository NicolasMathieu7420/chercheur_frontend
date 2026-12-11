import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet, Easing } from "react-native";
import ShootingStar from "./ShootingStar";
// Création des 165 étoiles
let seed = 49;

function random() {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}

const stars = Array.from({ length: 165 }, (_, index) => {
  const bright = index % 13 === 0;
  const size = bright ? 4 + random() * 3 : 1 + random() * 1.7;

  return {
    id: index,
    size,
    left: `${random() * 100}%` as `${number}%`,
    top: `${random() * 100}%` as `${number}%`,
    group: index % 6,
    color: bright ? "#EDE9FE" : "#FFFFFF",
    glow: index % 3 === 0 ? "#C4B5FD" : "#FFFFFF",
  };
});

export default function StarryBackground() {
  const animations = useRef(
    Array.from({ length: 6 }, () => new Animated.Value(0.28)),
  ).current;

  useEffect(() => {
    //console.log("Ciel étoilé chargé");
    const loops = animations.map((animation, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(animation, {
            toValue: 0.98,
            duration: 1500 + index * 500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(animation, {
            toValue: 0.28,
            duration: 1500 + index * 500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ),
    );

    loops.forEach((loop) => loop.start());

    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, [animations]);

  return (
    <View style={styles.background} pointerEvents="none">
      {animations.map((animation, index) => (
        <Animated.View
          key={index}
          style={[
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
            },
            { opacity: animation },
          ]}
        >
          {stars
            .filter((star) => star.group === index)
            .map((star) => (
              <View
                key={star.id}
                style={[
                  styles.star,
                  {
                    left: star.left,
                    top: star.top,
                    width: star.size,
                    height: star.size,
                    backgroundColor: star.color,
                    shadowColor: star.glow,
                  },
                ]}
              />
            ))}
        </Animated.View>
      ))}
      <ShootingStar />
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#0A0B22",
    overflow: "hidden",
  },

  star: {
    position: "absolute",
    borderRadius: 50,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 3,
  },
});
