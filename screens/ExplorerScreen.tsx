import React, { JSX, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import { useDispatch, useSelector } from "react-redux";
import { UserState } from "../reducers/user";
import { setMoon } from "../reducers/moon";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";

import AnimatedOrbit from "../components/AnimatedOrbit";
import StarryBackground from "../components/StarryBackground";
import AnimatedWelcomeTitle from "../components/AnimatedWelcomeTitle";

function CardGradient() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="cardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#60428D" />
            <Stop offset="100%" stopColor="#7552A2" />
          </LinearGradient>
        </Defs>

        <Rect width="100%" height="100%" fill="url(#cardGradient)" />
      </Svg>
    </View>
  );
}

export default function ExplorerScreen(): JSX.Element {
  const dispatch = useDispatch();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const username = useSelector(
    (state: { user: UserState }) => state.user.value.username,
  );

  const initial = username.trim().charAt(0).toUpperCase() || "V";

  // Appel à l'API avec la position de paris en pré-chargement
  // Le temps que réponse pouvant être un peu long
  useEffect(() => {
    (async () => {
      try {
        // 1. Récupérer la clé depuis notre backend
        const keyResponse = await fetch(
          `${process.env.EXPO_PUBLIC_API_URL}/keys/moon`,
        );
        const keyData = await keyResponse.json();
        const FreeAstroAPI: string = keyData.key ?? "";

        if (!keyData.result || FreeAstroAPI === "") {
          console.error("Clé FreeAstroAPI indisponible");
          return;
        }

        // 2. appeler FreeAstro avec la clé dans l'en-tete x-api-key
        // format attendu par l'API : YYYY-MM-DDTHH:MM:SS
        const date = new Date().toISOString().slice(0, 19);
        const response = await fetch(
          `https://api.freeastroapi.com/api/v1/moon/phase?date=${date}&lat=48.8566&lon=2.3522&include_visuals=true`,
          { headers: { "x-api-key": FreeAstroAPI } },
        );
        // si pas de réponse ou erreur
        if (!response.ok) {
          console.error("FreeAstroAPI a répondu", response.status);
          return;
        }
        const data = await response.json();
        // console.log(data)
        dispatch(setMoon(data));
      } catch (error) {
        console.error("Récupération de la Lune impossible", error);
      }
    })();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#e1daee" }}>
      <StarryBackground />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.tagline}>CHERCHEUR D'ÉTOILES</Text>

          <View style={styles.accountAvatar}>
            <AnimatedOrbit
              label={initial}
              size={55}
              fontSize={14}
              onPress={() => navigation.getParent()?.navigate("Espace")}
            />
          </View>
        </View>
        <AnimatedWelcomeTitle firstLine="QUE VEUX-TU" secondLine="EXPLORER ?" />

        <View style={styles.menuCard}>
          <TouchableOpacity
            style={[styles.card, styles.gradientCard]}
            activeOpacity={1}
            onPress={() => navigation.navigate("Lune")}
          >
            <CardGradient />

            <Text style={styles.subtitle}>La Lune</Text>
            <Text style={styles.text}>
              Notre fidèle voisine change de visage chaque soir : suivez ses
              phases, ses cratères et ses secrets pour mieux l'observer.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, styles.gradientCard]}
            activeOpacity={1}
            onPress={() => navigation.navigate("Planets")}
          >
            <CardGradient />

            <Text style={styles.subtitle}>Les planètes</Text>
            <Text style={styles.text}>
              Partez à la découverte des huit planètes du Système solaire, de la
              brûlante Mercure à la lointaine Neptune, et apprenez à les repérer
              dans le ciel.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, styles.gradientCard]}
            activeOpacity={1}
            onPress={() => navigation.navigate("Constellations")}
          >
            <CardGradient />

            <Text style={styles.subtitle}>Les constellations</Text>
            <Text style={styles.text}>
              Depuis l'Antiquité, les hommes relient les étoiles pour dessiner
              des figures dans le ciel : découvrez les 88 constellations.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.top10Card}
            onPress={() => navigation.navigate("Top10Stars")}
          >
            <Text style={styles.top10Title}>✦ TOP 10 ✦</Text>

            <Text style={styles.top10Subtitle}>des objets visibles</Text>
          </TouchableOpacity>
        </View>
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  tagline: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2,
    textAlign: "center",
  },

  accountAvatar: {
    position: "absolute",
    right: 0,
    zIndex: 1,
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    color: "#e1daee",
    fontSize: 30,
    fontFamily: "Manrope_800ExtraBold",
    textAlign: "center",
    marginTop: 30,
  },
  line: {
    height: 1,
    backgroundColor: "#211545",
    marginVertical: 16,
  },
  menuCard: {
    alignItems: "center",
    margin: 10,
    marginTop: 56,
  },
  card: {
    backgroundColor: "#211545",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e1daee",
    padding: 16,
    marginBottom: 16,
  },
  gradientCard: {
    width: "100%",
    borderRadius: 14,
    borderColor: "#A187D7",
    backgroundColor: "#392366",
    overflow: "hidden",
  },
  top10Card: {
    width: "92%",
    marginTop: 32,
    marginBottom: 16,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2B1B4E",
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "#DDA2E3",
    paddingVertical: 10,
    paddingHorizontal: 16,

    shadowColor: "#DDA2E3",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 16,
  },

  top10Title: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 34,
  },

  top10Subtitle: {
    color: "#DDD0FF",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 24,
  },
  subtitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: "Manrope_800ExtraBold",
    marginBottom: 6,
  },
  text: {
    color: "#e1daee",
    fontSize: 10,
    fontFamily: "Manrope_400Regular",
  },
  carteCiel: {
    textAlign: "center",
    alignItems: "center",
    marginTop: 20,
    backgroundColor: "#211545",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e1daee",
    padding: 16,
    marginBottom: 16,
  },
});
