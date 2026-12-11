import React, { JSX, useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import StarryBackground from "../components/StarryBackground";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useSelector } from 'react-redux';
import { UserState } from '../reducers/user';



type Resultat = {
  _id: string;
  category: string;
  date: string;
  score: number;
  total: number;
};

const CATEGORY_NAME: { [id: string]: string } = {
  "Planets": "Planètes",
  "Constellation": "Constellations",
  "Moon": "Lune",
};

export default function BackgroundResultsScreen(): JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

  const user = useSelector((state: { user: UserState }) => state.user.value.token);
  const [resultat, setResultat] = useState<Resultat[]>([]);
  useEffect(() => {
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/results/${user}`)
      .then((response) => response.json())
      .then((data) => {
      //  console.log(data)
        if (data.result) {
          setResultat(data.results)
        }
      })
  }, []);


  const detail = resultat.map((data, i) => {
    return (
      <View key={i} style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Date</Text>
          <Text style={styles.value}>{new Date(data.date).toLocaleDateString('fr-FR')}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Thème</Text>
          <Text style={styles.value}>{CATEGORY_NAME[data.category]}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Score</Text>
          <Text style={styles.value}>{data.score} / {data.total}</Text>
        </View>

      </View>
    )
  })


  return (
    <SafeAreaView style={styles.container}>
      <StarryBackground />

      <TouchableOpacity

        onPress={() => navigation.goBack()} >
        <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
      </TouchableOpacity>

      <View >
        <Text style={styles.title}>Historique des résultats</Text>
        <View style={styles.line} />
      </View>
      <ScrollView>
        {detail}
      </ScrollView>
    </SafeAreaView>
  )

}
const styles = StyleSheet.create({

  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    backgroundColor: '#e1daee'
  },
  title: {
    color: '#e1daee',
    fontSize: 30,
    fontFamily: 'Manrope_800ExtraBold',
    textAlign: 'center',
  },
  line: {
    height: 1,
    backgroundColor: '#211545',
    marginVertical: 16,
  },

  card: {
paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#d0c6e3',
  },

   row: {
        flexDirection: 'row',        // label et valeur côte à côte
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: 6,
        borderBottomColor: '#d0c6e3',
    },

    label: {
        width: '40%',
        fontFamily: 'Manrope_700Bold',
        fontSize: 12,
        color: '#e1daee',
    },

    value: {
        flexShrink: 1,              
        textAlign: 'right',
        fontFamily: 'Manrope_400Regular',
        fontSize: 12,
        width: '55%',
        color: '#e1daee',
    },

});