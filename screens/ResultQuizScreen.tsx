import React, { JSX, useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import StarryBackground from "../components/StarryBackground";
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import AnimatedOrbit from "../components/AnimatedOrbit";
import { useSelector } from 'react-redux';
import { UserState } from '../reducers/user';


type Answer = {
    _id: string;
  label: string;
  explanation: string;
};

type Question = {
  _id: string;
  intitulate: string;
  goodAnswer: Answer;
  userAnswer?: Answer;   
};

export default function ResultQuizScreen(): JSX.Element {

const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

const user = useSelector((state: { user: UserState }) => state.user.value.username);
const [score, setScore] = useState<number | null>(null);
const [total, setTotal] = useState<number>(0);
const [question, setQuestion] = useState<Question[]> ([]);

useEffect(() => {
  fetch(`${process.env.EXPO_PUBLIC_API_URL}/results/detail/6b1ab1161456af3777a1786b`)
    .then((response) => response.json())
    .then((data) => {
       // console.log(data)
      if (data.result) {
      setScore(data.score);
      setTotal(data.total);
      setQuestion(data.questions)
      }
    });
}, []);

const questionList = question.map((q,i) => {
    console.log(q) 

   const isCorrect = q.userAnswer?._id === q.goodAnswer._id;
   return (
  <View key={i}>
    <Text>{q.intitulate}</Text>               
    { isCorrect ? ( 
        <Text>✅ {q.goodAnswer.label}</Text> ) : (
            <>
            <Text>❌ Ta réponse : {q.userAnswer?.label ?? 'aucune'}</Text>
          <Text>✅ Bonne réponse : {q.goodAnswer.label}</Text>
            </>
        )  }
  </View> 
  )
  
})



    return (
        <SafeAreaView style={styles.container}>
            <StarryBackground />
            <TouchableOpacity

                onPress={() => navigation.goBack()} >
                <FontAwesome6 name='circle-arrow-left' color='#B46EA6' size={28} />
            </TouchableOpacity>
            <View >
                <Text style={styles.title}>Résultat du quiz</Text>
                <View style={styles.line} />
            </View>
            <View>
                <Text style={styles.title}>Bravo {user} !</Text>
            </View>

            <AnimatedOrbit
                label={`${score} / ${total}`}
                size={240}
                fontSize={20}
                loading={score ===0}   
            />
            <Text>{questionList}</Text> 
            <View>
                <TouchableOpacity>
              <Text>Résultat enregistré</Text>
            </TouchableOpacity>

              <TouchableOpacity>
              <Text>Rejouer le quiz</Text>
            </TouchableOpacity>

               <TouchableOpacity>
              <Text>Explorer un autre thème</Text>
            </TouchableOpacity>
            </View>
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

    title: {
        color: '#e1daee',
        fontSize: 30,
        fontFamily: 'Manrope_800ExtraBold',
        textAlign: 'center',
    },
    line: {
        height: 1,
        backgroundColor: '#211545',
        marginVertical: 16,
    },
});