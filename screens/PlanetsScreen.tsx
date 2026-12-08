import React, { JSX, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { FontAwesome6 } from '@expo/vector-icons';
import Planets from '../components/Planets1';



export default function PlanetsScreen() {

const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()


const [listPlanets, setListPlanets] = useState<any[]>([]);

useEffect(() => {
  fetch('http://192.168.1.23:3000/planets')
    .then((response) => response.json())
    .then((data) => {
     // console.log('Réponse du GET :', data);
      if (data.result) {
        setListPlanets(data.planets);
      }
    });
}, []);


 
const planet = listPlanets.map((data, i) => { 
   console.log(data)
    return (
        <Planets key={data.id} name={data.nom} nasaId={data.nasaId} />
    )

 })

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#e1daee' }}>
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
         <TouchableOpacity onPress={() => navigation.goBack()}>
            <FontAwesome6 name='circle-arrow-left' color='#B46EA6'/>
         </TouchableOpacity>
      <Text>Les Planètes</Text>
      <Text>Choisis une planète</Text>
      <View style={styles.line} />
      <View>
       {planet}
     <TouchableOpacity onPress={() => navigation.navigate('Detail')}><Text></Text></TouchableOpacity>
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
  },
  title: {
    color: '845AD6',
    fontSize: 30,
    fontFamily: 'Manrope_800ExtraBold',
    textAlign: 'center',
  },
  line: {
    height: 1,
    backgroundColor: '#211545',
    marginVertical: 16,
  },
})