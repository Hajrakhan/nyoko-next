/**
 * Facebook Pixel Event Tracking Utility
 * Uses the global fbq function loaded via script tag
 * This avoids SSR issues with the npm package
 */

// Type definition for global fbq function
declare global {
  interface Window {
    fbq: (
      action: string,
      eventName?: string,
      params?: Record<string, unknown>
    ) => void;
  }
}

const ensureFbq = (): boolean => {
  return typeof window !== "undefined" && typeof window.fbq === "function";
};

export const trackFacebookPixelEvent = {
  /**
   * Track page view
   */
  pageView: (pageUrl?: string, pageTitle?: string) => {
    if (!ensureFbq()) return;
    try {
      window.fbq("track", "PageView");
      if (pageUrl || pageTitle) {
        window.fbq("trackCustom", "PageView", {
          page_url: pageUrl,
          page_title: pageTitle,
        });
      }
    } catch (error) {
      console.error("Facebook Pixel pageView error:", error);
    }
  },

  /**
   * Track step progression in multi-step forms
   */
  trackStepProgress: (
    stepNumber: number,
    stepName: string,
    data?: Record<string, unknown>
  ) => {
    if (!ensureFbq()) return;
    try {
      window.fbq("trackCustom", "StepProgress", {
        step_number: stepNumber,
        step_name: stepName,
        ...data,
      });
    } catch (error) {
      console.error("Facebook Pixel trackStepProgress error:", error);
    }
  },

  /**
   * Track form submission/lead generation
   */
  trackLead: (data?: Record<string, unknown>) => {
    if (!ensureFbq()) return;
    try {
      window.fbq("track", "Lead", {
        content_name: "Create Itinerary",
        content_category: "Itinerary Creation",
        ...data,
      });
    } catch (error) {
      console.error("Facebook Pixel trackLead error:", error);
    }
  },

  /**
   * Track complete registration
   */
  trackCompleteRegistration: (data?: Record<string, unknown>) => {
    if (!ensureFbq()) return;
    try {
      window.fbq("track", "CompleteRegistration", {
        content_name: "Itinerary Creation Registration",
        status: "completed",
        ...data,
      });
    } catch (error) {
      console.error("Facebook Pixel trackCompleteRegistration error:", error);
    }
  },

  /**
   * Track itinerary creation success
   */
  trackItineraryCreated: (data?: Record<string, unknown>) => {
    if (!ensureFbq()) return;
    try {
      window.fbq("trackCustom", "ItineraryCreated", {
        content_name: "Itinerary Created",
        content_category: "Itinerary Creation",
        ...data,
      });
    } catch (error) {
      console.error("Facebook Pixel trackItineraryCreated error:", error);
    }
  },

  /**
   * Track OTP verification
   */
  trackOTPVerification: (data?: Record<string, unknown>) => {
    if (!ensureFbq()) return;
    try {
      window.fbq("trackCustom", "OTPVerification", {
        content_name: "Email Verification",
        ...data,
      });
    } catch (error) {
      console.error("Facebook Pixel trackOTPVerification error:", error);
    }
  },

  /**
   * Track button clicks
   */
  trackButtonClick: (buttonName: string, data?: Record<string, unknown>) => {
    if (!ensureFbq()) return;
    try {
      window.fbq("trackCustom", "ButtonClick", {
        button_name: buttonName,
        ...data,
      });
    } catch (error) {
      console.error("Facebook Pixel trackButtonClick error:", error);
    }
  },
};
