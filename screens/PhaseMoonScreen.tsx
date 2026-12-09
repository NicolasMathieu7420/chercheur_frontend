import React, { JSX } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet} from 'react-native';

export default function PhaseMoonScreen(): JSX.Element {

   return (
       <SafeAreaView style={styles.container}>
            <View ></View>
            </SafeAreaView>
   )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
         backgroundColor: '#e1daee'
    },
})