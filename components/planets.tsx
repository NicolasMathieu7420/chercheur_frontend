import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';


function Planets() {
const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

     return (
        <View>
            <Image/>
            <Text>Nom</Text>
            <Text>paragraphe</Text>
            <Text>A découvrir</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Planets')}><Text>Retour aux planètes</Text></TouchableOpacity>
        </View>
          );
}

export default Planets;