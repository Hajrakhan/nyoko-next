import { ApiService } from "../utils/functions/api_manager";



export interface QuoteRequestResponse {
    new_user: boolean;
    quote: QuoteRequest;
    status: number;
    category?: number;
    categoryName?: string;
    startDateTime?: string | null;
    endDateTime?: string | null;
    location?: string;
    lat?: string;
    lng?: string;
    description?: string;
  }
  
  interface QuoteRequest {
    category?: number;
    start_date?: string | null;
    end_date?: string | null;
    customer_email: string;
    location?: string;
    lat?: string;
    lng?: string;
    phone_number: string;
    description?: string;
    is_business?: boolean;
    funnel_package?: number | null;
  }

  interface getInTouchRequest {
    business_name: string,
          email: string,
          phone:string,
          description: string
  }

  interface FeedbackRequest {
    name: string;
    email: string;
    subject: string;
    message: string;
  }

  interface InviteRequest {
    email: string;
  }

export class AddService extends ApiService {

static async getAQuote(data: QuoteRequest): Promise<QuoteRequestResponse> {
    try {
      const response = await ApiService.fetchWithAuth(
        "/booking/create-quote/",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error("Login failed");
      }
      return {
        ...(await response.json()),
        status: response.status,
      };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  }

  static async getInTouch(data: getInTouchRequest): Promise<number> {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/get_in_touch/",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to get in touch");
      }
      return   response.status;
      
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  }

  static async sendFeedback(data: FeedbackRequest): Promise<number> {
    try {
      const response = await ApiService.fetchWithAuth(
        "/get_feedback/",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.detail || "Failed to send feedback");
      }
      return response.status;
      
    } catch (error) {
      console.error("Feedback error:", error);
      throw error;
    }
  }

  static async sendInvite(data: InviteRequest): Promise<number> {
    try {
      const response = await ApiService.fetchWithAuth(
        "/post_invite/",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.detail || "Failed to send invitation");
      }
      return response.status;
      
    } catch (error) {
      console.error("Invite error:", error);
      throw error;
    }
  }
}