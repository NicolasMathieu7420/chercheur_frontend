import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import {
  ThemeProvider, useTheme, useThemeMode, useUIKitFonts, 
  Button, Input, Textarea, Select, Card, PressableCard, PressableCardRow, ColorPalette, BLUE_SHADES, YELLOW_SHADES
} from './ui-kit';

export default function App() {
  const t = useTheme();
  const { scheme, toggle } = useThemeMode();

  return (
    <View style={styles.container}>
      <Text>Open up App.tsx to start working on your app!</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
