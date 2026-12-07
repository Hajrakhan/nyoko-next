"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthService } from "../../../lib/services/auth-apis";
import { AuthTokenService } from "../../../lib/services/auth_service";

export default function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState("Processing authentication...");

  useEffect(() => {
    const handleCallback = async () => {
      const access_token = searchParams.get("access_token");
      const refresh_token = searchParams.get("refresh_token");

      if (access_token && refresh_token) {
        try {
          // Handle the Google callback using existing AuthService
          await AuthService.handleGoogleCallback(access_token, refresh_token);

          setStatus("Authentication successful! Redirecting...");

          // Redirect based on user role (following existing pattern)
          setTimeout(() => {
            if (AuthTokenService.getRole() === "photographer") {
              router.push("/dashboard");
            } else {
              router.push("/home");
            }
          }, 1000);
        } catch (error) {
          console.error("Authentication error:", error);
          setStatus("Authentication failed. Redirecting to login...");
          setTimeout(() => {
            router.push("/login");
          }, 2000);
        }
      } else if (searchParams.get("error")) {
        setStatus(`Authentication failed: ${searchParams.get("error")}`);
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      } else {
        setStatus("Invalid authentication response. Redirecting to login...");
        setTimeout(() => {
          router.push("/login");
        }, 2000);
      }
    };

    handleCallback();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--kBackgroundColor)]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-[var(--kBodyTextColor)]">{status}</p>
      </div>
    </div>
  );
}
