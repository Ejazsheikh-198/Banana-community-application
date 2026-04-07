import { router, useSegments } from "expo-router";
import React, { useEffect } from "react";
import { useApp } from "@/context/AppContext";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useApp();
  const segments = useSegments();

  useEffect(() => {
    const inTabsGroup = segments[0] === "(tabs)";
    if (!isLoggedIn && inTabsGroup) {
      router.replace("/login");
    } else if (isLoggedIn && segments[0] === "login") {
      router.replace("/(tabs)");
    }
  }, [isLoggedIn, segments]);

  return <>{children}</>;
}
