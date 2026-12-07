import { ExploreLocation } from "@/types/location";
import { MapLocationCategory } from "@/types/map-location-category";
import envConsts from "@/lib/utils/constants/env";
import { ApiService } from "@/lib/utils/functions/api_manager";
import { VisitedLocationModel } from "@/lib/models/visited-location";

export async function getLocationBySlug(
  slug: string,isAuthenticated: boolean
): Promise<ExploreLocation> {
  console.log("Dsdsdada")
  console.log(isAuthenticated)
  const fetcher = isAuthenticated ? ApiService.fetchWithAuth : ApiService.fetchWithoutAuth;
  
  const res = await fetcher(
    `${envConsts.BASE_URL}v1/files/map-locations/${slug}/`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) throw new Error("Failed to fetch location");
  return res.json();
}

export async function getNearbyLocations(
  id: string
): Promise<ExploreLocation[]> {
  const res = await fetch(
    `${envConsts.BASE_URL}v1/files/map-locations/${id}/nearby/`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) throw new Error("Failed to fetch nearby locations");
  return res.json();
}

export async function getNearbyLocationsByCoordinates(
  latitude: number,
  longitude: number
): Promise<ExploreLocation[]> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
  });
  const res = await fetch(
    `${envConsts.BASE_URL}v1/files/map-locations/nearby/?${params.toString()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) throw new Error("Failed to fetch nearby locations");
  return res.json();
}

export async function getAllLocations(
  search: string,
  categoryId?: string,
  mood?: string,
  place_id?:string
): Promise<ExploreLocation[]> {
  let url = `${envConsts.BASE_URL}v1/files/map-locations/?search=${search}`;
  if (categoryId && categoryId !== "") {
    url += `&category_id=${categoryId}`;
  }
  if (mood && mood !== "") {
    url += `&tags=${mood.toLowerCase()}`;
  }
  if(place_id && place_id !== ""){
    url += `&google_places_id=${place_id}`;
  }
  
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) throw new Error("Failed to fetch locations");
  return res.json();
}

export async function getAllLocationCategories(): Promise<MapLocationCategory[]> {
  const res = await fetch(
    `${envConsts.BASE_URL}v1/files/map-location-categories/`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) throw new Error("Failed to fetch location categories");
  return res.json();
}

export async function submitImageToLocation(
  fileId: string,
  locationId: string,
  token: string
): Promise<unknown> {
  const res = await fetch(
    `${envConsts.BASE_URL}v1/files/map-location-image-submission/upload/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        file_id: fileId,
        location_id: locationId,
      }),
    }
  );

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to submit image to location");
  }

  return res.json();
}
export async function addViewToLocation(locationId: number,isAuthenticated: boolean): Promise<boolean> {
  try {
    const response = 
    isAuthenticated?
    await ApiService.fetchWithAuth(`/files/locations/${locationId}/views/`, {
      method: "POST",
    }):await ApiService.fetchWithoutAuth(`/files/locations/${locationId}/views/`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("");
    }

    return true;
  } catch (error) {
    console.error("", error);
    throw error;
  }
}

/**
 * Mark a location as visited
 */
export async function markLocationVisited(locationId: string): Promise<boolean> {
  try {
    const response = await ApiService.fetchWithAuth(`/files/locations/${locationId}/visited/`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Failed to mark location as visited");
    }

    return true;
  } catch (error) {
    console.error("Error marking location as visited:", error);
    throw error;
  }
}

export async function deleteLocationVisited(locationId: string): Promise<boolean> {
  try {
    const response = await ApiService.fetchWithAuth(`/files/locations/${locationId}/visited/`, {
       method: "DELETE",
        body: JSON.stringify({
          location_id: locationId
        }),
    });

    if (!response.ok) {
      throw new Error("Failed to mark location as visited");
    }

    return true;
  } catch (error) {
    console.error("Error marking location as visited:", error);
    throw error;
  }
}

export async function getVisitedLocations(): Promise<VisitedLocationModel[]> {
  try {
    const response = await ApiService.fetchWithAuth("/files/locations/visited/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch visited locations");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      return [];
    }

    return data
      .map((item: VisitedLocationModel, index: number) => {
        const rawLocation = (item?.location ?? item) as ExploreLocation | undefined;
        if (!rawLocation) {
          return null;
        }

        const latitude = Number(rawLocation.latitude);
        const longitude = Number(rawLocation.longitude);

        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          return null;
        }

        const normalizedCategory =
          rawLocation.category ??
          ({
            id: "visited",
            name: "Visited",
          } satisfies MapLocationCategory);

        return {
          id: String(item?.id ?? rawLocation.id ?? index),
          visited_at: item?.visited_at ?? null,
          location: {
            ...rawLocation,
            latitude,
            longitude,
            category: normalizedCategory,
            images: rawLocation.images ?? [],
          },
        } as VisitedLocationModel;
      })
      .filter(Boolean) as VisitedLocationModel[];
  } catch (error) {
    console.error("Error fetching visited locations:", error);
    throw error;
  }
}
