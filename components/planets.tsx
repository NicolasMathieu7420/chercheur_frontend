import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { WebView } from 'react-native-webview';

type Props = {
    name: String,
    nasaId: String
    type: String,
    satelliteNumbers: number,
    ring: number,
    atmosphere: String,
    distanceSun: number,
    unit: String
    title: String,
    description: String,
};

function Planets({ name, nasaId, type, satelliteNumbers, ring, atmosphere,  distanceSun,  unit, title, description}: Props) {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <View style={styles.card}>
            <Text>${name}</Text>
             <WebView source={{ uri: `https://eyes.nasa.gov/apps/solar-system/#/${nasaId}` }} />
            <Text>{title}</Text>
            <Text>${description}</Text>
            <Text>${type}</Text>
            <Text>${satelliteNumbers}</Text>
            <Text>${ring}</Text>
            <Text>${atmosphere}</Text>
            <Text>${distanceSun} ${unit}</Text>

            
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