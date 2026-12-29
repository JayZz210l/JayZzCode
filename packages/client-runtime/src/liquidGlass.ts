import {
  DEFAULT_GLASS_MATERIAL,
  DEFAULT_GLASS_OPACITY,
  MAX_GLASS_OPACITY,
  MIN_GLASS_OPACITY,
  type GlassMaterial,
} from "@t3tools/contracts/settings";

export const GLASS_MATERIAL_OPTIONS = ["clear", "tinted", "standard"] as const;

export interface WebLiquidGlassInput {
  readonly material: GlassMaterial;
  readonly opacity: number;
  readonly isDark: boolean;
  readonly windowActive?: boolean;
  readonly reducedTransparency?: boolean;
  readonly highContrast?: boolean;
}

export interface WebLiquidGlassTokens {
  readonly effectiveMaterial: GlassMaterial;
  readonly isSolid: boolean;
  readonly useBackdropFilter: boolean;
  readonly opacityPercent: number;
  readonly blurPx: number;
  readonly saturation: number;
  readonly brightness: number;
  readonly rimOpacity: number;
  readonly shadowStrength: number;
  readonly backdropFilterCss: string;
}

export interface MobileLiquidGlassInput {
  readonly material: GlassMaterial;
  readonly opacity: number;
  readonly isDark: boolean;
  readonly supportsNativeGlass: boolean;
  readonly reducedTransparency?: boolean;
}

export interface MobileLiquidGlassPresentation {
  readonly effectiveMaterial: GlassMaterial;
  readonly useNativeGlass: boolean;
  readonly effect: "clear" | "regular" | "none";
  readonly tintAlpha: number;
  readonly fallbackAlpha: number;
  readonly blurIntensity: number;
  readonly isSolid: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export interface AppearanceOnboardingVisibilityInput {
  readonly hydrated: boolean;
  readonly completedAt: string | null;
  readonly forceOpen?: boolean;
  readonly suppressed?: boolean;
}

export function shouldShowAppearanceOnboarding(
  input: AppearanceOnboardingVisibilityInput,
): boolean {
  if (input.forceOpen) {
    return true;
  }
  if (input.suppressed || !input.hydrated) {
    return false;
  }
  return input.completedAt === null;
}

export function clampGlassOpacity(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_GLASS_OPACITY;
  }
  return Math.round(clamp(value, MIN_GLASS_OPACITY, MAX_GLASS_OPACITY));
}

export function normalizeGlassMaterial(value: unknown): GlassMaterial {
  if (value === "clear" || value === "tinted" || value === "standard") {
    return value;
  }
  return DEFAULT_GLASS_MATERIAL;
}

export function resolveWebLiquidGlassTokens(input: WebLiquidGlassInput): WebLiquidGlassTokens {
  const opacity = clampGlassOpacity(input.opacity);
  const windowActive = input.windowActive ?? true;
  const reducedTransparency = input.reducedTransparency ?? false;
  const highContrast = input.highContrast ?? false;

  if (input.material === "standard" || opacity >= MAX_GLASS_OPACITY || reducedTransparency) {
    return {
      effectiveMaterial: "standard",
      isSolid: true,
      useBackdropFilter: false,
      opacityPercent: 100,
      blurPx: 0,
      saturation: 1,
      brightness: 1,
      rimOpacity: 0,
      shadowStrength: windowActive ? 0.65 : 0.4,
      backdropFilterCss: "none",
    };
  }

  const isClear = input.material === "clear";
  let opacityPercent = isClear
    ? clamp(
        Math.round(opacity * (input.isDark ? 0.35 : 0.42)),
        input.isDark ? 14 : 18,
        input.isDark ? 72 : 76,
      )
    : clamp(
        Math.round(opacity * (input.isDark ? 0.6 : 0.72)),
        input.isDark ? 22 : 28,
        input.isDark ? 88 : 92,
      );
  let blurPx = isClear ? (input.isDark ? 20 : 16) : input.isDark ? 28 : 24;
  let saturation = isClear ? (input.isDark ? 1.95 : 2.05) : input.isDark ? 1.75 : 1.85;
  let brightness = isClear ? (input.isDark ? 1.14 : 1.1) : input.isDark ? 1.08 : 1.07;
  let rimOpacity = isClear ? 1 : input.isDark ? 0.92 : 0.95;
  let shadowStrength = 1;

  if (highContrast) {
    opacityPercent = Math.max(opacityPercent, 88);
    blurPx = Math.min(blurPx, 12);
    rimOpacity = 0.7;
  }

  if (!windowActive) {
    opacityPercent = Math.min(96, opacityPercent + 10);
    saturation = 0.92;
    brightness = 1;
    rimOpacity = roundTo(rimOpacity * 0.5, 2);
    shadowStrength = 0.55;
  }

  return {
    effectiveMaterial: input.material,
    isSolid: false,
    useBackdropFilter: true,
    opacityPercent: Math.round(opacityPercent),
    blurPx,
    saturation: roundTo(saturation, 2),
    brightness: roundTo(brightness, 2),
    rimOpacity,
    shadowStrength,
    backdropFilterCss: `blur(${blurPx}px) saturate(${roundTo(saturation, 2)}) brightness(${roundTo(brightness, 2)})`,
  };
}

export function resolveMobileLiquidGlassPresentation(
  input: MobileLiquidGlassInput,
): MobileLiquidGlassPresentation {
  const opacity = clampGlassOpacity(input.opacity);
  const reducedTransparency = input.reducedTransparency ?? false;

  if (input.material === "standard" || opacity >= MAX_GLASS_OPACITY || reducedTransparency) {
    return {
      effectiveMaterial: "standard",
      useNativeGlass: false,
      effect: "none",
      tintAlpha: 0,
      fallbackAlpha: 1,
      blurIntensity: 0,
      isSolid: true,
    };
  }

  const normalizedSlider = (opacity - MIN_GLASS_OPACITY) / (MAX_GLASS_OPACITY - MIN_GLASS_OPACITY);

  if (input.material === "clear") {
    return {
      effectiveMaterial: "clear",
      useNativeGlass: input.supportsNativeGlass,
      effect: "clear",
      tintAlpha: roundTo(clamp(0.08 + normalizedSlider * 0.22, 0.08, 0.34), 2),
      fallbackAlpha: roundTo(clamp((opacity - (input.isDark ? 14 : 10)) / 100, 0.45, 0.92), 2),
      blurIntensity: Math.round(52 + normalizedSlider * 28),
      isSolid: false,
    };
  }

  return {
    effectiveMaterial: "tinted",
    useNativeGlass: input.supportsNativeGlass,
    effect: "regular",
    tintAlpha: roundTo(clamp(0.16 + normalizedSlider * 0.32, 0.16, 0.52), 2),
    fallbackAlpha: roundTo(clamp(opacity / 100, 0.55, 0.96), 2),
    blurIntensity: Math.round(68 + normalizedSlider * 26),
    isSolid: false,
  };
}
