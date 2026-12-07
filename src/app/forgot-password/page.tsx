import ForgotPasswordPage from "@/lib/components/auth/forgot-password";
import { Suspense } from "react";



export default async function ForgotPassword() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <ForgotPasswordPage   />
  </Suspense>
} 