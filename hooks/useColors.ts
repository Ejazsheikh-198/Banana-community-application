import { useContext } from "react";
import { ThemeContext } from "@/context/ThemeContext";
import colors from "@/constants/colors";

export function useColors() {
  const { theme } = useContext(ThemeContext);
  const palette = theme === "dark" ? colors.dark : colors.light;
  return { ...palette, radius: colors.radius };
}
