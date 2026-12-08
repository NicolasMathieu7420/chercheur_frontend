import React, { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, useTheme } from '../ui-kit/src';
import constellations from '../data/Constellations.json';
import constellationImages from '../data/constellationImages';

type Constellation = (typeof constellations)[number];

export default function ConstellationsScreen() {
  const theme = useTheme();
  // By default, the first constellation of the list is displayed
  const [selected, setSelected] = useState<Constellation>(constellations[0]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      {/* Picture of the selected constellation */}
      <Image
        source={constellationImages[selected.image]}
        style={styles.picture}
        resizeMode="cover"
      />

      {/* Name and description */}
      <View style={styles.infos}>
        <Text variant="h3">
          {selected.frenchName} ({selected.latinName})
        </Text>
        <Text variant="bodySm" color="textMuted">
          {selected.numberOfStars} étoiles
        </Text>
        <Text>{selected.Description}</Text>
      </View>

      {/* Scrollable list of constellations */}
      <View style={[styles.listBox, { borderColor: theme.colors.text }]}>
        <FlatList
          data={constellations}
          keyExtractor={(item) => String(item.number)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isSelected = item.number === selected.number;
            return (
              <Pressable
                onPress={() => setSelected(item)}
                style={({ pressed }) => [
                  styles.item,
                  {
                    backgroundColor:
                      pressed || isSelected ? theme.colors.pressed : theme.colors.primary,
                  },
                ]}
              >
                <Text style={styles.itemText}>{item.frenchName}</Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Quiz button */}
      <Pressable style={styles.quizButton}>
        <Text style={styles.quizText}>Quiz</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  picture: {
    width: '100%',
    height: 180,
  },
  infos: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  listBox: {
    flex: 1,
    borderWidth: 2,
    marginHorizontal: 8,
  },
  list: {
    padding: 8,
    gap: 12,
  },
  item: {
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  itemText: {
    color: '#ffffff',
  },
  quizButton: {
    alignSelf: 'center',
    width: '50%',
    height: 40,
    marginVertical: 12,
    borderRadius: 4,
    backgroundColor: '#0E5A4F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizText: {
    color: '#ffffff',
  },
});
