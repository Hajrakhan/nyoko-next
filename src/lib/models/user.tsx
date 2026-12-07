export interface UserProfile {
    id: number;
    username: string;
    name?: string;
    profile_picture?: string;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    currency?: string;
    languages?: string[];
    home_location?: string;
    gender?: string;
    profile_photo?: string;
    cover_photo?: string;
    date_birth?: string;
    availability?: string | null;
    published?: boolean;
    camera?: string;
    equipment?: string | null;
    warning?: number;
    about?: string;
    data_verified?: boolean;
}
