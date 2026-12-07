import ResetPasswordPage from "@/lib/components/auth/rese-pass";
import { Suspense } from "react";



export default async function ResetPasswordScreen() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <ResetPasswordPage  />
  </Suspense>
} 