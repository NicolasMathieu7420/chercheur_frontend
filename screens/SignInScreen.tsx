import React, { useState } from "react";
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
import { Text, Input, Button, useTheme } from "../ui-kit/src";

export default function SignInScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<{ SignUp: undefined }>>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const handleSignIn = () => {
    if (email.trim() === "") {
      setEmailError("L'adresse e-mail est obligatoire.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("L'adresse e-mail est invalide.");
    } else {
      setEmailError("");
    }

    if (password.trim() === "") {
      setPasswordError("Le mot de passe est obligatoire.");
    } else {
      setPasswordError("");
    }
  };
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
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
              color={theme.colors.text}
            />
          </TouchableOpacity>

          <Text variant="h2">Se connecter</Text>

          <View
            style={[styles.separator, { backgroundColor: theme.colors.border }]}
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
              autoCapitalize="none"
              size="lg"
            />

            <Input
              label="Mot de passe"
              placeholder="Ton mot de passe"
              value={password}
              onChangeText={setPassword}
              error={passwordError}
              secureTextEntry
              size="lg"
            />
          </View>

          <Text style={styles.forgotPassword}>Mot de passe oublié ?</Text>

          <View style={styles.buttons}>
            <Button fullWidth size="lg" onPress={handleSignIn}>
              Se connecter
            </Button>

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
