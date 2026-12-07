import { ApiService } from "../utils/functions/api_manager";
import {  MapLocationCategory } from "@/types/map-location-category";
import { ExploreLocation } from "@/types/location";
import { AuthService } from "./auth-apis";
import { Itinerary, ItineraryResponse } from "../models/itinerary";

export interface SetUserInterestsRequest {
  customer_email: string;
  name?: string;
  category_ids: number[];
}

export interface SetUserInterestsResponse {
  status: number;
  message?: string;
  new_user?: boolean;
  interests_count?: number;
  tokens?: {
    access: string;
    refresh: string;
  };
  user?: {
    id: number;
    email: string;
    first_name: string;
    last_name: string | null;
    username: string;
    is_active: boolean;
  };
}

export interface RecommendedLocationResponse {
  locations: ExploreLocation[];
  count: number;
}

// Collection types
export interface Collection {
  id: number;
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  name: string;
  is_default: boolean;
  saved_locations_count: number;
  date_created: string;
  date_updated: string;
}

export interface SavedLocation {
  id: number;
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  collection: {
    id: number;
    name: string;
    is_default: boolean;
    saved_locations_count: number;
  };
  location: ExploreLocation;
  date_created: string;
}

export interface CollectionDetails {
  collection: Collection;
  saved_locations: SavedLocation[];
}

