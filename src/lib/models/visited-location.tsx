import { ExploreLocation } from "@/types/location";

export interface VisitedLocationModel {
  id: string;
  visited_at?: string | null;
  location: ExploreLocation;
}

