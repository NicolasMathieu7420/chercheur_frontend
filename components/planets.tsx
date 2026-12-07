import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


function Planets(props) {

     return (
        <View>
            <Image/>
            <Text>Nom</Text>
            <Text>paragraphe</Text>
            <Text></Text>
            <TouchableOpacity onPress={() => navigation.navigate('Planets')}><Text>Retour aux planètes</Text></TouchableOpacity>
        </View>
          );
}

export default Planets;