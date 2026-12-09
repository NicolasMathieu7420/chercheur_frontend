import React, { JSX, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useEffect } from 'react';
import { FontAwesome6 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useRoute, RouteProp } from '@react-navigation/native';


// Phase telle que l'API la renvoie : { phases: [ { id, nom, visibilite, ... } ] }
type ApiPhase = {
    id: string;
    nom: string;
    description: string;
    descriptionMaree: string;
    maree: string;
    visibilite: string;
    illumination: number;
};

// Phase utilisée par l'écran
type Info = {
    description: string;
    descriptionTidePhase: string;
    idPhase: string;
    name: string;
    tidePhase: string;
    visibility: string;
    illumination: number;
}

export default function PhaseMoonScreen(): JSX.Element {

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const [phases, setPhases] = useState<Info[]>([])
    const [selectedPhase, setSelectedPhase] = useState<Info | null>(null)
     const route = useRoute<RouteProp<RootStackParamList, 'Phase'>>();
    const {moon} = route.params

    const images: { [key: string]: any } = {
        nouvelle_lune: require('../assets/nouvelle_lune.png'),
        premier_croissant: require('../assets/premier_croissant.png'),
        premier_quartier: require('../assets/premier_quartier.png'),
        gibbeuse_croissante: require('../assets/gibbeuse_croissante.png'),
        pleine_lune: require('../assets/pleine_lune.png'),
        gibbeuse_decroissante: require('../assets/gibbeuse_decroissante.png'),
        dernier_quartier: require('../assets/dernier_quartier.png'),
        dernier_croissant: require('../assets/dernier_croissant.png'),
    }

    useEffect(() => {
        fetch(`${process.env.EXPO_PUBLIC_API_URL}/phases`)
            .then((response) => response.json())
            .then((data) => {
                // console.log('Réponse du GET :', data);
                // data.phases est un objet { phases: [...] } : on teste ce type avant de mapper
                if (data.result) {
                    setPhases(data.phases)
                }
            })
            .catch((error) => console.log('Erreur chargement des phases :', error));
    }, []);

    // Toutes les infos sont déjà dans la liste : pas besoin d'un second fetch
    const handlePhase = (idPhase: string) => {
        setSelectedPhase(phases.find((phase) => phase.idPhase === idPhase) ?? null)
    }

    // Pas de map tant que le fetch n'a pas renvoyé les phases
    const detailPhase = phases.length > 0 && phases.map((phase, i) => {

        //console.log("result du map", data)

        return (
            <TouchableOpacity
                style={styles.phaseCard}
                key={phase.idPhase}
                onPress={() => handlePhase(phase.idPhase)}>
                <Image source={images[phase.idPhase]} style={styles.image} />
                <Text style={styles.name}>{phase.name}</Text>
            </TouchableOpacity>
        )

    });

    return (
        <SafeAreaView style={styles.container}>
            <TouchableOpacity

                onPress={() => navigation.goBack()} >
                <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
            </TouchableOpacity>
            <View >
                <Text style={styles.title}>Les phases de la Lune</Text>
                <View style={styles.line} />
            </View>
            <Text style={styles.subtitle}>Le cycle en huit repères</Text>
            <View style={styles.card}>
                {detailPhase}
            </View>

            <ScrollView style={styles.detailContainer}>

                {selectedPhase && (
                    <View>

                        <Text style={styles.description}>{selectedPhase.description}</Text>

                        <View style={styles.row}>
                            <Text style={styles.label}>Visibilité :</Text>
                            <Text style={styles.value}>{selectedPhase.visibility}</Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.label}>Illumination :</Text>
                            <Text style={styles.value}>{selectedPhase.illumination} %</Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.label}>Marée :</Text>
                            <Text style={styles.value}>{selectedPhase.tidePhase}</Text>
                        </View>
                        <View style={styles.row}>
                            <Text style={styles.label}>Effet sur les marées :</Text>
                            <Text style={styles.value}>{selectedPhase.descriptionTidePhase}</Text>
                        </View>
                    </View>
                )}

<View>
    <Text style={styles.label}>Dates importantes :</Text>
    <Text style={styles.value}>1er quartie</Text>
    <Text style={styles.value}>{moon.next_phases.first_quarter}</Text>
    <Text style={styles.value}>pleine lune</Text>
    <Text style={styles.value}>{moon.next_phases.full_moon}</Text>
    <Text style={styles.value}>dernier quartier</Text>
    <Text style={styles.value}>{moon.next_phases.last_quarter}</Text>
    <Text style={styles.value}>nouvelle lune</Text>
    <Text style={styles.value}>{moon.next_phases.new_moon}</Text>
</View>
            </ScrollView>
            <View>
            </View>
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
        color: '#211545',
        fontSize: 30,
        fontFamily: 'Manrope_800ExtraBold',
        textAlign: 'center',
    },
    line: {
        height: 1,
        backgroundColor: '#211545',
        marginVertical: 16,
    },
    subtitle: {
        color: '#211545',
        fontSize: 22,
        fontFamily: 'Manrope_700Bold',
        marginBottom: 6,
    },

    card: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginVertical: 10,          // au lieu de margin: 20, moins d'espace perdu
    },

    phaseCard: {
        width: '48%',                // 2 cartes par ligne
        flexDirection: 'row',        // image à gauche, nom à droite → carte moins haute
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderRadius: 10,
        borderColor: '#211545',
    },

    image: {
        width: 40,
        height: 40,
        borderRadius: 20,            // la moitié de 40 → rond
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#211545',
    },

    name: {
        flexShrink: 1,               // le nom passe à la ligne au lieu de déborder
        fontFamily: 'Manrope_400Regular',
        fontSize: 12,
        color: '#211545',
    },

    detailContainer: {
        flex: 1,                     // prend toute la place restante sous la grille
    },

    detailName: {
        fontFamily: 'Manrope_700Bold',
        fontSize: 16,
        color: '#211545',
        marginBottom: 6,
    },

    description: {
        fontFamily: 'Manrope_400Regular',
        fontSize: 14,
        lineHeight: 17,
        color: '#211545',
        marginBottom: 8,
    },

    row: {
        flexDirection: 'row',        // label et valeur côte à côte
        justifyContent: 'space-between',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderColor: '#d0c6e3',
    },

    label: {
        fontFamily: 'Manrope_700Bold',
        fontSize: 12,
    },

    value: {
        flexShrink: 1,               // une valeur longue passe à la ligne
        textAlign: 'right',
        fontFamily: 'Manrope_400Regular',
        fontSize: 12,
    },
})