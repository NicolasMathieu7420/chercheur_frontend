import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import React, { JSX } from "react";

import { ThemeProvider, palette } from "./ui-kit/src";
import { useFonts, Manrope_400Regular, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';

import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import user from './reducers/user';

import HomeScreen from './screens/HomeScreen';
import ExplorerScreen from './screens/ExplorerScreen';
import CompteScreen from './screens/CompteScreen';
import CarteScreen from './screens/CarteScreen';
import LuneScreen from './screens/LuneScreen';
import PlanetsScreen from './screens/PlanetsScreen';
import ConstellationsScreen from './screens/ConstellationsScreen';
import SignUpScreen from './screens/SignUpScreen';
import DetailPlanetScreen from './screens/DetailPlanetScreen';
import { FontAwesome6 } from '@expo/vector-icons';

import { RootStackParamList } from './types'


const store = configureStore({
  reducer: { user },
});

export default function App(): JSX.Element {

  const Stack = createNativeStackNavigator<RootStackParamList>();
  const Tab = createBottomTabNavigator();

  const [fontsLoaded] = useFonts({ Manrope_400Regular, Manrope_700Bold, Manrope_800ExtraBold });

  const ExplorerStack = () => {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Explorer" component={ExplorerScreen} />
        <Stack.Screen name="Planets" component={PlanetsScreen} />
        <Stack.Screen name="Constellations" component={ConstellationsScreen} />
        <Stack.Screen name="Lune" component={LuneScreen} />
        <Stack.Screen name="Detail" component={DetailPlanetScreen} />
      </Stack.Navigator>
    );
  };


  const TabNavigator = () => {
    return (
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName = "image";

            if (route.name === "Explorer") {
              iconName = "space-awesome";
            } else if (route.name === "Carte") {
              iconName = "wpexplorer";
            } else if (route.name === "Compte") {
              iconName = "user-astronaut";
            }

            return (
              <FontAwesome6 name={iconName as any} size={size} color={color} />
            );
          },
          tabBarActiveTintColor: "#B46EA6",
          tabBarInactiveTintColor: "#b2b2b2",
          headerShown: false,
        })}
      >
        <Tab.Screen name="Explorer" component={ExplorerStack} />
        <Tab.Screen name="Carte" component={CarteScreen}  options={{ tabBarLabel: 'Carte du ciel' }}/>
        <Tab.Screen name="Compte" component={CompteScreen} />
      </Tab.Navigator>
    );
  };
  return (
    <Provider store={store}>
      <NavigationContainer
        theme={{
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: palette.light.bg,
          },
        }}
      >
        <ThemeProvider>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="TabNavigator" component={TabNavigator} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </Stack.Navigator>
        </ThemeProvider>
      </NavigationContainer>
    </Provider>
  );
}
