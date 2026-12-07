import { useEffect } from "react";

/**
 * Works around an iOS Safari / Android Chrome bug where focusing a text
 * input inflates the document's scroll height to make room for the
 * on-screen keyboard, and that extra height fails to collapse once the
 * keyboard closes - leaving blank space below fixed-position elements
 * (e.g. a `position: fixed` bottom nav) that manual scrolling can't clear.
 * Forcing a scroll re-evaluation once the keyboard is gone makes the
 * browser recompute the real layout height.
 */
const isKeyboardClosed = () => {
  const viewport = window.visualViewport;
  if (!viewport) return true;
  return Math.abs(window.innerHeight - viewport.height) < 2;
};

const resetScroll = () => {
  window.scrollTo(0, window.scrollY);
};

export function useKeyboardScrollFix() {
  useEffect(() => {
    const viewport = window.visualViewport;

    const handleViewportResize = () => {
      if (isKeyboardClosed()) {
        requestAnimationFrame(resetScroll);
      }
    };

    // Fallback for browsers without visualViewport support: re-check
    // shortly after any field loses focus, once the close animation ends.
    const handleFocusOut = () => {
      window.setTimeout(() => {
        if (isKeyboardClosed()) {
          resetScroll();
        }
      }, 100);
    };

    viewport?.addEventListener("resize", handleViewportResize);
    document.addEventListener("focusout", handleFocusOut);

    return () => {
      viewport?.removeEventListener("resize", handleViewportResize);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);
}
