"use client";

import { useEffect } from "react";

const SCROLL_END_MS = 150;

export const ScrollHoverGuard = (): null => {
  useEffect(() => {
    const root = document.documentElement;
    let pointer = { x: Number.NaN, y: Number.NaN };
    let moved = false;
    let scrollEnd: ReturnType<typeof setTimeout> | undefined;

    const release = (): void => root.removeAttribute("data-scrolling");

    const onScroll = (): void => {
      root.setAttribute("data-scrolling", "");
      moved = false;
      clearTimeout(scrollEnd);
      scrollEnd = setTimeout(() => {
        if (moved) release();
      }, SCROLL_END_MS);
    };

    const onPointerMove = (event: PointerEvent): void => {
      if (event.clientX === pointer.x && event.clientY === pointer.y) return;
      pointer = { x: event.clientX, y: event.clientY };
      moved = true;
      release();
    };

    const onTouchStart = (): void => undefined;

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    return () => {
      clearTimeout(scrollEnd);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("touchstart", onTouchStart);
    };
  }, []);

  return null;
};
