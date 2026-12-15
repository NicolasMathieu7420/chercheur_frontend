<<<<<<< HEAD
import React, { JSX, useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useSelector } from 'react-redux';
import { UserState } from '../reducers/user';
import { CardBackground } from "../components/LunarActionCards";

import StarryBackground from "../components/StarryBackground";
=======
import React, { JSX, useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import StarryBackground from "../components/StarryBackground";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import { useSelector } from "react-redux";
import { UserState } from "../reducers/user";
import { CardBackground } from "../components/LunarActionCards";
>>>>>>> origin/ludmilla

type Resultat = {
  _id: string;
  category: string;
  date: string;
  score: number;
  total: number;
};

const CATEGORY_NAME: { [id: string]: string } = {
  Planets: "Planètes",
  Constellation: "Constellations",
  Moon: "Lune",
};

export default function BackgroundResultsScreen(): JSX.Element {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const user = useSelector(
    (state: { user: UserState }) => state.user.value.token,
  );
  const [resultat, setResultat] = useState<Resultat[]>([]);
  useEffect(() => {
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/results/${user}`)
      .then((response) => response.json())
      .then((data) => {
        //  console.log(data)
        if (data.result) {
          setResultat(data.results);
        }
      });
  }, []);

  const detail = resultat.map((data, i) => {
    return (
      <View key={i} style={styles.card}>
        <View style={styles.resultCard}>
          <CardBackground />

          <View style={styles.row}>
            <Text style={styles.label}>Date</Text>
            <Text style={styles.value}>
              {new Date(data.date).toLocaleDateString("fr-FR")}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Thème</Text>
            <Text style={[styles.value, styles.valueBold]}>
              {CATEGORY_NAME[data.category]}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Score</Text>
            <Text style={[styles.value, styles.valueBold]}>
              {data.score} / {data.total}
            </Text>
          </View>
        </View>
      </View>
    );
  });

  return (
    <SafeAreaView style={styles.container}>
      <StarryBackground />

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <FontAwesome6 name="circle-arrow-left" color="#B46EA6" size={28} />
      </TouchableOpacity>

      <View>
        <Text style={styles.title}>Historique des résultats</Text>
        <View style={styles.line} />
      </View>
      <ScrollView>{detail}</ScrollView>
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

  card: {
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: "#392366",
    shadowColor: "#C4B5FD",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 5,
  },

  resultCard: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#DDD0FF",
    backgroundColor: "#392366",
    padding: 8,
    overflow: "hidden",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 1,
  },

  label: {
    width: "40%",
    fontFamily: "Manrope_400Regular",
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

  valueBold: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 14,
  },
});
