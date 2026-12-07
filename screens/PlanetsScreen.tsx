import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Planets from '../components/planets';

export default function PlanetsScreen() {

    
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Les Planètes</Text>
      <View style={styles.line} />
      <Planets name={"Mercure"} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    color: '845AD6',
    fontSize: 30,
    fontFamily: 'Manrope_800ExtraBold',
    textAlign: 'center',
  },
  line: {
    height: 1,
    backgroundColor: '#211545',
    marginVertical: 16,
  },
})