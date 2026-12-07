import OtpVerificationPage from "@/lib/components/auth/otp-verification";
import { Suspense } from "react";



export default async function OtpVerificationScreen() {
  
  // Fetch initial posts for non-logged in users
  return <Suspense fallback={<div>Loading...</div>}>
    <OtpVerificationPage   />
  </Suspense>
} 