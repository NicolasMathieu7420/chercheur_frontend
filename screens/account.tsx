import React from "react";
import { useEffect, useState } from 'react'
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function GalleryScreen() {

useEffect(() => {
		(async () => {
			try {
			const response = await fetch("http://192.168.1.11:3000/quiz/results/:userID");
			const data = await response.json();
			if (data.result) {
                console.log(data)
			}
		} catch (error) {
			console.error("upload failed", error);
		} 
		})();
	}, []);
   

  return (
    <View style={styles.container}>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  
});
