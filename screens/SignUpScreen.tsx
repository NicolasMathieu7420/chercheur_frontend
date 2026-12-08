import React, { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text, Input, Button, useTheme } from "../ui-kit/src";

export default function SignUpScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<{ SignIn: undefined }>>();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const handleSignUp = () => {
    if (username.trim() === "") {
      setUsernameError("Le pseudo est obligatoire.");
    } else {
      setUsernameError("");
    }

    if (email.trim() === "") {
      setEmailError("L'adresse e-mail est obligatoire.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("L'adresse e-mail est invalide.");
    } else {
      setEmailError("");
    }

    if (password.trim() === "") {
      setPasswordError("Le mot de passe est obligatoire.");
    } else if (password.length < 8) {
      setPasswordError("Le mot de passe doit contenir au moins 8 caractères.");
    } else if (!/[A-Z]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir une majuscule.");
    } else if (!/[a-z]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir une minuscule.");
    } else if (!/[0-9]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir un chiffre.");
    } else if (!/[^a-zA-Z0-9\s]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir un caractère spécial.");
    } else {
      setPasswordError("");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.back}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Retour"
        >
          <FontAwesome6
            name="circle-arrow-left"
            size={28}
            color={theme.colors.text}
          />
        </TouchableOpacity>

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
            error={usernameError}
            size="lg"
          />

          <Input
            label="Adresse e-mail"
            placeholder="exemple@mail.fr"
            value={email}
            onChangeText={setEmail}
            error={emailError}
            keyboardType="email-address"
            autoCapitalize="none"
            size="lg"
          />

          <Input
            label="Mot de passe"
            placeholder="Choisis un mot de passe"
            value={password}
            onChangeText={setPassword}
            error={passwordError}
            secureTextEntry
            size="lg"
          />
        </View>

        <View style={styles.buttons}>
          <Button fullWidth size="lg" onPress={handleSignUp}>
            Créer mon compte
          </Button>

          <Text
            style={styles.footer}
            onPress={() => navigation.navigate("SignIn")}
          >
            Déjà un compte ? Se connecter
          </Text>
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
    marginTop: "auto",
    paddingTop: 40,
    gap: 24,
  },

  footer: {
    textAlign: "center",
  },
});
