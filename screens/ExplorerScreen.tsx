import React, { JSX } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ExplorerScreen(): JSX.Element {
  return (
    <View style={styles.container}>
      <View>
      <Text>Que veux-tu explorer ?</Text>
      <View>
        <View>
        <TouchableOpacity>
          <Text>La Lune</Text>
          <Text>La Lune</Text>
          </TouchableOpacity>
        </View>
        <View>
        <TouchableOpacity>
          <Text></Text>
          <Text></Text>
          </TouchableOpacity>
        </View>
        <View>
        <TouchableOpacity><Text></Text></TouchableOpacity>
        </View>
      </View>
      <View>
        <TouchableOpacity><Text></Text></TouchableOpacity>
      </View>
      </View>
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
    color : '#211545'
  },

});
