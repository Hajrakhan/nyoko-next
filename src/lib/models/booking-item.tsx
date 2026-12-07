import { PortfolioImage } from "./portfolio-images";
import { Category, } from "./search-data";
import { UserProfile } from "./user";

export interface BookingItem {
    id: number;
    name: string;
    catagory_id: number;
    photographer_id: number;
    price: string;
    time: number;
    photos?: string | null;
    avg_rating:number,
    total_reviews: number,
    description: string;
    cover_image: string;
    priceindigit: number;
    photographer: UserProfile;
    related_images: PortfolioImage[];
    catagory: Category;
    booking_locations: BookingLocation[];
  
  }


export interface BookingLocation {

  id: number,
                    booking_item: number,
                    
                    address: string,
                    lat: null,
                    lng: null,
                    Location_id: LocationModel[];


  }

  export interface LocationModel{
    id: number,
                        name: string,
                        google_place_id: string,
                        google_id: number,
                        locality: string,
                        area_level_1: string,
                        area_level_2: string,
                        area_level_3: string,
                        country: string,
                        postal_code: string,
                        lat: null,
                        lng: null,
                        address: string
                        featured: false
  }