export interface CollectionLocationsResponse {
  collection: Collection;
  results: SavedLocation[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface SaveLocationRequest {
  location_id: number;
  collection_id?: number;
  action: "save" | "unsave";
}

export interface SaveLocationResponse {
  message: string;
  saved_location?: SavedLocation;
}

export class RecommendationService extends ApiService {
  
  /**
   * Get all location categories for the recommendation screen
   */
  static async getAllLocationCategories(): Promise<MapLocationCategory[]> {
    try {
      const response = await fetch("/api/map-location-categories", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch location categories");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching location categories:", error);
      throw error;
    }
  }

  /**
   * Set user interests for personalized recommendations
   * If tokens are returned, automatically log the user in
   */
  static async setUserInterests(data: SetUserInterestsRequest): Promise<SetUserInterestsResponse> {
    try {
      const response = await ApiService.fetchWithoutAuth(
        "/files/set-user-interests/",
        {
          method: "POST",
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save interests");
      }

      const responseData = await response.json();
      
      // If tokens are provided, automatically log the user in
      if (responseData.tokens && responseData.tokens.access && responseData.tokens.refresh) {
        console.log("Auto-logging user in after setting interests");
        
        // Use AuthService autoLogin method
        await AuthService.autoLogin(
          responseData.tokens.access,
          responseData.tokens.refresh,
          
        );
      }
      return {
        status: response.status,
        message: responseData.message || "Interests saved successfully",
        new_user: responseData.new_user,
        interests_count: responseData.interests_count,
        tokens: responseData.tokens,
        user: responseData.user,
      };
    } catch (error) {
      console.error("Error setting user interests:", error);
      throw error;
    }
  }

  /**
   * Get recommended locations for authenticated users
   */
  static async getRecommendedLocations(limit?: number): Promise<RecommendedLocationResponse> {
    try {
      let url = "/files/recommended-locations/";
      if (limit) {
        url += `?limit=${limit}`;
      }

      const response = await ApiService.fetchWithAuth(url, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch recommended locations");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching recommended locations:", error);
      throw error;
    }
  }

  static async getItinerary(limit?: number): Promise<ItineraryResponse> {
    try {
      let url = "/files/itineraries/";
      if (limit) {
        url += `?limit=${limit}`;
      }

      const response = await ApiService.fetchWithAuth(url, {
        method: "GET",
      });
      console.log(response);

      if (!response.ok) {
        throw new Error("Failed to fetch recommended locations");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching recommended locations:", error);
      throw error;
    }
  }


  /**
   * Get liked/saved locations for authenticated users
   */
  static async getLikedLocations(limit?: number): Promise<ExploreLocation[]> {
    try {
      let url = "/files/map-locations/like";
      if (limit) {
        url += `?limit=${limit}`;
      }

      const response = await ApiService.fetchWithAuth(url, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch liked locations");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching liked locations:", error);
      throw error;
    }
  }

  static async getItineraryById(itineraryId: number): Promise<{ itinerary: Itinerary }> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/itinerary/${itineraryId}/`, {
        method: "GET",
      });
      if (!response.ok) {
        throw new Error("Failed to fetch itinerary");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching itinerary:", error);
      throw error;
    }
  }

  /**
   * Add a location to an itinerary
   */
  static async addLocationToItinerary(
    itineraryId: number, 
    locationId: number, 
    order?: number
  ): Promise<{ message: string; itinerary: Itinerary }> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/itinerary/${itineraryId}/add-location/`, {
        method: "POST",
        body: JSON.stringify({
          location_id: locationId,
          order: order
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add location to itinerary");
      }

      return await response.json();
    } catch (error) {
      console.error("Error adding location to itinerary:", error);
      throw error;
    }
  }

  /**
   * Remove a location from an itinerary
   */
  static async removeLocationFromItinerary(
    itineraryId: number, 
    locationId: number
  ): Promise<{ message: string; itinerary: Itinerary }> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/itinerary/${itineraryId}/remove-location/`, {
        method: "DELETE",
        body: JSON.stringify({
          location_id: locationId
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove location from itinerary");
      }

      return await response.json();
    } catch (error) {
      console.error("Error removing location from itinerary:", error);
      throw error;
    }
  }

  static async deleteItinerary(
    itineraryId: number, 
   
  ): Promise<{ message: string; itinerary: Itinerary }> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/itinerary/${itineraryId}/delete/`, {
        method: "DELETE",
        body: JSON.stringify({
          itineraryId: itineraryId
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove location from itinerary");
      }

      return await response.json();
    } catch (error) {
      console.error("Error removing location from itinerary:", error);
      throw error;
    }
  }

  /**
   * Sort/reorder locations in an itinerary
   */
  static async sortItineraryLocations(
    itineraryId: number, 
    locationOrders: Array<{ itinerary_location_id: number; order: number }>
  ): Promise<{ message: string; itinerary: Itinerary }> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/itinerary/${itineraryId}/sort-locations/`, {
        method: "PUT",
        body: JSON.stringify({
          location_orders: locationOrders
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to sort itinerary locations");
      }

      return await response.json();
    } catch (error) {
      console.error("Error sorting itinerary locations:", error);
      throw error;
    }
  }

  // ========== Collection API Methods ==========

  /**
   * Get all collections for the authenticated user
   */
  static async getCollections(): Promise<Collection[]> {
    try {
      const response = await ApiService.fetchWithAuth("/files/collections/", {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch collections");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching collections:", error);
      throw error;
    }
  }

  /**
   * Create a new collection
   */
  static async createCollection(name: string): Promise<Collection> {
    try {
      const response = await ApiService.fetchWithAuth("/files/collections/", {
        method: "POST",
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.name?.[0] || "Failed to create collection");
      }

      return await response.json();
    } catch (error) {
      console.error("Error creating collection:", error);
      throw error;
    }
  }

  /**
   * Get collection details with saved locations
   */
  static async getCollectionDetails(collectionId: number): Promise<CollectionDetails> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/collections/${collectionId}/`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch collection details");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching collection details:", error);
      throw error;
    }
  }

  /**
   * Update collection name
   */
  static async updateCollection(collectionId: number, name: string): Promise<Collection> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/collections/${collectionId}/`, {
        method: "PUT",
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.name?.[0] || "Failed to update collection");
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating collection:", error);
      throw error;
    }
  }

  /**
   * Delete a collection
   */
  static async deleteCollection(collectionId: number): Promise<{ message: string }> {
    try {
      const response = await ApiService.fetchWithAuth(`/files/collections/${collectionId}/`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete collection");
      }

      return await response.json();
    } catch (error) {
      console.error("Error deleting collection:", error);
      throw error;
    }
  }

  /**
   * Save or unsave a location to/from a collection
   */
  static async saveLocation(data: SaveLocationRequest): Promise<SaveLocationResponse> {
    try {
      const response = await ApiService.fetchWithAuth("/files/save-location/", {
        method: "POST",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to save/unsave location");
      }

      return await response.json();
    } catch (error) {
      console.error("Error saving/unsaving location:", error);
      throw error;
    }
  }

  /**
   * Get locations in a collection with pagination
   */
  static async getCollectionLocations(
    collectionId: number,
    page: number = 1,
    pageSize: number = 20
  ): Promise<CollectionLocationsResponse> {
    try {
      const response = await ApiService.fetchWithAuth(
        `/files/collections/${collectionId}/locations/?page=${page}&page_size=${pageSize}`,
        {
          method: "GET",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch collection locations");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching collection locations:", error);
      throw error;
    }
  }
}
