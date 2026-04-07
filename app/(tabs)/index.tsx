import React, { useRef, useState, useMemo } from "react";
import {
  Animated,
  Dimensions,
  Image,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, type Href } from "expo-router";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";

const chessIcon       = require("@/assets/images/chess.png");
const iplIcon         = require("@/assets/images/ipl.png");
const pslIcon         = require("@/assets/images/psl.png");
const cricketIcon     = require("@/assets/images/cricket.png");
const ludoIcon        = require("@/assets/images/ludo.png");
const predictionsIcon = require("@/assets/images/predictions.png");
const quizIcon        = require("@/assets/images/quiz.png");
const leaderboardIcon = require("@/assets/images/leaderboard.png");
const communityIcon   = require("@/assets/images/community.png");

const { width: SW } = Dimensions.get("window");

const FEATURES: {
  id: string;
  emoji: string;
  image?: ReturnType<typeof require>;
  label: string;
  route: Href;
  params?: Record<string, string>;
  comingSoon?: boolean;
}[] = [
  { id: "predictions", emoji: "📊", image: predictionsIcon, label: "Predictions", route: "/(tabs)/predictions" },
  { id: "quiz",        emoji: "🧠", image: quizIcon,        label: "Quiz",        route: "/(tabs)/quiz"        },
  { id: "ludo",        emoji: "🎲", image: ludoIcon,        label: "Ludo",        route: "/(tabs)/games", params: { game: "ludo" }  },
  { id: "chess",       emoji: "♟️", image: chessIcon, label: "Chess", route: "/(tabs)/games", params: { game: "chess" } },
  { id: "ipl",     emoji: "🏏", image: iplIcon,     label: "IPL",     route: "/(tabs)/predictions", params: { sport: "ipl" }      },
  { id: "psl",     emoji: "⚾", image: pslIcon,     label: "PSL",     route: "/(tabs)/predictions", params: { sport: "psl" }      },
  { id: "cricket", emoji: "🎯", image: cricketIcon, label: "Cricket", route: "/(tabs)/predictions", params: { sport: "cricket" }  },
  { id: "football",    emoji: "⚽", label: "Football",    route: "/(tabs)/predictions", params: { sport: "football" } },
  { id: "leaderboard", emoji: "🥇", image: leaderboardIcon, label: "Leaderboard", route: "/(tabs)/leaderboard" },
  { id: "community",   emoji: "🤝", image: communityIcon, label: "Cameti", route: "/(tabs)", comingSoon: true },
];

