import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { ThemeProvider } from "./ui-kit/src";
import { useFonts, Manrope_400Regular, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';


import HomeScreen from './screens/HomeScreen';
import ExplorerScreen from './screens/ExplorerScreen';
import CompteScreen from './screens/CompteScreen';
import CarteScreen from './screens/CarteScreen';
import LuneScreen from './screens/LuneScreen';
import PlanetsScreen from './screens/PlanetsScreen';
import ConstellationsScreen from './screens/ConstellationsScreen';

import { FontAwesome6 } from '@expo/vector-icons';

import {RootStackParamList} from './types'



export default function App(): JSX.Element {

  const Stack = createNativeStackNavigator<RootStackParamList>();
  const Tab = createBottomTabNavigator();

   const [fontsLoaded] = useFonts({ Manrope_400Regular, Manrope_700Bold });


  const TabNavigator = () => {
    return (
      <Tab.Navigator screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName = 'image';

          if (route.name === 'Explorer') {
            iconName = 'space-awesome';
          } else if (route.name === 'Carte') {
            iconName = 'wpexplorer';
          } else if (route.name === 'Compte') {
            iconName = 'user-astronaut';
          }

          return <FontAwesome6 name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#B46EA6',
        tabBarInactiveTintColor: '#b2b2b2',
        headerShown: false,
      })}>
        <Tab.Screen name="Explorer" component={ExplorerScreen} />
        <Tab.Screen name="Carte" component={CarteScreen} />
        <Tab.Screen name="Compte" component={CompteScreen} />
      </Tab.Navigator>
    );
  }
  return (
    <NavigationContainer>
      <ThemeProvider>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="TabNavigator" component={TabNavigator} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Lune" component={LuneScreen} />
          <Stack.Screen name="Planets" component={PlanetsScreen} />
          <Stack.Screen name="Constellations" component={ConstellationsScreen} />
        </Stack.Navigator>
      </ThemeProvider>
    </NavigationContainer>

  );
}
