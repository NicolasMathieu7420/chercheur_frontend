import React, { JSX, useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import StarryBackground from "../components/StarryBackground";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import AnimatedOrbit from "../components/AnimatedOrbit";
import { useSelector } from 'react-redux';
import { UserState } from '../reducers/user';

export default function resultQuizScreen(): JSX.Element {

const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

const user = useSelector((state: { user: UserState }) => state.user.value.username);
const [score, setScore] = useState<number | null>(null);
const [total, setTotal] = useState<number>(0);
const [proposal, setProposal] = useState<string> | null> (null);

useEffect(() => {
  fetch(`${process.env.EXPO_PUBLIC_API_URL}/results/detail/6b1ab1161456af3777a1786b`)
    .then((response) => response.json())
    .then((data) => {
      if (data.result) {
        /*setScore(data.___);
        setTotal(data.___);
        setProposal(data.)*/
      }
    });
}, []);

    return (
        <SafeAreaView style={styles.container}>
            <StarryBackground />
            <TouchableOpacity

                onPress={() => navigation.goBack()} >
                <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
            </TouchableOpacity>
            <View >
                <Text style={styles.title}>Résultat du quiz</Text>
                <View style={styles.line} />
            </View>
            <View>
                <Text style={styles.title}>Bravo {user} !</Text>
            </View>

            <AnimatedOrbit
                label="Se connecter"
                size={240}
                fontSize={16}


            />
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
});