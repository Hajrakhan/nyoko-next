import { ApiService } from "../utils/functions/api_manager";
import envConsts from "../utils/constants/env";
import { UserProfile } from "../models/user";

export interface FeedFiltersModel {
  page_size?: number;
  page?: number;
  type?: 'all' | 'new_image' | 'approved_submission' | 'new_location' | 'featured_image' | 'new_video';
  days?: number;
  featured_only?: boolean;
  category?: string;
  user_id?: number;
  location_id?: number;
  include_stats?: boolean;
  sort_by?: 'date' | 'relevance';
}

export interface FeedImage {
  id: number;
  file: string;
  thumbnail: string;
  type: string;
  featured: boolean;
  tags: string[];
  date_created: string;
}

export interface FeedUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  profile_photo: string;
}

export interface FeedLocation {
  id: number;
  name: string;
  address: string;
  slug:string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface FeedSubmission {
  id: number;
  status: string;
  date_submitted: string;
}

export interface FeedItem {
  id: string;
  type: 'new_image' | 'approved_submission' | 'new_location' | 'featured_image' | 'new_video'; 
  title: string;
  description: string;
  image?: FeedImage;
  user?: FeedUser;
  date_created: string;

  metadata: {
    file_type?: string;
    tags?: string[];
    featured?: boolean;
    file_size?: number;
    details?: string;
  };
  location?: FeedLocation;
  submission?: FeedSubmission;
  video: {
    date_created
: string;
date_updated
: 
string;
description
: 
""
duration
: number;
file_size
: number;
id
: number;
is_active
: boolean;
location
: 
number;
location_id
: number;
location_name
: string;
metadata
: 
{codec: 'aac', width: null, height: null}
status
: string;
thumbnail
: string
thumbnail_url
: string
title
: 
string;user
: UserProfile;
video_file
: string
video_url
: string;
views_count
: 
number  }
}

export interface FeedResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: FeedItem[];
}

export class FeedService extends ApiService {
  private static buildQuery(filters: FeedFiltersModel = {}) {
    const queryParams = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });

    const queryString = queryParams.toString();
    return queryString ? `?${queryString}` : "";
  }

  private static normalizeEndpoint(urlOrPath: string) {
    if (!urlOrPath) {
      return "/files/feed/";
    }

    if (urlOrPath.startsWith("/")) {
      return urlOrPath;
    }

    try {
      const baseUrl = `${envConsts.BASE_URL}${envConsts.API_VERSION}`;

      if (urlOrPath.startsWith(baseUrl)) {
        return urlOrPath.slice(baseUrl.length);
      }

      const parsedUrl = new URL(urlOrPath);
      return `${parsedUrl.pathname}${parsedUrl.search}`;
    } catch {
      return urlOrPath;
    }
  }

  private static async requestFeed(endpoint: string, useAuth: boolean): Promise<FeedResponse> {
    try {
      const fetcher = useAuth ? ApiService.fetchWithAuth : ApiService.fetchWithoutAuth;
      const response = await fetcher(endpoint, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error(`Feed fetch failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Feed fetch error:", error);
      throw error;
    }
  }

  static async getFeed(filters: FeedFiltersModel = {}): Promise<FeedResponse> {
    const endpoint = `/files/feed/${this.buildQuery(filters)}`;
    return this.requestFeed(endpoint, false);
  }

  static async getFeedWithAuth(filters: FeedFiltersModel = {}): Promise<FeedResponse> {
    console.log("getFeedWithAuth");
    const endpoint = `/files/feed/${this.buildQuery(filters)}`;
    return this.requestFeed(endpoint, true);
  }

  static async getFeedByUrl(url: string, useAuth: boolean): Promise<FeedResponse> {
    const endpoint = this.normalizeEndpoint(url);
    return this.requestFeed(endpoint, useAuth);
  }

  static async bookmarkFeedItem(id: string, type: string): Promise<number> {
    try {
      const response = await ApiService.fetchWithAuth('/files/bookmark-feed/', {
        method: "POST",
        
        body: JSON.stringify({ 
          id: id, 
          type: type 
        }),
      });

      return response.status;
    } catch (error) {
      console.error("Bookmark feed item error:", error);
      throw error;
    }
  }
}
