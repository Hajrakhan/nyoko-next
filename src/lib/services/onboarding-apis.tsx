import { ApiService } from "../utils/functions/api_manager";
import { AuthService } from "./auth-apis";

export interface OnboardingRequest {
  customer_email: string;
  name?: string;
  phone?: string;
  category_ids: number[];
  action?: string;
  budget?: string;
  start_date?: string;
  end_date?: string;
  spacific_instructions?: string;
  caution?: string;
  with_who?: string;
}

export interface OnboardingUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  phone: string;
  is_active: boolean;
}

export interface OnboardingTokens {
  access: string;
  refresh: string;
}

export interface OnboardingResponse {
  message: string;
  new_user: boolean;
  interests_count: number;
  user: OnboardingUser;
  tokens?: OnboardingTokens;
  status: number;
}

export interface OtpVerificationRequest {
  email: string;
  otp: string;
}

export interface OtpVerificationResponse {
  message: string;
  tokens: OnboardingTokens;
  user: OnboardingUser;
  status: number;
}

export class OnboardingService extends ApiService {
  
  /**
   * Submit onboarding data with user interests and preferences
   * Returns different responses based on whether user is new or existing
   */
  static async submitOnboarding(data: OnboardingRequest): Promise<OnboardingResponse> {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/files/itinerary/create/",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || errorData.message || "Onboarding failed");
      }

      const responseData = await response.json();
      
      // If this is an existing user with tokens, automatically log them in
      if (!responseData.new_user && responseData.tokens?.access && responseData.tokens?.refresh) {
        console.log("Auto-logging existing user after onboarding");
        
        // Store tokens and user data
        await AuthService.autoLogin(
          responseData.tokens.access,
          responseData.tokens.refresh
        );
      }

      return {
        ...responseData,
        status: response.status,
      };
    } catch (error) {
      console.error("Onboarding error:", error);
      throw error;
    }
  }

  /**
   * Verify OTP for new users after onboarding
   * Returns tokens and user data upon successful verification
   */
  static async verifyOnboardingOtp(data: OtpVerificationRequest): Promise<OtpVerificationResponse> {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/user/verify/otp/",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || errorData.message || "OTP verification failed");
      }

      const responseData = await response.json();
      
      // Automatically log the user in after successful OTP verification
      if (responseData.tokens?.access && responseData.tokens?.refresh) {
        console.log("Auto-logging user after OTP verification");
        
        await AuthService.autoLogin(
          responseData.tokens.access,
          responseData.tokens.refresh
        );
      }

      return {
        ...responseData,
        status: response.status,
      };
    } catch (error) {
      console.error("OTP verification error:", error);
      throw error;
    }
  }

  /**
   * Resend OTP for new users who didn't receive the initial code
   */
  static async resendOnboardingOtp(email: string): Promise<number> {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/user/resend/otp/",
        {
          method: "POST",
          body: JSON.stringify({ email }),
        }
      );

      return response.status;
    } catch (error) {
      console.error("Resend OTP error:", error);
      throw error;
    }
  }
}
