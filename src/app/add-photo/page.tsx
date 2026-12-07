import { Suspense } from "react";
import AddPhotoPage from "./add-photo";





export default async function DashboardPage() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <AddPhotoPage   />
  </Suspense>
} 



