import React from "react";
import { View, StyleSheet } from "react-native";

type Props = {
  children: React.ReactNode;
  borderColor?: string;
};

export default function ImageFrame({
  children,
  borderColor = "#FFFFFF",
}: Props) {
  return <View style={[styles.frame, { borderColor }]}>{children}</View>;
}

const styles = StyleSheet.create({
  frame: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
});
