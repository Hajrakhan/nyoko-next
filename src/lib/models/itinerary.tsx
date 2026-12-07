import { ExploreLocation } from "@/types/location";

export interface ItineraryLocation {
  id: number;
  location: ExploreLocation;
  
  order?: number;
}

export interface Itinerary {
    id: number;
    name: string;
    action: string;
    budget: string;
    start_time: string; // "HH:mm:ss"
    end_time: string;   // "HH:mm:ss"
    duration: number;
    spacific_instructions: string;
    caution: string;
    with_who: string;
    category: number;
    category_name: string;
    user: number;
    user_name: string;
    locations: ItineraryLocation[];
    date_created: string; // ISO timestamp
    date_updated: string; // ISO timestamp
  }

  export interface ItineraryResponse {
    itineraries: Itinerary[];
    count: number;
  }