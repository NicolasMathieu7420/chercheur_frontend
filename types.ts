import type { NavigatorScreenParams } from "@react-navigation/native";

export type TabParamList = {
  Explorer: undefined;
  Carte: undefined;
  Compte: undefined;
};

// Réponse de l'API freeastroapi /moon/phase (seuls les champs utilisés sont typés)
export type MoonData = {
  phase: { name: string; illumination: number };
  distance_km: number;
  moon_visual: { svg: string };
  next_phases: {
    new_moon: string;
    first_quarter: string;
    full_moon: string;
    last_quarter: string;
  };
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
  Atterrisage: undefined;
};
