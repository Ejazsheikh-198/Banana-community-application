import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  SectionList,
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
import type { Match } from "@/context/AppContext";

type Colors = ReturnType<typeof useColors>;

const SPORT_LABELS: Record<string, string> = {
  ipl: "IPL",
  psl: "PSL",
  cricket: "ODI Series",
  football: "Football",
};

const PRED_SECTIONS = [
  { type: "winner", title: "Match Winner",    emoji: "", subtitle: "Which team will win?" },
  { type: "player", title: "Man of the Match", emoji: "", subtitle: "Best performer of the match?" },
  { type: "bowler", title: "Best Bowler",      emoji: "", subtitle: "Top bowling performance?" },
];

function getPredSections(sport: string) {
  return PRED_SECTIONS.map((s) =>
    s.type === "bowler" && sport === "football"
      ? { ...s, title: "Top Scorer", emoji: "", subtitle: "Who will score first?" }
      : s
  );
}

interface PredState {
  winner: string | null;
  player: string | null;
  bowler: string | null;
  submitted: { winner: boolean; player: boolean; bowler: boolean };
}

function PredictionSection({
  label, subtitle, options, type, predState, setPredState, matchId, matchEntryFee, colors,
}: {
  label: string; subtitle: string;
  options: { id: string; value: string; votes: number }[];
  type: "winner" | "player" | "bowler";
  predState: PredState;
  setPredState: React.Dispatch<React.SetStateAction<PredState>>;
  matchId: string; matchEntryFee: number; colors: Colors;
}) {
  const { voteOnMatch, user } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const picked = predState[type];
  const submitted = predState.submitted[type];
  const total = options.reduce((s, o) => s + o.votes, 0);

  const handleSubmit = async () => {
    if (!picked) {
      Alert.alert("Select an option", `Please pick a ${label.toLowerCase()} first.`);
      return;
    }
    if ((user?.walletBalance ?? 0) < matchEntryFee) {
      Alert.alert("Insufficient Balance", `You need Rs. ${matchEntryFee} to submit this prediction.`, [
        { text: "Cancel", style: "cancel" },
        { text: "Top Up", onPress: () => router.push("/(tabs)/wallet") },
      ]);
      return;
    }
    setSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const ok = await voteOnMatch(`${matchId}_${type}`, picked, type);
    setSubmitting(false);
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setPredState((prev) => ({ ...prev, submitted: { ...prev.submitted, [type]: true } }));
    } else {
      Alert.alert("Error", "Could not submit. Please try again.");
    }
  };

  return (
    <View style={[styles.predSection, { borderColor: colors.border, borderWidth: 1 }]}>
      <View style={[styles.predSectionHeader, { backgroundColor: colors.secondary }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.predSectionTitle, { color: colors.foreground }]}>{label}</Text>
          <Text style={[styles.predSectionSub, { color: colors.mutedForeground }]}>{subtitle}</Text>
        </View>
        {submitted && (
          <View style={[styles.submittedBadge, { backgroundColor: colors.primary + "30" }]}>
            <Text style={[styles.submittedBadgeTxt, { color: colors.foreground }]}>✓ Done</Text>
          </View>
        )}
      </View>

      <View style={styles.optionsList}>
        {options.map((opt) => {
          const isPicked = picked === opt.id;
          const pct = total > 0 ? Math.round((opt.votes / total) * 100) : 0;
          return (
            <Pressable
              key={opt.id}
              style={[
                styles.optRow,
                {
                  backgroundColor: isPicked ? colors.primary + "30" : colors.card,
                  borderColor: isPicked ? colors.primary : colors.border,
                  borderWidth: isPicked ? 2 : 1,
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
              <View style={[styles.radio, { borderColor: isPicked ? colors.primary : colors.border }]}>
                {isPicked && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optName, { color: colors.foreground }]}>{opt.value}</Text>
                <View style={[styles.barBg, { backgroundColor: colors.border }]}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: isPicked ? colors.primary : colors.border }]} />
                </View>
              </View>
              <Text style={[styles.optPct, { color: colors.foreground }]}>{pct}%</Text>
            </Pressable>
          );
        })}
      </View>

      {submitted ? (
        <View style={[styles.doneRow, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.doneTxt, { color: colors.foreground }]}>✓ Prediction submitted — Rs. {matchEntryFee} deducted</Text>
        </View>
      ) : (
        <Pressable
          style={({ pressed }) => [styles.submitBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 }]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Text style={styles.submitTxt}>
            {submitting ? "Submitting..." : `Submit — Rs. ${matchEntryFee}`}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function MatchCard({ match, colors }: { match: Match; colors: Colors }) {
  const [predState, setPredState] = useState<PredState>({
    winner: null, player: null, bowler: null,
    submitted: { winner: false, player: false, bowler: false },
  });
  const sections = getPredSections(match.sport);

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.matchHeader}>
        <View style={[styles.sportTag, { backgroundColor: colors.primary + "18" }]}>
          <Text style={[styles.sportTagTxt, { color: colors.foreground }]}>
            {SPORT_LABELS[match.sport]}
          </Text>
        </View>
        <View style={styles.headerRight}>
          {match.status === "live" && (
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveTxt}>LIVE</Text>
            </View>
          )}
          <Text style={[styles.matchDateTime, { color: colors.mutedForeground }]}>
            {match.date} · {match.time}
          </Text>
        </View>
      </View>

      <View style={styles.teamsRow}>
        <Text style={[styles.teamName, { color: colors.foreground }]} numberOfLines={2}>
          {match.team1}
        </Text>
        <View style={[styles.vsBubble, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.vsTxt, { color: colors.mutedForeground }]}>VS</Text>
        </View>
        <Text style={[styles.teamName, { color: colors.foreground, textAlign: "right" }]} numberOfLines={2}>
          {match.team2}
        </Text>
      </View>

      <View style={[styles.prizeBanner, { backgroundColor: colors.secondary }]}>
        <Text style={[styles.prizeTxt, { color: colors.foreground }]}>
          Prize Pool: <Text style={[styles.prizeAmt, { color: colors.foreground }]}>Rs. {match.prizeAmount.toLocaleString()}</Text>
          {"   "}· Rs. {match.entryFee} per prediction
        </Text>
      </View>

      {sections.map((sec) => {
        const opts = match.options.filter((o) => o.type === sec.type);
        if (opts.length === 0) return null;
        return (
          <PredictionSection
            key={sec.type}
            label={sec.title}
            subtitle={sec.subtitle}
            options={opts}
            type={sec.type as "winner" | "player" | "bowler"}
            predState={predState}
            setPredState={setPredState}
            matchId={match.id}
            matchEntryFee={match.entryFee}
            colors={colors}
          />
        );
      })}
    </View>
  );
}

