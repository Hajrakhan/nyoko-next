import { FileModel } from "./category_images";
import { UserProfile } from "./user";

export interface MySubmissionsModel {
    count: number;
     next: number, 
     previous: number,
     submissions?:MySubmissionList[]
    }

export interface MySubmissionList {
    id: number;
    file: FileModel;
    date_created
: 
string
date_updated
: 
string
    
    description : string;
duration :  number;
file_size : number
is_active: boolean
location: number
location_id: number
location_name: string
metadata?: {codec: string, width: number | null, height: number | null};
status: string
thumbnail?
: string;
thumbnail_url
: string;
title
: 
string;
type?
: string
video_file
: string
video_url
: string




   
    user?: UserProfile;
}
