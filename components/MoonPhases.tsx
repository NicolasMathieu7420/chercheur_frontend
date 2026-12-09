import React, { JSX } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MoonPhase(): JSX.Element {

   return (
       <SafeAreaView style={styles.container}>
            <View ></View>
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
})