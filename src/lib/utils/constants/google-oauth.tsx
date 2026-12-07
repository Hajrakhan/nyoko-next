// Google OAuth Configuration
export const GOOGLE_OAUTH_CONFIG = {
  // Backend API endpoints
  AUTH_URL_ENDPOINT: "/user/google/auth/url/",
  CALLBACK_ENDPOINT: "/auth/callback",

  // Frontend routes
  GOOGLE_AUTH_PAGE: "/auth/google",
  CALLBACK_PAGE: "/auth/callback",

  // Storage keys (using existing pattern)
  STORAGE_KEY: "nyoko", // Same as AuthTokenService

  // Redirect URLs based on user role
  PHOTOGRAPHER_REDIRECT: "/dashboard",
  USER_REDIRECT: "/home",
  LOGIN_REDIRECT: "/login",
};

// Environment variables that should be set
export const REQUIRED_ENV_VARS = {
  // Backend URL (already configured in env.tsx)
  API_BASE_URL: "https://stage.nyoko.com/api/",
  API_VERSION: "v1",
};
