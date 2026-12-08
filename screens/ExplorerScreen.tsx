import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Manrope_200ExtraLight, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

export default function ExplorerScreen(): JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#e1daee' }}>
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

        <TouchableOpacity style={styles.carteCiel} onPress={() => navigation.navigate('Carte')}>
          <Text style={styles.subtitle}>Ouvrir la carte du ciel</Text>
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
    color: '#211545',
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