import { UserProfile } from "./user";

export interface DashbaordData {
   rating : number;
   packages :number;
   completed_bookings : number;
   total_earning: number;
   profile_completion: number;
   ranking: number;
  currency: string;
  profile: UserProfile;

 

}
