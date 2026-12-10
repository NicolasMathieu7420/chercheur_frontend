import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text, useTheme } from '../ui-kit/src';

type Result = {
  date: string;
  score: number;
  total: number;
};

// "2026-12-07 12:00:00" -> "07/12/2026"
function formatDate(date: string): string {
  const [day] = date.split(' ');
  const [year, month, dayOfMonth] = day.split('-');
  return `${dayOfMonth}/${month}/${year}`;
}

export default function AccountScreen() {
  const t = useTheme();
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/quiz/results/:userID`);
        const data = await response.json();
        if (data.result) {
          // Accept a single result or a list of results
          setResults(Array.isArray(data.data) ? data.data : [data.data]);
        }
      } catch (error) {
        console.error('get results failed', error);
      }
    })();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: t.colors.bg }]}>
      <FlatList
        data={results}
        keyExtractor={(item, index) => `${item.date}-${index}`}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[
              styles.item,
              {
                backgroundColor: t.colors.surface,
                borderColor: t.colors.border,
                borderRadius: t.radius.sm,
              },
            ]}
          >
            <Text align="center">
              {formatDate(item.date)} — {item.score}/{item.total}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text color="textMuted" align="center">
            Aucun résultat
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
    gap: 8,
  },
  item: {
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
});
