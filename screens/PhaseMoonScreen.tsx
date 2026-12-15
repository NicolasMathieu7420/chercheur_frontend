import React, { JSX, useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import StarryBackground from "../components/StarryBackground";

type Phase = {
  idPhase: string;
  name: string;
};

type Info = {
  description: string;
  descriptionTidePhase: string;
  idPhase: string;
  name: string;
  tidePhase: string;
  visibility: string;
  illumination: number;
  selected: true;
};

export default function PhaseMoonScreen(): JSX.Element {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [phases, setPhases] = useState<Phase[]>([]);
  const [selectedPhase, setSelectedPhase] = useState<Info | null>(null);
  const route = useRoute<RouteProp<RootStackParamList, "Phase">>();
  const { moon } = route.params;

  const images: { [key: string]: any } = {
    nouvelle_lune: require("../assets/nouvelle_lune.png"),
    premier_croissant: require("../assets/premier_croissant.png"),
    premier_quartier: require("../assets/premier_quartier.png"),
    gibbeuse_croissante: require("../assets/gibbeuse_croissante.png"),
    pleine_lune: require("../assets/pleine_lune.png"),
    gibbeuse_decroissante: require("../assets/gibbeuse_decroissante.png"),
    dernier_quartier: require("../assets/dernier_quartier.png"),
    dernier_croissant: require("../assets/dernier_croissant.png"),
  };

  useEffect(() => {
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/phases/`)
      .then((response) => response.json())
      .then((data) => {
        //* l'application crasher et donner undefined sur le map ligne 74. mise en place de Array pour bien creer un tableau.
        if (data.result && Array.isArray(data.phases)) {
          setPhases(data.phases);
        } else {
          console.error("Réponse inattendue du serveur :", data);
        }
      })
      .catch((error) => console.error("Serveur injoignable :", error));
  }, []);
  // console.log("test affichage phases", phases)

  const handlePhase = (idPhase: string) => {
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/phases/${idPhase}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.result) {
          setSelectedPhase(data.phase);
        }
        //  console.log("selectedPhase", data.phase)
      });
  };

  const detailPhase = phases.map((phase, i) => {
    //console.log("result du map", data)

    return (
      <TouchableOpacity
        onPress={() => handlePhase(phase.idPhase)}
        style={[
          styles.phaseCard,
          selectedPhase?.idPhase === phase.idPhase && styles.phaseSelectionnee,
        ]}
        key={phase.idPhase}
      >
        <Image source={images[phase.idPhase]} style={styles.image} />
        <Text style={styles.name}>{phase.name}</Text>
      </TouchableOpacity>
    );
  });

  //console.log(moon)
  return (
    <SafeAreaView style={styles.container}>
      <StarryBackground />
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <FontAwesome6 name="circle-arrow-left" color="#B46EA6" size={28} />
      </TouchableOpacity>
      <View>
        <Text style={styles.title}>Les phases de la Lune</Text>
        <View style={styles.line} />
      </View>
      <Text style={styles.subtitle}>Le cycle en huit repères</Text>
      <View style={styles.card}>{detailPhase}</View>

      <ScrollView style={styles.detailContainer}>
        {selectedPhase && (
          <View style={styles.infosPhase}>
            <Text style={styles.description}>{selectedPhase.description}</Text>
            <Text style={styles.date}>
              Zoom sur la phase {selectedPhase.name}
            </Text>

            <View style={styles.row}>
              <Text style={styles.label}>Visibilité :</Text>
              <Text style={styles.value}>{selectedPhase.visibility}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Illumination :</Text>
              <Text style={styles.value}>{selectedPhase.illumination} %</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Marée :</Text>
              <Text style={styles.value}>{selectedPhase.tidePhase}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Effet sur les marées :</Text>
              <Text style={styles.value}>
                {selectedPhase.descriptionTidePhase}
              </Text>
            </View>
          </View>
        )}

        <View style={{ marginTop: 40 }}>
          <Text style={styles.subtitle}>Prochaines phases</Text>

          <View style={styles.nextPhasesCard}>
            <View style={styles.nextPhaseRow}>
              <Text style={styles.nextPhaseLabel}>1er quartier</Text>
              <Text style={styles.nextPhaseValue}>
                {new Date(moon.next_phases.first_quarter).toLocaleDateString(
                  "fr-FR",
                )}
              </Text>
            </View>

            <View style={styles.nextPhaseRow}>
              <Text style={styles.nextPhaseLabel}>Pleine lune</Text>
              <Text style={styles.nextPhaseValue}>
                {new Date(moon.next_phases.full_moon).toLocaleDateString(
                  "fr-FR",
                )}
              </Text>
            </View>

            <View style={styles.nextPhaseRow}>
              <Text style={styles.nextPhaseLabel}>Dernier quartier</Text>
              <Text style={styles.nextPhaseValue}>
                {new Date(moon.next_phases.last_quarter).toLocaleDateString(
                  "fr-FR",
                )}
              </Text>
            </View>

            <View style={[styles.nextPhaseRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.nextPhaseLabel}>Nouvelle lune</Text>
              <Text style={styles.nextPhaseValue}>
                {new Date(moon.next_phases.new_moon).toLocaleDateString(
                  "fr-FR",
                )}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
      <View></View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    backgroundColor: "#e1daee",
  },

  title: {
    color: "#e1daee",
    fontSize: 30,
    fontFamily: "Manrope_800ExtraBold",
    textAlign: "center",
  },
  line: {
    height: 1,
    backgroundColor: "#211545",
    marginVertical: 16,
  },
  subtitle: {
    color: "#e1daee",
    fontSize: 22,
    fontFamily: "Manrope_700Bold",
    marginBottom: 6,
    textAlign: "center",
  },

  card: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginVertical: 10, // au lieu de margin: 20, moins d'espace perdu
  },

  phaseCard: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 8,
    borderWidth: 1.5,
    borderRadius: 10,
    borderColor: "#DDD0FF",
    backgroundColor: "#e1daee",

    shadowColor: "#A187FF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  phaseSelectionnee: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: "#B46EA6",
  },

  image: {
    width: 40,
    height: 40,
    borderRadius: 20, // la moitié de 40 → rond
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#211545",
  },

  name: {
    flexShrink: 1, // le nom passe à la ligne au lieu de déborder
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
    color: "#211545",
    textAlign: "right",
  },

  detailContainer: {
    flex: 1, // prend toute la place restante sous la grille
  },

  detailName: {
    fontFamily: "Manrope_700Bold",
    fontSize: 16,
    color: "#211545",
    marginBottom: 6,
  },

  description: {
    fontFamily: "Manrope_400Regular",
    fontSize: 15,
    lineHeight: 17,
    color: "#d0c6e3",
    marginBottom: 8,
  },
  infoPhase: {
    marginBottom: 12,
  },
  row: {
    flexDirection: "row", // label et valeur côte à côte
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: "#d0c6e3",
  },

  label: {
    width: "40%",
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
    color: "#e1daee",
  },

  value: {
    flexShrink: 1, // une valeur longue passe à la ligne
    textAlign: "right",
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    width: "55%",
    color: "#e1daee",
  },
  infosPhase: {
    marginBottom: 8, // espace entre le bloc info et le bloc dates
  },

  date: {
    fontFamily: "Manrope_700Bold",
    fontSize: 13,
    marginBottom: 5,
    color: "#e1daee",
  },

  nextPhasesCard: {
    backgroundColor: "#684795",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#DDD0FF",
    paddingHorizontal: 10,
    paddingVertical: 2,
    marginBottom: 8,
    shadowColor: "#C4B5FD",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 5,
  },

  nextPhaseRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#A187D7",
  },

  nextPhaseLabel: {
    fontFamily: "Manrope_700Bold",
    fontWeight: "bold",
    fontSize: 12,
    color: "#FFFFFF",
  },

  nextPhaseValue: {
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    color: "#FFFFFF",
    textAlign: "right",
  },
});
