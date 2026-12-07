import { LocationReview, LocationReviewType, LocationReviewSummary, LocationReviewResponse } from "@/lib/models/review";
import { ApiService } from "@/lib/utils/functions/api_manager";

export class ReviewService {
  /**
   * Fetch local reviews from the API
   */
  static async fetchLocalReviews(locationId: string): Promise<LocationReview[]> {
    try {
      const response = await ApiService.fetchWithAuth(
        `/files/location-reviews/${locationId}/`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch local reviews: ${response.status}`);
      }

      const data: LocationReviewResponse = await response.json();
      console.log("data",data) 
      
      // Convert date strings to Date objects and ensure type is set
      return data.results.map(review => ({
        ...review,
        date: new Date(review.date_created),
        type: review.type || LocationReviewType.APP
      }));
    } catch (error) {
      console.error('Error fetching local reviews:', error);
      return [];
    }
  }

  /**
   * Fetch Google reviews using the Google Places API
   */
  static async fetchGoogleReviews(googlePlacesId: string): Promise<{
    reviews: LocationReview[];
    placeRating?: number;
    totalRatings?: number;
  }> {
    try {
      const response = await fetch(`/api/google-reviews?place_id=${googlePlacesId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch Google reviews: ${response.status}`);
      }

      const data = await response.json();
      console.log(data)
      
      if (data.error) {
        throw new Error(data.error);
      }

      return {
        reviews: data.reviews || [],
        placeRating: data.place_rating,
        totalRatings: data.total_ratings
      };
    } catch (error) {
      console.error('Error fetching Google reviews:', error);
      return { reviews: [] };
    }
  }

  /**
   * Fetch all reviews (local + Google) for a location
   */
  static async fetchAllReviews(
    locationId: string, 
    googlePlacesId?: string
  ): Promise<{
    reviews: LocationReview[];
    summary: LocationReviewSummary | null;
    googlePlaceRating?: number;
    googleTotalRatings?: number;
  }> {
    try {
      // Fetch local reviews
      const localReviews = await this.fetchLocalReviews(locationId);
      let allReviews = [...localReviews];
      let googlePlaceRating: number | undefined;
      let googleTotalRatings: number | undefined;

      // Fetch Google reviews if Google Places ID is provided
      if (googlePlacesId && googlePlacesId.trim() !== '') {
        const googleData = await this.fetchGoogleReviews(googlePlacesId);
        allReviews = [...allReviews, ...googleData.reviews];
        googlePlaceRating = googleData.placeRating;
        googleTotalRatings = googleData.totalRatings;
      }

      // Calculate summary
      const summary = this.calculateReviewSummary(allReviews, googlePlaceRating, googleTotalRatings);

      return {
        reviews: allReviews,
        summary,
        googlePlaceRating,
        googleTotalRatings
      };
    } catch (error) {
      console.error('Error fetching all reviews:', error);
      return {
        reviews: [],
        summary: null
      };
    }
  }

  /**
   * Filter reviews by type
   */
  static filterReviewsByType(reviews: LocationReview[], type: LocationReviewType | 'all' | 'app' | 'google' | 'tripadvisor'): LocationReview[] {
    if (type === 'all') {
      return reviews;
    }
    
    // Map string types to enum values
    const typeMap: Record<string, LocationReviewType> = {
      'app': LocationReviewType.APP,
      'google': LocationReviewType.GOOGLE,
      'tripadvisor': LocationReviewType.TRIPADVISOR
    };
    
    const reviewType = typeof type === 'string' ? typeMap[type] : type;
    return reviews.filter(review => review.type === reviewType);
  }

  /**
   * Calculate review summary statistics
   */
  static calculateReviewSummary(
    reviews: LocationReview[], 
    googlePlaceRating?: number,
    googleTotalRatings?: number
  ): LocationReviewSummary | null {
    if (reviews.length === 0) {
      return null;
    }

    let totalRating = 0;
    const reviewsByType: Record<LocationReviewType, number> = {
      [LocationReviewType.APP]: 0,
      [LocationReviewType.GOOGLE]: 0,
      [LocationReviewType.TRIPADVISOR]: 0
    };
    const ratingDistribution: Record<number, number> = {};

    for (const review of reviews) {
      totalRating += review.rating;

      // Count by type
      reviewsByType[review.type] = (reviewsByType[review.type] || 0) + 1;

      // Count by rating (round to nearest integer)
      const rating = Math.round(review.rating);
      ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
    }

    return {
      averageRating: totalRating / reviews.length,
      totalReviews: reviews.length,
      reviewsByType,
      ratingDistribution,
      googlePlaceRating,
      googleTotalRatings
    };
  }

  /**
   * Submit a new review to the local API
   */
  static async submitReview(
    locationId: string,
    rating: number,
    reviewText?: string,
    googlePlacesId?: string
  ): Promise<boolean> {
    try {
      const body = {
        location: parseInt(locationId),
        rating,
        ...(reviewText && reviewText.trim() !== '' && { review_text: reviewText }),
        ...(googlePlacesId && { google_places_id: googlePlacesId })
      };

      const response = await ApiService.fetchWithAuth(
        '/files/location-review/add/',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body)
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Error submitting review:', error);
      return false;
    }
  }

  /**
   * Get user's reviews
   */
  static async getUserReviews(page: number = 1, pageSize: number = 20): Promise<LocationReview[]> {
    try {
      const response = await ApiService.fetchWithAuth(
        `/files/user-reviews/?page=${page}&page_size=${pageSize}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch user reviews: ${response.status}`);
      }

      const data: LocationReviewResponse = await response.json();
      
      return data.results.map(review => ({
        ...review,
        date: new Date(review.date_created),
        type: review.type || LocationReviewType.APP
      }));
    } catch (error) {
      console.error('Error fetching user reviews:', error);
      return [];
    }
  }

  /**
   * Check if user has already reviewed a location
   */
  static hasUserReviewed(reviews: LocationReview[], userId: string): boolean {
    return reviews.some(review => 
      review.type === LocationReviewType.APP && 
      review.user.id.toString() === userId
    );
  }

  /**
   * Get user's review for a location
   */
  static getUserReview(reviews: LocationReview[], userId: string): LocationReview | null {
    return reviews.find(review => 
      review.type === LocationReviewType.APP && 
      review.user.id.toString() === userId
    ) || null;
  }

  /**
   * Get display name for review tab
   */
  static getTabDisplayName(tab: LocationReviewType | 'all' | 'app' | 'google' | 'tripadvisor'): string {
    const tabNames: Record<string, string> = {
      'all': 'All Reviews',
      'app': 'App Reviews',
      'google': 'Google Reviews',
      'tripadvisor': 'TripAdvisor',
      // [LocationReviewType.APP]: 'App Reviews',
      // [LocationReviewType.GOOGLE]: 'Google Reviews',
      // [LocationReviewType.TRIPADVISOR]: 'TripAdvisor'
    };
    return tabNames[tab] || 'All Reviews';
  }

  /**
   * Get icon path for review type
   */
  static getReviewTypeIcon(type: LocationReviewType): string {
    switch (type) {
      case LocationReviewType.GOOGLE:
        return '/app-icons/logo.jpg'; // Replace with actual Google icon path
      case LocationReviewType.TRIPADVISOR:
        return '/app-icons/logo.jpg'; // Replace with actual TripAdvisor icon path
      case LocationReviewType.APP:
        return '/app-icons/logo.jpg';
      default:
        return '/app-icons/logo.jpg';
    }
  }
}
