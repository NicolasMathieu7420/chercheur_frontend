import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import React, { JSX } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

import { ThemeProvider, palette } from "./ui-kit/src";
import HomeScreen from "./screens/HomeScreen";
import SignUpScreen from "./screens/SignUpScreen";
import BienvenueScreen from "./screens/BienvenueScreen";
import ExplorerScreen from "./screens/ExplorerScreen";
import CompteScreen from "./screens/CompteScreen";
import CarteScreen from "./screens/CarteScreen";

<<<<<<< HEAD
import { FontAwesome6 } from "@expo/vector-icons";
=======
import BienvenueScreen from './screens/BienvenueScreen';
import ExplorerScreen from './screens/ExplorerScreen';
import CompteScreen from './screens/CompteScreen';
import CarteScreen from './screens/CarteScreen';

import { FontAwesome6 } from '@expo/vector-icons';

import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import user from './reducers/user';

const store = configureStore({
 reducer: {user},
});
>>>>>>> 3d8607e028b33a65760fd5213148fb8582ed636f

export default function App(): JSX.Element {
  const Stack = createNativeStackNavigator();
  const Tab = createBottomTabNavigator();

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
        <Tab.Screen name="Explorer" component={ExplorerScreen} />
        <Tab.Screen name="Carte" component={CarteScreen} />
        <Tab.Screen name="Compte" component={CompteScreen} />
      </Tab.Navigator>
    );
  };
  return (
<<<<<<< HEAD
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
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen name="TabNavigator" component={TabNavigator} />
        </Stack.Navigator>
      </ThemeProvider>
    </NavigationContainer>
=======
    <Provider store={store}>
      <NavigationContainer>
        <ThemeProvider>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="TabNavigator" component={TabNavigator} />
          <Stack.Screen name="Bienvenue" component={BienvenueScreen} />
        </Stack.Navigator>
        </ThemeProvider>
      </NavigationContainer>
    </Provider>

>>>>>>> 3d8607e028b33a65760fd5213148fb8582ed636f
  );
}
