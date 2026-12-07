"use client";
import React, { useEffect } from "react";
import { AuthService } from "../../../lib/services/auth-apis";

export default function GoogleAuth() {
  useEffect(() => {
    const initiateGoogleAuth = async () => {
      try {
        // Get the authorization URL from your backend
        const data = await AuthService.getGoogleAuthUrl();

        // Redirect to Google OAuth
        window.location.href = data.auth_url;
      } catch (error) {
        console.error("Failed to get OAuth URL:", error);
        // Redirect back to login page on error
        window.location.href = "/login";
      }
    };

    initiateGoogleAuth();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--kBackgroundColor)]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-[var(--kBodyTextColor)]">
          Redirecting to Google...
        </p>
      </div>
    </div>
  );
}
