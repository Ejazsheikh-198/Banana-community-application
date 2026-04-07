import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

interface Props {
  amount: number;
  size?: "sm" | "md" | "lg";
}

export function PrizeTag({ amount, size = "md" }: Props) {
  const fontSize = size === "sm" ? 11 : size === "lg" ? 18 : 13;
  const iconSize = size === "sm" ? 10 : size === "lg" ? 16 : 12;
  const padding = size === "sm"
    ? { paddingHorizontal: 8, paddingVertical: 3 }
    : size === "lg"
    ? { paddingHorizontal: 14, paddingVertical: 7 }
    : { paddingHorizontal: 10, paddingVertical: 4 };

  return (
    <View style={[styles.container, padding]}>
      <Feather name="award" size={iconSize} color="#d97706" />
      <Text style={[styles.text, { fontSize }]}>
        Rs. {amount.toLocaleString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fef3c7",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  text: {
    fontFamily: "Inter_700Bold",
    color: "#d97706",
  },
});
