<<<<<<< HEAD
import React, { JSX, useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, Image, ScrollView, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { FontAwesome6 } from '@expo/vector-icons';
import StarryBackground from "../components/StarryBackground";

=======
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
>>>>>>> origin/main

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
        <View style={styles.row}>
          <Text style={styles.titleMission}>{mission.mission}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Dates :</Text>
          <Text style={styles.value}>
            {mission.dateDebut} / {mission.dateFin}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Astronautes</Text>
          <Text style={styles.value}>{mission.astronautes}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Descriptif :</Text>
          <Text style={styles.value}>{mission.descriptif}</Text>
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
        <Image
          source={images.imageMission}
          style={[styles.image, { height: height / 3 }]}
          resizeMode="contain"
        />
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
    color: "#211545",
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
    borderTopWidth: 2, // ligne foncée au-dessus du bloc
    borderColor: "#211545",
    paddingVertical: 8,
    marginBottom: 16, // espace entre deux missions
  },

  row: {
    flexDirection: "row", // label et valeur côte à côte
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: "#d0c6e3",
  },

  titleMission: {
    width: "100%", // prend toute la largeur de la ligne...
    textAlign: "center", // ...donc le texte centré est au milieu de l'écran
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
  },

  label: {
    width: "40%",
    fontFamily: "Manrope_700Bold",
    fontSize: 12,
  },

  value: {
    flexShrink: 1, // une valeur longue passe à la ligne
    textAlign: "right",
    fontFamily: "Manrope_400Regular",
    fontSize: 12,
    width: "55%",
  },
  infosPhase: {
    marginBottom: 8, // espace entre le bloc info et le bloc dates
  },

  date: {
    fontFamily: "Manrope_700Bold",
    fontSize: 13,
    marginBottom: 5,
  },

  line: {
    height: 1,
    backgroundColor: "#211545",
    marginVertical: 16,
  },
});
