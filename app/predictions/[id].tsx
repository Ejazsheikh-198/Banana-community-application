import React, { useState } from "react";
import {
  Alert,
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

const SPORT_LABELS: Record<string, string> = {
  ipl: "🏆 IPL",
  psl: "⭐ PSL",
  cricket: "🏏 ODI",
  football: "⚽ Football",
};

const SECTIONS = [
  { type: "winner", title: "Match Winner",    emoji: "🏆", color: "#3b7dd8", subtitle: "Pick the winning team" },
  { type: "player", title: "Man of the Match", emoji: "⭐", color: "#7c3aed", subtitle: "Best performer?" },
  { type: "bowler", title: "Best Bowler / Scorer", emoji: "🎯", color: "#ea580c", subtitle: "Outstanding with ball / foot?" },
];

interface PredState {
  winner: string | null;
  player: string | null;
  bowler: string | null;
  submitted: { winner: boolean; player: boolean; bowler: boolean };
}

export default function MatchDetailScreen() {
  const { id }    = useLocalSearchParams<{ id: string }>();
  const colors    = useColors();
  const insets    = useSafeAreaInsets();
  const { matches, voteOnMatch, user, userVotes } = useApp();
  const topInset  = Platform.OS === "web" ? 67 : insets.top;

  const match = matches.find((m) => m.id === id);

  const [predState, setPredState] = useState<PredState>(() => ({
    winner: null,
    player: null,
    bowler: null,
    submitted: {
      winner: userVotes.some((v) => v.matchId === `${id}_winner`),
      player: userVotes.some((v) => v.matchId === `${id}_player`),
      bowler: userVotes.some((v) => v.matchId === `${id}_bowler`),
    },
  }));
  const [submitting, setSubmitting] = useState<string | null>(null);

  if (!match) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={{ fontSize: 40 }}>🏏</Text>
        <Text style={[styles.nfTitle, { color: colors.foreground }]}>Match not found</Text>
        <Pressable style={[styles.backBtn2, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
          <Text style={styles.backBtn2Txt}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const handleSubmit = async (type: "winner" | "player" | "bowler") => {
    const picked = predState[type];
    if (!picked) {
      Alert.alert("No selection", "Please pick an option first");
      return;
    }
    if ((user?.walletBalance ?? 0) < match.entryFee) {
      Alert.alert("Insufficient Balance", `You need Rs. ${match.entryFee} to submit.`, [
        { text: "Cancel", style: "cancel" },
        { text: "Top Up", onPress: () => router.push("/(tabs)/wallet") },
      ]);
      return;
    }
    setSubmitting(type);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const ok = await voteOnMatch(`${match.id}_${type}`, picked, type);
    setSubmitting(null);
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPredState((prev) => ({ ...prev, submitted: { ...prev.submitted, [type]: true } }));
    } else {
      Alert.alert("Error", "Could not submit. Try again.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 8, backgroundColor: colors.primary }]}>
        <Pressable onPress={() => router.back()} style={styles.backRow}>
          <Feather name="arrow-left" size={20} color="rgba(255,255,255,0.9)" />
          <Text style={styles.backTxt}>Predictions</Text>
        </Pressable>
        <View style={styles.matchBadgeRow}>
          <View style={[styles.sportBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Text style={styles.sportBadgeTxt}>{SPORT_LABELS[match.sport]}</Text>
          </View>
          {match.status === "live" && (
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.livePillTxt}>LIVE</Text>
            </View>
          )}
        </View>
        <View style={styles.teamsRow}>
          <Text style={styles.teamName} numberOfLines={2}>{match.team1}</Text>
          <View style={styles.vsBubble}><Text style={styles.vsTxt}>VS</Text></View>
          <Text style={[styles.teamName, { textAlign: "right" }]} numberOfLines={2}>{match.team2}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaTxt}>📅 {match.date} · {match.time}</Text>
          <Text style={styles.metaTxt}>📍 {match.venue}</Text>
        </View>
      </View>

      <View style={[styles.prizeBanner, { backgroundColor: "#fef9c3" }]}>
        <Text style={[styles.prizeTxt, { color: "#92400e" }]}>
          🏆 Prize Pool: <Text style={{ fontFamily: "Inter_700Bold" }}>Rs. {match.prizeAmount.toLocaleString()}</Text>
          {"   "}· Rs. {match.entryFee} per prediction
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {SECTIONS.map((sec) => {
          const type = sec.type as "winner" | "player" | "bowler";
          const opts = match.options.filter((o) => o.type === type);
          if (opts.length === 0) return null;
          const picked    = predState[type];
          const submitted = predState.submitted[type];
          const total     = opts.reduce((s, o) => s + o.votes, 0);

          return (
            <View key={type} style={[styles.section, {
              borderColor: submitted ? sec.color + "40" : colors.border,
              borderWidth: submitted ? 2 : 1,
              backgroundColor: colors.card,
            }]}>
              <View style={[styles.secHeader, { backgroundColor: sec.color + "14" }]}>
                <Text style={styles.secEmoji}>{sec.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.secTitle, { color: sec.color }]}>{sec.title}</Text>
                  <Text style={[styles.secSub, { color: colors.mutedForeground }]}>{sec.subtitle}</Text>
                </View>
                {submitted && (
                  <View style={[styles.doneBadge, { backgroundColor: sec.color + "22" }]}>
                    <Text style={[styles.doneBadgeTxt, { color: sec.color }]}>✓ Done</Text>
                  </View>
                )}
              </View>

              <View style={styles.opts}>
                {opts.map((opt) => {
                  const isPicked = picked === opt.id;
                  const pct      = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
                  return (
                    <Pressable
                      key={opt.id}
                      style={[
                        styles.optRow,
                        {
                          backgroundColor: isPicked ? sec.color + "10" : colors.secondary,
                          borderColor: isPicked ? sec.color : colors.border,
                          borderWidth: isPicked ? 2 : 1.5,
                        },
                      ]}
                      onPress={() => {
                        if (!submitted) {
                          Haptics.selectionAsync();
                          setPredState((prev) => ({ ...prev, [type]: opt.id }));
                        }
                      }}
                      disabled={submitted}
                    >
                      <View style={[styles.radio, { borderColor: isPicked ? sec.color : colors.mutedForeground }]}>
                        {isPicked && <View style={[styles.radioDot, { backgroundColor: sec.color }]} />}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.optName, { color: colors.foreground }]}>{opt.value}</Text>
                        <View style={[styles.barBg, { backgroundColor: colors.border }]}>
                          <View style={[styles.barFill, {
                            width: `${pct}%`,
                            backgroundColor: isPicked ? sec.color : colors.mutedForeground + "80",
                          }]} />
                        </View>
                        <Text style={[styles.votes, { color: colors.mutedForeground }]}>
                          {opt.votes.toLocaleString()} votes
                        </Text>
                      </View>
                      <Text style={[styles.optPct, { color: isPicked ? sec.color : colors.mutedForeground }]}>
                        {pct}%
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {submitted ? (
                <View style={[styles.doneRow, { backgroundColor: sec.color + "12" }]}>
                  <Text style={[styles.doneRowTxt, { color: sec.color }]}>
                    ✓ Submitted — Rs. {match.entryFee} deducted
                  </Text>
                </View>
              ) : (
                <Pressable
                  style={({ pressed }) => [styles.submitBtn, { backgroundColor: sec.color, opacity: submitting === type || pressed ? 0.87 : 1 }]}
                  onPress={() => handleSubmit(type)}
                  disabled={!!submitting}
                >
                  <Text style={styles.submitTxt}>
                    {submitting === type ? "Submitting..." : `Submit — Rs. ${match.entryFee}`}
                  </Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  nfTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  backBtn2: { borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  backBtn2Txt: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 },
  backTxt: { color: "rgba(255,255,255,0.9)", fontSize: 14, fontFamily: "Inter_500Medium" },
  matchBadgeRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  sportBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  sportBadgeTxt: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  livePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#ef4444", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  liveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#fff" },
  livePillTxt: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold" },
  teamsRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  teamName: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff", lineHeight: 24 },
  vsBubble: { backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  vsTxt: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  metaRow: { gap: 4 },
  metaTxt: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular" },
  prizeBanner: { paddingHorizontal: 20, paddingVertical: 10 },
  prizeTxt: { fontSize: 13, fontFamily: "Inter_500Medium" },
  scroll: { padding: 16, gap: 14 },
  section: { borderRadius: 18, overflow: "hidden" },
  secHeader: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14 },
  secEmoji: { fontSize: 22 },
  secTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  secSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  doneBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  doneBadgeTxt: { fontSize: 11, fontFamily: "Inter_700Bold" },
  opts: { paddingHorizontal: 14, paddingBottom: 12, gap: 8 },
  optRow: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 12, padding: 12 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  barBg: { height: 3, borderRadius: 3, overflow: "hidden" },
  barFill: { height: 3, borderRadius: 3 },
  votes: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 3 },
  optPct: { fontSize: 13, fontFamily: "Inter_700Bold", width: 36, textAlign: "right" },
  doneRow: { marginHorizontal: 14, marginBottom: 14, borderRadius: 12, padding: 12 },
  doneRowTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  submitBtn: { marginHorizontal: 14, marginBottom: 14, borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  submitTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
