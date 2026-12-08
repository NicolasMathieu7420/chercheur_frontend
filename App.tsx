import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import React, { JSX } from "react";
import {
  useFonts,
  Manrope_400Regular,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";

import { ThemeProvider, palette } from "./ui-kit/src";
import HomeScreen from "./screens/HomeScreen";
import SignUpScreen from "./screens/SignUpScreen";
import SignInScreen from "./screens/SignInScreen";
import ExplorerScreen from "./screens/ExplorerScreen";
import CompteScreen from "./screens/CompteScreen";
import CarteScreen from "./screens/CarteScreen";
import ConstellationsScreen from "./screens/ConstellationsScreen";
import LuneScreen from "./screens/LuneScreen";
import PlanetsScreen from "./screens/PlanetsScreen";
import DetailPlanetScreen from "./screens/DetailPlanetScreen";
import CalibrationScreen from "./screens/CalibrationScreen";

import { RootStackParamList } from "./types";

import { FontAwesome6 } from "@expo/vector-icons";

import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import user from "./reducers/user";

const store = configureStore({
  reducer: { user },
});

// Navigateurs créés une seule fois, en dehors de App : s'ils étaient définis dans App,
// chaque re-render (ex. chargement des polices) recréerait les écrans et perdrait la navigation.
const Stack = createNativeStackNavigator();
const ExploreStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Pile de l'onglet "Explorer" : Explorer -> Lune / Planets / Constellations -> Detail
function ExplorerStack(): JSX.Element {
  return (
    <ExploreStack.Navigator screenOptions={{ headerShown: false }}>
      <ExploreStack.Screen name="Explorer" component={ExplorerScreen} />
      <ExploreStack.Screen name="Planets" component={PlanetsScreen} />
      <ExploreStack.Screen
        name="Constellations"
        component={ConstellationsScreen}
      />
      <ExploreStack.Screen name="Lune" component={LuneScreen} />
      <ExploreStack.Screen name="Detail" component={DetailPlanetScreen} />
    </ExploreStack.Navigator>
  );
}

function TabNavigator(): JSX.Element {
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
      <Tab.Screen
        name="Carte"
        component={CarteScreen}
        options={{ tabBarLabel: "Carte du ciel" }}
      />
      <Tab.Screen name="Compte" component={CompteScreen} />
    </Tab.Navigator>
  );
}

export default function App(): JSX.Element {
  const [fontsLoaded] = useFonts({ Manrope_400Regular, Manrope_700Bold });

  return (
    <Provider store={store}>
      <NavigationContainer>
        <ThemeProvider>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="TabNavigator" component={TabNavigator} />
            <Stack.Screen name="Calibration" component={CalibrationScreen} />
          </Stack.Navigator>
        </ThemeProvider>
      </NavigationContainer>
    </Provider>
  );
}
