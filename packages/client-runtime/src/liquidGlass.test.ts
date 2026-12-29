import { describe, expect, it } from "vite-plus/test";

import {
  clampGlassOpacity,
  normalizeGlassMaterial,
  resolveMobileLiquidGlassPresentation,
  resolveWebLiquidGlassTokens,
  shouldShowAppearanceOnboarding,
} from "./liquidGlass.ts";

describe("liquidGlass", () => {
  it("normalizes and clamps material and opacity values", () => {
    expect(normalizeGlassMaterial("clear")).toBe("clear");
    expect(normalizeGlassMaterial("tinted")).toBe("tinted");
    expect(normalizeGlassMaterial("standard")).toBe("standard");
    expect(normalizeGlassMaterial("unknown")).toBe("tinted");

    expect(clampGlassOpacity(10)).toBe(40);
    expect(clampGlassOpacity(80)).toBe(80);
    expect(clampGlassOpacity(140)).toBe(100);
    expect(clampGlassOpacity(Number.NaN)).toBe(80);
  });

  it("resolves solid fast-path when material is standard, opacity is 100, or reduced transparency is active", () => {
    for (const input of [
      { material: "standard" as const, opacity: 80, isDark: false },
      { material: "clear" as const, opacity: 100, isDark: true },
      { material: "tinted" as const, opacity: 70, isDark: false, reducedTransparency: true },
    ]) {
      const tokens = resolveWebLiquidGlassTokens(input);
      expect(tokens.isSolid).toBe(true);
      expect(tokens.useBackdropFilter).toBe(false);
      expect(tokens.opacityPercent).toBe(100);
      expect(tokens.backdropFilterCss).toBe("none");
    }
  });

  it("differentiates clear and tinted optics, enforces high contrast floor, and dims inactive windows", () => {
    const clearLight = resolveWebLiquidGlassTokens({
      material: "clear",
      opacity: 80,
      isDark: false,
      windowActive: true,
    });
    const clearDark = resolveWebLiquidGlassTokens({
      material: "clear",
      opacity: 80,
      isDark: true,
      windowActive: true,
    });
    const tintedLight = resolveWebLiquidGlassTokens({
      material: "tinted",
      opacity: 80,
      isDark: false,
      windowActive: true,
    });
    const tintedDark = resolveWebLiquidGlassTokens({
      material: "tinted",
      opacity: 80,
      isDark: true,
      windowActive: true,
    });
    const tintedInactive = resolveWebLiquidGlassTokens({
      material: "tinted",
      opacity: 80,
      isDark: false,
      windowActive: false,
    });
    const highContrast = resolveWebLiquidGlassTokens({
      material: "clear",
      opacity: 40,
      isDark: true,
      highContrast: true,
    });

    expect(tintedLight).toMatchObject({
      opacityPercent: 58,
      blurPx: 24,
      saturation: 1.85,
      brightness: 1.07,
      rimOpacity: 0.95,
    });
    expect(tintedDark).toMatchObject({
      opacityPercent: 48,
      blurPx: 28,
      saturation: 1.75,
      brightness: 1.08,
      rimOpacity: 0.92,
    });
    expect(clearLight).toMatchObject({
      opacityPercent: 34,
      blurPx: 16,
      saturation: 2.05,
      brightness: 1.1,
      rimOpacity: 1,
    });
    expect(clearDark).toMatchObject({
      opacityPercent: 28,
      blurPx: 20,
      saturation: 1.95,
      brightness: 1.14,
      rimOpacity: 1,
    });

    expect(clearLight.opacityPercent).toBeLessThan(tintedLight.opacityPercent);
    expect(clearLight.saturation).toBeGreaterThan(tintedLight.saturation);
    expect(tintedInactive.opacityPercent).toBeGreaterThan(tintedLight.opacityPercent);
    expect(tintedInactive.rimOpacity).toBeLessThan(tintedLight.rimOpacity);
    expect(tintedInactive.saturation).toBeLessThan(1);
    expect(highContrast.opacityPercent).toBeGreaterThanOrEqual(88);
    expect(highContrast.blurPx).toBeLessThanOrEqual(12);
  });

  it("maps mobile Liquid Glass presets cleanly for native and fallback surfaces", () => {
    const nativeClear = resolveMobileLiquidGlassPresentation({
      material: "clear",
      opacity: 80,
      isDark: true,
      supportsNativeGlass: true,
    });
    const fallbackTinted = resolveMobileLiquidGlassPresentation({
      material: "tinted",
      opacity: 80,
      isDark: false,
      supportsNativeGlass: false,
    });
    const solid = resolveMobileLiquidGlassPresentation({
      material: "standard",
      opacity: 80,
      isDark: false,
      supportsNativeGlass: true,
    });

    expect(nativeClear).toMatchObject({ useNativeGlass: true, effect: "clear", isSolid: false });
    expect(fallbackTinted).toMatchObject({
      useNativeGlass: false,
      effect: "regular",
      isSolid: false,
    });
    expect(solid).toMatchObject({
      useNativeGlass: false,
      effect: "none",
      fallbackAlpha: 1,
      isSolid: true,
    });
  });

  it("gates first-launch appearance onboarding cleanly", () => {
    expect(shouldShowAppearanceOnboarding({ hydrated: false, completedAt: null })).toBe(false);
    expect(shouldShowAppearanceOnboarding({ hydrated: true, completedAt: null })).toBe(true);
    expect(
      shouldShowAppearanceOnboarding({ hydrated: true, completedAt: null, suppressed: true }),
    ).toBe(false);
    expect(
      shouldShowAppearanceOnboarding({
        hydrated: true,
        completedAt: "2026-12-30T00:00:00.000Z",
      }),
    ).toBe(false);
    expect(
      shouldShowAppearanceOnboarding({
        hydrated: false,
        completedAt: "2026-12-30T00:00:00.000Z",
        forceOpen: true,
      }),
    ).toBe(true);
  });
});
