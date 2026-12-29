import { GLASS_MATERIAL_OPTIONS } from "@t3tools/client-runtime/liquid-glass";
import type { GlassMaterial } from "@t3tools/contracts/settings";
import { msg, T, useGT, useMessages, type Msg } from "gt-react-native";
import { Modal, Pressable, ScrollView, View } from "react-native";

import { AppText as Text } from "../../../components/ui/AppText";
import { Button } from "../../../components/ui/Button";
import { GlassSurface } from "../../../components/ui/GlassSurface";
import { SegmentedControl } from "../../../components/ui/SegmentedControl";
import { cn } from "../../../lib/cn";
import {
  getMobileThemePreviewColors,
  MOBILE_THEME_OPTIONS,
  type MobileThemeId,
  type MobileThemeMode,
} from "../../../lib/mobileTheme";
import { useAppearancePreferences } from "./AppearancePreferencesProvider";

const APPEARANCE_MODES: ReadonlyArray<{
  readonly id: MobileThemeMode;
  readonly label: string | Msg;
}> = [
  { id: "system", label: msg({ context: "appearance follows the system" })`System` },
  { id: "light", label: msg({ context: "light appearance" })`Light` },
  { id: "dark", label: msg({ context: "dark appearance" })`Dark` },
];

const GLASS_MATERIAL_LABELS: Readonly<Record<GlassMaterial, string | Msg>> = {
  clear: msg({ context: "liquid glass material style" })`Clear`,
  tinted: msg({ context: "liquid glass material style" })`Tinted`,
  standard: msg({ context: "liquid glass material style" })`Standard`,
};

const THEME_LABELS: Readonly<Record<string, string | Msg>> = {
  "t3-code": msg({ context: "default color theme" })`Default`,
  grove: msg({ context: "color theme name" })`Grove`,
  ocean: msg({ context: "color theme name" })`Ocean`,
  ember: msg({ context: "color theme name" })`Ember`,
  iris: msg({ context: "color theme name" })`Iris`,
};

const ONBOARDING_THEMES = MOBILE_THEME_OPTIONS.filter((theme) => theme.id !== "material-you");

function ThemeSwatch({
  label,
  selected,
  themeId,
  onPress,
}: {
  readonly label: string;
  readonly selected: boolean;
  readonly themeId: MobileThemeId;
  readonly onPress: () => void;
}) {
  const gt = useGT();
  const { themeAppearance } = useAppearancePreferences();
  const colors = getMobileThemePreviewColors(themeId, themeAppearance);

  return (
    <Pressable
      accessibilityLabel={gt`${{ theme: label }} theme`}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={cn(
        "w-[31%] items-center gap-2 rounded-2xl border px-2 py-3 active:opacity-75",
        selected ? "border-primary bg-subtle" : "border-border bg-grouped-card",
      )}
      onPress={onPress}
    >
      <View
        className="size-10 flex-row overflow-hidden rounded-full border"
        style={{
          borderColor:
            themeAppearance === "dark" ? "rgba(255, 255, 255, 0.16)" : "rgba(0, 0, 0, 0.12)",
        }}
      >
        <View className="flex-1" style={{ backgroundColor: colors.canvas }} />
        <View className="flex-1" style={{ backgroundColor: colors.accent }} />
        <View
          className="absolute bottom-0 right-0 size-4 rounded-tl-full"
          style={{ backgroundColor: colors.messageAction }}
        />
      </View>
      <Text
        className={cn(
          "w-full text-center text-xs",
          selected ? "font-t3-bold text-foreground" : "text-foreground-muted",
        )}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function AppearanceOnboardingModal() {
  const gt = useGT();
  const m = useMessages();
  const {
    completeAppearanceOnboarding,
    glassMaterial,
    isAppearanceOnboardingOpen,
    setGlassMaterial,
    setThemeIdForBothAppearances,
    setThemeMode,
    themeId,
    themeMode,
  } = useAppearancePreferences();

  if (!isAppearanceOnboardingOpen) {
    return null;
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={completeAppearanceOnboarding}
      statusBarTranslucent
      transparent
      visible={isAppearanceOnboardingOpen}
    >
      <View className="flex-1 items-center justify-center bg-backdrop px-5 py-8">
        <GlassSurface
          accessibilityViewIsModal
          glassEffectStyle="regular"
          style={{ borderRadius: 28, width: "100%", maxWidth: 420, maxHeight: "90%" }}
        >
          <ScrollView
            bounces={false}
            contentContainerStyle={{ gap: 20, padding: 20 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-1.5">
              <Text className="text-2xl font-t3-bold text-foreground">
                <T>Choose your look</T>
              </Text>
              <Text className="text-sm text-foreground-muted">
                <T>
                  Pick a color scheme, theme, and glass style. You can change these anytime in
                  Settings.
                </T>
              </Text>
            </View>

            <View className="gap-2">
              <Text className="text-sm font-t3-medium text-foreground-muted">
                <T>Color scheme</T>
              </Text>
              <SegmentedControl
                onSelect={setThemeMode}
                options={APPEARANCE_MODES.map((mode) => ({
                  value: mode.id,
                  label: m(mode.label),
                }))}
                selected={themeMode}
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-t3-medium text-foreground-muted">
                <T>Liquid Glass</T>
              </Text>
              <SegmentedControl
                onSelect={setGlassMaterial}
                options={GLASS_MATERIAL_OPTIONS.map((value) => ({
                  value,
                  label: m(GLASS_MATERIAL_LABELS[value]),
                }))}
                selected={glassMaterial}
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-t3-medium text-foreground-muted">
                <T>Theme</T>
              </Text>
              <View className="flex-row flex-wrap justify-between gap-y-2.5">
                {ONBOARDING_THEMES.map((option) => {
                  const localized = THEME_LABELS[option.id];
                  const label = localized === undefined ? option.label : m(localized);
                  return (
                    <ThemeSwatch
                      key={option.id}
                      label={label}
                      onPress={() => setThemeIdForBothAppearances(option.id)}
                      selected={themeId === option.id}
                      themeId={option.id}
                    />
                  );
                })}
              </View>
            </View>

            <Button
              fullWidth
              label={gt`Get started`}
              onPress={completeAppearanceOnboarding}
              tone="primary"
            />
          </ScrollView>
        </GlassSurface>
      </View>
    </Modal>
  );
}
