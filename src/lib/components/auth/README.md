# Google Authentication Components

This directory contains reusable Google authentication components for both sign-up and sign-in functionality.

## Components

### 1. GoogleSignupButton
A reusable component for Google Sign-Up functionality.

**Location:** `google-signup-button.tsx`

**Props:**
- `onSuccess?: (email: string) => void` - Callback when sign-up is successful
- `onError?: (error: string) => void` - Callback when an error occurs
- `className?: string` - Additional CSS classes
- `buttonText?: string` - Custom button text (default: "Continue with Google")

**Usage:**
```tsx
import GoogleSignupButton from "@/lib/components/auth/google-signup-button";

<GoogleSignupButton 
  onError={setError}
  onSuccess={(email) => console.log('Signup successful for:', email)}
  buttonText="Sign up with Google"
/>
```

### 2. GoogleSigninButton
A reusable component for Google Sign-In functionality.

**Location:** `google-signin-button.tsx`

**Props:**
- `onSuccess?: (email: string) => void` - Callback when sign-in is successful
- `onError?: (error: string) => void` - Callback when an error occurs
- `className?: string` - Additional CSS classes
- `buttonText?: string` - Custom button text (default: "Continue with Google")
- `redirectUrl?: string` - Custom redirect URL after successful sign-in

**Usage:**
```tsx
import GoogleSigninButton from "@/lib/components/auth/google-signin-button";

<GoogleSigninButton 
  onError={setError}
  onSuccess={(email) => console.log('Signin successful for:', email)}
  redirectUrl="/dashboard"
  buttonText="Sign in with Google"
/>
```

## Backend API Endpoints

The components expect the following backend endpoints:

### Google Sign-Up
- **Endpoint:** `POST /auth/google/signup/`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "google_token": "google_jwt_token"
  }
  ```

### Google Sign-In
- **Endpoint:** `POST /auth/google/login/`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "google_token": "google_jwt_token"
  }
  ```

## Setup Requirements

1. **Google Client ID**: Configured in `src/lib/utils/constants/env.tsx`
2. **Google Sign-In Script**: Added to `src/app/layout.tsx`
3. **TypeScript Types**: Defined in `src/types/google-auth.d.ts`

## Features

- ✅ **Reusable Components**: Can be used across different pages
- ✅ **Error Handling**: Comprehensive error handling with callbacks
- ✅ **Loading States**: Visual feedback during authentication
- ✅ **Customizable**: Configurable button text and styling
- ✅ **TypeScript Support**: Full type safety
- ✅ **Responsive Design**: Works on mobile and desktop
- ✅ **Integration**: Seamlessly integrates with existing auth flow

## Integration with Existing Flow

Both components integrate with the existing authentication flow:

1. **Google Sign-Up**: Redirects to OTP verification after successful sign-up
2. **Google Sign-In**: Redirects based on user role (photographer → dashboard, client → home)
3. **Error Handling**: Uses existing error display components
4. **Token Management**: Integrates with existing `AuthTokenService` 