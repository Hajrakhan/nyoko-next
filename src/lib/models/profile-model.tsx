// models/ProfileModel.ts

export interface ProfileModel {
    id?: number;
    username?: string;
    first_name?: string;
    last_name?: string;
    gender?: string;
    profile_photo?: string;
    cover_photo?: string;
    languages?: string;
    dateBirth?: string; // ISO string (e.g., "2025-08-06T00:00:00Z")
    home_location?: string;
    phone?: string;
    camera?: string;
    email?: string;
    role?: string;
    dataVerified?: boolean;
    about?: string;
    equipment?: string;
    pdfAttached?: boolean;
    cardAttached?: boolean;
    idCard?: string;
  }
  
