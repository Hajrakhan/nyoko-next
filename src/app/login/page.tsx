import { Suspense } from "react";
import LoginPage from "@/lib/components/auth/login";



export default async function ViewProposalPage() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <LoginPage   />
  </Suspense>
} 