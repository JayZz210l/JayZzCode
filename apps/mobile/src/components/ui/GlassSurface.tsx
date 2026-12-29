import { GlassView } from "expo-glass-effect";
import type { ReactNode, Ref } from "react";
import {
  Platform,
  View,
  type ColorValue,
  type ViewInstance,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { withUniwind } from "uniwind";

import { MOBILE_SHAPE } from "../../lib/designTokens";
import { cn } from "../../lib/cn";
import { themeColorWithAlpha } from "../../lib/mobileTheme";
import { useAppearancePreferences } from "../../features/settings/appearance/AppearancePreferencesProvider";
import { GlassBackdrop } from "./GlassBackdrop";

// Explicit mappings keep the native glassEffectStyle enum out of style-array conversion.
const ThemedGlassView = withUniwind(GlassView, {
  style: { fromClassName: "className" },
  tintColor: { fromClassName: "tintColorClassName", styleProperty: "accentColor" },
});

interface GlassSurfaceProps extends ViewProps {
  readonly ref?: Ref<ViewInstance>;
  readonly children: ReactNode;
  readonly glassEffectStyle?: "clear" | "regular" | "none";
  readonly isInteractive?: boolean;
  // null leaves UIKit's material untinted instead of applying the theme tint.
  readonly tintColor?: ColorValue | null;
  readonly tintColorClassName?: string;
  readonly chrome?: "default" | "none";
  readonly fallbackColor?: ColorValue;
  readonly fallbackClassName?: string;
}

export function GlassSurface({
  ref,
  children,
  glassEffectStyle = "regular",
  isInteractive = false,
  chrome = "default",
  tintColor,
  tintColorClassName,
  fallbackColor,
  fallbackClassName,
  className,
  style,
  ...props
}: GlassSurfaceProps) {
  const { themeAppearance, themeVariables, liquidGlass } = useAppearancePreferences();
  const isDarkMode = themeAppearance === "dark";
  const effectiveStyle = glassEffectStyle === "none" ? "none" : liquidGlass.effect;
  const useNativeGlass = liquidGlass.useNativeGlass && effectiveStyle !== "none";
  const hasShadow = chrome !== "none" && Platform.OS !== "android";
  const surfaceStyle: ViewStyle = {
    borderRadius: MOBILE_SHAPE.glass,
    overflow: useNativeGlass && isInteractive ? undefined : "hidden",
    shadowColor: hasShadow ? "#000000" : "transparent",
    shadowOpacity: hasShadow ? (isDarkMode ? 0.22 : 0.08) : 0,
    shadowRadius: hasShadow ? 28 : 0,
    shadowOffset: { width: 0, height: hasShadow ? 14 : 0 },
    elevation: hasShadow ? 12 : 0,
  };

  if (useNativeGlass) {
    const nativeBackgroundStyle: ViewStyle | undefined =
      chrome === "none"
        ? undefined
        : {
            backgroundColor:
              effectiveStyle === "clear"
                ? "transparent"
                : themeColorWithAlpha(
                    themeVariables["--color-glass-surface"],
                    Math.min(0.88, Number((liquidGlass.fallbackAlpha * 0.85).toFixed(2))),
                  ),
          };
    const resolvedTintColor =
      tintColor === null
        ? undefined
        : tintColor !== undefined
          ? String(tintColor)
          : tintColorClassName !== undefined
            ? undefined
            : themeColorWithAlpha(themeVariables["--color-glass-tint"], liquidGlass.tintAlpha);
    const resolvedTintColorClassName =
      tintColor === null || tintColor !== undefined ? undefined : tintColorClassName;

    return (
      <ThemedGlassView
        {...props}
        ref={ref}
        className={cn(
          chrome === "none"
            ? "border-0 border-transparent bg-transparent"
            : "border border-border bg-transparent",
          className,
        )}
        glassEffectStyle={effectiveStyle}
        isInteractive={isInteractive}
        tintColor={resolvedTintColor}
        tintColorClassName={resolvedTintColorClassName}
        colorScheme={isDarkMode ? "dark" : "light"}
        style={[surfaceStyle, nativeBackgroundStyle, style]}
      >
        {children}
      </ThemedGlassView>
    );
  }

  return (
    <View
      {...props}
      ref={ref}
      className={cn(
        chrome === "none" ? "border-0 border-transparent" : "border border-border",
        fallbackClassName,
        className,
      )}
      style={[surfaceStyle, style]}
    >
      <GlassBackdrop fallbackColor={fallbackColor} />
      {children}
    </View>
  );
}
