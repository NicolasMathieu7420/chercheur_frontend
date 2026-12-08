import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DetailPlanetScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#e1daee' }}>
    <View>
      <Text>Constellation</Text>
    </View>
    </SafeAreaView>
  );
}