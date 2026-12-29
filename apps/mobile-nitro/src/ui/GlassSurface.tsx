import { useAtomValue } from "@effect/atom-react";
import {
  resolveMobileLiquidGlassPresentation,
  type MobileLiquidGlassPresentation,
} from "@t3tools/client-runtime/liquid-glass";
import { useMemo, type ReactNode } from "react";
import { Platform } from "nitro-ui-core";
import {
  isLiquidGlassSupported,
  LiquidGlassView,
  type LiquidGlassColorScheme,
  type LiquidGlassEffect,
} from "nitro-ui-glass";
import { View, type ColorValue, type ViewProps } from "nitro-ui-renderer";

import { liquidGlassPreferenceAtom } from "../state/preferences.ts";
import { colorWithAlpha, useTheme } from "./theme.ts";

const glassSupported = Platform.OS === "ios" && isLiquidGlassSupported;

export function useLiquidGlassPresentation(
  isDarkOverride?: boolean,
): MobileLiquidGlassPresentation {
  const theme = useTheme();
  const preference = useAtomValue(liquidGlassPreferenceAtom);
  const isDark = isDarkOverride ?? theme.appearance === "dark";
  return useMemo(
    () =>
      resolveMobileLiquidGlassPresentation({
        material: preference.material,
        opacity: preference.opacity,
        isDark,
        supportsNativeGlass: glassSupported,
      }),
    [preference.material, preference.opacity, isDark],
  );
}

/**
 * apps/mobile's floating glass: Liquid Glass on iOS 26+, else the theme's glass fallback with a rim.
 * `interactive` gives tappable glass UIKit's press response.
 */
export function GlassSurface(props: {
  readonly cornerRadius: number;
  readonly interactive?: boolean;
  readonly effect?: LiquidGlassEffect;
  readonly tintColor?: ColorValue | null;
  readonly colorScheme?: LiquidGlassColorScheme;
  readonly chrome?: "default" | "none";
  readonly fallbackColor?: string;
  readonly layout?: ViewProps["layout"];
  readonly children?: ReactNode;
}) {
  const theme = useTheme();
  const presentation = useLiquidGlassPresentation(
    props.colorScheme === "dark" ? true : props.colorScheme === "light" ? false : undefined,
  );
  const effectiveEffect: LiquidGlassEffect = props.effect === "none" ? "none" : presentation.effect;
  const useNativeGlass = presentation.useNativeGlass && effectiveEffect !== "none";
  if (useNativeGlass) {
    const resolvedTintColor =
      props.tintColor === null
        ? undefined
        : props.tintColor !== undefined
          ? props.tintColor
          : props.chrome === "none"
            ? undefined
            : colorWithAlpha(theme.glassTint, presentation.tintAlpha);
    return (
      <LiquidGlassView
        interactive={props.interactive ?? false}
        effect={effectiveEffect}
        colorScheme={props.colorScheme ?? theme.appearance}
        {...(resolvedTintColor === undefined ? {} : { tintColor: resolvedTintColor })}
        style={{ cornerRadius: props.cornerRadius }}
        layout={props.layout}
      >
        {props.children}
      </LiquidGlassView>
    );
  }
  const rawFallback = props.fallbackColor ?? theme.glassFallback;
  const background = colorWithAlpha(
    rawFallback,
    presentation.isSolid || Platform.OS !== "ios" ? 1 : presentation.fallbackAlpha,
  );
  return (
    <View
      layout={props.chrome === "none" ? props.layout : { ...props.layout, borderWidth: 1 }}
      style={{
        background,
        ...(props.chrome === "none" ? {} : { borderColor: theme.border }),
        cornerRadius: props.cornerRadius,
      }}
    >
      {props.children}
    </View>
  );
}
