import {
  GLASS_MATERIAL_OPTIONS,
  shouldShowAppearanceOnboarding,
} from "@t3tools/client-runtime/liquid-glass";
import { DEFAULT_GLASS_MATERIAL, type GlassMaterial } from "@t3tools/contracts/settings";
import { useLocation } from "@tanstack/react-router";
import { msg, T, useGT, useMessages, type Msg } from "gt-react";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import {
  closeAppearanceOnboardingDialog,
  useAppearanceOnboardingForceOpen,
} from "../../appearanceOnboardingStore";
import {
  persistClientSettingsPatch,
  useClientSettings,
  useClientSettingsHydrated,
} from "../../hooks/useSettings";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/utils";
import {
  EMBER_THEME,
  getThemeDefinition,
  GROVE_THEME,
  IRIS_THEME,
  OCEAN_THEME,
  T3_CHAT_THEME,
  type ThemeAppearance,
  type ThemeDefinition,
} from "../../themePalette";
import { T3Wordmark } from "../T3Wordmark";
import {
  getThemeCardDefinition,
  previewColorsOf,
  STANDARD_THEME_CARDS,
  ThemePreviewCircle,
  type ThemeMode,
} from "../settings/ThemePreviewCircles";
import { ThemeWireframe } from "../settings/ThemeWireframe";
import { useThemeEditorStore } from "../settings/themeEditorStore";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogAction,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "../ui/dialog";

const DEFAULT_THEME_CARD = STANDARD_THEME_CARDS[0]!;

const PICKER_THEMES: ReadonlyArray<ThemeDefinition> = [
  T3_CHAT_THEME,
  GROVE_THEME,
  OCEAN_THEME,
  EMBER_THEME,
  IRIS_THEME,
];

const APPEARANCE_MODE_OPTIONS = [
  "system",
  "light",
  "dark",
] as const satisfies ReadonlyArray<ThemeMode>;

const GLASS_MATERIAL_COPY: Record<
  GlassMaterial,
  { readonly title: string | Msg; readonly hint: string | Msg; readonly swatchClass: string }
> = {
  clear: {
    title: msg({ context: "liquid glass style" })`Clear`,
    hint: msg("Lightest translucency"),
    swatchClass: "border-foreground/15 bg-background/25 backdrop-blur-sm",
  },
  tinted: {
    title: msg({ context: "liquid glass style" })`Tinted`,
    hint: msg("Balanced frost"),
    swatchClass: "border-foreground/15 bg-background/60 backdrop-blur-md",
  },
  standard: {
    title: msg({ context: "liquid glass style" })`Standard`,
    hint: msg("Crisp opaque"),
    swatchClass: "border-border bg-background",
  },
};

function AppearanceModeIcon({ mode }: { readonly mode: ThemeMode }) {
  if (mode === "system") return <MonitorIcon className="size-3.5" aria-hidden />;
  if (mode === "light") return <SunIcon className="size-3.5" aria-hidden />;
  return <MoonIcon className="size-3.5" aria-hidden />;
}

