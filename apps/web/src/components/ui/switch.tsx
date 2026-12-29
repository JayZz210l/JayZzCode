import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

import { cn } from "~/lib/utils";

function Switch({
  className,
  size = "default",
  mixed = false,
  ...props
}: SwitchPrimitive.Root.Props & { size?: "default" | "sm"; mixed?: boolean }) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "group inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 cursor-pointer items-center rounded-full p-[2px] outline-none transition-[background-color,box-shadow] duration-220 ease-[var(--ease-liquid-spring,var(--ease-spring))] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:bg-primary data-checked:shadow-[inset_0_1px_0_rgb(255_255_255/34%),inset_0_-1px_1px_rgb(0_0_0/14%),0_1px_4px_color-mix(in_srgb,var(--primary)_32%,transparent)] data-checked:focus-visible:ring-primary-foreground data-checked:focus-visible:ring-offset-ring data-unchecked:bg-foreground/14 data-unchecked:shadow-[inset_0_1px_2px_rgb(0_0_0/12%),inset_0_0_0_0.5px_rgb(255_255_255/30%)] dark:data-unchecked:bg-white/16 dark:data-unchecked:shadow-[inset_0_1px_2px_rgb(0_0_0/42%),inset_0_0_0_0.5px_rgb(255_255_255/12%)] data-disabled:cursor-not-allowed data-disabled:opacity-64 data-[mixed]:bg-input forced-colors:border forced-colors:p-px forced-colors:data-checked:bg-[Highlight]",
        size === "sm"
          ? "[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3.5)]"
          : "[--thumb-size:--spacing(5)] sm:[--thumb-size:--spacing(4)]",
        className,
      )}
      data-size={size}
      data-slot="switch"
      data-mixed={mixed ? "" : undefined}
      // Base UI overwrites aria-checked even with undefined; pass it only for mixed state.
      {...(mixed ? { "aria-checked": "mixed" as const } : {})}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block size-[calc(var(--thumb-size)-2px)] shrink-0 origin-left group-active:not-data-disabled:scale-x-120 in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:not-data-disabled:scale-x-120 in-[[role=switch]:active,[data-slot=label]:active,[data-slot=field-label]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.1)] rounded-(--thumb-size) bg-white shadow-[0_2px_6px_rgb(0_0_0/28%),inset_0_1px_0_rgb(255_255_255/85%)] dark:data-unchecked:bg-white/92 [transition:translate_.24s_var(--ease-liquid-spring,var(--ease-spring)),border-radius_.18s_var(--ease-liquid-spring,var(--ease-spring)),scale_.14s_var(--ease-liquid-spring,var(--ease-spring)),transform-origin_.15s] data-checked:origin-right data-checked:translate-x-[calc(var(--thumb-size)-4px)] forced-colors:bg-[CanvasText]! forced-colors:data-checked:bg-[HighlightText]!",
          mixed &&
            "translate-x-[calc((var(--thumb-size)-4px)/2)] opacity-70 data-checked:translate-x-[calc((var(--thumb-size)-4px)/2)]",
        )}
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
