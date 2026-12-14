import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { FontAwesome6 } from "@expo/vector-icons";
import { UserState } from "../reducers/user";
import { QuizState } from "../reducers/quiz";
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

import {
  Image,
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Text, useTheme } from "../ui-kit/src";
import { StarryThemeProvider } from "../ui-kit/src/theme/ThemeProvider";

import StarryBackground from "../components/StarryBackground";
import AnimatedOrbit from "../components/AnimatedOrbit";
import ImageFrame from "../components/ImageFrame";
import constellationImages from "../data/constellationImages";

type QuizAnswer = {
  _id: string;
  label: string;
  isGoodAnswer: boolean;
  explanation: string;
};

type QuizQuestion = {
  _id: string;
  number: number;
  category: string;
  intitulate: string;
  image: string | null;
  answers: QuizAnswer[];
};

type QuizData = {
  resultId: string;
  questions: QuizQuestion[];
};

const QUIZ_TITLES: Record<string, string> = {
  moon: "Quiz sur la Lune",
  planets: "Quiz sur les planètes",
  constellations: "Quiz sur les constellations",
};

export default function QuizScreen() {
  const quizName = useSelector(
    (state: { quiz: QuizState }) => state.quiz.value.quiz,
  );

  // La key réinitialise le quiz (réponses, questions) quand on change de thème
  return (
    <StarryThemeProvider>
      <QuizContent key={quizName} quizName={quizName} />
    </StarryThemeProvider>
  );
}

