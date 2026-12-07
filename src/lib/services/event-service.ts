import { ApiService } from "@/lib/utils/functions/api_manager";
import { Event, EventsResponse } from "@/types/event";

export async function getEvents(
  params: {
    locationId?: string;
    status?: string;
    search?: string;
    upcomingOnly?: boolean;
  } = {}
): Promise<EventsResponse> {
  const { locationId, status, search, upcomingOnly } = params;

  const query = new URLSearchParams();
  if (locationId) query.set("location_id", locationId);
  if (status) query.set("status", status);
  if (search) query.set("search", search);
  if (upcomingOnly !== undefined) query.set("upcoming_only", String(upcomingOnly));

  const queryString = query.toString();
  const response = await ApiService.fetchWithoutAuth(
    `/events/${queryString ? `?${queryString}` : ""}`,
    { method: "GET" }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch events: ${response.status}`);
  }

  return response.json();
}

export async function getEventsNearMe(params: {
  latitude: number;
  longitude: number;
  radius?: number;
  upcomingOnly?: boolean;
}): Promise<EventsResponse> {
  const { latitude, longitude, radius, upcomingOnly } = params;

  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });
  if (radius !== undefined) query.set("radius", String(radius));
  if (upcomingOnly !== undefined) query.set("upcoming_only", String(upcomingOnly));

  const response = await ApiService.fetchWithoutAuth(`/events/near-me/?${query.toString()}`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch nearby events: ${response.status}`);
  }

  return response.json();
}

export async function getEventById(eventId: number): Promise<Event> {
  const response = await ApiService.fetchWithoutAuth(`/events/${eventId}/`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch event: ${response.status}`);
  }

  return response.json();
}
