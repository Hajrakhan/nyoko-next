import { useEffect, useState } from "react";

/**
 * Mobile browsers don't consistently pin `position: fixed` elements relative
 * to an open on-screen keyboard - depending on the engine/version they can
 * stay hidden behind it or float up above it. Rather than rely on that,
 * this reports whether the keyboard is open (via the shrink in
 * visualViewport height) so fixed UI like a bottom nav can be hidden
 * explicitly while it's up.
 */
const KEYBOARD_HEIGHT_THRESHOLD = 150;

export function useIsKeyboardOpen() {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const handleResize = () => {
      const heightDiff = window.innerHeight - viewport.height;
      setIsKeyboardOpen(heightDiff > KEYBOARD_HEIGHT_THRESHOLD);
    };

    handleResize();
    viewport.addEventListener("resize", handleResize);
    return () => viewport.removeEventListener("resize", handleResize);
  }, []);

  return isKeyboardOpen;
}
