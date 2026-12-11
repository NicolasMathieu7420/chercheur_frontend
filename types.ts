import type { NavigatorScreenParams } from "@react-navigation/native";

export type TabParamList = {
  Explorer: undefined;
  Carte: undefined;
  Espace: undefined;
};

export type RootStackParamList = {
  Home: undefined;
  SignUp: undefined;
  SignIn: undefined;
  TabNavigator: undefined;
  Lune: undefined;
  Planets: undefined;
  Constellations: undefined;
  Detail: { planet: any };
  Explorer: undefined;
  Carte: undefined;
  Calibration: undefined;
  Phase: {moon: any};
  Atterrissage: undefined;
  Top10Stars: undefined;
  Quiz: undefined;
  BackgroundResults: undefined;
  ResultQuiz: {resultId: string };
};