const BANNERS: {
  id: string;
  title: string;
  sub: string;
  tag: string;
  emoji: string;
  accentColor: string;
  route: Href;
  cardBg?: string;
}[] = [
  { id: "b1", title: "Pakistan vs Afghanistan", sub: "ODI · Prize Rs. 6,000", tag: "Today",    emoji: "",   accentColor: "#AAFF00", cardBg: "#D6FF7A", route: { pathname: "/predictions/[id]", params: { id: "mc1" } } },
  { id: "b2", title: "RCB vs KKR",              sub: "IPL · Live Right Now",  tag: "🔴 Live",  emoji: "",   accentColor: "#ef4444", route: { pathname: "/predictions/[id]", params: { id: "m5" } } },
  { id: "b3", title: "Daily Quiz Challenge",    sub: "Answer & earn points",  tag: "🧠 Quiz",  emoji: "🧠", accentColor: "#7c3aed", route: "/(tabs)/quiz" },
];

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1 },

    /* Header */
    header: { paddingHorizontal: 20, paddingBottom: 18 },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
    hi: { color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 2 },
    userName: { fontSize: 26, fontFamily: "Inter_700Bold", maxWidth: 200, color: colors.foreground },
    balancePill: {
      flexDirection: "row", alignItems: "center", gap: 6,
      backgroundColor: colors.secondary, paddingHorizontal: 14, paddingVertical: 9,
      borderRadius: 24, borderWidth: 1.5, borderColor: colors.border,
      shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 }, elevation: 3,
    },
    balanceCoin: { fontSize: 16 },
    balancePillText: { color: colors.foreground, fontSize: 14, fontFamily: "Inter_700Bold" },
    chipRow: { flexDirection: "row", gap: 8 },
    chip: {
      flexDirection: "row", alignItems: "center", gap: 5,
      backgroundColor: colors.secondary, paddingHorizontal: 10, paddingVertical: 5,
      borderRadius: 20, borderWidth: 1, borderColor: colors.border,
    },
    chipEmoji: { fontSize: 12 },
    chipText: { color: colors.foreground, fontSize: 12, fontFamily: "Inter_600SemiBold" },

    /* Banner */
    bannerWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
    banner: {
      width: SW - 32, height: 148, borderRadius: 22, overflow: "hidden",
      backgroundColor: colors.card, flexDirection: "row", alignItems: "center",
      shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 }, elevation: 5,
    },
    bannerAccentBar: { width: 5, height: "100%", borderRadius: 0 },
    bannerBody: { flex: 1, paddingHorizontal: 16, gap: 5 },
    bannerTag: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginBottom: 2, borderWidth: 1 },
    bannerTagTxt: { fontSize: 11, fontFamily: "Inter_700Bold" },
    bannerTitle: { color: colors.foreground, fontSize: 18, fontFamily: "Inter_700Bold", lineHeight: 24 },
    bannerSub: { color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" },
    bannerCta: { flexDirection: "row", alignItems: "center", marginTop: 2 },
    bannerCtaTxt: { fontSize: 13, fontFamily: "Inter_700Bold" },
    bannerEmojiWrap: { paddingRight: 18, alignItems: "center", justifyContent: "center" },
    bannerEmoji: { fontSize: 68 },
    dots: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 5, marginTop: 10 },
    dot: { height: 6, borderRadius: 3 },

    /* Services */
    featCard: {
      marginHorizontal: 16, marginTop: 16, borderRadius: 22,
      paddingHorizontal: 8, paddingTop: 18, paddingBottom: 12,
      backgroundColor: colors.card,
      shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 18,
      shadowOffset: { width: 0, height: 4 }, elevation: 4,
      borderWidth: 1, borderColor: colors.border,
    },
    featHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 10, marginBottom: 18 },
    featTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: colors.foreground },
    featSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
    featRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 22 },
    featItem: { flex: 1, alignItems: "center", gap: 7 },

    /* Icon Card */
    iconCard3D: {
      width: 62, height: 62, borderRadius: 18,
      backgroundColor: colors.secondary,
      alignItems: "center", justifyContent: "center", overflow: "hidden",
      shadowColor: "#000", shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.1, shadowRadius: 6, elevation: 4,
      borderWidth: 1, borderColor: colors.border,
    },
    iconHighlight: {
      position: "absolute", top: 0, left: 0, right: 0, height: "50%",
      backgroundColor: "rgba(255,255,255,0.08)",
      borderTopLeftRadius: 18, borderTopRightRadius: 18,
    },
    featEmoji: { fontSize: 30, lineHeight: 38, zIndex: 2 },
    featImage: { width: 48, height: 48, zIndex: 2, resizeMode: "contain", tintColor: colors.foreground },
    featLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center", color: colors.foreground },
    comingSoonBadge: {
      position: "absolute", bottom: -4, right: -4,
      backgroundColor: colors.primary, borderRadius: 9, paddingHorizontal: 5, paddingVertical: 2,
    },
    comingSoonBadgeTxt: { fontSize: 8, fontFamily: "Inter_700Bold", color: colors.primaryForeground },
    comingSoonTxt: { fontSize: 10, fontFamily: "Inter_500Medium", color: colors.foreground, marginTop: -3 },

    /* Sections */
    section: { paddingHorizontal: 16, marginTop: 22 },
    secRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
    secTitle: { fontSize: 17, fontFamily: "Inter_700Bold", color: colors.foreground },
    seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    liveRow: { flexDirection: "row", alignItems: "center", gap: 7 },
    livePulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#ef4444" },
    liveCard: {
      width: 155, backgroundColor: colors.card, borderRadius: 16, padding: 14, gap: 8,
      borderWidth: 1, borderColor: colors.border,
    },
    liveBadge: {
      flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start",
      backgroundColor: "#ef4444", paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
    },
    liveDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: "#fff" },
    liveBadgeTxt: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
    liveTeams: { fontSize: 13, fontFamily: "Inter_700Bold", color: colors.foreground, lineHeight: 18 },
    livePrize: { alignSelf: "flex-start", backgroundColor: colors.secondary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
    livePrizeTxt: { fontSize: 11, fontFamily: "Inter_700Bold", color: colors.foreground },
    matchRow: {
      flexDirection: "row", alignItems: "center", borderRadius: 16, padding: 13, gap: 12,
      marginBottom: 9, backgroundColor: colors.card,
      shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8,
      shadowOffset: { width: 0, height: 2 }, elevation: 3,
      borderWidth: 1, borderColor: colors.border,
    },
    sportBadge: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" },
    sportEmoji: { fontSize: 24 },
    sportImg: { width: 30, height: 30, resizeMode: "contain", tintColor: colors.foreground },
    matchInfo: { flex: 1 },
    matchTeams: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    matchMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2, color: colors.mutedForeground },
    matchRight: { alignItems: "flex-end", gap: 4 },
    matchPrize: { fontSize: 12, fontFamily: "Inter_700Bold", color: colors.foreground },
    votedChip: {
      flexDirection: "row", alignItems: "center", gap: 3,
      backgroundColor: colors.secondary, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
    },
    votedChipTxt: { fontSize: 10, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    matchFee: { fontSize: 11, fontFamily: "Inter_400Regular", color: colors.mutedForeground },
  });
}

