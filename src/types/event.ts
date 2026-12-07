import { ExploreLocation } from "./location";

export interface EventCoverImage {
  file: string;
}

export interface Event {
  id: number;
  title: string;
  slug: string;
  start_date: string;
  end_date: string;
  ticket_price: string;
  total_capacity: number;
  status: string;
  location_id: number;
  location: ExploreLocation | null;
  cover_image: EventCoverImage | null;
  location_name: string;
  tickets_available: number;
  is_sold_out: boolean;
  created_at: string;
}

export interface EventsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  events: Event[];
}
