import { useEffect, useState } from "react";

const DEFAULT_SCROLL_THRESHOLD_PX = 10;

/**
 * Flips only when `scrollTop` crosses `thresholdPx`, keeping scroll-reactive
 * Liquid Glass headers free of per-frame React updates.
 */
export function useScrollScrolled(
  element: HTMLElement | null,
  thresholdPx: number = DEFAULT_SCROLL_THRESHOLD_PX,
): boolean {
  const [scrolledState, setScrolledState] = useState<{
    element: HTMLElement | null;
    scrolled: boolean;
  }>({ element, scrolled: false });

  const isScrolled =
    element !== null && scrolledState.element === element ? scrolledState.scrolled : false;

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- mirrors passive DOM scroll threshold crossings into a discrete boolean
  useEffect(() => {
    if (element === null) return;
    const sync = () => {
      const next = element.scrollTop > thresholdPx;
      setScrolledState((current) =>
        current.element === element && current.scrolled === next
          ? current
          : { element, scrolled: next },
      );
    };
    sync();
    element.addEventListener("scroll", sync, { passive: true });
    return () => {
      element.removeEventListener("scroll", sync);
    };
  }, [element, thresholdPx]);

  return isScrolled;
}
