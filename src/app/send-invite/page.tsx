"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AddService } from "@/lib/services/add-apis";
import InputField from "@/lib/components/common-components/InputField";
import { validateEmail } from "@/lib/utils/validation";
import { toast } from "sonner";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import InfoWidget from "@/lib/components/common-components/InfoWidget";
import { Button } from "@/lib/components/ui/buttons";
import Image from "next/image";
import AppIcons from "@/lib/utils/constants/icons";
import { ArrowLeft } from "lucide-react";
import { AuthTokenService } from "@/lib/services/auth_service";

export default function InviteOthersPage() {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Detect mobile vs web
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const validateForm = () => {
    if (!email || email.trim() === "") {
      setError("Please fill all fields");
      return false;
    }

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return false;
    }

    setError("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      const emailError = validateEmail(email);
      if (emailError) {
        toast.error(emailError);
      } else {
        toast.error("Please fill all fields");
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const status = await AddService.sendInvite({ email });

      if (status === 201) {
        setSuccess(true);
        toast.success("Invitation sent successfully");
      } else {
        throw new Error("Failed to send invitation");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Invitation failed, please try again";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    const role = AuthTokenService.getRole();
    const isPhotographer = role === "photographer";
    
    if (isMobile) {
      router.back();
    } else {
      if (isPhotographer) {
        router.push("/dashboard");
      } else {
        router.push("/home");
      }
    }
  };

  const handleSuccessClose = () => {
    const role = AuthTokenService.getRole();
    const isPhotographer = role === "photographer";
    
    if (isPhotographer) {
      router.push("/dashboard");
    } else {
      router.push("/home");
    }
  };

  // Success Screen
  if (success) {
    return (
      <div style={{ fontFamily: "var(--font-lato)" }}>
        {!isMobile && <NavBar />}
        <div className="min-h-screen bg-[var(--kBackgroundColor)] text-white flex flex-col items-center justify-center px-4 md:px-8 lg:px-16">
          <div className="max-w-md w-full text-center">
            {/* Success Icon */}
            <div className="flex items-center justify-center mb-6">
              <Image
                src={AppIcons.successTick}
                alt="Success"
                width={48}
                height={48}
              />
            </div>

            {/* Success Title */}
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-4 text-center">
              Invitation Sent
            </h1>

            {/* Success Message */}
            <p className="text-[var(--kBodyTextColor)] text-center text-base leading-relaxed mb-8">
              Invitation sent successfully.
            </p>

            {/* Done Button */}
            <Button
              onClick={handleSuccessClose}
              className="w-full max-w-sm bg-[var(--kPrimaryButtonColor)] rounded-[15px] border text-black font-bold py-4 hover:opacity-90 transition-opacity"
            >
              Go Back to Homepage
            </Button>
          </div>
        </div>
        {isMobile && <BottomBar />}
      </div>
    );
  }

  // Main Form
  return (
    <div style={{ fontFamily: "var(--font-lato)" }}>
      {!isMobile && <NavBar />}
      <div className="min-h-screen bg-[var(--kBackgroundColor)]">
        {/* Mobile Header */}
        {isMobile && (
          <div className="sticky top-0 z-10 bg-[var(--kBackgroundColor)] border-b border-white/10 px-4 py-3">
            <button
              onClick={handleCancel}
              className="flex items-center text-white hover:opacity-80 transition-opacity"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              <span className="font-semibold">Back</span>
            </button>
          </div>
        )}

        {/* Content */}
        <div
          className={`${
            isMobile
              ? "px-4 py-6"
              : "px-[8%] py-8 flex items-center justify-center"
          }`}
        >
          <div
            className={`${
              isMobile ? "w-full" : "w-full max-w-md"
            } space-y-6`}
          >
            {/* Heading */}
            <h1
              className={`${
                isMobile ? "text-2xl" : "text-3xl"
              } font-bold text-[var(--kHeadingsAndLogosColor)]`}
            >
              Spread the Word
            </h1>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Messages */}
              {error && <InfoWidget content={error} type="error" />}

              {/* Email Field */}
              <div>
                <InputField
                  type="email"
                  label="Email"
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    if (error) {
                      setError("");
                    }
                  }}
                  required
                  errorText={error && error !== "Please fill all fields" ? error : undefined}
                />
              </div>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="w-full sm:w-auto px-6 py-3 border border-white/20 hover:bg-white/10 text-white rounded-lg transition-colors font-semibold"
                  style={{ fontFamily: "var(--font-lato)" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-3 bg-[var(--kPrimaryButtonColor)] text-black font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                  style={{ fontFamily: "var(--font-lato)" }}
                >
                  {isSubmitting ? "Inviting..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      {isMobile && <BottomBar />}
    </div>
  );
}

