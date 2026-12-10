import React, { JSX, useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Image, ScrollView, useWindowDimensions } from 'react-native';
import { WebView } from 'react-native-webview';
import { useDispatch } from 'react-redux';
import { setTarget } from '../reducers/target'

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
    detail?: boolean,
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
function Planets({ name, nasaId, type, satelliteNumbers, ring, atmosphere, distanceSun, unit, title, description, detail }: Props) {

    const dispatch = useDispatch()
    const { height } = useWindowDimensions();

    // Changement de cible pour la carte : seulement sur la fiche détail d'une planète,
    // et dans un useEffect (pas pendant le rendu)
    useEffect(() => {
        if (detail && name) {
            dispatch(setTarget(name))
        }
    }, [detail, name, dispatch]);


    if (detail) {
        
        return (

            <ScrollView style={styles.detail} >
                <Text style={styles.detailName}>{name}</Text>

                <View style={[styles.webviewContainer, { height: height * 0.7 }]}>
                    <WebView source={{ uri: `https://eyes.nasa.gov/apps/solar-system/#/${nasaId}` }}
                        style={styles.webview} />
                </View>
                <ScrollView style={styles.info}>
                    <Text style={styles.detailTitle}>{title}</Text>
                    <Text style={styles.description}>{description}</Text>
                    <View style={styles.row}>
                        <Text style={styles.label}>Type :</Text>
                        <Text style={styles.caracteristic}>{type}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Nombre de satellites :</Text>
                        <Text style={styles.caracteristic}>{satelliteNumbers}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Nombre d'anneaux :</Text>
                        <Text style={styles.caracteristic}>{ring}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Atmosphère :</Text>
                        <Text style={styles.caracteristic}>{atmosphere}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Distance du Soleil :</Text>
                        <Text style={styles.caracteristic}>{distanceSun} {unit}</Text>
                    </View>
                </ScrollView>
            </ScrollView>
        )
    }

    return (
        <View style={styles.card}>
            <Image source={images[nasaId]} style={styles.image} />
            <Text style={styles.nom}>{name}</Text>
        </View>
    )
}


const styles = StyleSheet.create({

    //CSS page DetailPlanetScreen
    webviewContainer: {
        flex: 2,
        marginBottom: 16,
        borderRadius: 12,
        overflow: 'hidden',
    },

    webview: {
        width: '100%',
        flex: 1,
    },
    info: {
        flex: 1,
    },
    detail: {
        flex: 1,
        padding: 5,
    },
    detailName: {
        color: '#e1daee',
        fontSize: 28,
        fontFamily: 'Manrope_800ExtraBold',
        marginBottom: 10,
        textAlign: 'center',

    },

    detailTitle: {
        color: '#e1daee',
        fontSize: 16,
        marginBottom: 6,
        fontFamily: 'Manrope_700Bold',
    },

    description: {
        color: '#e1daee',
        fontFamily: 'Manrope_400Regular',
        marginBottom: 5,
        lineHeight: 16,
        fontSize: 12,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderColor: '#d0c6e3',
        fontFamily: 'Manrope_400Regular',
    },
    label: {
        color: '#e1daee',
        fontFamily: 'Manrope_700Bold',
        fontSize: 12,
    },
    caracteristic: {
        color: '#e1daee',
        fontFamily: 'Manrope_400Regular',
        fontSize: 12,
    },

    // CSS page PlanetScreen
    card: {
        width: '100%',           // 2 × 48% = 96%, le reste sert d'espace entre les cartes
        alignItems: 'center',   // centre l'image et le nom
        paddingVertical: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderRadius: 10,
        backgroundColor: '#e1daee',
        borderColor: '#211545',

    },
    image: {
        width: 60,
        height: 60,
        borderRadius: 20,       // la moitié de la taille, ce qui donne un rond
        marginBottom: 6,
        borderWidth: 1,
        borderColor: '#211545',
    },
    nom: {
        fontWeight: 'bold',
    },

});

export default Planets;