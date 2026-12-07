import { UserProfile } from "./user";
import { Category } from "./search-data";

export interface ShootRequest {
    id: number;
    user: UserProfile;
    title: string;
    description: string;
    category: Category;
    location: string;
    lat: string;
    lng: string;
    shoot_date: Date;
    shoot_time: string;
    duration: number; // in hours
    budget_range: {
        min: number;
        max: number;
    };
    status: 'OPEN' | 'CLOSED' | 'AWARDED';
    created_at?: Date;
    updated_at?: Date;
    bids: Bid[];
    selected_bid?: Bid;
}

export interface Bid {
    id: number;
    photographer?: UserProfile;
    shoot_request?: ShootRequest;
    price?: number;
    proposal?: string;
    portfolio_samples?: string[]; // URLs to sample photos
    status?: 'PENDING' | 'ACCEPTED' | 'REJECTED';
    created_at?: Date;
    updated_at?: Date;
} 