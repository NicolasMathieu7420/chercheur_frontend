import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { ThemeProvider } from "./ui-kit/src";
import HomeScreen from "./screens/HomeScreen";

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

export default function App(): JSX.Element {

  const Stack = createNativeStackNavigator();
  const Tab = createBottomTabNavigator();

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

  );
}
