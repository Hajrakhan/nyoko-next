import SignUp from "@/lib/components/auth/sign-up";
import { Suspense } from "react";



export default async function SignupPage() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <SignUp  />
  </Suspense>
} 