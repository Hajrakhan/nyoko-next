import { UserProfile } from "./user";
import { BookingItem } from "./booking-item";
export interface BookingModel {

  id: number;
  booking_id: number;
  photographer: UserProfile;
  user: UserProfile;
  payment_status: boolean;
  start_date: Date;
  end_date: Date;
  bookingItem_id: BookingItem;
  bookingItemInt: number;

  about: string;
  price: string;
  priceindigit: string;
  status: BookingStatus;
  location: string;
  //created and updated
  created: Date;
  updated: Date;
  lat: string;
  lng: string;
  dispute: boolean;
  photographer_currency_price: number;
  user_currency_price: number;
  revised_from: number;

 
}
export interface  BookingStatus {

    id: number;
   name :string;
   description: string;
  
}

export interface DeliverableModel {
   dilerable? :DeliverableModelData;
  
   message : string;
}

export interface DeliverableModelData {
   id:number;
   booking:BookingModel;
   folder: string;
   download_link : string;
   totalFiles : number;
  downloadable : boolean;
   external_link : string;
}