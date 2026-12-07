import { UserProfile } from "./user";

export enum LocationReviewType {
  GOOGLE = 'google',
  TRIPADVISOR = 'tripadvisor',
  APP = 'app'
}

export interface LocationReview {
        "id": number | string,
        "user": UserProfile,
        "rating": number,
        "review_text": string,
        "date_created": string,
        "date_updated": string,
        "type": LocationReviewType,
        "date": Date | string, // Computed field for component use - can be Date object or ISO string
        "google_data"?: GoogleReviewData // Optional Google-specific data
}

export interface GoogleReviewData {
  author_url?: string;
  language?: string;
  original_language?: string;
  profile_photo_url?: string;
  relative_time_description?: string;
  translated?: boolean;
}

export interface LocationReviewSummary {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<number, number>; // rating (1-5) -> count
  reviewsByType: Record<LocationReviewType, number>; // count by review type
  googlePlaceRating?: number; // Overall Google Place rating
  googleTotalRatings?: number; // Total number of Google ratings
}

export interface LocationReviewResponse {
 
  
    "count": number,
    "next": string,
    "previous": string,
    "results": LocationReview[]
}


// Legacy Review interface for booking system compatibility
export interface Review {
  id: string | number;
  rating: number;
  review?: string;
  text?: string;
  reply?: string;
  user_id?: number;
  photographer_id?: number;
  photographer_rating?: number;
  created?: string;
  authorName?: string;
  date?: Date;
}