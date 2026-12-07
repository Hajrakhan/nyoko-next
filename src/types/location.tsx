import { FileModel } from "@/lib/models/category_images";
import { MapLocationCategory } from "./map-location-category";
import { LocationReview } from "@/lib/models/review";

export interface locationResponse {
    location: ExploreLocation,
    reviews: LocationReview[]
  
}

export interface ExploreLocation {
  id: string;
  slug: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  is_featured: boolean;
  images: FileModel[];
  is_saved: boolean;
  is_visited: boolean;
  google_rating: number;
  total_reviews: number;
  google_places_id?: string;
  category: MapLocationCategory
}
