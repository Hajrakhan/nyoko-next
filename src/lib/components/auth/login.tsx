"use client";
import { useState, useEffect } from "react";
import InputField from "@/lib/components/common-components/InputField";
import DynamicLink from "@/lib/components/common-components/DynamicLink";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthService } from "@/lib/services/auth-apis";
import InfoWidget from "@/lib/components/common-components/InfoWidget";
import { validateEmail, validatePassword } from "@/lib/utils/validation";
import BottomBar from "../navigation/mobile/bottombar";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    // Pre-fill email if provided in URL
    const emailParam = searchParams.get("email");
    const passwordParam = searchParams.get("password");
    if (emailParam) {
      setEmail(emailParam);
    }
    if (passwordParam) {
      setPassword(passwordParam);
    }
  }, [searchParams]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setEmailError("");
    setPasswordError("");

    const emailValidationError = validateEmail(email);
    const passwordValidationError = validatePassword(password);

    if (emailValidationError || passwordValidationError) {
      setEmailError(emailValidationError);
      setPasswordError(passwordValidationError);
      setIsLoading(false);
      return;
    }

    try {
      const response = await AuthService.login(email, password);
      if (response.status === 200) {
        // Check for redirect parameter
        const redirectUrl = searchParams.get("redirect");
        if (redirectUrl) {
          console.log(redirectUrl);
          router.push(redirectUrl);
        } else {

            router.push("/home");
          
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message === "Login failed") {
        setError("Invalid email or password");
      } else {
        setError("An error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="min-h-screen flex items-center justify-center bg-[var(--kBackgroundColor)] px-4">
        <div className="w-full max-w-[432px] flex flex-col items-center">
          <div>
            <img
              src="/app-icons/qap_icon.png"
              alt="QAP Logo"
              className="h-20 w-auto mb-15"
            />
          </div>
          {error && <InfoWidget content={error} type="error" />}

          <div className="w-full text-left mb-3">
            <span
              className="text-[var(--kBodyTextColor)] text-[14px] font-[500px] tracking-[0.03em]"
              style={{ fontFamily: "var(--font-lato)" }}
            >
              Don’t have an account?{" "}
            </span>
            <DynamicLink href="/signup" text="Sign up here" />
          </div>

          <form className="w-full flex flex-col gap-4" onSubmit={handleSignIn}>
            <InputField
              type="email"
              label="Email Address"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              required
              errorText={emailError}
            />

            <InputField
              type="password"
              label="Password"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              showPasswordToggle
              required
              errorText={passwordError}
            />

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
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="w-full flex items-center my-4">
            {/* <div className="flex-1 h-px bg-gray-300"></div> */}
            {/* <span className="px-4 text-gray-500 text-sm">or</span> */}
            {/* <div className="flex-1 h-px bg-gray-300"></div> */}
          </div>

          {/* <GoogleLoginButton /> */}

        <div className="w-full flex justify-center mt-2">
          <DynamicLink href="/forgot-password" text="Forgot Password?" />
        </div>
      </div>
    </div>
    <BottomBar/>
</div>
  );
}
