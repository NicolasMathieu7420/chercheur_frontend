import React, { useState, useEffect } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, useTheme } from '../ui-kit/src';
import { FontAwesome6 } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { useDispatch } from 'react-redux';
import { setQuiz } from "../reducers/quiz";

import constellations from "../data/Constellations.json";
import constellationImages from "../data/constellationImages";
import StarryBackground from "../components/StarryBackground";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import AnimatedQuizButton from "../components/AnimatedQuizButton";
import ImageFrame from "../components/ImageFrame";

type Constellation = (typeof constellations)[number];

export default function ConstellationsScreen() {
  const dispatch = useDispatch()
  const theme = useTheme();

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  // By default, the first constellation of the list is displayed
  const [selected, setSelected] = useState<Constellation>(constellations[0]);

  useEffect(() => {
    dispatch(setQuiz("constellations"));
  }, [dispatch])

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <StarryBackground />
      <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <FontAwesome6 name="circle-arrow-left" color="#B46EA6" size={28} />
      </TouchableOpacity>
        <Text style={styles.title}>Les Constellations</Text>
        <View style={styles.line} />
        </View>
      {/* Picture of the selected constellation */}
      <View style={{ marginTop: 12 }}>
        <ImageFrame>
          <Image
            source={constellationImages[selected.image]}
            style={styles.picture}
            resizeMode="cover"
          />
        </ImageFrame>
      </View>

      {/* Name and description */}
      <View style={styles.infos}>
        <Text
          variant="h3"
          style={[styles.itemText, { fontSize: 20, lineHeight: 26 }]}
        >
          {selected.frenchName} ({selected.latinName})
        </Text>

        <Text
          variant="bodySm"
          color="textMuted"
          style={[styles.itemText, { fontSize: 14, lineHeight: 20 }]}
        >
          {selected.numberOfStars} étoiles
        </Text>

        <Text style={[styles.itemText, { fontSize: 14, lineHeight: 20 }]}>
          {selected.Description}
        </Text>
      </View>

      {/* Scrollable list of constellations */}
      <View style={[styles.listBox, { borderColor: theme.colors.text }]}>
        <FlatList
          data={constellations}
          keyExtractor={(item) => String(item.number)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isSelected = item.number === selected.number;
            return (
              <Pressable
                onPress={() => setSelected(item)}
                style={[
                  styles.item,
                  {
                    backgroundColor: isSelected ? "#2B1B4E" : "#60428D",
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? "#DDA2E3" : "#A187D7",
                  },
                  isSelected && {
                    shadowColor: "#DDA2E3",
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.9,
                    shadowRadius: 16,
                  },
                ]}
              >
                {!isSelected && (
                  <View
                    pointerEvents="none"
                    style={[
                      StyleSheet.absoluteFill,
                      { borderRadius: 9, overflow: "hidden" },
                    ]}
                  >
                    <Svg width="100%" height="100%">
                      <Defs>
                        <LinearGradient
                          id="constellationGradient"
                          x1="0%"
                          y1="0%"
                          x2="100%"
                          y2="100%"
                        >
                          <Stop offset="0%" stopColor="#60428D" />
                          <Stop offset="100%" stopColor="#7552A2" />
                        </LinearGradient>
                      </Defs>

                      <Rect
                        width="100%"
                        height="100%"
                        fill="url(#constellationGradient)"
                      />
                    </Svg>
                  </View>
                )}

                <Text style={styles.itemText}>{item.frenchName}</Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Bouton Quiz animé */}
      <View
        style={{
          alignSelf: "stretch",
          marginHorizontal: 16,
          marginVertical: 12,
          marginBottom: 0,
          transform: [{ translateY: 12 }],
        }}
      >
        <AnimatedQuizButton onPress={() => navigation.navigate("Quiz")} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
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

  picture: {
    height: 210,
    width: "100%",
  },
  infos: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  listBox: {
    flex: 1,
    marginHorizontal: 8,
  },
  list: {
    padding: 8,
    gap: 12,
  },
  item: {
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  itemText: {
    color: "#e1daee",
  },
  quizButton: {
    alignSelf: "center",
    width: "50%",
    height: 40,
    marginVertical: 12,
    borderRadius: 4,
    backgroundColor: "#0E5A4F",
    alignItems: "center",
    justifyContent: "center",
  },
  quizText: {
    color: "#ffffff",
  },
});
