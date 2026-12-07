import { BookingModel } from "./booking";

export interface MyShootsModel {
    count: number;
     next: number, 
     previous: number,
    results?:MyShoots[]
    }

export interface MyShoots {
    booking: BookingModel;
    booking_date
    : 
  string
    booking_status
    : 
    string
    booking_title
    : 
    string
    client_name
    : 
    string
    copied
    : 
    false
    date_created
    : 
    string
    download_link
    : 
    string
    download_url
    : 
    string
    downloadable
    : 
    true
    external_link
    : 
    string
    folder
    : 
    string
    id
    : 
    1528
    photographer_name
    : 
    string
    totalFiles
    : 
    string
    total_size_mb
    : 
    string
    upload_token
    : 
    string
}
