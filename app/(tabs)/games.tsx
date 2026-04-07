import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";

type GameTab = "ludo" | "chess";

const GAMES: Record<GameTab, { emoji: string; label: string; accent: string }> = {
  ludo:  { emoji: "🎲", label: "Ludo",  accent: "#7c3aed" },
  chess: { emoji: "♟",  label: "Chess", accent: "#1e40af" },
};

export default function GamesScreen() {
  const colors      = useColors();
  const insets      = useSafeAreaInsets();
  const { game: gameParam } = useLocalSearchParams<{ game?: string }>();
  const activeGame: GameTab = gameParam === "chess" ? "chess" : "ludo";
  const topInset    = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const game = GAMES[activeGame];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>{game.emoji} {game.label}</Text>
      </View>

      <View style={[styles.body, { paddingBottom: bottomInset + 24 }]}>
        <Pressable
          style={({ pressed }) => [styles.playCard, { backgroundColor: game.accent, opacity: pressed ? 0.9 : 1 }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert(`Play ${game.label}`, "Online multiplayer is coming soon!", [{ text: "OK" }]);
          }}
        >
          <Text style={styles.playEmoji}>{game.emoji}</Text>
          <View style={styles.playInfo}>
            <Text style={styles.playTitle}>Play {game.label}</Text>
            <Text style={styles.playSub}>Online multiplayers</Text>
          </View>
          <Feather name="play-circle" size={30} color="rgba(255,255,255,0.85)" />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.joinCard, { backgroundColor: colors.card, opacity: pressed ? 0.9 : 1 }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            Alert.alert("Join Tournament", "Tournament joining is coming soon!", [{ text: "OK" }]);
          }}
        >
          <View style={[styles.joinIconBox, { backgroundColor: game.accent + "22" }]}>
            <Feather name="users" size={26} color={game.accent} />
          </View>
          <View style={styles.joinInfo}>
            <Text style={[styles.joinTitle, { color: colors.foreground }]}>Join Tournament</Text>
          </View>
          <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: "#222222" },
  backBtn: { marginBottom: 8, alignSelf: "flex-start", padding: 4 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 12, color: "#F0F0F0" },
  body: { flex: 1, paddingHorizontal: 16, paddingTop: 20, gap: 14 },
  playCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 20,
    padding: 22,
  },
  playEmoji: { fontSize: 40 },
  playInfo: { flex: 1 },
  playTitle: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  playSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginTop: 3 },
  joinCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 18,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  joinIconBox: { width: 52, height: 52, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  joinInfo: { flex: 1 },
  joinTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
});
