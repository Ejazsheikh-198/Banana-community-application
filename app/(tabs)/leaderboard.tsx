import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SILVER  = "#94a3b8";
const BRONZE  = "#cd7f32";

export default function LeaderboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { leaderboard, user } = useApp();
  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const top3  = leaderboard.slice(0, 3);
  const myRank = leaderboard.findIndex((e) => e.userId === user?.id);

  const slotConfig = [
    { idx: 1, color: SILVER,         avatarSz: 52, stepH: 64,  marginTop: 28, medal: "🥈" },
    { idx: 0, color: colors.primary, avatarSz: 64, stepH: 88,  marginTop: 0,  medal: "👑" },
    { idx: 2, color: BRONZE,         avatarSz: 48, stepH: 48,  marginTop: 44, medal: "🥉" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Leaderboard</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Earn the most points and win prizes!
        </Text>
        {myRank >= 0 && (
          <View style={[styles.myRankBanner, { backgroundColor: colors.primary + "22" }]}>
            <Feather name="user" size={14} color={colors.foreground} />
            <Text style={[styles.myRankText, { color: colors.foreground }]}>
              Your rank: #{myRank + 1} · {user?.points ?? 0} points
            </Text>
          </View>
        )}
      </View>

      <FlatList
        data={leaderboard}
        keyExtractor={(item) => item.userId}
        contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          top3.length > 0 ? (
            <View style={[styles.podiumCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.podiumRow}>
                {slotConfig.map(({ idx, color, avatarSz, stepH, marginTop, medal }) => {
                  const player = top3[idx];
                  if (!player) return null;
                  const isFirst = idx === 0;
                  const initials = player.name[0].toUpperCase();
                  return (
                    <View key={idx} style={[styles.podiumSlot, { marginTop }]}>
                      <Text style={styles.medal}>{medal}</Text>
                      <View style={[
                        styles.avatar,
                        {
                          width: avatarSz, height: avatarSz, borderRadius: avatarSz / 2,
                          backgroundColor: color + (isFirst ? "30" : "25"),
                          borderColor: color,
                          borderWidth: isFirst ? 2.5 : 1.5,
                        }
                      ]}>
                        <Text style={[styles.avatarLetter, { color, fontSize: isFirst ? 24 : 18 }]}>
                          {initials}
                        </Text>
                      </View>
                      <Text style={[styles.podName, { color: colors.foreground, fontFamily: isFirst ? "Inter_700Bold" : "Inter_600SemiBold" }]} numberOfLines={1}>
                        {player.name.split(" ")[0]}
                      </Text>
                      <Text style={[styles.podPts, { color: isFirst ? color : colors.mutedForeground, fontFamily: isFirst ? "Inter_700Bold" : "Inter_400Regular" }]}>
                        {player.points} pts
                      </Text>
                      <View style={[styles.podStep, { backgroundColor: color, height: stepH, opacity: isFirst ? 1 : 0.75 }]}>
                        <Text style={[styles.podStepNum, { color: isFirst ? "#0A1200" : "#fff" }]}>
                          {idx + 1}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          const isMe = item.userId === user?.id;
          return (
            <View style={[
              styles.row,
              {
                backgroundColor: isMe ? colors.primary + "15" : colors.card,
                borderWidth: isMe ? 1.5 : 0,
                borderColor: isMe ? colors.primary : "transparent",
              }
            ]}>
              <Text style={[styles.rank, { color: colors.foreground }]}>#{item.rank}</Text>
              <View style={[styles.rowAvatar, { backgroundColor: isMe ? colors.primary + "33" : colors.secondary }]}>
                <Text style={[styles.rowAvatarTxt, { color: colors.foreground }]}>
                  {item.name[0].toUpperCase()}
                </Text>
              </View>
              <View style={styles.rowInfo}>
                <Text style={[styles.rowName, { color: colors.foreground }]}>
                  {item.name}{isMe ? " (You)" : ""}
                </Text>
                <Text style={[styles.rowWins, { color: colors.mutedForeground }]}>{item.wins} wins</Text>
              </View>
              <Text style={[styles.rowPoints, { color: colors.foreground }]}>{item.points} pts</Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1 },
  header:       { paddingHorizontal: 20, paddingBottom: 14, borderBottomWidth: 1 },
  title:        { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 2 },
  subtitle:     { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 10 },
  myRankBanner: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  myRankText:   { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  list:         { paddingHorizontal: 16, gap: 8, paddingTop: 12 },

  podiumCard: {
    borderRadius: 20, borderWidth: 1,
    marginBottom: 8, overflow: "hidden",
  },
  podiumRow: {
    flexDirection: "row", justifyContent: "center",
    alignItems: "flex-end", paddingHorizontal: 12, paddingTop: 16,
  },
  podiumSlot:   { flex: 1, alignItems: "center" },
  medal:        { fontSize: 22, marginBottom: 6 },
  avatar:       { alignItems: "center", justifyContent: "center", marginBottom: 6 },
  avatarLetter: { fontFamily: "Inter_700Bold" },
  podName:      { fontSize: 12, textAlign: "center", marginBottom: 2 },
  podPts:       { fontSize: 11, textAlign: "center", marginBottom: 6 },
  podStep: {
    width: "100%", borderTopLeftRadius: 8, borderTopRightRadius: 8,
    alignItems: "center", justifyContent: "flex-start", paddingTop: 6,
  },
  podStepNum:   { fontSize: 16, fontFamily: "Inter_700Bold" },

  row:       { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 12, gap: 10 },
  rank:      { width: 30, fontSize: 13, fontFamily: "Inter_700Bold", textAlign: "center" },
  rowAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  rowAvatarTxt: { fontSize: 16, fontFamily: "Inter_700Bold" },
  rowInfo:   { flex: 1 },
  rowName:   { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  rowWins:   { fontSize: 11, fontFamily: "Inter_400Regular" },
  rowPoints: { fontSize: 15, fontFamily: "Inter_700Bold" },
});
