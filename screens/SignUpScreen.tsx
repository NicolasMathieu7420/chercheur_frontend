import React, { useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Input, Button, useTheme } from "../ui-kit/src";

export default function SignUpScreen() {
  const theme = useTheme();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.back}>‹ Retour</Text>

        <Text variant="h2">Créer un compte</Text>

        <View
          style={[styles.separator, { backgroundColor: theme.colors.border }]}
        />

        <Text variant="bodyLg" style={styles.description}>
          Pour enregistrer tes résultats et retrouver ta progression.
        </Text>

        <View style={styles.form}>
          <Input
            label="Pseudo"
            placeholder="Ton pseudo"
            value={username}
            onChangeText={setUsername}
            size="lg"
          />

          <Input
            label="Adresse e-mail"
            placeholder="exemple@mail.fr"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            size="lg"
          />

          <Input
            label="Mot de passe"
            placeholder="Choisis un mot de passe"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            size="lg"
          />
        </View>

        <View style={styles.buttons}>
          <Button fullWidth size="lg">
            Créer mon compte
          </Button>

          <Text style={styles.footer}>Déjà un compte ? Se connecter</Text>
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

  back: {
    marginBottom: 16,
  },

  separator: {
    height: 1,
    marginTop: 12,
  },

  description: {
    marginTop: 24,
    marginBottom: 32,
  },

  form: {
    gap: 24,
  },

  buttons: {
    marginTop: 40,
    gap: 24,
  },

  footer: {
    textAlign: "center",
  },
});
