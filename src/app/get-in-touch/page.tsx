import { Suspense } from "react";
import GetInTouchPage from "./get-in-touch";





export default async function DashboardPage() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <GetInTouchPage   />
  </Suspense>
} 



