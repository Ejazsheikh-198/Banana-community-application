import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useColors } from "@/hooks/useColors";
import { useTheme } from "@/context/ThemeContext";

type IconName = React.ComponentProps<typeof Feather>["name"];

const TAB_CONFIG: Record<string, { label: string; icon: IconName; iconFocused: IconName }> = {
  index:       { label: "Home",   icon: "home",        iconFocused: "home"        },
  leaderboard: { label: "Rank",   icon: "award",       iconFocused: "award"       },
  wallet:      { label: "Wallet", icon: "credit-card", iconFocused: "credit-card" },
};

const VISIBLE_ROUTES = ["index", "leaderboard", "wallet"];

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const colors   = useColors();
  const { theme } = useTheme();
  const insets   = useSafeAreaInsets();
  const isWeb    = Platform.OS === "web";
  const isIOS    = Platform.OS === "ios";
  const isDark   = theme === "dark";

  const visibleRoutes = state.routes.filter((r) => VISIBLE_ROUTES.includes(r.name));

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: isIOS ? "transparent" : colors.card,
          paddingBottom: isWeb ? 12 : insets.bottom + 4,
          shadowColor: "#000",
          shadowOpacity: isDark ? 0.35 : 0.07,
        },
      ]}
    >
      {/* iOS blur background */}
      {isIOS && (
        <BlurView
          intensity={88}
          tint={isDark ? "dark" : "extraLight"}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: isDark ? "rgba(26,34,0,0.90)" : "rgba(255,255,255,0.90)" },
          ]}
        />
      )}

      {visibleRoutes.map((route) => {
        const isFocused = state.index === state.routes.findIndex((r) => r.name === route.name);
        const cfg       = TAB_CONFIG[route.name];

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.75 : 1 }]}
            accessibilityLabel={cfg.label}
          >
            <Feather
              name={isFocused ? cfg.iconFocused : cfg.icon}
              size={22}
              color={colors.foreground}
            />
            <Text style={[styles.label, { color: colors.foreground }]}>
              {cfg.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 10,
    paddingHorizontal: 16,
    borderTopWidth: 0,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -3 },
    elevation: 14,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 4,
    paddingVertical: 2,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
});

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index"       options={{ title: "Home"   }} />
      <Tabs.Screen name="leaderboard" options={{ title: "Rank"   }} />
      <Tabs.Screen name="wallet"      options={{ title: "Wallet" }} />
      <Tabs.Screen name="predictions" options={{ href: null }}      />
      <Tabs.Screen name="quiz"        options={{ href: null }}      />
      <Tabs.Screen name="games"       options={{ href: null }}      />
    </Tabs>
  );
}
