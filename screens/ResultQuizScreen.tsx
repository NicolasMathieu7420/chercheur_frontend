import React, { JSX, useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import StarryBackground from "../components/StarryBackground";
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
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
  category: string;
};

const CATEGORY_NAME: { [id: string]: string } = {
  "Planets": "Planètes",
  "Constellation": "Constellations",
  "Moon": "Lune",
  
};

export default function ResultQuizScreen(): JSX.Element {

 const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
 const route = useRoute<RouteProp<RootStackParamList, 'ResultQuiz'>>();
 const { resultId } = route.params

const user = useSelector((state: { user: UserState }) => state.user.value.username);
const [score, setScore] = useState<number | null>(null);
const [total, setTotal] = useState<number>(0);
const [questions, setQuestions] = useState<Question[]> ([]);
const [category, setCategory] = useState<string> ('');

useEffect(() => {
  fetch(`${process.env.EXPO_PUBLIC_API_URL}/results/detail/${resultId}`)
    .then((response) => response.json())
    .then((data) => {
        console.log(data)
      if (data.result) {
      setScore(data.score);
      setTotal(data.total);
      setQuestions(data.questions)
      setCategory(data.category)
      }
    });
}, []);

const questionList = questions.map((q,i) => {

   const isCorrect = q.userAnswer?._id === q.goodAnswer._id;

   return (
  <View key={i} style={styles.questionBlock}>
    <Text style={styles.intitulate}>{q.intitulate}</Text>               
    { isCorrect ? ( 
        <Text style={styles.explication}> {q.goodAnswer.label}</Text> ) : (
            <>
            <Text style={styles.explication}> Ta réponse : {q.userAnswer?.label ?? 'aucune'}</Text>
          <Text style={styles.explication}> Bonne réponse : {q.goodAnswer.label}</Text>
            </>
        )  }
  </View> 
  )
  
})


console.log(questions)
    return (
        <SafeAreaView style={styles.container}>
            <StarryBackground />
            <ScrollView>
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
                loading={score === null}   
            />

            <Text style={styles.subtitle}> {CATEGORY_NAME[category] ?? category}</Text>

            <View style={styles.questionsList}>
                {questionList}
            </View>
            <View>
                <TouchableOpacity  
                style={[styles.card, styles.gradientCard]}
                onPress={() => navigation.navigate("BackgroundResults")}>
              <Text>Historique Résultat</Text>
            </TouchableOpacity>

              <TouchableOpacity  style={[styles.card, styles.gradientCard]}
              onPress={() => navigation.navigate("Quiz")}>
              <Text>Rejouer un quiz</Text>
            </TouchableOpacity>

            </View>
            </ScrollView>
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

   subtitle: {
        color: '#e1daee',
        fontSize: 26,
        fontFamily: "Manrope_400Regular",
        textAlign: 'center',
        marginBottom: 20,            // espace entre "Planètes" et les questions
    },

    questionsList: {
        marginBottom: 24,            // espace entre les questions et les boutons
    },

    questionBlock: {
        borderBottomWidth: 1,        // trait sous chaque question
        borderColor: '#e1daee',      // même couleur claire que le texte
        paddingVertical: 12,         // espace au-dessus et en dessous du texte, à l'intérieur du trait
    },


     card: {
    backgroundColor: "#211545",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e1daee",
    padding: 16,
    marginBottom: 16,
  },
  gradientCard: {
    width: "100%",
    borderRadius: 14,
    borderColor: "#A187D7",
    backgroundColor: "#392366",
    overflow: "hidden",
  },

   intitulate: {
        color: '#e1daee',
        fontSize: 14,
        fontFamily: "Manrope_400Regular",
        textAlign: 'left',
    },

  explication: {
        color: '#e1daee',
        fontSize: 12,
        fontFamily: "Manrope_400Regular",
        textAlign: 'left',
        gap: 2,
    },
});