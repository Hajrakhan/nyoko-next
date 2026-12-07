import { Suspense } from "react";
import UserProfile from "./user-profile";



export default async function UserProfilePage() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <UserProfile   />
  </Suspense>
} 