function QuizContent({ quizName }: { quizName: string | null }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const theme = useTheme();
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [validatedAnswers, setValidatedAnswers] = useState<
    {
      questionId: string;
      proposalId: string;
      isGoodAnswer: boolean;
    }[]
  >([]);

  const { width } = useWindowDimensions();
  const circleSize = Math.min(140, (width - 72) / 2);

  const token = useSelector(
    (state: { user: UserState }) => state.user.value.token,
  );
  const username = useSelector(
    (state: { user: UserState }) => state.user.value.username,
  );

  const initial = username.trim().charAt(0).toUpperCase() || "V";

  const [quizData, setQuizData] = useState<QuizData | null>(null);

  const [message, setMessage] = useState("Chargement des questions...");
  const [quizAttempt, setQuizAttempt] = useState(0);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    let active = true;

    if (!token || !quizName) {
      return;
    }

    fetch(`${process.env.EXPO_PUBLIC_API_URL}/quiz/${quizName}/${token}`)
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;

        if (data.result && data.quiz?.questions?.length) {
          setQuizData({
            resultId: data.resultId,
            questions: data.quiz.questions,
          });
          //console.log(data.quiz.questions)
        } else {
          setMessage("Impossible de récupérer les questions.");
        }
      })
      .catch((error) => {
        console.error("Erreur quiz :", error);

        if (active) {
          setMessage("Impossible de contacter le serveur.");
        }
      });

    return () => {
      active = false;
    };
  }, [token, quizName, quizAttempt]);

  const questions = quizData?.questions ?? [];

  const currentQuestionIndex = validatedAnswers.length;

  const currentQuestion = questions[currentQuestionIndex];

  const constellationImage =
    quizName === "constellations" && currentQuestion?.image
      ? constellationImages[currentQuestion.image]
      : undefined;

  const quizFinished =
    questions.length > 0 && currentQuestionIndex === questions.length;

  const answers = currentQuestion
    ? currentQuestion.answers.map((answer, index) => ({
        letter: ["A", "B", "C", "D"][index],
        text: answer.label,
      }))
    : [];

  const questionNumber = Math.min(currentQuestionIndex + 1, questions.length);

  const progress =
    questions.length > 0 ? (questionNumber / questions.length) * 100 : 0;

  const score = validatedAnswers.filter((answer) => answer.isGoodAnswer).length;

  // Enregistre en base les réponses choisies et le score
  async function saveResult(resultId: string, proposalIds: string[]) {
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/results/${resultId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: proposalIds }),
        },
      );
      const data = await response.json();

      if (!data.result) {
        throw new Error(data.error);
      }
       navigation.navigate("ResultQuiz", { resultId: resultId });  
    } catch (error) {
      console.error("Erreur enregistrement du quiz :", error);
      setSaveError(true);
    }
  }

  function handleValidateAnswer() {
    if (!selectedAnswer || !currentQuestion) {
      return;
    }

    const answerIndex = ["A", "B", "C", "D"].indexOf(selectedAnswer);

    const chosenAnswer = currentQuestion.answers[answerIndex];

    if (!chosenAnswer) {
      return;
    }

    setValidatedAnswers((previousAnswers) => {
      if (previousAnswers.length !== currentQuestionIndex) {
        return previousAnswers;
      }

      return [
        ...previousAnswers,
        {
          questionId: currentQuestion._id,
          proposalId: chosenAnswer._id,
          isGoodAnswer: chosenAnswer.isGoodAnswer,
        },
      ];
    });

    setSelectedAnswer(null);

    // Dernière question : le quiz est terminé, on enregistre le résultat
    if (quizData && currentQuestionIndex === questions.length - 1) {
      saveResult(quizData.resultId, [
        ...validatedAnswers.map((answer) => answer.proposalId),
        chosenAnswer._id,
      ]);
    }
  }

  function handleReplay() {
    setSaveError(false);
    setValidatedAnswers([]);
    setSelectedAnswer(null);
    setQuizData(null);
    setMessage("Chargement des questions...");
    setQuizAttempt((previous) => previous + 1);
  }

  return (
    <View style={styles.container}>
      <StarryBackground />

      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.back}
              onPress={() => navigation.goBack()}
              accessibilityLabel="Retour"
            >
              <FontAwesome6
                name="circle-arrow-left"
                size={28}
                color={theme.colors.tabBar}
              />
            </TouchableOpacity>

            <Text style={styles.tagline}>CHERCHEUR D&apos;ÉTOILES</Text>
            <TouchableOpacity
              style={styles.accountAvatar}
              onPress={() => navigation.getParent()?.navigate("Espace")}
              accessibilityLabel="Accéder à mon compte"
            >
              <AnimatedOrbit label={initial} size={40} fontSize={14} />
            </TouchableOpacity>
          </View>

          <Text style={styles.moon}>☾</Text>

          <Text style={styles.title}>
            {(quizName && QUIZ_TITLES[quizName]) || "Quiz"}
          </Text>

          <Text style={styles.subtitle}>À toi de jouer, explorateur !</Text>

          <View style={styles.progressSection}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressText}>
                Question {questionNumber} / {questions.length}
              </Text>

              <Text style={styles.progressText}>{Math.round(progress)} %</Text>
            </View>

            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
          </View>

          <Text style={styles.question}>
            {quizFinished
              ? `Quiz terminé ! Score : ${score} / ${questions.length}`
              : currentQuestion
                ? currentQuestion.intitulate
                : token
                  ? message
                  : "Connecte-toi pour commencer le quiz."}
          </Text>
          {constellationImage && (
            <View style={styles.pictureFrame}>
              <ImageFrame>
                <Image
                  source={constellationImage}
                  style={styles.picture}
                  resizeMode="cover"
                  accessibilityLabel="Constellation à identifier"
                />
              </ImageFrame>
            </View>
          )}
          {quizFinished && saveError && (
            <Text style={styles.instruction}>
              Ton résultat n&apos;a pas pu être enregistré.
            </Text>
          )}
          {quizFinished && (
            <View
              style={{
                flexGrow: 1,
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
              }}
            >
              <AnimatedOrbit
                label="Rejouer"
                size={240}
                fontSize={22}
                onPress={handleReplay}
              />
            </View>
          )}
          <View style={styles.answers}>
            {answers.map((answer) => (
              <Pressable
                key={answer.letter}
                onPress={() => setSelectedAnswer(answer.letter)}
                style={[
                  styles.answerCircle,
                  {
                    width: circleSize,
                    height: circleSize,
                    borderRadius: circleSize / 2,
                  },
                  selectedAnswer === answer.letter && styles.selectedCircle,
                ]}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: selectedAnswer === answer.letter,
                }}
              >
                <Text style={styles.answerLetter}>{answer.letter}</Text>

                <Text style={styles.answerText}>{answer.text}</Text>
              </Pressable>
            ))}
          </View>

          {currentQuestion && (
            <>
              <Text style={styles.instruction}>
                Sélectionne la bonne réponse parmi les quatre propositions.
              </Text>

              <Pressable
                onPress={handleValidateAnswer}
                disabled={!selectedAnswer}
                style={[
                  styles.validateButton,
                  { opacity: selectedAnswer ? 1 : 0.5 },
                ]}
              >
                <Text style={styles.validateText}>Valider ma réponse →</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    alignItems: "center",
    gap: 12,
  },

  header: {
    width: "100%",
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },

  back: {
    position: "absolute",
    left: 0,
    zIndex: 1,
  },

  accountAvatar: {
    position: "absolute",
    right: 0,
    zIndex: 1,
  },

  tagline: {
    color: "#C4B5FD",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 2,
    textAlign: "center",
  },

  moon: {
    color: "#C4B5FD",
    fontSize: 48,
    lineHeight: 56,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 30,
    lineHeight: 42,
    fontWeight: "800",
    textAlign: "center",
  },

  subtitle: {
    color: "#B9B6E0",
    fontSize: 14,
    textAlign: "center",
  },

  progressSection: {
    width: "100%",
    marginTop: 12,
    gap: 8,
  },

  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  progressText: {
    color: "#C4B5FD",
    fontSize: 12,
  },

  progressBar: {
    width: "100%",
    height: 6,
    backgroundColor: "#403258",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    width: "10%",
    height: "100%",
    backgroundColor: "#A187D7",
    borderRadius: 10,
  },

  question: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "600",
    textAlign: "center",
    marginVertical: 12,
  },

  pictureFrame: {
    width: "100%",
    marginBottom: 12,
  },

  picture: {
    width: "100%",
    height: 260,
  },

  answers: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 20,
  },

  answerCircle: {
    backgroundColor: "rgba(45, 35, 85, 0.85)",
    borderWidth: 1.5,
    borderColor: "#A187D7",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    padding: 8,
  },

  selectedCircle: {
    backgroundColor: "#845AD6",
    borderColor: "#EDEBFF",
    borderWidth: 3,
  },

  answerLetter: {
    color: "#C4B5FD",
    fontSize: 16,
    fontWeight: "700",
  },

  answerText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 19,
    maxWidth: "100%",
  },

  instruction: {
    color: "#B9B6E0",
    fontSize: 13,
    textAlign: "center",
    marginTop: 12,
  },

  validateButton: {
    width: "100%",
    backgroundColor: "#845AD6",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },

  validateText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
