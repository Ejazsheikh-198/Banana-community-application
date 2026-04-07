import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: SW } = Dimensions.get("window");

const SPORTS_CATEGORIES = [
  { id: "ipl", label: "🏆 IPL", color: "#7c3aed" },
  { id: "psl", label: "⭐ PSL", color: "#0ea5e9" },
  { id: "cricket", label: "🏏 Cricket", color: "#92400e" },
  { id: "football", label: "⚽ Football", color: "#dc2626" },
  { id: "chess", label: "♟ Chess", color: "#1e40af" },
  { id: "ludo", label: "🎲 Ludo", color: "#d97706" },
];

type Step = "phone" | "otp" | "name" | "categories";

export default function LoginScreen() {
  const colors  = useColors();
  const insets  = useSafeAreaInsets();
  const { login } = useApp();

  const [step, setStep]               = useState<Step>("phone");
  const [phone, setPhone]             = useState("");
  const [otp, setOtp]                 = useState(["", "", "", ""]);
  const [name, setName]               = useState("");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [loading, setLoading]         = useState(false);

  const otpRefs = useRef<(TextInput | null)[]>([null, null, null, null]);

  const stepIndex: Record<Step, number> = { phone: 0, otp: 1, name: 2, categories: 3 };
  const currentStep = stepIndex[step];

  const goNext = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === "phone") {
      if (phone.length < 10) {
        Alert.alert("Invalid", "Please enter a valid phone number (min 10 digits)");
        return;
      }
      setStep("otp");
    } else if (step === "otp") {
      const code = otp.join("");
      if (code.length < 4) {
        Alert.alert("Invalid OTP", "Please enter the 4-digit OTP");
        return;
      }
      if (code !== "1234") {
        Alert.alert("Wrong OTP", "Incorrect OTP. Please enter the correct code.");
        return;
      }
      setStep("name");
    } else if (step === "name") {
      if (name.trim().length < 2) {
        Alert.alert("Invalid Name", "Please enter your full name (min 2 characters)");
        return;
      }
      setStep("categories");
    } else if (step === "categories") {
      setLoading(true);
      await login(phone, name.trim());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setLoading(false);
    }
  };

  const handleOtpChange = (text: string, idx: number) => {
    const digit = text.replace(/[^0-9]/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[idx] = digit;
    setOtp(newOtp);
    if (digit && idx < 3) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (key: string, idx: number) => {
    if (key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const toggleCat = (id: string) => {
    Haptics.selectionAsync();
    setSelectedCats((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const canProceed =
    (step === "phone" && phone.length >= 10) ||
    (step === "otp" && otp.join("").length === 4) ||
    (step === "name" && name.trim().length >= 2) ||
    step === "categories";

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={[styles.inner, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoEmoji}>🏆</Text>
          </View>
          <Text style={[styles.appName, { color: colors.foreground }]}>Community Sports</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Predict. Play. Win Prizes!
          </Text>
        </View>

        <View style={styles.stepsRow}>
          {(["phone", "otp", "name", "categories"] as Step[]).map((s, i) => (
            <React.Fragment key={s}>
              <View style={[
                styles.stepDot,
                { backgroundColor: i <= currentStep ? colors.primary : colors.border },
              ]}>
                {i < currentStep ? (
                  <Feather name="check" size={12} color="#fff" />
                ) : (
                  <Text style={{ color: i === currentStep ? "#fff" : colors.mutedForeground, fontSize: 10, fontFamily: "Inter_700Bold" }}>
                    {i + 1}
                  </Text>
                )}
              </View>
              {i < 3 && (
                <View style={[styles.stepLine, { backgroundColor: i < currentStep ? colors.primary : colors.border }]} />
              )}
            </React.Fragment>
          ))}
        </View>

        {step === "phone" && (
          <View style={styles.card}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Enter your phone</Text>
            <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
              We'll send you a 4-digit OTP to verify
            </Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.secondary }]}>
              <Text style={[styles.prefix, { color: colors.mutedForeground }]}>+92</Text>
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="3XX-XXXXXXX"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, ""))}
                maxLength={11}
                autoFocus
              />
            </View>
            <View style={[styles.infoBox, { backgroundColor: colors.primary + "15" }]}>
              <Feather name="info" size={13} color={colors.primary} />
              <Text style={[styles.infoTxt, { color: colors.primary }]}>
                Demo mode — any 10-digit number works
              </Text>
            </View>
          </View>
        )}

        {step === "otp" && (
          <View style={styles.card}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Enter OTP</Text>
            <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
              4-digit code sent to +92{phone}
            </Text>
            <View style={styles.otpRow}>
              {otp.map((digit, i) => (
                <TextInput
                  key={i}
                  ref={(ref) => { otpRefs.current[i] = ref; }}
                  style={[
                    styles.otpBox,
                    {
                      borderColor: digit ? colors.primary : colors.border,
                      backgroundColor: colors.secondary,
                      color: colors.foreground,
                    },
                  ]}
                  maxLength={1}
                  keyboardType="number-pad"
                  value={digit}
                  onChangeText={(t) => handleOtpChange(t, i)}
                  onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, i)}
                  autoFocus={i === 0}
                />
              ))}
            </View>
            <View style={[styles.infoBox, { backgroundColor: "#fef9c3" }]}>
              <Feather name="info" size={13} color="#ca8a04" />
              <Text style={[styles.infoTxt, { color: "#ca8a04" }]}>
                Demo mode — enter OTP: 1234
              </Text>
            </View>
          </View>
        )}

        {step === "name" && (
          <View style={styles.card}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Your name</Text>
            <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
              How should we address you?
            </Text>
            <TextInput
              style={[styles.nameInput, { borderColor: colors.border, backgroundColor: colors.secondary, color: colors.foreground }]}
              placeholder="Full name..."
              placeholderTextColor={colors.mutedForeground}
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={canProceed ? goNext : undefined}
            />
            <View style={[styles.infoBox, { backgroundColor: colors.primary + "15" }]}>
              <Text style={[styles.infoTxt, { color: colors.primary }]}>
                🎁 You'll receive Rs. 100 welcome bonus!
              </Text>
            </View>
          </View>
        )}

        {step === "categories" && (
          <View style={styles.card}>
            <Text style={[styles.stepTitle, { color: colors.foreground }]}>Pick your sports</Text>
            <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
              Choose the ones you love (optional)
            </Text>
            <View style={styles.catsGrid}>
              {SPORTS_CATEGORIES.map((cat) => {
                const selected = selectedCats.includes(cat.id);
                return (
                  <Pressable
                    key={cat.id}
                    style={[
                      styles.catItem,
                      {
                        borderColor: selected ? cat.color : colors.border,
                        backgroundColor: selected ? cat.color + "18" : colors.secondary,
                        borderWidth: selected ? 2 : 1.5,
                      },
                    ]}
                    onPress={() => toggleCat(cat.id)}
                  >
                    <Text style={[styles.catLabel, { color: selected ? cat.color : colors.mutedForeground }]}>
                      {cat.label}
                    </Text>
                    {selected && <Feather name="check" size={14} color={cat.color} />}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.nextBtn,
            { backgroundColor: canProceed ? colors.primary : colors.border, opacity: pressed ? 0.88 : 1 },
          ]}
          onPress={goNext}
          disabled={!canProceed || loading}
        >
          <Text style={[styles.nextBtnTxt, { color: canProceed ? "#fff" : colors.mutedForeground }]}>
            {loading ? "Creating account..." : step === "categories" ? "Start Winning! 🎉" : "Continue →"}
          </Text>
        </Pressable>

        {step === "otp" && (
          <Pressable style={{ alignItems: "center", marginTop: 12 }} onPress={() => setStep("phone")}>
            <Text style={[styles.changePhone, { color: colors.mutedForeground }]}>← Change number</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { paddingHorizontal: 24, alignItems: "stretch", gap: 20 },
  hero: { alignItems: "center", gap: 8 },
  logoCircle: { width: 80, height: 80, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  logoEmoji: { fontSize: 36 },
  appName: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  tagline: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  stepsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  stepDot: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  stepLine: { flex: 1, height: 2, maxWidth: 40, marginHorizontal: 4 },
  card: { gap: 14 },
  stepTitle: { fontSize: 22, fontFamily: "Inter_700Bold" },
  stepSub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: -6 },
  inputWrap: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, gap: 8 },
  prefix: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  input: { flex: 1, fontSize: 18, fontFamily: "Inter_600SemiBold" },
  infoBox: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, padding: 12 },
  infoTxt: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  otpRow: { flexDirection: "row", gap: 12, justifyContent: "center" },
  otpBox: { width: 60, height: 66, borderRadius: 16, borderWidth: 2, textAlign: "center", fontSize: 28, fontFamily: "Inter_700Bold" },
  nameInput: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 17, fontFamily: "Inter_500Medium" },
  catsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catItem: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  catLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  nextBtn: { borderRadius: 16, paddingVertical: 16, alignItems: "center", marginTop: 4 },
  nextBtnTxt: { fontSize: 17, fontFamily: "Inter_700Bold" },
  changePhone: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
