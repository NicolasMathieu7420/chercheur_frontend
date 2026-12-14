import React, { useState, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text, Input, useTheme } from "../ui-kit/src";
import { useDispatch } from "react-redux";
import { updateUser } from "../reducers/user";
import type { RootStackParamList } from "../types";
import { StarryThemeProvider } from "../ui-kit/src/theme/ThemeProvider";

import StarryBackground from "../components/StarryBackground";
import AnimatedOrbit from "../components/AnimatedOrbit";

export default function SignUpScreen() {
  return (
    <StarryThemeProvider>
      <SignUpContent />
    </StarryThemeProvider>
  );
}

function SignUpContent() {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLock = useRef(false);
  const handleSignUp = async () => {
    if (submissionLock.current) {
      return;
    }
    let isValid = true;
    setServerError("");

    if (username.trim() === "") {
      setUsernameError("Le pseudo est obligatoire.");
      isValid = false;
    } else {
      setUsernameError("");
    }

    if (email.trim() === "") {
      setEmailError("L'adresse e-mail est obligatoire.");
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("L'adresse e-mail est invalide.");
      isValid = false;
    } else {
      setEmailError("");
    }

    if (password.trim() === "") {
      setPasswordError("Le mot de passe est obligatoire.");
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError("Le mot de passe doit contenir au moins 8 caractères.");
      isValid = false;
    } else if (/[\uD800-\uDFFF]/u.test(password)) {
      setPasswordError("Le mot de passe contient un caractère invalide.");
      isValid = false;
    } else if (
      encodeURIComponent(password).replace(/%[0-9A-F]{2}/g, "x").length > 72
    ) {
      setPasswordError("Le mot de passe ne doit pas dépasser 72 octets.");
      isValid = false;
    } else if (!/[A-Z]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir une majuscule.");
      isValid = false;
    } else if (!/[a-z]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir une minuscule.");
      isValid = false;
    } else if (!/[0-9]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir un chiffre.");
      isValid = false;
    } else if (!/[^a-zA-Z0-9\s]/.test(password)) {
      setPasswordError("Le mot de passe doit contenir un caractère spécial.");
      isValid = false;
    } else {
      setPasswordError("");
    }
    if (!isValid) {
      return;
    }
    submissionLock.current = true;
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/users/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password: password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.result) {
        if (data.error === "User already exists") {
          setEmailError("Cette adresse e-mail est déjà utilisée.");
        } else if (data.error === "Invalid email") {
          setEmailError("L'adresse e-mail est invalide.");
        } else if (data.error === "Invalid password") {
          setPasswordError("Le mot de passe ne respecte pas les conditions.");
        } else {
          setServerError("Impossible de créer le compte. Réessaie plus tard.");
        }

        return;
      }

      console.log("Inscription réussie :", data.result);
      dispatch(
        updateUser({
          username: data.username,
          email: data.email,
          token: data.token,
          userID: data.userID,
        }),
      );
      navigation.reset({
        index: 0,
        routes: [
          {
            name: "TabNavigator",
            params: { screen: "Espace" },
          },
        ],
      });
    } catch (error) {
      setServerError(
        "Impossible de communiquer avec le serveur. Réessaie plus tard.",
      );
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StarryBackground />

      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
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
                color={theme.colors.tabBar}
              />
            </TouchableOpacity>

            <Text variant="h2">Créer un compte</Text>

            <View
              style={[
                styles.separator,
                { backgroundColor: theme.colors.border },
              ]}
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
                authColors={true}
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
                authColors={true}
              />

              <Input
                label="Mot de passe"
                placeholder="Choisis un mot de passe"
                value={password}
                onChangeText={setPassword}
                error={passwordError}
                secureTextEntry
                size="lg"
                authColors={true}
              />
            </View>

            <View style={styles.buttons}>
              {serverError !== "" && (
                <Text style={{ color: theme.colors.text, textAlign: "center" }}>
                  {serverError}
                </Text>
              )}
              <AnimatedOrbit
                label="Créer un compte"
                size={240}
                fontSize={16}
                onPress={handleSignUp}
                loading={isSubmitting}
              />
              <Text style={styles.footer}>ou</Text>

              <Text
                style={styles.footer}
                onPress={() => navigation.navigate("SignIn")}
              >
                Déjà un compte ? Se connecter
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
