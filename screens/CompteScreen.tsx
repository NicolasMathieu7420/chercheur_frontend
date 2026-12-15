import React from "react";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text, Button, useTheme } from "../ui-kit/src";
import { useSelector, useDispatch } from "react-redux";
import type { UserState } from "../reducers/user";
import { resetUser } from "../reducers/user";
import { StarryThemeProvider } from "../ui-kit/src/theme/ThemeProvider";
import { setQuiz } from "../reducers/quiz";

import StarryBackground from "../components/StarryBackground";
import AnimatedOrbit from "../components/AnimatedOrbit";
import AnimatedQuizButton from "../components/AnimatedQuizButton";
import AnimatedExploreButton from "../components/AnimatedExploreButton";

export default function CompteScreen() {
  return (
    <StarryThemeProvider>
      <CompteContent />
    </StarryThemeProvider>
  );
}

function CompteContent() {
  const theme = useTheme();
  const dispatch = useDispatch();

  const navigation = useNavigation<
    BottomTabNavigationProp<{
      Explorer: { screen: string; initial?: boolean } | undefined;
      Carte: undefined;
      Compte: undefined;
      Quiz: undefined;
      Espace: undefined;
    }>
  >();
  const user = useSelector((state: { user: UserState }) => state.user.value);

  const username = user.username || "Visiteur";
  const handleLogout = () => {
    dispatch(resetUser());

    navigation.getParent()?.reset({
      index: 0,
      routes: [{ name: "Home" }],
    });
  };

  // Tire un nouveau quiz au hasard à chaque appui sur le bouton
  const handleRandomQuiz = () => {
    const quiz = ["moon", "constellations", "planets"];
    const random = Math.floor(Math.random() * quiz.length);
    dispatch(setQuiz(quiz[random]));
    navigation.navigate("Explorer", { screen: "Quiz", initial: false });
  };

  return (
    <View style={styles.container}>
      <StarryBackground />

      <SafeAreaView edges={["top", "left", "right"]} style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="h2">Mon compte</Text>

          <View
            style={[styles.separator, { backgroundColor: theme.colors.border }]}
          />

          <View
            style={[
              styles.profile,
              user.token ? styles.connectedProfile : null,
            ]}
          >
            <AnimatedOrbit
              label={username.charAt(0).toUpperCase()}
              size={240}
              fontSize={48}
            />

            <Text variant="h2" style={styles.centeredText}>
              Bienvenue, {username}
            </Text>

            <Text variant="bodyLg" style={styles.centeredText}>
              Ton espace d'exploration
            </Text>
          </View>

          <View
            style={[
              styles.buttons,
              user.token ? styles.connectedButtons : null,
            ]}
          >
            <AnimatedExploreButton
              onPress={() =>
                navigation.navigate("Explorer", {
                  screen: "ExplorerScreen",
                })
              }
            />
            <AnimatedQuizButton
              title="Challenge spatial"
              showSubtitle={false}
              showBorderGlow={true}
              onPress={handleRandomQuiz}
            />

            {user.token && (
              <View
                style={[
                  styles.results,
                  {
                    backgroundColor: "#1B1850",
                    borderWidth: 1,
                    borderColor: "#A187D7",
                  },
                ]}
              >
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("Explorer", {
                      screen: "BackgroundResults",
                      initial: false,
                    })
                  }
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <FontAwesome6 name="trophy" size={22} color="#C4B5FD" />
                  <Text>Mes résultats</Text>
                </TouchableOpacity>
              </View>
            )}

            {user.token ? (
              <Button fullWidth size="lg" onPress={handleLogout}>
                Se déconnecter
              </Button>
            ) : (
              <View
                style={{ width: "70%", alignSelf: "center", marginTop: 24 }}
              >
                <Button
                  fullWidth
                  size="lg"
                  onPress={() => navigation.getParent()?.navigate("SignIn")}
                >
                  Se connecter
                </Button>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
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

  separator: {
    height: 1,
    marginTop: 12,
  },

  profile: {
    alignItems: "center",
    gap: 16,
    marginTop: 32,
    marginBottom: 32,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },

  centeredText: {
    textAlign: "center",
  },

  results: {
    borderRadius: 10,
    padding: 12,
    gap: 6,
    marginTop: 0,
  },

  buttons: {
    marginTop: "auto",
    paddingTop: 40,
    marginBottom: 40,
    gap: 16,
  },

  connectedProfile: {
    gap: 12,
    marginTop: 24,
    marginBottom: 20,
  },

  connectedButtons: {
    marginTop: 0,
    paddingTop: 12,
    marginBottom: 0,
    gap: 12,
  },
});
