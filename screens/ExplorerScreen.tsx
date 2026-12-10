import React, { JSX, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import StarryBackground from "../components/StarryBackground";
import { useDispatch } from 'react-redux';
import { setMoon } from '../reducers/moon';

export default function ExplorerScreen(): JSX.Element {
  const dispatch = useDispatch()
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Appel à l'API avec la position de paris en pré-chargement 
  // Le temps que réponse pouvant être un peu long
  useEffect(() => {
    (async () => {
      try {
        // 1. Récupérer la clé depuis notre backend
        const keyResponse = await fetch( `${process.env.EXPO_PUBLIC_API_URL}/keys/moon`);
        const keyData = await keyResponse.json();
        const FreeAstroAPI: string = keyData.key ?? ""

        if (!keyData.result || FreeAstroAPI === "") {
          console.error("Clé FreeAstroAPI indisponible");
          return;
        }

        // 2. appeler FreeAstro avec la clé dans l'en-tete x-api-key
        // format attendu par l'API : YYYY-MM-DDTHH:MM:SS
        const date = new Date().toISOString().slice(0, 19)
        const response = await fetch(
          `https://api.freeastroapi.com/api/v1/moon/phase?date=${date}&lat=48.8566&lon=2.3522&include_visuals=true`,
          { headers: { "x-api-key": FreeAstroAPI } }
        )
        // si pas de réponse ou erreur
        if (!response.ok) {
          console.error("FreeAstroAPI a répondu", response.status);
          return;
        }
        const data = await response.json();
        // console.log(data)
        dispatch(setMoon(data))
      } catch (error) {
        console.error("Récupération de la Lune impossible", error);
      }
    })();
  }, []);


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#e1daee' }}>
      <StarryBackground />
      <View style={styles.container}>
        <Text style={styles.title}>Que veux-tu explorer ?</Text>
        <View style={styles.line} />
      
      <View style={styles.menuCard}>
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Lune')}>
          <Text style={styles.subtitle}>La Lune</Text>
          <Text style={styles.text}>Notre fidèle voisine change de visage chaque soir : suivez ses phases, ses cratères et ses secrets pour mieux l'observer.</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Planets')}>
          <Text style={styles.subtitle}>Les planètes</Text>
          <Text style={styles.text}>Partez à la découverte des huit planètes du Système solaire, de la brûlante Mercure à la lointaine Neptune, et apprenez à les repérer dans le ciel.</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Constellations')}>
          <Text style={styles.subtitle}>Les constellations</Text>
          <Text style={styles.text}>Depuis l'Antiquité, les hommes relient les étoiles pour dessiner des figures dans le ciel : découvrez les 88 constellations.</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Top10Stars')}>
          <Text style={styles.subtitle}>Top 10 des objets visible</Text>
        </TouchableOpacity>
      </View>

      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    color: '#e1daee',
    fontSize: 30,
    fontFamily: 'Manrope_800ExtraBold',
    textAlign: 'center',
    marginTop: 30,
  },
  line: {
    height: 1,
    backgroundColor: '#211545',
    marginVertical: 16,
  },
  menuCard: {
    alignItems: 'center', 
    margin: 10,
    marginTop: 40,
  },
  card: {
    backgroundColor: '#211545',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1daee',
    padding: 16,
    marginBottom: 16,
  },
  subtitle: {
    color: '#e1daee',
    fontSize: 18,
    fontFamily: 'Manrope_700Bold',
    marginBottom: 6,
  },
  text: {
    color: '#e1daee',
    fontSize: 10,
    fontFamily: 'Manrope_400Regular',
  },
  carteCiel: {
    textAlign: 'center',
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: '#211545',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1daee',
    padding: 16,
    marginBottom: 16,
  }
});