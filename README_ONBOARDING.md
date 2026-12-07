# Onboarding API Integration

This document describes the integration of the `/api/files/onboarding/` API endpoint with the frontend Next.js application.

## Overview

The onboarding flow allows users to:
1. Provide their email, preferences, and interests
2. Receive different responses based on whether they're a new or existing user
3. Complete OTP verification for new users
4. Get automatically logged in upon successful completion

## API Endpoints

### POST /api/files/onboarding/
**Purpose**: Submit user onboarding data with interests and preferences

**Request Payload**:
```typescript
{
  customer_email: string;     // Required
  name?: string;              // Optional
  phone?: string;             // Optional
  category_ids: number[];     // Required - array of category IDs
  action?: string;            // Optional - what user is looking for
  budget?: string;            // Optional - budget range
  start_date?: string;        // Optional - preferred start date
  end_date?: string;          // Optional - preferred end date
  spacific_instructions?: string; // Optional - specific requirements
  caution?: string;           // Optional - restrictions/cautions
  with_who?: string;          // Optional - who they'll be with
}
```

**Response for New Users** (Status: 201):
```typescript
{
  message: "User onboarding completed successfully. Please verify your email with the OTP sent.",
  new_user: true,
  interests_count: number,
  user: {
    id: number,
    email: string,
    first_name: string,
    last_name: string,
    username: string,
    phone: string,
    is_active: false
  }
}
```

**Response for Existing Users** (Status: 200):
```typescript
{
  message: "User interests updated successfully",
  new_user: false,
  interests_count: number,
  tokens: {
    access: string,
    refresh: string
  },
  user: {
    id: number,
    email: string,
    first_name: string,
    last_name: string,
    username: string,
    phone: string,
    is_active: true
  }
}
```

### POST /api/user/verify/otp/
**Purpose**: Verify OTP for new users after onboarding

**Request Payload**:
```typescript
{
  email: string,    // Required
  otp: string       // Required - 6-digit code
}
```

**Response** (Status: 200):
```typescript
{
  message: "OTP verified successfully",
  tokens: {
    access: string,
    refresh: string
  },
  user: {
    id: number,
    email: string,
    first_name: string,
    last_name: string,
    username: string,
    phone: string,
    is_active: true
  }
}
```

## Implementation

### Files Created

1. **Service Layer**:
   - `src/lib/services/onboarding-apis.tsx` - API service for onboarding endpoints

2. **Components**:
   - `src/lib/components/onboarding/onboarding-form.tsx` - Main onboarding form
   - `src/lib/components/onboarding/otp-verification.tsx` - OTP verification component
   - `src/lib/components/onboarding/index.tsx` - Export file

3. **Pages**:
   - `src/app/onboarding/page.tsx` - Main onboarding page
   - `src/app/onboarding/otp-verification/page.tsx` - OTP verification page

### Features

#### Onboarding Form
- **Two-step process**: Basic info + categories, then preferences
- **Category selection**: Up to 5 categories from existing system
- **Form validation**: Email, name, phone validation
- **Budget selection**: Predefined budget ranges
- **Date selection**: Start and end date preferences
- **Text areas**: Specific instructions and cautions
- **Responsive design**: Works on mobile and desktop

#### OTP Verification
- **6-digit OTP input**: Auto-formatted numeric input
- **Resend functionality**: 60-second cooldown timer
- **Auto-login**: Automatically logs user in after verification
- **Error handling**: Clear error messages and retry options

### User Flow

1. **User visits** `/onboarding`
2. **Fills out form** with email, categories, and preferences
3. **Submits form**:
   - **New user**: Redirected to OTP verification
   - **Existing user**: Automatically logged in and redirected to home
4. **New users** verify OTP and get logged in automatically
5. **Redirected** to home page to start using the app

### Integration with Existing Auth System

- Uses existing `AuthService.autoLogin()` method
- Integrates with `AuthTokenService` for token management
- Compatible with existing authentication flow
- Uses existing validation utilities
- Follows existing toast notification patterns

### Usage Examples

#### Basic Integration
```tsx
import { OnboardingForm } from '@/lib/components/onboarding';

function MyOnboardingPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <OnboardingForm 
        onSuccess={(isNewUser, email) => {
          console.log(`Onboarding complete for ${email}. New user: ${isNewUser}`);
        }}
        onError={(error) => {
          console.error('Onboarding error:', error);
        }}
      />
    </div>
  );
}
```

#### Direct API Usage
```tsx
import { OnboardingService } from '@/lib/services/onboarding-apis';

async function handleOnboarding(data) {
  try {
    const response = await OnboardingService.submitOnboarding({
      customer_email: 'user@example.com',
      category_ids: [1, 2, 3],
      name: 'John Doe',
      budget: '$500-1000',
      // ... other fields
    });
    
    if (response.new_user) {
      // Redirect to OTP verification
      router.push(`/onboarding/otp-verification?email=${email}`);
    } else {
      // User is already logged in, redirect to home
      router.push('/home');
    }
  } catch (error) {
    console.error('Onboarding failed:', error);
  }
}
```

### Error Handling

- **Network errors**: Graceful handling with user-friendly messages
- **Validation errors**: Real-time form validation with clear error messages
- **API errors**: Proper error parsing and display
- **OTP errors**: Clear instructions and retry options

### Security Considerations

- **Email validation**: Proper email format validation
- **OTP verification**: Secure 6-digit code verification
- **Token handling**: Secure token storage using existing auth service
- **Input sanitization**: All inputs are properly validated and sanitized

## Testing

The integration can be tested by:

1. Navigate to `/onboarding`
2. Fill out the form with test data
3. Submit and verify the flow works for both new and existing users
4. Test OTP verification for new users
5. Verify automatic login and redirection

## Future Enhancements

- **Social login integration**: Add Google/Facebook signup options
- **Progress saving**: Save partial progress for later completion
- **Analytics**: Track onboarding completion rates
- **A/B testing**: Test different onboarding flows
- **Personalization**: Dynamic form fields based on user responses
