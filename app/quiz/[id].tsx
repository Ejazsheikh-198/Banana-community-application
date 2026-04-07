import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function QuizDetailScreen() {
  const { id }     = useLocalSearchParams<{ id: string }>();
  const colors     = useColors();
  const insets     = useSafeAreaInsets();
  const { questions, answerQuestion, getUserAnswerForQuestion } = useApp();
  const topInset   = Platform.OS === "web" ? 67 : insets.top;

  const question = questions.find((q) => q.id === id);
  const existing = question ? getUserAnswerForQuestion(question.id) : null;

  const [selected, setSelected]   = useState<number | null>(existing?.selectedIndex ?? null);
  const [submitted, setSubmitted] = useState(!!existing);
  const [result, setResult]       = useState<{ correct: boolean; points: number } | null>(
    existing ? { correct: existing.correct, points: existing.points } : null
  );

  if (!question) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={{ fontSize: 40 }}>🤔</Text>
        <Text style={[styles.nfTitle, { color: colors.foreground }]}>Question not found</Text>
        <Pressable style={[styles.goBack, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
          <Text style={styles.goBackTxt}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleSubmit = async () => {
    if (selected === null) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const res = await answerQuestion(question.id, selected);
    setSubmitted(true);
    setResult(res);
    if (res.correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const diffColor = question.difficulty === "easy" ? "#16a34a" : question.difficulty === "medium" ? "#ca8a04" : "#dc2626";
  const diffBg    = question.difficulty === "easy" ? "#dcfce7" : question.difficulty === "medium" ? "#fef9c3" : "#fee2e2";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 8, backgroundColor: colors.card }]}>
        <Pressable onPress={() => router.back()} style={styles.backRow}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
          <Text style={[styles.backTxt, { color: colors.foreground }]}>Quiz</Text>
        </Pressable>
        <View style={styles.headerBadges}>
          <View style={[styles.catBadge, { backgroundColor: "#7c3aed22" }]}>
            <Text style={[styles.catBadgeTxt, { color: "#7c3aed" }]}>{question.category}</Text>
          </View>
          <View style={[styles.catBadge, { backgroundColor: diffBg }]}>
            <Text style={[styles.catBadgeTxt, { color: diffColor }]}>
              {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
            </Text>
          </View>
          <View style={[styles.pointsBadge, { backgroundColor: "#fef3c7" }]}>
            <Feather name="star" size={11} color="#d97706" />
            <Text style={[styles.pointsBadgeTxt, { color: "#d97706" }]}>+{question.points} pts</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.questionCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.questionLabel, { color: colors.mutedForeground }]}>Question</Text>
          <Text style={[styles.questionText, { color: colors.foreground }]}>{question.question}</Text>
        </View>

        <View style={styles.optionsList}>
          {question.options.map((opt, idx) => {
            const isPicked    = selected === idx;
            const isCorrect   = question.correctIndex === idx;
            const isWrong     = submitted && isPicked && !isCorrect;
            const isGreenShow = submitted && isCorrect;

            let borderColor = colors.border;
            let bgColor     = colors.card;
            if (isGreenShow)  { borderColor = "#16a34a"; bgColor = "#dcfce7"; }
            else if (isWrong) { borderColor = "#ef4444"; bgColor = "#fee2e2"; }
            else if (isPicked && !submitted) { borderColor = "#7c3aed"; bgColor = "#7c3aed10"; }

            return (
              <Pressable
                key={idx}
                style={[
                  styles.option,
                  {
                    backgroundColor: bgColor,
                    borderColor,
                    borderWidth: isPicked || isGreenShow ? 2 : 1.5,
                  },
                ]}
                onPress={() => {
                  if (!submitted) {
                    Haptics.selectionAsync();
                    setSelected(idx);
                  }
                }}
                disabled={submitted}
              >
                <View style={[styles.optIndicator, {
                  backgroundColor: isGreenShow ? "#16a34a" : isWrong ? "#ef4444" : isPicked ? "#7c3aed" : colors.secondary,
                  borderColor: isGreenShow ? "#16a34a" : isWrong ? "#ef4444" : isPicked ? "#7c3aed" : colors.border,
                }]}>
                  {isGreenShow ? (
                    <Feather name="check" size={13} color="#fff" />
                  ) : isWrong ? (
                    <Feather name="x" size={13} color="#fff" />
                  ) : isPicked ? (
                    <View style={styles.radioDot} />
                  ) : (
                    <Text style={[styles.optLetter, { color: colors.mutedForeground }]}>
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  )}
                </View>
                <Text style={[styles.optTxt, {
                  color: isGreenShow ? "#16a34a" : isWrong ? "#ef4444" : colors.foreground,
                  fontFamily: isPicked || isGreenShow ? "Inter_600SemiBold" : "Inter_400Regular",
                }]}>
                  {opt}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {result && (
          <View style={[styles.resultCard, {
            backgroundColor: result.correct ? "#dcfce7" : "#fee2e2",
            borderColor:     result.correct ? "#16a34a" : "#ef4444",
          }]}>
            <Text style={[styles.resultEmoji]}>
              {result.correct ? "🎉" : "😞"}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.resultTitle, { color: result.correct ? "#16a34a" : "#dc2626" }]}>
                {result.correct ? `Correct! +${result.points} points earned` : "Wrong Answer"}
              </Text>
              <Text style={[styles.resultSub, { color: result.correct ? "#16a34a" : "#dc2626" }]}>
                {result.correct
                  ? "Excellent! Points added to your account."
                  : `Correct answer: ${question.options[question.correctIndex]}`}
              </Text>
            </View>
          </View>
        )}

        {!submitted ? (
          <Pressable
            style={({ pressed }) => [styles.submitBtn, {
              backgroundColor: selected !== null ? "#7c3aed" : colors.border,
              opacity: pressed ? 0.88 : 1,
            }]}
            onPress={handleSubmit}
            disabled={selected === null}
          >
            <Text style={[styles.submitTxt, { color: selected !== null ? "#fff" : colors.mutedForeground }]}>
              Submit Answer
            </Text>
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.submitBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 }]}
            onPress={() => router.back()}
          >
            <Text style={styles.submitTxt}>Back to Quiz →</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  nfTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  goBack: { borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  goBackTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  backTxt: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  headerBadges: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  catBadgeTxt: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  pointsBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  pointsBadgeTxt: { fontSize: 11, fontFamily: "Inter_700Bold" },
  scroll: { padding: 16, gap: 14 },
  questionCard: { borderRadius: 18, padding: 20, gap: 6, shadowColor: "#000", shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 },
  questionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  questionText: { fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 30 },
  optionsList: { gap: 10 },
  option: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 14, padding: 14 },
  optIndicator: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", borderWidth: 2, flexShrink: 0 },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: "#fff" },
  optLetter: { fontSize: 14, fontFamily: "Inter_700Bold" },
  optTxt: { flex: 1, fontSize: 16, lineHeight: 22 },
  resultCard: { borderRadius: 16, borderWidth: 2, padding: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  resultEmoji: { fontSize: 30 },
  resultTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 3 },
  resultSub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  submitBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  submitTxt: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
});
