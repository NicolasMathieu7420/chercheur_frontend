import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { WebView } from 'react-native-webview';

type Props = {
    name?: string,
    nasaId: string,
    type?: string,
    satelliteNumbers?: number,
    ring?: number,
    atmosphere?: string,
    distanceSun?: number,
    unit?: string,
    title?: string,
    description?: string,
};

const images: { [key: string]: any } = {
    mercury: require('../assets/mercure.jpeg'),
    venus: require('../assets/venus.jpeg'),
    earth: require('../assets/earth.png'),
    mars: require('../assets/mars.jpeg'),
    jupiter: require('../assets/jupiter.jpeg'),
    saturn: require('../assets/saturne.jpeg'),
    uranus: require('../assets/uranus.jpeg'),
    neptune: require('../assets/neptune.jpeg'),
};
function Planets({ name, nasaId, type, satelliteNumbers, ring, atmosphere, distanceSun, unit, title, description }: Props) {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#e1daee' }}>
            <View style={styles.card}>
                <Text>{name}</Text>
                <Image source={images[nasaId]} style={styles.image} />
                <WebView source={{ uri: `https://eyes.nasa.gov/apps/solar-system/#/${nasaId}` }} />
                <Text>{title}</Text>
                <Text>{description}</Text>
                <Text>{type}</Text>
                <Text>{satelliteNumbers}</Text>
                <Text>{ring}</Text>
                <Text>{atmosphere}</Text>
                <Text>{distanceSun} {unit}</Text>
            </View>
        </SafeAreaView>
    );
}
const styles = StyleSheet.create({
    card: { padding: 16, marginBottom: 16, borderWidth: 1, borderRadius: 12 },
    image: { width: 80, height: 80, alignSelf: 'center' },
    nom: { fontSize: 18, fontFamily: 'Manrope_700Bold' },
});

export default Planets;