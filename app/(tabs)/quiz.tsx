import React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function QuizScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { questions, getUserAnswerForQuestion, user } = useApp();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const totalEarnable = questions.reduce((s, q) => s + q.points, 0);
  const earned = questions
    .map((q) => getUserAnswerForQuestion(q.id))
    .filter((a) => a?.correct)
    .reduce((s, a) => s + (a?.points ?? 0), 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Quiz</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Answer correctly and earn points!
        </Text>
        <View style={[styles.progressCard, { backgroundColor: colors.secondary }]}>
          <View style={styles.progressInfo}>
            <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>Your points</Text>
            <Text style={[styles.progressValue, { color: colors.foreground }]}>⭐ {user?.points ?? 0} pts</Text>
          </View>
          <Text style={[styles.progressSub, { color: colors.mutedForeground }]}>
            {earned}/{totalEarnable} earned
          </Text>
        </View>
      </View>

      <View style={[styles.noticeBanner, { backgroundColor: colors.secondary, marginHorizontal: 16, marginTop: 12 }]}>
        <Text style={{ fontSize: 22 }}>🕘</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.noticeTitle, { color: colors.foreground }]}>Live Quiz Show — 9 PM Daily</Text>
          <Text style={[styles.noticeSub, { color: colors.mutedForeground }]}>
            Tune in every night at 9 PM for a live quiz show with big prizes!
          </Text>
        </View>
      </View>

      <FlatList
        data={questions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const answer = getUserAnswerForQuestion(item.id);
          const answered = !!answer;

          return (
            <Pressable
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: colors.card,
                  opacity: pressed ? 0.92 : 1,
                  borderWidth: answered ? 1.5 : 0,
                  borderColor: answer?.correct ? "#16a34a" : answered ? "#ef4444" : "transparent",
                },
              ]}
              onPress={() => router.push({ pathname: "/quiz/[id]", params: { id: item.id } })}
              disabled={answered}
            >
              <View style={styles.cardTop}>
                <View style={[styles.catBadge, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.catText, { color: colors.foreground }]}>{item.category}</Text>
                </View>
                <View style={styles.rightBadges}>
                  <View style={[styles.pointsBadge, { backgroundColor: colors.secondary }]}>
                    <Feather name="star" size={11} color={colors.foreground} />
                    <Text style={[styles.pointsText, { color: colors.foreground }]}>+{item.points}</Text>
                  </View>
                  <View style={[styles.diffBadge, {
                    backgroundColor: item.difficulty === "easy" ? "#dcfce7" : item.difficulty === "medium" ? "#fef9c3" : "#fee2e2"
                  }]}>
                    <Text style={[styles.diffText, { color: item.difficulty === "easy" ? "#16a34a" : item.difficulty === "medium" ? "#ca8a04" : "#dc2626" }]}>
                      {item.difficulty === "easy" ? "Easy" : item.difficulty === "medium" ? "Medium" : "Hard"}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.question, { color: colors.foreground }]}>{item.question}</Text>
              <Text style={[styles.optionCount, { color: colors.mutedForeground }]}>{item.options.length} options</Text>

              {answered && (
                <View style={[styles.answeredBanner, { backgroundColor: answer?.correct ? "#dcfce7" : "#fee2e2" }]}>
                  <Feather name={answer?.correct ? "check-circle" : "x-circle"} size={14} color={answer?.correct ? "#16a34a" : "#dc2626"} />
                  <Text style={[styles.answeredText, { color: answer?.correct ? "#16a34a" : "#dc2626" }]}>
                    {answer?.correct ? `Correct! +${answer.points} points earned` : "Wrong answer"}
                  </Text>
                </View>
              )}

              {!answered && (
                <View style={[styles.answerBtn, { backgroundColor: colors.primary }]}>
                  <Text style={styles.answerBtnText}>Answer →</Text>
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "#222222" },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 2, color: "#F0F0F0" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  progressCard: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, padding: 12 },
  progressInfo: { flex: 1 },
  progressLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  progressValue: { fontSize: 18, fontFamily: "Inter_700Bold" },
  progressSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  list: { padding: 16, gap: 12 },
  card: { borderRadius: 18, padding: 16, gap: 10, shadowColor: "#000", shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  catText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  rightBadges: { flexDirection: "row", gap: 6, alignItems: "center" },
  pointsBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  pointsText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  diffBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  diffText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  question: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  optionCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
  answeredBanner: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, padding: 10 },
  answeredText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  answerBtn: { borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  answerBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  backBtn: { marginBottom: 8, alignSelf: "flex-start", padding: 4 },
  noticeBanner: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 14, marginBottom: 4 },
  noticeTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 2 },
  noticeSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
