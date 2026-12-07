import React from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { View, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Button, useTheme } from "../ui-kit/src";

export default function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<
    NativeStackNavigationProp<{
      SignUp: undefined;
      SignIn: undefined;
      TabNavigator: undefined;
    }>
  >();
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="h2">Bienvenue</Text>

        <View
          style={[styles.separator, { backgroundColor: theme.colors.border }]}
        />

        <View style={styles.presentation}>
          <Text variant="h1" style={styles.title}>
            {"CHASSEUR\nD'ÉTOILES"}
          </Text>

          <View style={{ position: "relative" }}>
            <Text
              style={[
                styles.star,
                {
                  color: theme.colors.star,
                  position: "absolute",
                },
              ]}
            >
              ★
            </Text>

            <Text style={[styles.star, { color: theme.colors.text }]}>☆</Text>
          </View>

          <Text variant="bodyLg" style={styles.centeredText}>
            Découvre le ciel à ton rythme.
          </Text>
        </View>

        <View style={styles.buttons}>
          <Button
            fullWidth
            size="lg"
            onPress={() => navigation.navigate("TabNavigator")}
          >
            Commencer à explorer
          </Button>

          <Button
            fullWidth
            size="lg"
            onPress={() => navigation.navigate("SignUp")}
          >
            Créer un compte
          </Button>

          <Button
            fullWidth
            size="lg"
            onPress={() => navigation.navigate("SignIn")}
          >
            Se connecter
          </Button>
        </View>

        <Text variant="bodySm" style={styles.footer}>
          Un compte permet de garder tes scores.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
  },

  separator: {
    height: 1,
    marginTop: 12,
  },

  presentation: {
    alignItems: "center",
    gap: 24,
    marginTop: 32,
    marginBottom: 32,
  },

  title: {
    textAlign: "center",
  },

  star: {
    fontSize: 90,
    lineHeight: 105,
    textAlign: "center",
  },

  centeredText: {
    textAlign: "center",
  },

  buttons: {
    width: "100%",
    gap: 16,
    marginTop: "auto",
  },

  footer: {
    textAlign: "center",
    marginTop: 24,
  },
});
