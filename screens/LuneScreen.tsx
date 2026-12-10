import React, { JSX,useEffect, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useDispatch, useSelector } from 'react-redux';
import * as Location from 'expo-location';
import { SvgXml } from 'react-native-svg';

import { setTarget } from '../reducers/target'
import type { MoonState } from '../reducers/moon';
import StarryBackground from "../components/StarryBackground";

const PHASE_NAME: { [id: string]: string } = {
    "New Moon": 'Nouvelle lune',
    "Waxing Crescent": 'Premier croissant',
    "First Quarter": 'Premier quartier',
    "Waxing Gibbous": 'Gibbeuse croissante',
    "Full Moon": 'Pleine lune',
    "Waning Gibbous": 'Gibbeuse decroissante',
    "Last Quarter": 'Dernier quartier',
    "Waning Crescent": 'Dernier croissant',
};

export default function LuneScreen(): JSX.Element {
  const dispatch = useDispatch()
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

  const [currentPosition, setCurrentPosition] = useState<Location.LocationObjectCoords | null>(null);
  //const [date, setDate] = useState(new Date()) // default value: now

  const preloadedMoon = useSelector((state: { moon: MoonState }) => state.moon.value.moon)
  const [moon, setMoon] = useState<any>(preloadedMoon);


  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    let isMounted = true; // passe à false quand on quitte l'écran

    (async () => {
      const result = await Location.requestForegroundPermissionsAsync();
      const status = result?.status;

      let coordonneesParis = {
        accuracy: null,
        altitude: 35,
        altitudeAccuracy: null,
        heading: 0,
        latitude: 48.8566,
        longitude: 2.3522,
        speed: 0,
      }
      if (status === 'granted') {
        subscription = await Location.watchPositionAsync({ distanceInterval: 10 },
          (location) => {
            // console.log(location.coords)
            setCurrentPosition(location.coords);
          });

        // Si on a quitté l'écran pendant le démarrage du suivi, on l'arrête tout de suite
        if (!isMounted) {
          subscription.remove();
        }
      } else {
        setCurrentPosition(coordonneesParis)
      }
    })();

    // Changement de cible si ouverture de la carte
    dispatch(setTarget('Lune'))

    // Nettoyage : appelé automatiquement quand on quitte l'écran
    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, [dispatch]);

  // Appel à l'API dès que la position est connue (une seule fois)
 const handleMoonPhase = () => {				   
    if (!currentPosition) return;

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
        const { latitude, longitude } = currentPosition
        // format attendu par l'API : YYYY-MM-DDTHH:MM:SS
        const date = new Date().toISOString().slice(0, 19)
        const response = await fetch(
          `https://api.freeastroapi.com/api/v1/moon/phase?date=${date}&lat=${latitude}&lon=${longitude}&include_visuals=true`,
          { headers: { "x-api-key": FreeAstroAPI } }
        )
        // si pas de réponse ou erreur
        if (!response.ok) {
          console.error("FreeAstroAPI a répondu", response.status);
          return;
        }
        const data = await response.json();
        // console.log(data)
        setMoon(data);
      } catch (error) {
        console.error("Récupération de la Lune impossible", error);
      }
    })();
    }

  //console.log("base de données API", moon)
  // Appel à l'API dès que la position est connue (une seule fois)
  useEffect(() => {
    if (currentPosition && !moon) {
      handleMoonPhase();
    }
  }, [currentPosition]);

  //console.log("base de données API", moon)

  return (
    <SafeAreaView style={styles.container}>
      <StarryBackground />
      <TouchableOpacity onPress={() => navigation.goBack()} >
        <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
      </TouchableOpacity>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={styles.title}>La Lune</Text>
        <View style={styles.line} />
        <Text style={styles.presentation}>Seul satellite naturel de la Terre, la Lune gravite à environ 384 400 km de nous.
          Elle nous montre toujours la même face et ne brille qu'en reflétant la lumière du Soleil.
          Tous les 29,5 jours, elle passe par 8 phases, de la nouvelle lune à la pleine lune.
          Son attraction rythme les marées et façonne nos nuits étoilées.</Text>
        <View style={styles.line} />

        {moon && (
          <View style={styles.moon}>
            <SvgXml xml={moon.moon_visual.svg} width={150} height={150} />
            <Text style={styles.moonName}>{PHASE_NAME[moon.phase.name] ?? moon.phase.name}</Text>
            <Text style={styles.detail}>Illumination : {Math.round(moon.phase.illumination * 100)} %</Text>
            <Text style={styles.detail}>Distance actuelle : {moon.phase.distance_km} </Text>
            <Text style={styles.detail}>Diamètre : 3 474 km</Text>
           
          </View>
        )}
      <View style={styles.button}>
      <TouchableOpacity onPress={() => navigation.navigate("Atterrissage")} style={styles.buttonPhase}>
               <Text style={styles.subtitle}>Site d'atterrissage sur la Lune</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate("Phase", { moon: moon })} style={styles.buttonPhase}>
              <Text style={styles.subtitle}>Découvrir les phases de la Lune</Text>
            </TouchableOpacity>

            
            <TouchableOpacity  style={styles.buttonPhase}>
              <Text style={styles.subtitle}>Quiz</Text>
            </TouchableOpacity>
          </View>
      </View>
    </SafeAreaView>
  );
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
  presentation: {
     color: '#e1daee',
    fontSize: 12,
    fontFamily: 'Manrope_400Regular',
    textAlign: 'center',
  },

  line: {
    height: 1,
    backgroundColor: '#211545',
    marginVertical: 16,
  },
  moon: {
    alignItems: 'center',
    gap: 1,
  },
  moonName: {
    fontSize: 22,
    fontFamily: 'Manrope_700Bold',
    color: '#e1daee'
  },

  detail: {
    color: '#e1daee',
    fontSize: 12,
    fontFamily: 'Manrope_400Regular',
    marginBottom: 6,
  },

  buttonPhase: {
    textAlign: 'center',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#211545',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1daee',
    padding: 8,
    margin: 8,
  },
  subtitle: {
    color: '#e1daee',
    fontSize: 12,
    fontFamily: 'Manrope_400Regular',
    marginBottom: 6,
  },
  
  button: {
   justifyContent: 'space-around',
   },
})
