"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import AnalyticsService from "@/lib/services/analytics-service";
import { AuthTokenService } from "@/lib/services/auth_service";
import { trackFacebookPixelEvent } from "@/lib/utils/facebookPixelTracking";

/**
 * AnalyticsProvider component that initializes analytics on app startup,
 * handles user linking when authentication state changes, and tracks page views
 */
export default function AnalyticsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const previousPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    // Initialize analytics when component mounts
    AnalyticsService.initialize();

    // Handle user linking when auth state changes
    const handleAuthStateChange = async () => {
      const userId = AuthTokenService.getId();
      if (userId) {
        await AnalyticsService.linkUser(userId);
      } else {
        AnalyticsService.unlinkUser();
      }
    };

    // Listen for auth state changes
    window.addEventListener("authStateChange", handleAuthStateChange);

    // Check initial auth state
    handleAuthStateChange();

    // Cleanup: flush activities before page unload
    const handleBeforeUnload = () => {
      AnalyticsService.forceFlush();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("authStateChange", handleAuthStateChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Track page changes
  useEffect(() => {
    // Skip tracking on initial mount or if pathname hasn't changed
    if (previousPathnameRef.current === pathname) {
      return;
    }

    // Wait a bit for window to be available and analytics to initialize
    const timer = setTimeout(() => {
      try {
        // Construct full URL
        const search = searchParams?.toString();
        const fullUrl =
          typeof window !== "undefined"
            ? search
              ? `${window.location.origin}${pathname}?${search}`
              : `${window.location.origin}${pathname}`
            : pathname;

        // Get page title from document or construct from pathname
        const pageTitle =
          typeof document !== "undefined" && document.title
            ? document.title
            : pathname
                .split("/")
                .filter(Boolean)
                .map((segment) =>
                  segment
                    .split("-")
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(" ")
                )
                .join(" > ") || "Home";

        // Track the page view with both analytics systems using the same data
        AnalyticsService.trackPageView(fullUrl, pageTitle);
        trackFacebookPixelEvent.pageView(fullUrl, pageTitle);
      } catch (error) {
        console.error("Error tracking page view:", error);
      }
    }, 100);

    // Update previous pathname
    previousPathnameRef.current = pathname;

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  return <>{children}</>;
}
