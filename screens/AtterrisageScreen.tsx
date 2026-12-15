import React, { JSX, useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import { FontAwesome6 } from "@expo/vector-icons";
import StarryBackground from "../components/StarryBackground";
import ImageFrame from "../components/ImageFrame";
import { CardBackground } from "../components/LunarActionCards";

type Info = {
  mission: string;
  dateDebut: string;
  dateFin: string;
  astronautes: string;
  nbAstronautes: number;
  descriptif: string;
};

export default function AtterrisageScreen(): JSX.Element {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [missionsList, setMissionsList] = useState<Info[]>([]);

  // hauteur de l'écran, pour que l'image en prenne 1/3
  const { height } = useWindowDimensions();

  const images: { [key: string]: any } = {
    imageMission: require("../assets/mission.jpeg"),
  };

  useEffect(() => {
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/missions`)
      .then((response) => response.json())
      .then((data) => {
        if (data.result) {
          // console.log(data)
          setMissionsList(data.missions);
        }
      });
  }, []);

  // console.log(missionsList)

  const detailMission = missionsList.map((mission, i) => {
    return (
      <View key={i} style={styles.missionBlock}>
        <View style={styles.missionCard}>
          <View style={styles.row}>
            <Text style={styles.titleMission}>{mission.mission}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Dates :</Text>
            <Text style={styles.value}>
              {mission.dateDebut} / {mission.dateFin}
            </Text>
          </View>

          <View style={{ marginTop: 4 }}>
            <Text style={styles.label}>Astronautes :</Text>
            <Text style={[styles.value, { width: "100%", textAlign: "left" }]}>
              {mission.astronautes}
            </Text>
          </View>

          <View style={{ marginTop: 4 }}>
            <Text style={styles.label}>Descriptif :</Text>
            <Text style={[styles.value, { width: "100%", textAlign: "left" }]}>
              {mission.descriptif}
            </Text>
          </View>
        </View>
      </View>
    );
  });

  return (
    <SafeAreaView style={styles.container}>
      <StarryBackground />
      <View>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome6 name="circle-arrow-left" color="#B46EA6" size={28} />
        </TouchableOpacity>
      </View>
      <View>
        <Text style={styles.title}>Missions sur la Lune</Text>
        <View style={styles.line} />
        <View style={{ marginBottom: 12 }}>
          <ImageFrame>
            <Image
              source={images.imageMission}
              style={[styles.image, { height: height / 4 + 8 }]}
              resizeMode="contain"
            />
          </ImageFrame>
        </View>
      </View>
      <ScrollView>{detailMission}</ScrollView>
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

  image: {
    width: "100%",
    borderRadius: 2,
    marginBottom: 10, // espace entre l'image et les missions
  },

  missionBlock: {
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: "#392366",
    shadowColor: "#C4B5FD",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 5,
  },

  missionCard: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#DDD0FF",
    backgroundColor: "#684795",
    padding: 10,
    overflow: "hidden",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 2,
  },

  titleMission: {
    width: "100%",
    textAlign: "center",
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  label: {
    width: "40%",
    fontFamily: "Manrope_700Bold",
    fontWeight: "bold",
    fontSize: 12,
    color: "#FFFFFF",
  },

  value: {
    flexShrink: 1,
    textAlign: "right",
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    width: "55%",
    color: "#FFFFFF",
  },

  line: {
    height: 1,
    backgroundColor: "#211545",
    marginTop: 16,
    marginBottom: 8,
  },
});
