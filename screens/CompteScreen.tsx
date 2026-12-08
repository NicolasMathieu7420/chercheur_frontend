import React from "react";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Button, useTheme } from "../ui-kit/src";
import { useSelector, useDispatch } from "react-redux";
import type { UserState } from "../reducers/user";
import { resetUser } from "../reducers/user";

export default function CompteScreen() {
  const theme = useTheme();
  const dispatch = useDispatch();

  const navigation = useNavigation<
    BottomTabNavigationProp<{
      Explorer: undefined;
      Carte: undefined;
      Compte: undefined;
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
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="h2">Mon compte</Text>

        <View
          style={[styles.separator, { backgroundColor: theme.colors.border }]}
        />

        <View style={styles.profile}>
          <View
            style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
          >
            <Text variant="h1">{username.charAt(0).toUpperCase()}</Text>
          </View>

          <Text variant="h2" style={styles.centeredText}>
            Bienvenue, {username}
          </Text>

          <Text variant="bodyLg" style={styles.centeredText}>
            Ton espace d'exploration
          </Text>
        </View>

        <View
          style={[
            styles.results,
            { backgroundColor: theme.colors.primarySoft },
          ]}
        >
          {user.token ? (
            <>
              <Text variant="h3">Mes résultats</Text>
              <Text variant="body">
                Aucun quiz enregistré pour l'instant. Commence par découvrir un
                thème.
              </Text>
            </>
          ) : (
            <>
              <Text variant="body">
                Teste tes connaissances sur la Lune, les planètes et les
                constellations.
              </Text>
              <TouchableOpacity
                style={{
                  backgroundColor: theme.colors.primary,
                  borderRadius: 10,
                  padding: 14,
                  alignItems: "center",
                }}
              >
                <Text>Faire un quiz</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Explorer")}
            style={{
              backgroundColor: theme.colors.primary,
              borderRadius: 10,
              height: 80,
              justifyContent: "center",
              alignItems: "center",
            }}
            accessibilityRole="button"
          >
            <Text variant="bodyLg">Explorer le ciel</Text>
          </TouchableOpacity>

          {user.token && (
            <Button fullWidth size="lg" onPress={handleLogout}>
              Se déconnecter
            </Button>
          )}
        </View>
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
    padding: 20,
    gap: 12,
    marginTop: 40,
  },

  buttons: {
    marginTop: "auto",
    paddingTop: 40,
    marginBottom: 40,
    gap: 16,
  },
});
