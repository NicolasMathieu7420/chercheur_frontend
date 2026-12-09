import React, { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { View, StyleSheet, ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Button, useTheme } from "../ui-kit/src";
<<<<<<< HEAD
import type { RootStackParamList } from "../types";
=======
import { RootStackParamList } from '../types';
>>>>>>> origin/marion

export default function HomeScreen() {
  const theme = useTheme();
  const [pictureUrl, setPictureUrl] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        // 1. Get the API key from our backend
<<<<<<< HEAD
        const keyResponse = await fetch(
          `${process.env.EXPO_PUBLIC_API_URL}/keys/nasaAPOD`,
        );
=======
        const keyResponse = await fetch("http://192.168.1.23:3000/keys/nasaAPOD");
>>>>>>> origin/marion
        const keyData = await keyResponse.json();
        const nasaAPOD: string = keyData.key ?? "";

        if (!keyData.result || nasaAPOD === "") {
          console.error("NASA API key not available");
          return;
        }

        // 2. Use the key to get the picture
        const response = await fetch(
          `https://science.nasa.gov/wp-json/wp/v2/apod-basic/?api_key=${nasaAPOD}&count=1`,
        );
        const data = await response.json();
        if (Array.isArray(data) && data[0]?.hdurl) {
          setPictureUrl(data[0].hdurl);
        }
      } catch (error) {
        console.error("get NASA picture failed", error);
      }
    })();
  }, []);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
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

          {pictureUrl ? (
            <Image
              source={{ uri: pictureUrl }}
              style={[styles.picture, { borderRadius: theme.radius.md }]}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.picture} />
          )}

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
    width: "100%",
    textAlign: "center",
  },

  star: {
    fontSize: 90,
    lineHeight: 105,
    textAlign: "center",
  },

  picture: {
    width: "100%",
    height: 105,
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