export function AppearanceOnboardingDialog() {
  const gt = useGT();
  const m = useMessages();
  const hydrated = useClientSettingsHydrated();
  const completedAt = useClientSettings((settings) => settings.appearanceOnboardingCompletedAt);
  const glassMaterial = useClientSettings((settings) => settings.glassMaterial);
  const forceOpen = useAppearanceOnboardingForceOpen();
  const themeEditorOpen = useThemeEditorStore((store) => store.session !== null);
  const pathname = useLocation({ select: (location) => location.pathname });
  const { appearanceMode, resolvedTheme, setAppearanceMode, setTheme, theme, themeHalves } =
    useTheme();

  const suppressed =
    themeEditorOpen ||
    pathname === "/pair" ||
    pathname === "/guest" ||
    pathname.startsWith("/guest/");
  const open = shouldShowAppearanceOnboarding({
    hydrated,
    completedAt,
    forceOpen,
    suppressed,
  });

  const baseThemeId = getThemeDefinition(theme)?.id ?? "default";
  const activeThemeId =
    getThemeDefinition(
      (resolvedTheme === "light" ? themeHalves?.light : themeHalves?.dark) ?? baseThemeId,
    )?.id ?? "default";
  const hasCustomSelections =
    appearanceMode !== "system" ||
    glassMaterial !== DEFAULT_GLASS_MATERIAL ||
    baseThemeId !== "default" ||
    themeHalves !== null;

  const wireframeColors = (appearance: ThemeAppearance) => {
    const ownerId =
      (appearance === "light" ? themeHalves?.light : themeHalves?.dark) ?? baseThemeId;
    const definition = ownerId === "default" ? null : getThemeDefinition(ownerId);
    const card = definition ? getThemeCardDefinition(definition) : DEFAULT_THEME_CARD;
    return previewColorsOf(card, appearance) ?? card.previews[0]!.colors;
  };

  const handleClose = () => {
    closeAppearanceOnboardingDialog();
    if (completedAt === null) {
      void persistClientSettingsPatch({
        appearanceOnboardingCompletedAt: new Date().toISOString(),
      });
    }
  };

  const handleSelectTheme = (id: string) => {
    if (id === "default") {
      setTheme(appearanceMode === "system" ? "system" : appearanceMode);
      return;
    }
    setTheme(id);
  };

  const handleResetDefaults = () => {
    setAppearanceMode("system");
    setTheme("system");
    void persistClientSettingsPatch({ glassMaterial: DEFAULT_GLASS_MATERIAL });
  };

  const themeOptions = [
    {
      id: "default",
      label: gt`Default`,
      colors:
        previewColorsOf(DEFAULT_THEME_CARD, resolvedTheme) ??
        DEFAULT_THEME_CARD.previews[0]!.colors,
      previewMode: resolvedTheme,
    },
    ...PICKER_THEMES.map((definition) => {
      const card = getThemeCardDefinition(definition);
      const preview =
        card.previews.find((candidate) => candidate.mode === resolvedTheme) ?? card.previews[0]!;
      return {
        id: definition.id,
        label: definition.label,
        colors: preview.colors,
        previewMode: preview.mode,
      };
    }),
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        }
      }}
    >
      <DialogPopup className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5 pe-8">
            <T3Wordmark className="size-5 shrink-0 text-foreground" aria-hidden />
            <DialogTitle>
              <T>Choose your appearance</T>
            </DialogTitle>
          </div>
          <DialogDescription>
            <T>
              Preview color mode, Liquid Glass, and theme live. You can change these anytime in
              Settings.
            </T>
          </DialogDescription>
        </DialogHeader>

        <DialogPanel>
          <section className="space-y-2.5">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <T>Color mode</T>
            </h3>
            <div aria-label={gt`Color mode`} className="grid grid-cols-3 gap-2.5" role="group">
              {APPEARANCE_MODE_OPTIONS.map((mode) => {
                const isActive = appearanceMode === mode;
                const label =
                  mode === "system" ? gt`System` : mode === "light" ? gt`Light` : gt`Dark`;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setAppearanceMode(mode)}
                    className={cn(
                      "flex cursor-pointer flex-col items-stretch gap-2 rounded-xl border p-1.5 outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground/60",
                      isActive
                        ? "border-transparent bg-accent/30 ring-2 ring-inset ring-primary"
                        : "border-border/70 bg-card/60 hover:bg-accent/10",
                    )}
                  >
                    <ThemeWireframe
                      className="h-20"
                      panes={
                        mode === "system"
                          ? [
                              { clip: "left", colors: wireframeColors("light") },
                              { clip: "right", colors: wireframeColors("dark") },
                            ]
                          : [{ colors: wireframeColors(mode) }]
                      }
                    />
                    <span
                      className={cn(
                        "flex items-center justify-center gap-1.5 pb-0.5 text-xs font-medium",
                        isActive ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      <AppearanceModeIcon mode={mode} />
                      <span>{label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2.5">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <T>Liquid Glass</T>
            </h3>
            <div aria-label={gt`Liquid Glass`} className="grid grid-cols-3 gap-2.5" role="group">
              {GLASS_MATERIAL_OPTIONS.map((option) => {
                const isActive = glassMaterial === option;
                const copy = GLASS_MATERIAL_COPY[option];
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      void persistClientSettingsPatch({ glassMaterial: option });
                    }}
                    className={cn(
                      "flex cursor-pointer flex-col items-stretch gap-2 rounded-xl border p-2.5 text-left outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground/60",
                      isActive
                        ? "border-transparent bg-accent/30 ring-2 ring-inset ring-primary"
                        : "border-border/70 bg-card/60 hover:bg-accent/10",
                    )}
                  >
                    <span
                      aria-hidden
                      className="relative flex h-9 items-center justify-center overflow-hidden rounded-lg border border-border/50 bg-linear-to-br from-primary/30 via-accent/45 to-muted/70 px-2"
                    >
                      <span
                        className={cn("h-4 w-full rounded-full border shadow-xs", copy.swatchClass)}
                      />
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="flex items-center justify-between gap-1">
                        <span className="text-xs font-medium text-foreground">{m(copy.title)}</span>
                        {isActive ? (
                          <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <CheckIcon className="size-2.5" aria-hidden />
                          </span>
                        ) : null}
                      </span>
                      <span className="text-2xs leading-snug text-muted-foreground">
                        {m(copy.hint)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2.5">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <T>Theme</T>
            </h3>
            <div
              aria-label={gt`Theme`}
              className="grid grid-cols-3 gap-2 sm:grid-cols-6"
              role="group"
            >
              {themeOptions.map((option) => {
                const isActive = activeThemeId === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectTheme(option.id)}
                    className={cn(
                      "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground/60",
                      isActive
                        ? "border-transparent bg-accent/30 ring-2 ring-inset ring-primary"
                        : "border-border/70 bg-card/60 hover:bg-accent/10",
                    )}
                  >
                    <span className="relative">
                      <ThemePreviewCircle
                        className="size-10"
                        colors={option.colors}
                        mode={option.previewMode}
                      />
                      {isActive ? (
                        <span
                          aria-hidden
                          className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border border-background bg-primary text-primary-foreground"
                        >
                          <CheckIcon className="size-2.5" />
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={cn(
                        "max-w-full truncate text-2xs font-medium",
                        isActive ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </DialogPanel>

        <DialogFooter>
          <div className="flex w-full items-center justify-between gap-2">
            <div>
              {hasCustomSelections ? (
                <Button size="sm" variant="ghost" onClick={handleResetDefaults}>
                  <T>Reset defaults</T>
                </Button>
              ) : null}
            </div>
            <DialogAction onClick={handleClose}>
              <T>Get started</T>
            </DialogAction>
          </div>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
