import React, { useEffect, useState, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  View,
  StyleSheet,
  ScrollView,
  Image,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Button, useTheme } from "../ui-kit/src";
import { RootStackParamList } from "../types";
import { StarryThemeProvider } from "../ui-kit/src/theme/ThemeProvider";

import StarryBackground from "../components/StarryBackground";
import AnimatedExploreButton from "../components/AnimatedExploreButton";
import AnimatedWelcomeTitle from "../components/AnimatedWelcomeTitle";
import ImageFrame from "../components/ImageFrame";

export default function HomeScreen() {
  return (
    <StarryThemeProvider>
      <HomeContent />
    </StarryThemeProvider>
  );
}

function HomeContent() {
  const theme = useTheme();
  const [pictureUrl, setPictureUrl] = useState<string | null>(null);
  const [pictureTitle, setPictureTitle] = useState<string | null>(null);
  // Vrai jusqu'à l'affichage complet de l'image (ou un échec)
  const [pictureLoading, setPictureLoading] = useState(true);
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
      isInteraction: false,
    });

    animation.start();

    return () => animation.stop();
  }, [entrance]);
  useEffect(() => {
    (async () => {
      try {
        // 1. Get the API key from our backend
        const keyResponse = await fetch(
          `${process.env.EXPO_PUBLIC_API_URL}/keys/nasaAPOD`,
        );
        const keyData = await keyResponse.json();
        const nasaAPOD: string = keyData.key ?? "";

        if (!keyData.result || nasaAPOD === "") {
          console.error("NASA API key not available");
          setPictureLoading(false);
          return;
        }

        // 2. Use the key to get the picture
        const response = await fetch(
          `https://science.nasa.gov/wp-json/wp/v2/apod-basic/?api_key=${nasaAPOD}&count=1`,
        );
        const data = await response.json();
        if (Array.isArray(data) && data[0]?.hdurl) {
          setPictureUrl(data[0].hdurl);
          setPictureTitle(data[0].title);
        } else {
          setPictureLoading(false);
        }
      } catch (error) {
        console.error("get NASA picture failed", error);
        setPictureLoading(false);
      }
    })();
  }, []);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <View style={styles.container}>
      <StarryBackground />

      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View style={[styles.presentation, { opacity: entrance }]}>
            <Text style={styles.tagline}>TON GUIDE DU CIEL NOCTURNE</Text>

            <AnimatedWelcomeTitle />

            {pictureUrl ? (
              <View style={styles.pictureContainer}>
                <ImageFrame>
                  <Image
                    source={{ uri: pictureUrl }}
                    style={styles.picture}
                    resizeMode="cover"
                    onLoadEnd={() => setPictureLoading(false)}
                  />
                  {pictureLoading && <PictureLoader />}
                </ImageFrame>
                <Text style={styles.pictureTitle}>{pictureTitle}</Text>
              </View>
            ) : (
              <View style={styles.picture}>
                {pictureLoading && <PictureLoader />}
              </View>
            )}

            <AnimatedExploreButton
              onPress={() => navigation.navigate("TabNavigator")}
            />
          </Animated.View>

          <Animated.View
            style={[
              styles.buttons,
              {
                opacity: entrance.interpolate({
                  inputRange: [0, 0.3, 1],
                  outputRange: [0, 0, 1],
                }),
              },
            ]}
          >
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
          </Animated.View>

          <Animated.View
            style={{
              opacity: entrance.interpolate({
                inputRange: [0, 0.6, 1],
                outputRange: [0, 0, 1],
              }),
            }}
          >
            <Text variant="bodySm" style={styles.footer}>
              Un compte permet de garder tes scores.
            </Text>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function PictureLoader() {
  return (
    <View style={styles.loader}>
      <ActivityIndicator
        size="large"
        color="#C4B5FD"
        accessibilityLabel="Chargement de l'image"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },

  presentation: {
    alignItems: "center",
    gap: 20,
    marginTop: 20,
    marginBottom: 24,
  },

  tagline: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2,
    textAlign: "center",
  },

  title: {
    width: "100%",
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "800",
    lineHeight: 42,
  },

  pictureContainer: {
    width: "100%",
    gap: 8,
  },

  pictureTitle: {
    color: "#FFFFFF",
    textAlign: "center",
  },

  picture: {
    width: "100%",
    height: 270,
  },

  loader: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  buttons: {
    width: "100%",
    gap: 16,
    marginTop: "auto",
  },

  footer: {
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 24,
  },
});
