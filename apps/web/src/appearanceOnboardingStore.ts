import { useSyncExternalStore } from "react";

let forceOpen = false;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): boolean {
  return forceOpen;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useAppearanceOnboardingForceOpen(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function openAppearanceOnboardingDialog(): void {
  if (forceOpen) return;
  forceOpen = true;
  emitChange();
}

export function closeAppearanceOnboardingDialog(): void {
  if (!forceOpen) return;
  forceOpen = false;
  emitChange();
}
