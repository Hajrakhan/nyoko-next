# Google OAuth Integration for Next.js App

This document describes the Google OAuth integration implemented in your Next.js frontend application, designed to work with your Django backend.

## Overview

The integration follows your existing app structure and patterns:

- Uses your existing `AuthService` and `AuthTokenService`
- Follows your current API management pattern
- Integrates with your existing authentication flow
- Uses your app's styling and component structure

## Architecture

### 1. API Integration (`src/lib/services/auth-apis.tsx`)

Added two new methods to your existing `AuthService`:

```typescript
// Get Google OAuth URL from backend
static async getGoogleAuthUrl(): Promise<{ auth_url: string }>

// Handle Google OAuth callback
static async handleGoogleCallback(access_token: string, refresh_token: string): Promise<LoginResponse>
```

### 2. Authentication Hook (`src/lib/services/auth-hook.tsx`)

Added `useGoogleAuth` hook for Google OAuth functionality:

```typescript
export const useGoogleAuth = () => {
  const loginWithGoogle = () => {
    /* ... */
  };
  const handleGoogleCallback = async () => {
    /* ... */
  };
  return { loginWithGoogle, handleGoogleCallback };
};
```

### 3. Pages

#### Google Auth Page (`src/app/auth/google/page.tsx`)

- Initiates Google OAuth flow
- Gets auth URL from backend
- Redirects to Google

#### Callback Page (`src/app/auth/callback/page.tsx`)

- Handles OAuth callback
- Stores tokens using existing `AuthTokenService`
- Redirects based on user role

### 4. Components

#### Google Login Button (`src/lib/components/common-components/GoogleLoginButton.tsx`)

- Reusable Google login button
- Uses existing styling patterns
- Integrates with `useGoogleAuth` hook

## Flow

1. **User clicks "Continue with Google"** → `GoogleLoginButton` component
2. **Redirect to `/auth/google`** → `GoogleAuth` page
3. **Get OAuth URL from backend** → `AuthService.getGoogleAuthUrl()`
4. **Redirect to Google** → User authenticates with Google
5. **Google redirects to backend** → Django handles OAuth callback
6. **Backend redirects to frontend** → `/auth/callback` with tokens
7. **Store tokens** → Using existing `AuthTokenService.setToken()`
8. **Get user data** → `AuthService.me()` (existing method)
9. **Redirect based on role** → `/dashboard` or `/home`

## Backend API Endpoints

Your Django backend should provide these endpoints:

### 1. Get OAuth URL

```
GET /api/v1/user/google/auth/url/
Response: { "auth_url": "https://accounts.google.com/o/oauth2/auth?..." }
```

### 2. OAuth Callback (Handled by Django)

```
GET /api/v1/auth/google/callback
```

This endpoint should:

- Handle Google OAuth callback
- Exchange authorization code for tokens
- Create/update user in database
- Redirect to frontend with tokens

## Usage

### In Login Page

The login page now includes the Google login button:

```typescript
import GoogleLoginButton from "@/lib/components/common-components/GoogleLoginButton";

// In your JSX
<GoogleLoginButton />;
```

### In Other Components

```typescript
import { useGoogleAuth } from "@/lib/services/auth-hook";

export default function MyComponent() {
  const { loginWithGoogle } = useGoogleAuth();

  return <button onClick={loginWithGoogle}>Login with Google</button>;
}
```

## Configuration

### Environment Variables

Your backend should be configured with:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`

### Frontend Configuration

The frontend uses your existing configuration:

- API base URL: `https://api.nyoko.com/api/`
- API version: `v1`
- Storage key: `nyoko` (same as existing auth)

## Error Handling

The integration includes comprehensive error handling:

1. **OAuth URL fetch failure** → Redirect to login page
2. **Authentication failure** → Show error message, redirect to login
3. **Token storage failure** → Clear tokens, redirect to login
4. **User data fetch failure** → Clear tokens, redirect to login

## Security Considerations

1. **Token Storage**: Uses your existing `AuthTokenService` which stores tokens in localStorage and cookies
2. **Token Validation**: Backend validates tokens on each request
3. **Error Handling**: Proper error handling prevents token leakage
4. **Redirect Security**: Uses your existing redirect patterns

## Testing

### Test the Integration

1. **Start your development server**
2. **Navigate to `/login`**
3. **Click "Continue with Google"**
4. **Complete Google authentication**
5. **Verify redirect to appropriate dashboard**

### Test Error Scenarios

1. **Network failure**: Disconnect internet and try Google login
2. **Backend failure**: Stop backend server and try Google login
3. **Invalid tokens**: Manually clear tokens and test flow

## Troubleshooting

### Common Issues

1. **"Failed to get OAuth URL"**

   - Check backend server is running
   - Verify API endpoint `/user/google/auth/url/` exists
   - Check backend Google OAuth configuration

2. **"Authentication failed"**

   - Check Google OAuth credentials in backend
   - Verify redirect URI configuration
   - Check backend logs for OAuth errors

3. **"Invalid authentication response"**
   - Verify callback URL configuration
   - Check token format from backend
   - Ensure proper redirect flow

### Debug Steps

1. **Check browser console** for JavaScript errors
2. **Check network tab** for API request failures
3. **Check backend logs** for OAuth processing errors
4. **Verify environment variables** are set correctly

## Future Enhancements

1. **Token Refresh**: Implement automatic token refresh
2. **Social Login Options**: Add Facebook, Apple, etc.
3. **Profile Sync**: Sync Google profile data
4. **Analytics**: Track OAuth usage and success rates

## Files Modified/Created

### Modified Files

- `src/lib/services/auth-apis.tsx` - Added Google OAuth methods
- `src/lib/services/auth-hook.tsx` - Added useGoogleAuth hook
- `src/lib/components/auth/login.tsx` - Integrated Google login button

### New Files

- `src/app/auth/google/page.tsx` - Google OAuth initiation page
- `src/app/auth/callback/page.tsx` - OAuth callback handling page
- `src/lib/components/common-components/GoogleLoginButton.tsx` - Reusable Google login button
- `src/lib/utils/constants/google-oauth.tsx` - OAuth configuration
- `GOOGLE_OAUTH_INTEGRATION.md` - This documentation

## Backend Requirements

Your Django backend must implement:

1. **Google OAuth URL endpoint** (`/user/google/auth/url/`)
2. **OAuth callback handler** (`/auth/google/callback`)
3. **User creation/update logic** for Google users
4. **Token generation** (access + refresh tokens)
5. **Proper redirect handling** to frontend

The integration is now complete and ready for testing with your Django backend!
