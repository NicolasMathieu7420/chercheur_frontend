import React, { JSX, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { FontAwesome6 } from '@expo/vector-icons';
import Planets from '../components/Planets';
import StarryBackground from "../components/StarryBackground";
import { useDispatch } from 'react-redux';
import { setQuiz } from "../reducers/quiz";

export default function PlanetsScreen() : JSX.Element {
    const dispatch = useDispatch()
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

    const [listPlanets, setListPlanets] = useState<any[]>([]);

    useEffect(() => {
        fetch(`${process.env.EXPO_PUBLIC_API_URL}/planets`)
            .then((response) => response.json())
            .then((data) => {
                //console.log('Réponse du GET :', data);
                if (data.result) {
                    setListPlanets(data.planets);
                }
            });
        dispatch(setQuiz("planets"));
    }, []);

    const planet = listPlanets.map((data, i) => {
       // console.log(data)
        return (
            <TouchableOpacity
            key={data.id} 
                style={styles.cardButton}
                onPress={() => navigation.navigate('Detail', { planet: data })}>
                <Planets name={data.name} nasaId={data.nasaId} />
            </TouchableOpacity>
        )

    })

    return (
       <SafeAreaView style={styles.container}>
            <StarryBackground />
                <TouchableOpacity onPress={() => navigation.goBack()} >
                    <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
                </TouchableOpacity>
                <Text style={styles.title}>Les Planètes</Text>
                <View style={styles.line} />
                <Text style={styles.subtitle}>Choisis une planète</Text>
            <ScrollView contentContainerStyle={styles.grid}>
                {planet}
            </ScrollView>
            <TouchableOpacity  style={styles.buttonPhase} onPress={() => navigation.navigate("Quiz")}>
                                  <Text style={styles.buttonText}>Quiz</Text>
            </TouchableOpacity>    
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
    subtitle: {
        color: '#e1daee',
        fontSize: 20,
        fontFamily: 'Manrope_700Bold',
       
    },
    line: {
        height: 1,
        backgroundColor: '#e1daee',
        marginVertical: 16,
        color: '#e1daee',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        margin: 20,
    },
    cardButton: {
        width: '48%',
    },

    buttonPhase: {
    textAlign: 'center',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#211545',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1daee',
    padding: 10,
    marginHorizontal: 10,
    marginBottom: -5,
  },

  buttonText: {
    color: '#e1daee',
    fontSize: 18,
    fontFamily: 'Manrope_700Bold',
   
  }

})