import { useState, useEffect } from "react";
import { AuthTokenService } from "./auth_service";
import { useRouter } from "next/navigation";
import { AuthService } from "./auth-apis";

export const useAuth = () => {
  // Initialize with the current token value to avoid hydration mismatch
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return AuthTokenService.getToken();
    }
    return null;
  });
  
  const [dataVerified, setDataVerified] = useState<boolean | null>(() => {
    if (typeof window !== 'undefined') {
      return AuthTokenService.getDataVerified();
    }
    return null;
  });
  
  const [role, setRole] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return AuthTokenService.getRole();
    }
    return null;
  });

  useEffect(() => {
    // Update state with current values (in case they changed)
    setToken(AuthTokenService.getToken());
    setDataVerified(AuthTokenService.getDataVerified());
    setRole(AuthTokenService.getRole());

    const handleStorageChange = () => {
      setToken(AuthTokenService.getToken());
      setRole(AuthTokenService.getRole());
      setDataVerified(AuthTokenService.getDataVerified());
    };

    const handleAuthStateChange = (event: CustomEvent) => {
      console.log('Auth state changed:', event.detail);
      // Update all auth state when any auth change occurs
      setToken(AuthTokenService.getToken());
      setRole(AuthTokenService.getRole());
      setDataVerified(AuthTokenService.getDataVerified());
    };

    // Listen for both storage events (from other tabs) and custom events (from same tab)
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("authStateChange", handleAuthStateChange as EventListener);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("authStateChange", handleAuthStateChange as EventListener);
    };
  }, []);

  return {
    isAuthenticated: !!token,
    token,
    dataVerified,
    role,
    isMe: AuthTokenService.isMyOwnProfile,
    toggleRole: () => AuthTokenService.toggleRole(),
    logout: () => AuthTokenService.removeToken(),
  };
};

export const useGoogleAuth = () => {
  const router = useRouter();

  const loginWithGoogle = () => {
    // Redirect to Google OAuth page
    window.location.href = "/auth/google";
  };

  const handleGoogleCallback = async (
    access_token: string,
    refresh_token: string
  ) => {
    try {
      await AuthService.handleGoogleCallback(access_token, refresh_token);

      // Redirect based on user role
      if (AuthTokenService.getRole() === "photographer") {
        router.push("/dashboard");
      } else {
        router.push("/home");
      }
    } catch (error) {
      console.error("Google callback error:", error);
      router.push("/login");
    }
  };

  return {
    loginWithGoogle,
    handleGoogleCallback,
  };
};
