'use client';

import { useState } from "react";
import InputField from "@/lib/components/common-components/InputField";
import DynamicLink from "@/lib/components/common-components/DynamicLink";
import InfoWidget from "@/lib/components/common-components/InfoWidget";
import { useRouter } from "next/navigation";
import { validateEmail, validatePassword } from "@/lib/utils/validation";
import { AuthService } from "@/lib/services/auth-apis";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [repeatPasswordError, setRepeatPasswordError] = useState("");



  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setEmailError("");
    setPasswordError("");
    setRepeatPasswordError("");

    // Validate all fields
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);
    const repeatPasswordErr = password !== repeatPassword ? "Passwords do not match" : "";

    if ( emailErr  || passwordErr || repeatPasswordErr) {
      setEmailError(emailErr);
      setPasswordError(passwordErr);
      setRepeatPasswordError(repeatPasswordErr);
      setIsLoading(false);
      return;
    }

    try {
      // Add a fallback for AuthService.emailCheck if not present
     console.log("enauk checking")
      const emailStatus = await AuthService.emailCheck(email);
      console.log(emailStatus)
      if (emailStatus === 406) {
      console.log("emailStatus")

        AuthService.resendOtp(email);

        router.push(`/otp-verification?email=${encodeURIComponent(email)}&fromSignup=true`);
        setIsLoading(false);
        return;
      } else if (emailStatus !== 200) {
        setError("Email already exists. Please use a different email.");
        setIsLoading(false);
        return;
      }

      // 2. Email is available, proceed with sign up
      // Split name into first_name and last_name
      const emailName = email.split("@")[0];
      const parts = emailName.split(/[._-]/);
      
      const first_name =
        (parts[0] || emailName).charAt(0).toUpperCase() +
        (parts[0] || emailName).slice(1);
      
      const last_name = parts[1]
        ? parts[1].charAt(0).toUpperCase() + parts[1].slice(1)
        : "";
      const response = await AuthService.signup({email, password, first_name, last_name, phone:undefined, re_password:password });
      if (response.status === 201) {
        router.push(`/otp-verification?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
      } else if (response.status === 400) {
        setError("Invalid sign up details. Please check your input.");
      } else if (response.status === 500) {
        setError("Server error. Please try again later.");
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--kBackgroundColor)] flex flex-col items-center justify-center px-4 sm:px-0">
      {/* Logo for web only */}
      <div className="hidden sm:block">
        <img src="/app-icons/qap_icon.png" alt="QAP Logo" className="h-22 w-auto mb-2 mt-11" />
      </div>
      {/* Mobile/App: Heading and Already a member */}
      <div className="block sm:hidden w-full max-w-3xl mb-6 mt-10 ">
        <div className="text-[var(--kBodyTextColor)] text-[20px] font-bold mb-2" style={{ fontFamily: 'var(--font-lato)' }}>
          Sign up to QAP
        </div>
        <div className="text-[var(--kBodyTextColor)] text-[15px] ">
          Already a member? <DynamicLink href="/login" text="Sign In" />
        </div>
      </div>
      {/* Form Card */}
      <div className="w-full max-w-3xl  sm:p-10 mb-10">
        {/* Web: Heading and Already a member */}
        <div className="w-full flex-col items-start mb-3 gap-1 hidden sm:flex">
          <span className="text-[var(--kBodyTextColor)] text-[20px] font-bold text-left" style={{ fontFamily: 'var(--font-lato)' }}>
            Sign up to QAP
          </span>
          <span className="text-[var(--kBodyTextColor)] text-[15px] text-left">
            Already a member? <DynamicLink href="/login" text="Sign In" />
          </span>
        </div>
        {error && (
          <InfoWidget
            content={error}
            type="error"
          />
        )}
        
        {/* Google Sign Up Button */} 
        {/* <div className="mb-6">
          <GoogleSignupButton 
            onError={setError}
            onSuccess={(email) => console.log('Google signup successful for:', email)}
          /> */}
        {/* </div>
        
        {/* Divider */}
        {/* <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-[var(--kBackgroundColor)] text-gray-500">or sign up with email</span>
          </div>
        </div>
         */}
        <form
  className="w-full grid grid-cols-1 gap-4"
  onSubmit={handleSignUp}
>
  {/* Email - full row */}
  <InputField
    type="email"
    label="Email Address"
    value={email}
    onChange={setEmail}
    required
    errorText={emailError}
  />

  {/* Password + Repeat Password - same row on desktop */}
  <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
    <InputField
      type="password"
      label="Password"
      value={password}
      onChange={setPassword}
      showPasswordToggle
      required
      errorText={passwordError}
    />

    <InputField
      type="password"
      label="Repeat Password"
      value={repeatPassword}
      onChange={setRepeatPassword}
      showPasswordToggle
      required
      errorText={repeatPasswordError}
    />
  </div>

  <div className="text-xs text-[var(--kBodyTextColor)]/70">
    Note: Password should consist of at least 8 characters, including at
    least one lower case, one upper case, one numeric digit and one special
    character.
  </div>

  <div className="flex flex-col gap-2">
    <div className="text-xs text-[var(--kBodyTextColor)]/70">
      By clicking Sign Up, you agree to our{" "}
      <DynamicLink
        href="/terms-and-conditions"
        text="Terms and Conditions"
      />{" "}
      and that you have read our{" "}
      <DynamicLink
        href="/privacy-policy"
        text="Privacy Policy"
      />.
      You may receive email notifications from us which you can opt out of
      anytime.
    </div>

    <button
      type="submit"
      className={`w-full py-3 bg-[#e0e0de] text-black text-lg font-bold rounded-lg mt-2 mb-1 transition-colors
        ${
          isLoading
            ? "opacity-70 cursor-not-allowed"
            : "hover:bg-[#d5d5d2]"
        }`}
      disabled={isLoading}
    >
      {isLoading ? "Signing up..." : "Sign Up"}
    </button>
  </div>
</form>
      </div>
    </div>
  );
}
