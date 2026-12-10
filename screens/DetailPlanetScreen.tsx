import {TouchableOpacity, StyleSheet,View} from 'react-native';
import React, { JSX } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import Planets from '../components/Planets';
import { FontAwesome6 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import StarryBackground from "../components/StarryBackground";

export default function DetailPlanetScreen(): JSX.Element {

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()
    const route = useRoute<RouteProp<RootStackParamList, 'Detail'>>();
    const { planet } = route.params


    //console.log(planet)
    return (
        <SafeAreaView style={styles.container}>
            <StarryBackground />
            <View style={styles.retourButton}>
            <TouchableOpacity onPress={() => navigation.goBack()} >
                <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
            </TouchableOpacity>
            </View>
            <View style={styles.planetText}><Planets name={planet.name} nasaId={planet.nasaId} type={planet.type} 
            satelliteNumbers={planet.satelliteNumber} ring={planet.ring} 
            atmosphere={planet.atmosphere} distanceSun={planet.distanceSun} 
            unit={planet.unit} title={planet.title}
            description={planet.description} detail /></View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
       
         backgroundColor: '#e1daee'
    },
    retourButton: {
 paddingHorizontal: 20,
        paddingTop: 20,
    },
    planetText: {
        flex: 1,
    }
})