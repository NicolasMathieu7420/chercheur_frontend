import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";

import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";

export default function AnimatedWelcomeTitle({
  firstLine = "CHERCHEUR",
  secondLine = "D'ÉTOILES",
}: {
  firstLine?: string;
  secondLine?: string;
}) {
  const [position, setPosition] = useState(-110);

  useEffect(() => {
    const start = Date.now();

    const animation = setInterval(() => {
      const elapsed = (Date.now() - start) % 6000;
      const progress = elapsed / 6000;

      const movement = Math.max(0, Math.min(1, (progress - 0.1) / 0.6));

      const smoothMovement = movement * movement * (3 - 2 * movement);

      setPosition(-110 + smoothMovement * 560);
    }, 40);

    return () => clearInterval(animation);
  }, []);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="header"
      accessibilityLabel={`${firstLine} ${secondLine}`}
    >
      <Svg width="100%" height={90} viewBox="0 0 340 90">
        <Defs>
          <LinearGradient
            id="titleReflection"
            gradientUnits="userSpaceOnUse"
            x1={position - 45}
            y1={0}
            x2={position + 45}
            y2={32}
          >
            <Stop offset="0%" stopColor="#FFFFFF" />

            <Stop offset="50%" stopColor="#A187D7" />

            <Stop offset="100%" stopColor="#FFFFFF" />
          </LinearGradient>
        </Defs>

        <SvgText
          x={170}
          y={37}
          fontSize={36}
          fontWeight="800"
          textAnchor="middle"
          fill="url(#titleReflection)"
        >
          {firstLine}
        </SvgText>

        <SvgText
          x={170}
          y={79}
          fontSize={36}
          fontWeight="800"
          textAnchor="middle"
          fill="url(#titleReflection)"
        >
          {secondLine}
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
  },
});
