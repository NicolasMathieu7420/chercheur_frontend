import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = {
  nom: string;
  description: string;
  image: string;
};

function Planets({ nom, description, image }: Props)  {
const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

     return (
        <View style={styles.card}>
            <Text>Nom</Text>
            <Image/>
            <Text>Surnom</Text>
            <Text>paragraphe</Text>
            <Text>A découvrir</Text>
            <TouchableOpacity onPress={() => navigation.goBack()}><Text>Retour aux planètes</Text></TouchableOpacity>
        </View>
          );
}
const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 16, borderWidth: 1, borderRadius: 12 },
  image: { width: 80, height: 80, alignSelf: 'center' },
  nom: { fontSize: 18, fontFamily: 'Manrope_700Bold' },
});

export default Planets;