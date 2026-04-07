import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const QUICK_ACTIONS = [
  { id: "jazzcash",  icon: "smartphone",  emoji: "📱", label: "JazzCash\nTopup",       color: "#e11d48", bg: "#fff0f3" },
  { id: "easypaisa", icon: "credit-card", emoji: "💳", label: "EasyPaisa\nTopup",      color: "#16a34a", bg: "#f0fdf4" },
  { id: "bundles",   icon: "package",     emoji: "📦", label: "Load &\nBundles",        color: "#7c3aed", bg: "#f5f3ff" },
  { id: "prizes",    icon: "award",       emoji: "🏆", label: "Prize\nHistory",         color: "#d97706", bg: "#fffbeb" },
  { id: "history",   icon: "list",        emoji: "🧾", label: "Transaction\nHistory",   color: "#2563eb", bg: "#eff6ff" },
  { id: "transfer",  icon: "send",        emoji: "💸", label: "Transfer\nFunds",         color: "#0891b2", bg: "#ecfeff" },
];

const TOPUP_AMOUNTS = [100, 200, 500, 1000];

export default function WalletScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, transactions, addBalance } = useApp();
  const { theme, toggleTheme } = useTheme();
  const topInset    = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const [modalVisible,   setModalVisible]   = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [activeMethod,   setActiveMethod]   = useState<"JazzCash" | "EasyPaisa">("JazzCash");
  const [selectedAmount, setSelectedAmount] = useState(200);
  const [customAmount,   setCustomAmount]   = useState("");
  const [processing,     setProcessing]     = useState(false);

  const prizeTxns  = transactions.filter((t) => t.type === "prize");
  const finalAmount = customAmount ? parseInt(customAmount) || 0 : selectedAmount;

  const handleAction = (id: string) => {
    Haptics.selectionAsync();
    if (id === "jazzcash") {
      setActiveMethod("JazzCash");
      setModalVisible(true);
    } else if (id === "easypaisa") {
      setActiveMethod("EasyPaisa");
      setModalVisible(true);
    } else {
      setHistoryVisible(true);
    }
  };

  const handleTopup = async () => {
    if (!finalAmount || finalAmount < 50) {
      Alert.alert("Low Amount", "Minimum top-up is Rs. 50");
      return;
    }
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1500));
    await addBalance(finalAmount, activeMethod);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setModalVisible(false);
    setCustomAmount("");
    setProcessing(false);
    Alert.alert("Success!", `Rs. ${finalAmount} added via ${activeMethod} 🎉`);
  };

  const getIconAndColor = (type: string) => {
    switch (type) {
      case "topup":  return { icon: "arrow-down-circle" as const, color: "#16a34a" };
      case "debit":  return { icon: "arrow-up-circle"   as const, color: "#ef4444" };
      case "prize":  return { icon: "award"             as const, color: "#d97706" };
      case "refund": return { icon: "refresh-cw"        as const, color: "#7c3aed" };
      default:       return { icon: "circle"            as const, color: colors.mutedForeground };
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomInset + 24 }}
      >
        <View style={[styles.balanceCard, { paddingTop: topInset + 16, backgroundColor: colors.card }]}>
          <View style={styles.balanceInner}>
            <View>
              <View style={styles.balanceLabelRow}>
                <Text style={[styles.balanceLabelText, { color: colors.mutedForeground }]}>Balance</Text>
              </View>
              <Text style={[styles.balanceAmount, { color: colors.foreground }]}>Rs. {(user?.walletBalance ?? 0).toLocaleString()}</Text>
            </View>
            <Pressable
              style={styles.historyBtn}
              onPress={() => { Haptics.selectionAsync(); setHistoryVisible(true); }}
            >
              <Text style={[styles.historyBtnText, { color: colors.mutedForeground }]}>Transaction{"\n"}History →</Text>
            </Pressable>
          </View>
          <View style={styles.pointsRow}>
            <View style={[styles.pointsChip, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.pointsText, { color: colors.foreground }]}>{user?.points ?? 0} Points</Text>
            </View>
            <View style={[styles.pointsChip, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.pointsText, { color: colors.foreground }]}>{prizeTxns.length} Prizes Won</Text>
            </View>
          </View>
        </View>

        <View style={[styles.actionsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <Pressable
                key={action.id}
                style={({ pressed }) => [styles.actionItem, { opacity: pressed ? 0.8 : 1 }]}
                onPress={() => handleAction(action.id)}
              >
                <View style={[styles.actionIconBox, { backgroundColor: action.color + "18" }]}>
                  <Feather name={action.icon as React.ComponentProps<typeof Feather>["name"]} size={22} color={action.color} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.mutedForeground }]}>
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={[styles.recentTitle, { color: colors.foreground }]}>Recent Activity</Text>
            <Pressable onPress={() => setHistoryVisible(true)}>
              <Text style={[styles.seeAll, { color: colors.foreground }]}>See all</Text>
            </Pressable>
          </View>
          {transactions.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
              <Text style={styles.emptyEmoji}>💰</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No transactions yet.{"\n"}Top up to get started!
              </Text>
            </View>
          ) : (
            transactions.slice(0, 5).map((item) => {
              const txColor = item.type === "debit" ? "#ef4444" : item.type === "prize" ? "#d97706" : "#16a34a";
              const txEmoji = item.type === "debit" ? "↑" : "↓";
              return (
                <View key={item.id} style={[styles.txItem, { backgroundColor: colors.card }]}>
                  <View style={[styles.txIcon, { backgroundColor: txColor + "22" }]}>
                    <Text style={[styles.txEmoji, { color: txColor }]}>{txEmoji}</Text>
                  </View>
                  <View style={styles.txInfo}>
                    <Text style={[styles.txDesc, { color: colors.foreground }]} numberOfLines={1}>
                      {item.description}
                    </Text>
                    <Text style={[styles.txDate, { color: colors.mutedForeground }]}>
                      {new Date(item.timestamp).toLocaleDateString("en-US", { day: "numeric", month: "short" })}
                      {" · "}
                      {new Date(item.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </View>
                  <Text style={[styles.txAmount, { color: item.type === "debit" ? "#ef4444" : "#16a34a" }]}>
                    {item.type === "debit" ? "-" : "+"}Rs. {item.amount}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        <View style={[styles.themeSection, { backgroundColor: colors.card }]}>
          <View style={styles.themeRow}>
            <View style={styles.themeLeft}>
              <Text style={{ fontSize: 22 }}>{theme === "dark" ? "🌙" : "☀️"}</Text>
              <View>
                <Text style={[styles.themeLabel, { color: colors.foreground }]}>
                  {theme === "dark" ? "Dark Theme" : "Light Theme"}
                </Text>
                <Text style={[styles.themeSub, { color: colors.mutedForeground }]}>
                  {theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                </Text>
              </View>
            </View>
            <Switch
              value={theme === "dark"}
              onValueChange={() => { Haptics.selectionAsync(); toggleTheme(); }}
              trackColor={{ false: "#e2e8f0", true: "#16a34a" }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalEmoji}>{activeMethod === "JazzCash" ? "📱" : "💳"}</Text>
              <View>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>{activeMethod} Top-up</Text>
                <Text style={[styles.modalSub, { color: colors.mutedForeground }]}>Select amount to add</Text>
              </View>
              <Pressable style={styles.modalClose} onPress={() => setModalVisible(false)}>
                <Feather name="x" size={20} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Quick amounts</Text>
            <View style={styles.amtGrid}>
              {TOPUP_AMOUNTS.map((amt) => (
                <Pressable
                  key={amt}
                  style={[
                    styles.amtBtn,
                    {
                      backgroundColor: selectedAmount === amt && !customAmount ? colors.primary : colors.secondary,
                      borderColor: selectedAmount === amt && !customAmount ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => { setSelectedAmount(amt); setCustomAmount(""); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.amtText, { color: selectedAmount === amt && !customAmount ? "#fff" : colors.foreground }]}>
                    Rs. {amt}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Or custom amount</Text>
            <TextInput
              style={[styles.customInput, { borderColor: customAmount ? colors.primary : colors.border, color: colors.foreground, backgroundColor: colors.secondary }]}
              placeholder="Enter amount..."
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              value={customAmount}
              onChangeText={(v) => { setCustomAmount(v); if (v) setSelectedAmount(0); }}
            />

            <View style={[styles.demoNote, { backgroundColor: "#fef9c3" }]}>
              <Feather name="info" size={13} color="#ca8a04" />
              <Text style={[styles.demoNoteText, { color: "#ca8a04" }]}>Demo mode — no real payment processed</Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.topupConfirmBtn, { backgroundColor: colors.primary, opacity: processing || pressed ? 0.85 : 1 }]}
              onPress={handleTopup}
              disabled={processing}
            >
              <Text style={styles.topupConfirmText}>
                {processing ? "Processing..." : `Add Rs. ${finalAmount || selectedAmount} via ${activeMethod}`}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={historyVisible} animationType="slide" transparent onRequestClose={() => setHistoryVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.card, maxHeight: "80%" }]}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Feather name="list" size={22} color={colors.primary} />
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Transaction History</Text>
              <Pressable style={styles.modalClose} onPress={() => setHistoryVisible(false)}>
                <Feather name="x" size={20} color={colors.mutedForeground} />
              </Pressable>
            </View>
            <FlatList
              data={transactions}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingBottom: 20 }}
              ListEmptyComponent={
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyEmoji}>📄</Text>
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No transactions yet</Text>
                </View>
              }
              renderItem={({ item }) => {
                const { icon, color } = getIconAndColor(item.type);
                return (
                  <View style={[styles.txItem, { backgroundColor: colors.secondary }]}>
                    <View style={[styles.txIcon, { backgroundColor: color + "22" }]}>
                      <Feather name={icon} size={18} color={color} />
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={[styles.txDesc, { color: colors.foreground }]} numberOfLines={1}>{item.description}</Text>
                      <Text style={[styles.txDate, { color: colors.mutedForeground }]}>
                        {new Date(item.timestamp).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                      </Text>
                    </View>
                    <Text style={[styles.txAmount, { color: item.type === "debit" ? "#ef4444" : "#16a34a" }]}>
                      {item.type === "debit" ? "-" : "+"}Rs. {item.amount}
                    </Text>
                  </View>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  balanceCard: { paddingHorizontal: 20, paddingBottom: 16 },
  balanceInner: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  balanceLabelRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 },
  balanceLabelText: { color: "rgba(0,0,0,0.6)", fontSize: 13, fontFamily: "Inter_500Medium" },
  balanceAmount: { color: "#0D0D0D", fontSize: 32, fontFamily: "Inter_700Bold" },
  historyBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  historyBtnText: { color: "rgba(0,0,0,0.65)", fontSize: 12, fontFamily: "Inter_500Medium", textAlign: "right", lineHeight: 16 },
  pointsRow: { flexDirection: "row", gap: 10 },
  pointsChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  pointsText: { color: "#0D0D0D", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  actionsCard: { marginHorizontal: 16, marginTop: 12, borderRadius: 20, padding: 20, shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6, borderWidth: 1, borderColor: "#222222" },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 20 },
  actionItem: { width: "30%", alignItems: "center", gap: 8 },
  actionIconBox: { width: 62, height: 62, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  actionEmoji: { fontSize: 28 },
  actionLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center", lineHeight: 15 },
  recentSection: { paddingHorizontal: 16, marginTop: 24, gap: 10 },
  recentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  recentTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emptyCard: { alignItems: "center", paddingVertical: 32, gap: 8 },
  emptyEmoji: { fontSize: 36 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  txItem: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 12, gap: 12 },
  txIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  txEmoji: { fontSize: 16, fontFamily: "Inter_700Bold" },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 14, fontFamily: "Inter_500Medium" },
  txDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  txAmount: { fontSize: 14, fontFamily: "Inter_700Bold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#e2e8f0", alignSelf: "center", marginBottom: 16 },
  modalHeader: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 20 },
  modalEmoji: { fontSize: 28 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold", flex: 1 },
  modalSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  modalClose: { padding: 4 },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 },
  amtGrid: { flexDirection: "row", gap: 10, marginBottom: 16 },
  amtBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, alignItems: "center" },
  amtText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  customInput: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: "Inter_400Regular", marginBottom: 14 },
  demoNote: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, padding: 10, marginBottom: 14 },
  demoNoteText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  topupConfirmBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  topupConfirmText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  themeSection: { marginHorizontal: 16, marginTop: 14, borderRadius: 16, padding: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  themeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  themeLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  themeLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  themeSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
