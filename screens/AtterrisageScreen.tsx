import React, { JSX, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, Image, ScrollView } from 'react-native';

export default function AtterrisageScreen(): JSX.Element {

    return (
           <SafeAreaView style={styles.container}>
            <View></View>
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