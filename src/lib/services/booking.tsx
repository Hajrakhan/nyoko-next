import { BookingModel, DeliverableModel } from "../models/booking";
import { DashbaordData } from "../models/dashboard-data";
import { ProposalResponse } from "../models/proposal";
import { Review } from "../models/review";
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
interface ReviewData {
    booking_id:number,
      user_id: number,
      photographer_id: number,
      rating: number,
      review: string,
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

export class BookingService extends ApiService {
  static async getProposal(
    id: string,
    secret_key: string
  ): Promise<ProposalResponse> {
    try {
      const response = await ApiService.fetchWithAuth(
        `/booking/proposal/public/?id=${id}&secret_key=${secret_key}`,
        {
          method: "GET",
        }
      );
      return response.json();
    } catch (e) {
      console.error("Login error:", e);
      throw e;
    }
  }

  static async getDeliverables(id:number): Promise<DeliverableModel> {
    try{
    const response = await ApiService.fetchWithAuth(`/files/get-dilivry/${id}/`,{
        method: 'GET'
    }

    );
    return response.json();
}
catch(e){
    console.error('Login error:', e);
    throw e;
}
}

    static async getBookingById(id:number): Promise<BookingModel> {
        try{
        const response = await ApiService.fetchWithAuth(`/booking/booking/${id}/`,{
            method: 'GET'
        }

        );
        return response.json();
    }
    catch(e){
        console.error('Login error:', e);
        throw e;
    }
    }

  static async acceptProposal(
    id: string,
    secretKey: string
  ): Promise<{ status: number }> {
    try {
      const response = await ApiService.fetchWithAuth(
        "/booking/proposal/respond/",
        {
          method: "POST",
          body: JSON.stringify({
            proposal_id: id,
            secret_key: secretKey,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json(); // Await here
        console.error("API Error Response:", errorData);
        throw new Error(errorData.message || "Failed to accept proposal");
      }
      return { status: response.status };
    } catch (error) {
      console.error("Accept proposal error:", error);
      throw error;
    }
  }

 

    static async getBookings(): Promise<BookingModel[]> {
        try{
        const response = await ApiService.fetchWithAuth('/booking/',{
            method: 'GET'
        }

        );
        return response.json();
    }
    catch(e){
        console.error('Login error:', e);
        throw e;
    }
    }

    
 
    static async getDashboardData(): Promise<DashbaordData> {
        try{
        const response = await ApiService.fetchWithAuth('/user/dashboard/',{
            method: 'GET'
        }

        );
        return response.json();
    }
    catch(e){
        console.error('Login error:', e);
        throw e;
    }
    }
    static async getReviewsData(id:number): Promise<Review[]> {
        try{
        const response = await ApiService.fetchWithAuth(`/review/${id}/`,{
            method: 'GET'
        }

        );
        return response.json();
    }
    catch(e){
        console.error('Login error:', e);
        throw e;
    }
    }
    static async attachLink(bookingId: number, link:string, ): Promise<number> {
        try {
            const response = await ApiService.fetchWithAuth('/files/external-link/', {
                method: "POST",
                body: JSON.stringify({
                    'booking_id': bookingId, 'link': link
                })
            });

            if (!response.ok) {
                throw new Error('An error occurred while adding the link. Please check your link and try again.');
            }
            return 200;
        } catch (error) {
            console.error('An error occurred while adding the link. Please check your link and try again.', error);
            throw error;
        }

    }
    static async attachReply(jsonMap: {review_id: number, reply:string, photographer_rating:number}): Promise<number> {
        try {
            const response = await ApiService.fetchWithAuth('/review/reply', {
                method: "POST",
                body: JSON.stringify(jsonMap)
            });

            if (!response.ok) {
                throw new Error('An error occurred while adding the review. Please  try again.');
            }
            return 201;
        } catch (error) {
            console.error('An error occurred while adding the review. Please try again.', error);
            throw error;
        }

    }
    

    static async attachReview(jsonMap: ReviewData): Promise<number> {
        try {
            const response = await ApiService.fetchWithAuth('/review/', {
                method: "POST",
                body: JSON.stringify(jsonMap)
            });

            if (!response.ok) {
                throw new Error('An error occurred while adding the review. Please  try again.');
            }
            return 201;
        } catch (error) {
            console.error('An error occurred while adding the review. Please try again.', error);
            throw error;
        }

    }

    static async updateStatus(bookingId: number, status:string, ): Promise<number> {
        try {
            const response = await ApiService.fetchWithAuth('/booking/update/status/', {
                method: "PUT",
                body: JSON.stringify({
                    'id': bookingId, 'status': status
                })
            });

            if (!response.ok) {
                throw new Error('An error occurred while updating the booking. Please try again later.');
            }
            return 200;
        } catch (error) {
            console.error('An error occurred while updating the booking. Please try again later.', error);
            throw error;
        }

    }


   
}
