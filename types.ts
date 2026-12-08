import type { NavigatorScreenParams } from "@react-navigation/native";

export type TabParamList = {
  Explorer: undefined;
  Carte: undefined;
  Compte: undefined;
};

export type RootStackParamList = {
  Home: undefined;
  SignUp: undefined;
  SignIn: undefined;
  TabNavigator: NavigatorScreenParams<TabParamList> | undefined;
  Lune: undefined;
  Planets: undefined;
  Constellations: undefined;
  Detail: { planet: any };
  Explorer: undefined;
  Carte: undefined;
  Calibration: undefined;
};
