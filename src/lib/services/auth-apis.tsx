
import { ApiService } from "../utils/functions/api_manager";
import { AuthTokenService } from "./auth_service";

interface LoginResponse {
  status: number;
}

interface SignupData {
  email: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  re_password?: string;
}

interface GoogleSignupData {
    email: string;
    first_name: string;
    last_name: string;
    google_token: string;
}

interface GoogleLoginData {
    email: string;
    google_token: string;
}

interface OnboardingData {
    customer_email: string;
    name?: string;
    phone?: string;
    category?: string | null;
    action?: string;
    budget?: string;
    start_date?: string;
    end_date?: string;
    spacific_instructions?: string;
    caution?: string;
    with_who?: string;
}

interface OnboardingResponse {
    message: string;
    new_user: boolean;
    interests_count: number;
    tokens?: {
        access: string;
        refresh: string;
    };
    user: {
        id: number;
        email: string;
        first_name: string;
        last_name: string;
        username: string;
        phone: string;
        is_active: boolean;
    };
}

interface OtpVerificationResponse {
    message: string;
    status: number;
    tokens: {
        access: string;
        refresh: string;
    };
    user: {
        id: number;
        email: string;
        first_name: string;
        last_name: string;
        username: string;
        phone: string;
        is_active: boolean;
    };
}

export class AuthService extends ApiService {
  static async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await ApiService.fetchWithoutAuth("/auth/jwt/create", {
        method: "POST",
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      if (!response.ok) {
        
        throw new Error("Login failed");
      }
      const data = await response.json();
      console.log(data);
      AuthTokenService.setToken(data.access, data.refresh);
      await this.me();
      return { status: response.status };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  }

  static async signup(data: SignupData): Promise<LoginResponse> {
    try {
      const response = await ApiService.fetchWithoutAuth("/auth/users/", {
        method: "POST",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Signup failed");
      }
      return response;
      // After successful signup, log the user in
      // return await this.login(data.email, data.password);
    } catch (error) {
      console.error("Signup error:", error);
      throw error;
    }
  }

  static async me() {
    try {
      const response = await ApiService.fetchWithAuth("/user/me/", {});
      //set object in storage
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        AuthTokenService.setData(
          data.id,
          data.email,
          data.username,
          data.data_verified,
          data.published,
          data.role,
         "",
          data.phone,
          `${data.first_name} ${data.last_name}`
        );

        return response.status;
      }
    } catch (e) {
      console.error("Login error:", e);
      throw e;
    }
  }

  static async emailCheck(email: string) {
    try {
      const response = await ApiService.fetchWithoutAuth(
        `/user/check/email/${email}`,
        {
          method: "GET",
        }
      );

      return response.status;
    } catch (error) {
      console.error("Email check error:", error);
      throw error;
    }
  }

  static async verifyEmail(email: string, otp: string): Promise<OtpVerificationResponse> {
    try {
      const response = await ApiService.fetchWithoutAuth("/user/verify/otp/", {
        method: "POST",
        body: JSON.stringify({
          email: email,
          otp: otp,
        }),
      });
      if (!response.ok) {
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error);
        } else {
          throw new Error(data.detail);
        }
      }

      const data = await response.json();
      return {
        status: response.status,
        ...data
      };
    } catch (error) {
      console.error("OTP verification error:", error);
      throw error;
    }
  }

  static async onboarding(data: OnboardingData): Promise<OnboardingResponse> {
    try {
      const response = await ApiService.fetchWithoutAuth("/files/itinerary/create/", {
        method: "POST",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Onboarding failed");
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      console.error("Onboarding error:", error);
      throw error;
    }
  }
    static async googleSignup(data: GoogleSignupData): Promise<LoginResponse> {
        try {
            const response = await ApiService.fetchWithoutAuth('/auth/google/signup/', {
                method: "POST",
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Google signup failed');
            }
            return response;
        } catch (error) {
            console.error('Google signup error:', error);
            throw error;
        }
    }

    static async googleLogin(data: GoogleLoginData): Promise<LoginResponse> {
        try {
            const response = await ApiService.fetchWithoutAuth('/auth/google/login/', {
                method: "POST",
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Google login failed');
            }
            
            const responseData = await response.json();
            AuthTokenService.setToken(responseData.access, responseData.refresh);
            await this.me();
            return { status: response.status };
        } catch (error) {
            console.error('Google login error:', error);
            throw error;
        }
    }

   


  static async resetPassword(password: string, otp: string) {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/user/reset/password/",
        {
          method: "POST",
          body: JSON.stringify({
            password: password,
            code: otp,
          }),
        }
      );
      if (!response.ok) {
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error);
        } else {
          throw new Error(data.detail);
        }
      }

      return response.status;
    } catch (error) {
      console.error("Email check error:", error);
      throw error;
    }
  }

  static async resendOtp(email: string) {
    try {
      const response = await ApiService.fetchWithoutAuth("/user/resend/otp/", {
        method: "POST",
        body: JSON.stringify({
          email: email,
        }),
      });
      return response.status;
    } catch (error) {
      console.error("Resend OTP error:", error);
      throw error;
    }
  }

  static async forgotPassword(email: string) {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/user/password_reset/",
        {
          method: "POST",
          body: JSON.stringify({
            email: email,
          }),
        }
      );
      if (!response.ok) {
        const data = await response.json();
        if (data.error) {
          throw new Error(data.error);
        } else {
          throw new Error(data.detail);
        }
      }

      return response.status;
    } catch (error) {
      console.error("Email check error:", error);
      throw error;
    }
  }

  // Google OAuth methods
  static async getGoogleAuthUrl(): Promise<{ auth_url: string }> {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/user/google/auth/url/",
        {
          method: "GET",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to get Google auth URL");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Google auth URL error:", error);
      throw error;
    }
  }

  static async handleGoogleCallback(
    access_token: string,
    refresh_token: string
  ): Promise<LoginResponse> {
    try {
      // Store tokens using existing AuthTokenService
      AuthTokenService.setToken(access_token, refresh_token);

      // Get user data and store it
      await this.me();

      return { status: 200 };
    } catch (error) {
      console.error("Google callback error:", error);
      throw error;
    }
  }

  /**
   * Auto-login user with provided tokens and user data
   * Used when user data is already available (e.g., after setting interests or onboarding)
   */
  static async autoLogin(
    access_token: string, 
    refresh_token: string, 
   
  ): Promise<LoginResponse> {
    try {
      // Store tokens using existing AuthTokenService
      console.log("auto login",access_token, refresh_token)
      
      AuthTokenService.setToken(access_token, refresh_token);
      

      
        await this.me();
      

      return { status: 200 };
    } catch (error) {
      console.error("Auto-login error:", error);
      throw error;
    }
  }
}
