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

export default function SignInScreen() {
  return (
    <StarryThemeProvider>
      <SignInContent />
    </StarryThemeProvider>
  );
}

function SignInContent() {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLock = useRef(false);

  const handleSignIn = async () => {
    if (submissionLock.current) {
      return;
    }

    let isValid = true;
    setServerError("");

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
        `${process.env.EXPO_PUBLIC_API_URL}/users/signin`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: password,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.result) {
        if (data.error === "Invalid email") {
          setEmailError("L'adresse e-mail est invalide.");
        } else if (data.error === "Invalid email or password") {
          setPasswordError("Adresse e-mail ou mot de passe incorrect.");
        } else {
          setServerError("Impossible de se connecter. Réessaie plus tard.");
        }

        return;
      }

      console.log("Connexion réussie :", data.result);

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

            <Text variant="h2">Se connecter</Text>

            <View
              style={[
                styles.separator,
                { backgroundColor: theme.colors.border },
              ]}
            />

            <Text variant="bodyLg" style={styles.description}>
              Retrouve ton compte et enregistre tes prochains scores.
            </Text>

            <View style={styles.form}>
              <Input
                label="Adresse e-mail"
                placeholder="exemple@mail.fr"
                value={email}
                onChangeText={setEmail}
                error={emailError}
                keyboardType="email-address"
                textContentType="username"
                autoCapitalize="none"
                size="lg"
                authColors={true}
              />

              <Input
                label="Mot de passe"
                placeholder="Ton mot de passe"
                value={password}
                onChangeText={setPassword}
                error={passwordError}
                secureTextEntry
                textContentType="password"
                size="lg"
                authColors={true}
              />
            </View>

            <Text style={styles.forgotPassword}>Mot de passe oublié ?</Text>

            <View style={styles.buttons}>
              {serverError !== "" && (
                <Text style={{ color: theme.colors.text, textAlign: "center" }}>
                  {serverError}
                </Text>
              )}

              <AnimatedOrbit
                label="Se connecter"
                size={240}
                fontSize={16}
                onPress={handleSignIn}
                loading={isSubmitting}
              />
              <Text style={styles.footer}>ou</Text>

              <Text
                style={styles.footer}
                onPress={() => navigation.navigate("SignUp")}
              >
                Créer un compte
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

  forgotPassword: {
    textAlign: "right",
    marginTop: 16,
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
