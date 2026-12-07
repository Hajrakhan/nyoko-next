import { Suspense } from "react";
import MapViewPage from "./map-view";



export default async function LocationPage() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <MapViewPage   />
  </Suspense>
} 

