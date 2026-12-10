import React, { JSX, useEffect, useMemo, useState } from 'react';
import { StyleSheet, TouchableOpacity, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { FontAwesome6 } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { top10Visible } from '../components/Top10Stars';
import { LABELS, type BodyName } from '../components/skyBodies';
import { setTarget } from '../reducers/target';
import { Text, useTheme } from '../ui-kit/src';
import * as Location from 'expo-location';
import StarryBackground from "../components/StarryBackground";

// Nom français pour la Lune et les planètes ; les étoiles gardent leur nom
const getLabel = (name: string): string => LABELS[name as BodyName] ?? name;

export default function Top10StarsScreen() : JSX.Element {

    const theme = useTheme();
    const dispatch = useDispatch();
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const [currentPosition, setCurrentPosition] = useState<Location.LocationObjectCoords | null>(null);

    useEffect(() => {
        let subscription: Location.LocationSubscription | null = null;
        let isMounted = true; // passe à false quand on quitte l'écran

        (async () => {
            const result = await Location.requestForegroundPermissionsAsync();
            const status = result?.status;

            let coordonneesParis = {
                accuracy: null,
                altitude: 35,
                altitudeAccuracy: null,
                heading: 0,
                latitude: 48.8566,
                longitude: 2.3522,
                speed: 0,
            }
            if (status === 'granted') {
                subscription = await Location.watchPositionAsync({ distanceInterval: 10 },
                    (location) => {
                        // console.log(location.coords)
                        setCurrentPosition(location.coords);
                    });

                // Si on a quitté l'écran pendant le démarrage du suivi, on l'arrête tout de suite
                if (!isMounted) {
                    subscription.remove();
                }
            } else {
                setCurrentPosition(coordonneesParis)
            }
        })();
        // Nettoyage : appelé automatiquement quand on quitte l'écran
        return () => {
            isMounted = false;
            subscription?.remove();
        };
    }, []);

    // Les 10 objets les plus brillants, recalculés quand la position change
    const top10 = useMemo(() => {
        if (!currentPosition) return [];
        const { latitude, longitude, altitude } = currentPosition;
        return top10Visible(latitude, longitude, altitude ?? 0);
    }, [currentPosition]);

    // Choisit l'objet comme cible puis ouvre la carte du ciel
    const handlePress = (name: string) => {
        dispatch(setTarget(getLabel(name)));
        navigation.navigate('Carte');
    };

    return (
        <SafeAreaView style={styles.container}>
            <StarryBackground />
            <TouchableOpacity onPress={() => navigation.goBack()} >
                <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
            </TouchableOpacity>
            <Text variant="h3" style={styles.itemText}>
                Voici les 10 objets les plus visibles en ce moment dans le Ciel.
                Cliquez sur un objet pour ouvrir la carte du ciel pour le retrouver !
            </Text>
            {/* Liste des 10 objets les plus visibles */}
            <FlatList
                data={top10}
                keyExtractor={(item) => item.name}
                style={styles.listBox}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.itemText}>Recherche de votre position…</Text>}
                renderItem={({ item, index }) => (
                    <Pressable
                        onPress={() => handlePress(item.name)}
                        style={({ pressed }) => [
                            styles.item,
                            { backgroundColor: pressed ? theme.colors.pressed : theme.colors.primary },
                        ]}
                    >
                        <Text style={styles.itemText}>{index + 1}. {getLabel(item.name)}</Text>
                        <Text variant="bodySm" style={styles.itemText}>Hauteur : {Math.round(item.alt)}°</Text>
                    </Pressable>
                )}
            />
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
    itemText: {
        color: '#e1daee',
    },
    listBox: {
        flex: 1,
        marginHorizontal: 8,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 40,
        borderRadius: 10,
        paddingHorizontal: 16,
    },
    list: {
        padding: 8,
        gap: 12,
    },
})
