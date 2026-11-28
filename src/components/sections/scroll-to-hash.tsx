"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const RETURN_ROW_STORAGE_KEY = "scrollToHash:target";
const SCROLL_Y_BEFORE_CASE_STUDY_STORAGE_KEY = "scrollToHash:y";
const SKIP_ENTRANCE_ON_RETURN_STORAGE_KEY = "scrollToHash:skipEntrance";
const SKIP_ENTRANCE_FLAG = "1";

const withSessionStorage = <T,>(access: (storage: Storage) => T, fallback: T): T => {
  try {
    return access(window.sessionStorage);
  } catch {
    return fallback;
  }
};
const SIBLING_EFFECTS_READ_SKIP_FLAG_WITHIN_MS = 100;
const ROW_FLASH_CLASS = "row-flash";
const ROW_FLASH_DURATION_MS = 4000;

export const saveScrollPositionBeforeCaseStudy = (): void => {
  withSessionStorage((storage) => storage.setItem(SCROLL_Y_BEFORE_CASE_STUDY_STORAGE_KEY, String(window.scrollY)), undefined);
};

export const prepareReturnToRow = (rowHash: string): void => {
  withSessionStorage((storage) => {
    storage.setItem(RETURN_ROW_STORAGE_KEY, rowHash);
    storage.setItem(SKIP_ENTRANCE_ON_RETURN_STORAGE_KEY, SKIP_ENTRANCE_FLAG);
  }, undefined);
};

export const isReturningFromCaseStudy = (): boolean =>
  withSessionStorage((storage) => storage.getItem(SKIP_ENTRANCE_ON_RETURN_STORAGE_KEY) === SKIP_ENTRANCE_FLAG, false);

const clearSkipEntranceFlagAfterSiblingEffectsReadIt = (): void => {
  setTimeout(
    () => withSessionStorage((storage) => storage.removeItem(SKIP_ENTRANCE_ON_RETURN_STORAGE_KEY), undefined),
    SIBLING_EFFECTS_READ_SKIP_FLAG_WITHIN_MS
  );
};

const takeFromSessionStorage = (key: string): string | null => {
  return withSessionStorage((storage) => {
    const value = storage.getItem(key);
    storage.removeItem(key);
    return value;
  }, null);
};

const findElement = (selector: string): HTMLElement | null => {
  try {
    return document.querySelector<HTMLElement>(selector);
  } catch {
    return null;
  }
};

const jumpWithoutSmoothScrolling = (jump: () => void): void => {
  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  jump();
  root.style.scrollBehavior = previousScrollBehavior;
};

const restoreSavedScrollOrCenter = (target: HTMLElement, savedScrollY: string | null): void => {
  if (savedScrollY !== null) window.scrollTo(0, Number(savedScrollY));
  else target.scrollIntoView({ block: "center" });
};

const forceHoverRecheckUnderStationaryPointer = (): void => {
  document.body.style.pointerEvents = "none";
  requestAnimationFrame(() => {
    document.body.style.pointerEvents = "";
  });
};

export const ScrollToHash = (): null => {
  useEffect(() => {
    clearSkipEntranceFlagAfterSiblingEffectsReadIt();
    const returnRowSelector = takeFromSessionStorage(RETURN_ROW_STORAGE_KEY);
    const savedScrollY = takeFromSessionStorage(SCROLL_Y_BEFORE_CASE_STUDY_STORAGE_KEY);
    const deepLinkSelector = window.location.hash;
    const targetSelector = returnRowSelector ?? deepLinkSelector;
    if (!targetSelector) return;

    const target = findElement(targetSelector);
    if (!target) return;

    jumpWithoutSmoothScrolling(() => restoreSavedScrollOrCenter(target, savedScrollY));
    if (document.activeElement === target) target.blur();
    forceHoverRecheckUnderStationaryPointer();

    if (prefersReducedMotion()) return;

    target.classList.add(ROW_FLASH_CLASS);
    const flashTimeout = setTimeout(() => target.classList.remove(ROW_FLASH_CLASS), ROW_FLASH_DURATION_MS);
    return () => clearTimeout(flashTimeout);
  }, []);

  return null;
};
