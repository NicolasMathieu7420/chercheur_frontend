import React from "react";
import { View, StyleSheet } from "react-native";
import { Text, Button } from "../ui-kit/src";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text>Bienvenue</Text>

      <Text>CHASSEUR D'ÉTOILES</Text>

      <Text>⭐</Text>

      <Text>Découvre le ciel à ton rythme.</Text>

      <View style={styles.buttons}>
        <Button>Commencer à explorer</Button>

        <Button>Créer un compte</Button>

        <Button>Se connecter</Button>
      </View>

      <Text>Un compte permet de garder tes scores.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 20,
  },

  buttons: {
    width: "100%",
    gap: 12,
  },
});
