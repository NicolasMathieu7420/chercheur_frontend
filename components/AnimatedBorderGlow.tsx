import React, { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Rect } from "react-native-svg";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

type Props = {
  width: number;
  height: number;
};

export default function AnimatedBorderGlow({ width, height }: Props) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 15000,
        easing: Easing.linear,
        useNativeDriver: false,
        isInteraction: false,
      }),
    );

    animation.start();

    return () => animation.stop();
  }, [progress]);

  console.log("HALO :", width, height);

  if (width <= 28 || height <= 28) {
    return null;
  }

  const padding = 6;
  const radius = 13.5;

  const perimeter =
    2 * (width - 1 + height - 1 - 4 * radius) + 2 * Math.PI * radius;

  const dashOffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -perimeter],
  });

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: -padding,
        left: -padding,
        zIndex: 10,
      }}
    >
      <Svg width={width + padding * 2} height={height + padding * 2}>
        {[
          { length: 22, thickness: 8, opacity: 0.1, color: "#DDA2E3" },
          { length: 24, thickness: 5, opacity: 0.25, color: "#DDA2E3" },
          { length: 25, thickness: 1.5, opacity: 0.8, color: "#FFE4FF" },
          { length: 18, thickness: 3, opacity: 0.9, color: "#FFE4FF" },
          { length: 9, thickness: 4.5, opacity: 1, color: "#FFE4FF" },
        ].map((layer, index) => (
          <AnimatedRect
            key={index}
            x={padding + 0.5}
            y={padding + 0.5}
            width={width - 1}
            height={height - 1}
            rx={radius}
            ry={radius}
            fill="none"
            stroke={layer.color}
            strokeWidth={layer.thickness}
            strokeOpacity={layer.opacity}
            strokeDasharray={[layer.length, perimeter - layer.length]}
            strokeDashoffset={Animated.add(dashOffset, layer.length / 2)}
            strokeLinecap="round"
          />
        ))}
      </Svg>
    </View>
  );
}
