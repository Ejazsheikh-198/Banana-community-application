import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

type Sport = "cricket" | "football" | "ipl" | "psl";

const SPORT_CONFIG: Record<Sport, { label: string; icon: React.ComponentProps<typeof Feather>["name"]; color: string }> = {
  ipl: { label: "IPL", icon: "trending-up", color: "#7c3aed" },
  psl: { label: "PSL", icon: "star", color: "#0ea5e9" },
  cricket: { label: "Cricket", icon: "circle", color: "#92400e" },
  football: { label: "Football", icon: "globe", color: "#dc2626" },
};

interface Props {
  sport: Sport;
  size?: "sm" | "md";
}

export function SportBadge({ sport, size = "md" }: Props) {
  const config = SPORT_CONFIG[sport];
  const isSmall = size === "sm";

  return (
    <View style={[styles.badge, { backgroundColor: config.color + "22" }]}>
      <Feather name={config.icon} size={isSmall ? 10 : 12} color={config.color} />
      <Text style={[styles.label, { color: config.color, fontSize: isSmall ? 10 : 11 }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  label: {
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
});
