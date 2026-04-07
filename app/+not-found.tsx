import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

export default function NotFoundScreen() {
  const colors = useColors();
  return (
    <>
      <Stack.Screen options={{ title: "Not Found" }} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ fontSize: 56 }}>🏟️</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>Page Not Found</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          This screen doesn't exist yet.
        </Text>
        <Link href="/(tabs)" style={[styles.link, { color: colors.primary }]}>
          Go to Home →
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", textAlign: "center" },
  sub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },
  link: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 8 },
});
