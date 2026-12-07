import { StatusBar } from "expo-status-bar";
import { ThemeProvider } from "./ui-kit/src";
import HomeScreen from "./screens/HomeScreen";

export default function App() {
  return (
    <ThemeProvider>
      <HomeScreen />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