export default function HomeScreen() {
  const colors = useColors();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { user, matches, userVotes, userAnswers } = useApp();
  const topInset    = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [bannerIdx, setBannerIdx] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  const liveMatches     = matches.filter((m) => m.status === "live");
  const upcomingMatches = matches.filter((m) => m.status === "upcoming").slice(0, 3);

  const go = (route: Href, params?: Record<string, string>) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (params) {
      router.push({ pathname: route as string, params } as Parameters<typeof router.push>[0]);
    } else {
      router.push(route);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── HEADER ── */}
      <View style={[styles.header, { paddingTop: topInset + 14, backgroundColor: colors.background }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.hi}>Hello</Text>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.name ?? "Player"}
            </Text>
          </View>
          <Pressable style={styles.balancePill} onPress={() => go("/(tabs)/wallet")}>
            <Text style={styles.balanceCoin}>🪙</Text>
            <Text style={styles.balancePillText}>Rs. {(user?.walletBalance ?? 0).toLocaleString()}</Text>
          </Pressable>
        </View>
        <View style={styles.chipRow}>
          {[
            { emoji: "⭐", label: `${user?.points ?? 0} pts` },
            { emoji: "📊", label: `${userVotes.length} Votes` },
            { emoji: "🧠", label: `${userAnswers.length} Quizzes` },
          ].map((c) => (
            <View key={c.label} style={styles.chip}>
              <Text style={styles.chipEmoji}>{c.emoji}</Text>
              <Text style={styles.chipText}>{c.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── BANNER CAROUSEL ── */}
      <View style={styles.bannerWrap}>
        <Animated.ScrollView
          horizontal pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={SW - 32}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false, listener: (e: NativeSyntheticEvent<NativeScrollEvent>) =>
              setBannerIdx(Math.max(0, Math.min(Math.round(e.nativeEvent.contentOffset.x / (SW - 32)), BANNERS.length - 1)))
            }
          )}
          scrollEventThrottle={16}
        >
          {BANNERS.map((b) => {
            const isLimeBg = !!b.cardBg;
            const tagBg     = isLimeBg ? "rgba(0,0,0,0.10)" : b.accentColor + "18";
            const tagBorder = isLimeBg ? "rgba(0,0,0,0.15)" : b.accentColor + "40";
            const tagTxt    = isLimeBg ? "#374151"           : b.accentColor;
            const ctaClr    = isLimeBg ? "#374151"           : b.accentColor;
            return (
              <Pressable
                key={b.id}
                style={({ pressed }) => [
                  styles.banner,
                  {
                    backgroundColor: b.cardBg ?? colors.card,
                    opacity: pressed ? 0.92 : 1,
                  },
                ]}
                onPress={() => go(b.route)}
              >
                {!isLimeBg && <View style={[styles.bannerAccentBar, { backgroundColor: b.accentColor }]} />}
                <View style={styles.bannerBody}>
                  <View style={[styles.bannerTag, { backgroundColor: tagBg, borderColor: tagBorder }]}>
                    <Text style={[styles.bannerTagTxt, { color: tagTxt }]}>{b.tag}</Text>
                  </View>
                  <Text style={styles.bannerTitle}>{b.title}</Text>
                  <Text style={styles.bannerSub}>{b.sub}</Text>
                  <View style={styles.bannerCta}>
                    <Text style={[styles.bannerCtaTxt, { color: ctaClr }]}>Open →</Text>
                  </View>
                </View>
                {!!b.emoji && (
                  <View style={styles.bannerEmojiWrap}>
                    <Text style={styles.bannerEmoji}>{b.emoji}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </Animated.ScrollView>
        <View style={styles.dots}>
          {BANNERS.map((b, i) => (
            <View key={i} style={[styles.dot, {
              backgroundColor: i === bannerIdx ? BANNERS[bannerIdx].accentColor : colors.border,
              width: i === bannerIdx ? 22 : 7,
            }]} />
          ))}
        </View>
      </View>

      {/* ── OUR SERVICES ── */}
      <View style={styles.featCard}>
        <View style={styles.featHeader}>
          <Text style={styles.featTitle}>Our Services</Text>
          <Text style={styles.featSub}>Tap to open</Text>
        </View>
        {Array.from({ length: Math.ceil(FEATURES.length / 3) }).map((_, rowIdx) => (
          <View key={rowIdx} style={styles.featRow}>
            {FEATURES.slice(rowIdx * 3, rowIdx * 3 + 3).map((f) => (
              <Pressable
                key={f.id}
                style={({ pressed }) => [styles.featItem, { opacity: pressed ? 0.72 : 1, transform: pressed ? [{ scale: 0.95 }] : [] }]}
                onPress={() => { if (!f.comingSoon) go(f.route, f.params); }}
              >
                <View style={{ position: "relative" }}>
                  <View style={[styles.iconCard3D, { opacity: f.comingSoon ? 0.6 : 1 }]}>
                    <View style={styles.iconHighlight} />
                    {f.image
                      ? <Image source={f.image} style={styles.featImage} />
                      : <Text style={styles.featEmoji}>{f.emoji}</Text>
                    }
                  </View>
                  {f.comingSoon && (
                    <View style={styles.comingSoonBadge}>
                      <Text style={styles.comingSoonBadgeTxt}>Soon</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.featLabel}>{f.label}</Text>
                {f.comingSoon && (
                  <Text style={styles.comingSoonTxt}>Coming Soon</Text>
                )}
              </Pressable>
            ))}
            {FEATURES.slice(rowIdx * 3, rowIdx * 3 + 3).length < 3 &&
              Array.from({ length: 3 - FEATURES.slice(rowIdx * 3, rowIdx * 3 + 3).length }).map((_, i) => (
                <View key={`empty-${i}`} style={styles.featItem} />
              ))}
          </View>
        ))}
      </View>

      {/* ── LIVE MATCHES ── */}
      {liveMatches.length > 0 && (
        <View style={styles.section}>
          <View style={styles.secRow}>
            <View style={styles.liveRow}>
              <View style={styles.livePulse} />
              <Text style={styles.secTitle}>Live Now</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {liveMatches.map((m) => (
              <Pressable key={m.id} style={({ pressed }) => [styles.liveCard, { opacity: pressed ? 0.9 : 1 }]} onPress={() => go({ pathname: "/predictions/[id]", params: { id: m.id } })}>
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveBadgeTxt}>LIVE</Text>
                </View>
                <Text style={styles.liveTeams} numberOfLines={2}>{m.team1}{"\n"}vs {m.team2}</Text>
                <View style={styles.livePrize}>
                  <Text style={styles.livePrizeTxt}>Rs. {m.prizeAmount.toLocaleString()}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* ── UPCOMING MATCHES ── */}
      <View style={styles.section}>
        <View style={styles.secRow}>
          <Text style={styles.secTitle}>Upcoming Matches</Text>
          <Pressable onPress={() => go("/(tabs)/predictions")}>
            <Text style={styles.seeAll}>See all →</Text>
          </Pressable>
        </View>
        {upcomingMatches.map((m) => {
          const voted = userVotes.find((v) => v.matchId === m.id || v.matchId.startsWith(m.id + "_"));
          const sportImage = m.sport === "ipl" ? iplIcon : m.sport === "psl" ? pslIcon : m.sport === "cricket" ? cricketIcon : null;
          const sportEmoji = m.sport === "football" ? "⚽" : "🏏";
          return (
            <Pressable key={m.id} style={({ pressed }) => [styles.matchRow, { opacity: pressed ? 0.9 : 1 }]} onPress={() => go({ pathname: "/predictions/[id]", params: { id: m.id } })}>
              <View style={styles.sportBadge}>
                {sportImage
                  ? <Image source={sportImage} style={styles.sportImg} />
                  : <Text style={styles.sportEmoji}>{sportEmoji}</Text>
                }
              </View>
              <View style={styles.matchInfo}>
                <Text style={styles.matchTeams} numberOfLines={1}>{m.team1} vs {m.team2}</Text>
                <Text style={styles.matchMeta}>{m.date} · {m.time}</Text>
              </View>
              <View style={styles.matchRight}>
                <Text style={styles.matchPrize}>Rs. {m.prizeAmount.toLocaleString()}</Text>
                {voted ? (
                  <View style={styles.votedChip}>
                    <Text style={{ fontSize: 10, color: colors.foreground }}>✓</Text>
                    <Text style={styles.votedChipTxt}>Voted</Text>
                  </View>
                ) : (
                  <Text style={styles.matchFee}>Rs. {m.entryFee}</Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
