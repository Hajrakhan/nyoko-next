

export interface LikedPhotos {
    count: number;
    next: string | null;
    previous: string | null;
    results: LikedPhotoResponse[];
}

export interface LikedPhotoResponse {
    id: number;
    user: number;
    picture: Picture;
    date_created: string;
}

export interface Picture {
    id: number;
    user: number;
    type: string;
    file: string;
}


