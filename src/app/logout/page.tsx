"use client";

import { AuthTokenService } from "@/lib/services/auth_service";
import { useEffect } from "react";

export default function LogoutPage() {
  useEffect(() => {
    // Clear qap.qa authentication/local storage
    AuthTokenService.removeToken();

    // Clear shared authentication cookies
    document.cookie =
      "accessToken=; Domain=.qap.qa; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Secure; SameSite=Lax";

    document.cookie =
      "refreshToken=; Domain=.qap.qa; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Secure; SameSite=Lax";

    // Redirect to home page after logout
    window.location.replace("https://admin.qap.qa");
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>Logging out...</p>
    </div>
  );
}
