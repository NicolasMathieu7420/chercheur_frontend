import React, { JSX, useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import StarryBackground from "../components/StarryBackground";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types";
import AnimatedOrbit from "../components/AnimatedOrbit";
import { CardBackground } from "../components/LunarActionCards";
import { useSelector, useDispatch } from "react-redux";
import { UserState } from "../reducers/user";
import { setQuiz } from "../reducers/quiz";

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
  Planets: "Planètes",
  Constellation: "Constellations",
  Moon: "Lune",
};

export default function ResultQuizScreen(): JSX.Element {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "ResultQuiz">>();
  const { resultId } = route.params;

  const user = useSelector(
    (state: { user: UserState }) => state.user.value.username,
  );
  const [score, setScore] = useState<number | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [category, setCategory] = useState<string>("");
  const dispatch = useDispatch();

  function handleReplay() {
    if (category === "Moon") {
      dispatch(setQuiz("moon"));
    } else if (category === "Planets") {
      dispatch(setQuiz("planets"));
    } else if (category === "Constellation") {
      dispatch(setQuiz("constellations"));
    } else {
      return;
    }

    navigation.replace("Quiz");
  }

  useEffect(() => {
    fetch(`${process.env.EXPO_PUBLIC_API_URL}/results/detail/${resultId}`)
      .then((response) => response.json())
      .then((data) => {
        console.log(data);
        if (data.result) {
          setScore(data.score);
          setTotal(data.total);
          setQuestions(data.questions);
          setCategory(data.category);
        }
      });
  }, [resultId]);

  const questionList = questions.map((q, i) => {
    const isCorrect = q.userAnswer?._id === q.goodAnswer._id;

    return (
      <View key={i} style={styles.questionBlock}>
        <View style={styles.questionCard}>
          <CardBackground />

          <Text style={styles.intitulate}>{q.intitulate}</Text>
          {!isCorrect && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginTop: 4,
              }}
            >
              <FontAwesome6 name="xmark" size={12} color="#FFAAAA" />

              <Text style={[styles.explication, { flex: 1 }]}>
                Ta réponse : {q.userAnswer?.label ?? "aucune"}
              </Text>
            </View>
          )}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: 4,
            }}
          >
            <FontAwesome6 name="check" size={12} color="#B5F5BC" />

            <Text style={[styles.explication, { flex: 1 }]}>
              Bonne réponse : {q.goodAnswer.label}
            </Text>
          </View>
        </View>
      </View>
    );
  });

  console.log(questions);
  return (
    <SafeAreaView style={styles.container}>
      <StarryBackground />
      <ScrollView>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome6 name="circle-arrow-left" color="#B46EA6" size={28} />
        </TouchableOpacity>

        <View>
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

        <Text style={styles.subtitle}>
          {" "}
          {CATEGORY_NAME[category] ?? category}
        </Text>

        <View style={styles.questionsList}>{questionList}</View>
        <View>
          <TouchableOpacity
            style={[styles.card, styles.gradientCard]}
            onPress={() => navigation.navigate("BackgroundResults")}
          >
            <CardBackground />

            <Text style={styles.buttonText}>Historique des résultats</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, styles.gradientCard]}
            onPress={handleReplay}
          >
            <CardBackground />

            <Text style={styles.buttonText}>Rejouer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    backgroundColor: "#e1daee",
  },

  title: {
    color: "#e1daee",
    fontSize: 30,
    fontFamily: "Manrope_800ExtraBold",
    textAlign: "center",
  },
  line: {
    height: 1,
    backgroundColor: "#211545",
    marginVertical: 16,
  },

  subtitle: {
    color: "#e1daee",
    fontSize: 26,
    fontFamily: "Manrope_400Regular",
    textAlign: "center",
    marginBottom: 20, // espace entre "Planètes" et les questions
  },

  questionsList: {
    marginBottom: 24, // espace entre les questions et les boutons
  },

  questionBlock: {
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: "#392366",
    shadowColor: "#C4B5FD",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 5,
  },

  questionCard: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#DDD0FF",
    backgroundColor: "#392366",
    padding: 10,
    overflow: "hidden",
  },

  card: {
    backgroundColor: "#4D3B86",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#C89AF4",
    paddingVertical: 18,
    paddingHorizontal: 18,
    marginBottom: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  gradientCard: {
    width: "100%",
    overflow: "hidden",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: "Manrope_800ExtraBold",
    textAlign: "center",
  },

  intitulate: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "Manrope_800ExtraBold",
  },

  explication: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: "Manrope_400Regular",
  },
});
