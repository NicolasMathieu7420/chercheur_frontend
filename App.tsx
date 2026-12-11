import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import React, { JSX } from "react";

import { ThemeProvider } from "./ui-kit/src";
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
import PhaseMoonScreen from "./screens/PhaseMoonScreen";
import QuizScreen from "./screens/QuizScreen";
import AtterrisageScreen from './screens/AtterrisageScreen';
import Top10StarsScreen from './screens/Top10Stars';
import ResultQuizScreen from './screens/ResultQuizScreen';
import BackgroundResultsScreen from './screens/BackgroundResultsScreen';


import { FontAwesome6 } from "@expo/vector-icons";

import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import user from "./reducers/user";
import target from "./reducers/target";
import moon from "./reducers/moon";
import quiz from "./reducers/quiz";

const store = configureStore({
  reducer: { user, target, moon, quiz },
});

// Navigateurs créés une seule fois, en dehors de App : s'ils étaient définis dans App,
// chaque re-render (ex. chargement des polices) recréerait les écrans et perdrait la navigation.
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

export default function App(): JSX.Element {
  const ExplorerStack = () => {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        
         <Stack.Screen name="ExplorerScreen" component={ExplorerScreen} />
        <Stack.Screen name="Planets" component={PlanetsScreen} />
        <Stack.Screen name="Constellations" component={ConstellationsScreen} />
        <Stack.Screen name="Lune" component={LuneScreen} />
        <Stack.Screen name="Detail" component={DetailPlanetScreen} />
        <Stack.Screen name="Phase" component={PhaseMoonScreen} />
        <Stack.Screen name="Quiz" component={QuizScreen} />
        <Stack.Screen name="Atterrissage" component={AtterrisageScreen}/>
        <Stack.Screen name="Top10Stars" component={Top10StarsScreen}/>
        <Stack.Screen name="ResultQuiz" component={ResultQuizScreen}/>
       <Stack.Screen name="BackgroundResults" component={BackgroundResultsScreen}/>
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
            } else if (route.name === "Espace") {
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
        <Tab.Screen name="Espace" component={CompteScreen} />
      </Tab.Navigator>
    );
  };

  return (
    <Provider store={store}>
      <NavigationContainer>
        <ThemeProvider>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="TabNavigator" component={TabNavigator} />
            <Stack.Screen name="Carte" component={CarteScreen} />
            <Stack.Screen name="Calibration" component={CalibrationScreen} />
             <Stack.Screen name="ResultQuiz" component={ResultQuizScreen}/>
          </Stack.Navigator>
        </ThemeProvider>
      </NavigationContainer>
    </Provider>
  );
}