export default function PredictionsScreen() {
  const colors   = useColors();
  const insets   = useSafeAreaInsets();
  const { matches, matchesLoading } = useApp();
  const { sport: sportParam } = useLocalSearchParams<{ sport?: string }>();
  const topInset = Platform.OS === "web" ? 67 : insets.top;

  const todayStr = new Date().toISOString().split("T")[0];
  const allTodayMatches = matches.filter((m) => m.date === todayStr);
  const todayMatches = sportParam
    ? allTodayMatches.filter((m) => m.sport === sportParam)
    : allTodayMatches;
  const hasMatches = todayMatches.length > 0;

  const readableDate = new Date().toLocaleDateString("en-PK", {
    weekday: "long", day: "numeric", month: "long",
  });

  const screenTitle = sportParam
    ? SPORT_LABELS[sportParam] ?? "Today's Predictions"
    : "Today's Predictions";

  const sportOrder = sportParam
    ? ([sportParam] as Match["sport"][])
    : (["ipl", "psl", "cricket", "football"] as Match["sport"][]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 10, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>{screenTitle}</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          📅 {readableDate}  ·  Rs. 10 per prediction
        </Text>
      </View>

      {matchesLoading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.emptyBody, { color: colors.mutedForeground, marginTop: 16 }]}>
            Loading today's matches...
          </Text>
        </View>
      ) : hasMatches ? (
        <SectionList
          sections={
            sportOrder
              .map((sport) => ({
                sport,
                data: todayMatches.filter((m) => m.sport === sport),
              }))
              .filter((s) => s.data.length > 0)
          }
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 },
          ]}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {SPORT_LABELS[section.sport]}
              </Text>
              {section.sport === "cricket" && section.data.length > 1 && (
                <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
                  {section.data.length} ODI matches today
                </Text>
              )}
            </View>
          )}
          renderItem={({ item }) => <MatchCard match={item} colors={colors} />}
        />
      ) : (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No Matches Today</Text>
          <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
            There are no scheduled matches for today.{"\n"}Come back tomorrow for fresh predictions!
          </Text>
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.emptyCardTitle, { color: colors.foreground }]}>
              🔔 Next Upcoming Matches
            </Text>
            {matches
              .filter((m) => m.date > todayStr)
              .slice(0, 3)
              .map((m) => (
                <View key={m.id} style={[styles.upcomingRow, { borderTopColor: colors.border, borderTopWidth: 1 }]}>
                  <Text style={[styles.upcomingTeams, { color: colors.foreground }]}>
                    {SPORT_LABELS[m.sport]}  {m.team1} vs {m.team2}
                  </Text>
                  <Text style={[styles.upcomingDate, { color: colors.mutedForeground }]}>
                    {m.date} · {m.time}
                  </Text>
                </View>
              ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: "#222222" },
  backBtn: { marginBottom: 8, alignSelf: "flex-start", padding: 4 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 2, color: "#F0F0F0" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  list: { padding: 16 },
  sectionHead: { marginTop: 8, marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  card: { borderRadius: 18, padding: 16, marginBottom: 18, gap: 12, shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 3, borderWidth: 1, borderColor: "#222222" },
  matchHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sportTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  sportTagTxt: { fontSize: 11, fontFamily: "Inter_700Bold" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  livePill: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#ef4444", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  liveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#fff" },
  liveTxt: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  matchDateTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
  teamsRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  teamName: { flex: 1, fontSize: 15, fontFamily: "Inter_700Bold", lineHeight: 20 },
  vsBubble: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  vsTxt: { fontSize: 12, fontFamily: "Inter_700Bold" },
  prizeBanner: { borderRadius: 10, padding: 10 },
  prizeTxt: { fontSize: 12, fontFamily: "Inter_500Medium" },
  prizeAmt: { fontFamily: "Inter_700Bold", fontSize: 13 },
  predSection: { borderRadius: 14, overflow: "hidden" },
  predSectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12 },
  predSectionEmoji: { fontSize: 22 },
  predSectionTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  predSectionSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  submittedBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  submittedBadgeTxt: { fontSize: 11, fontFamily: "Inter_700Bold" },
  optionsList: { paddingHorizontal: 12, paddingBottom: 12, gap: 7 },
  optRow: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 11, padding: 11 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optName: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 5 },
  barBg: { height: 3, borderRadius: 3, overflow: "hidden" },
  barFill: { height: 3, borderRadius: 3 },
  optPct: { fontSize: 11, fontFamily: "Inter_700Bold", width: 32, textAlign: "right" },
  doneRow: { marginHorizontal: 12, marginBottom: 12, borderRadius: 10, padding: 10 },
  doneTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  submitBtn: { marginHorizontal: 12, marginBottom: 12, borderRadius: 11, paddingVertical: 12, alignItems: "center" },
  submitTxt: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  emptyEmoji: { fontSize: 56, marginBottom: 14 },
  emptyTitle: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 8 },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22, marginBottom: 24 },
  emptyCard: { width: "100%", borderRadius: 16, padding: 16, gap: 0, shadowColor: "#1e3a5f", shadowOpacity: 0.07, shadowRadius: 10, elevation: 2 },
  emptyCardTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 12 },
  upcomingRow: { paddingVertical: 10, gap: 3 },
  upcomingTeams: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  upcomingDate: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
