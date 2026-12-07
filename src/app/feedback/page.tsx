"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserService } from "@/lib/services/user-apis";
import { AddService } from "@/lib/services/add-apis";
import { ProfileModel } from "@/lib/models/profile-model";
import InputField from "@/lib/components/common-components/InputField";
import { validateQuestion, validateDetails } from "@/lib/utils/validation";
import { toast } from "sonner";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import InfoWidget from "@/lib/components/common-components/InfoWidget";
import { Button } from "@/lib/components/ui/buttons";
import Image from "next/image";
import AppIcons from "@/lib/utils/constants/icons";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/services/auth-hook";
import { AuthTokenService } from "@/lib/services/auth_service";

export default function FeedbackPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileModel | null>(null);
  const [question, setQuestion] = useState("");
  const [details, setDetails] = useState("");
  const [areYouPhotographer, setAreYouPhotographer] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [success, setSuccess] = useState(false);

  // Detect mobile vs web
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const profileData = await UserService.getProfile();
        setProfile(profileData);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        toast.error("Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchProfile();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    const questionError = validateQuestion(question);
    if (questionError) {
      newErrors.question = questionError;
    }

    const detailsError = validateDetails(details);
    if (detailsError) {
      newErrors.details = detailsError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    setSuccess(false);

    if (!validateForm()) {
      const firstError = Object.values(errors)[0];
      if (firstError) {
        setGeneralError(firstError);
        toast.error(firstError);
      }
      return;
    }

    if (!profile) {
      setGeneralError("Profile data not available");
      toast.error("Profile data not available");
      return;
    }

    setIsSubmitting(true);
    try {
      const fullName = `${profile.first_name} ${profile.last_name}`;
      const email = profile.email || "";

      const status = await AddService.sendFeedback({
        name: fullName,
        email: email,
        subject: question,
        message: details,
      });

      if (status === 201) {
        setSuccess(true);
        toast.success("Feedback submitted successfully");
      } else {
        throw new Error("Failed to submit feedback");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to submit feedback. Please try again.";
      setGeneralError(errorMessage);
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
              Thank you
            </h1>

            {/* Success Message */}
            <p className="text-[var(--kBodyTextColor)] text-center text-base leading-relaxed mb-2">
              Your message has been sent successfully. Our team will review it
              and get back to you as soon as possible.
            </p>

            {/* Done Button */}
            <Button
              onClick={handleSuccessClose}
              className="w-full max-w-sm bg-[var(--kPrimaryButtonColor)] rounded-[15px] border text-black font-bold py-4 hover:opacity-90 transition-opacity mt-8"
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
            isMobile ? "px-4 py-6" : "px-[8%] py-8"
          } max-w-4xl mx-auto`}
        >
          {/* Heading */}
          <h1
            className={`${
              isMobile ? "text-2xl" : "text-3xl"
            } font-bold text-[var(--kHeadingsAndLogosColor)] mb-6`}
          >
            Share Feedback
          </h1>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error/Success Messages */}
            {generalError && (
              <InfoWidget content={generalError} type="error" />
            )}

            {/* Full Name - Read Only */}
            <div>
              <InputField
                type="text"
                label="Full Name"
                value={
                  isLoading
                    ? "Loading..."
                    : profile
                    ? `${profile.first_name} ${profile.last_name}`
                    : ""
                }
                onChange={() => {}}
                readOnly={true}
                required
              />
            </div>

            {/* Email - Read Only */}
            <div>
              <InputField
                type="email"
                label="Email"
                value={
                  isLoading ? "Loading..." : profile?.email || ""
                }
                onChange={() => {}}
                readOnly={true}
                required
              />
            </div>

            {/* Question */}
            <div>
              <InputField
                type="text"
                label="Question"
                value={question}
                onChange={(value) => {
                  setQuestion(value);
                  if (errors.question) {
                    setErrors((prev) => {
                      const newErrors = { ...prev };
                      delete newErrors.question;
                      return newErrors;
                    });
                  }
                }}
                required
                errorText={errors.question}
                maxLength={150}
                showCounter={true}
              />
            </div>

            {/* Additional Information - Textarea */}
            <div className="relative w-full">
              <div className="relative">
                <textarea
                  value={details}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= 1500) {
                      setDetails(value);
                      if (errors.details) {
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.details;
                          return newErrors;
                        });
                      }
                    }
                  }}
                  rows={5}
                  maxLength={1500}
                  className={`
                    w-full px-5 py-[13px] bg-[var(--kCardsColor)] text-[15px] font-semibold
                    border rounded-[7px] 
                    ${
                      errors.details
                        ? "border-red-500"
                        : "border-[var(--kInputFieldColor)]"
                    } 
                    text-white focus:outline-none focus:border-[var(--kBodyTextColor)] focus:shadow-lg hover:border-[var(--kHeadingsAndLogosColor)] transition-all
                    resize-none
                  `}
                  style={{ fontFamily: "var(--font-lato)" }}
                  placeholder=" "
                />
                <label
                  className={`absolute transition-all duration-200 pointer-events-none left-5 ${
                    details
                      ? "text-[10px] text-[var(--kBodyTextColor)] top-2"
                      : "top-1/2 -translate-y-1/2 text-[14px] text-[var(--kBodyTextColor)]"
                  }`}
                  style={{ fontFamily: "var(--font-lato)" }}
                >
                  Additional Information
                  <span className="text-red-500 ml-0.5">*</span>
                </label>
                {/* Character Counter */}
                <div className="absolute bottom-2 right-3 text-xs text-[var(--kBodyTextColor)]">
                  {details.length}/1500
                </div>
              </div>
              {errors.details && (
                <p className="text-red-500 text-xs mt-1 ml-1">
                  {errors.details}
                </p>
              )}
            </div>

            {/* Are you a photographer checkbox */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="photographer"
                checked={areYouPhotographer}
                onChange={(e) => setAreYouPhotographer(e.target.checked)}
                className="mt-1 w-5 h-5 accent-[var(--kHeadingsAndLogosColor)] cursor-pointer"
              />
              <label
                htmlFor="photographer"
                className="text-[var(--kBodyTextColor)] text-sm cursor-pointer"
                style={{ fontFamily: "var(--font-lato)" }}
              >
                Are you a photographer?
              </label>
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
                disabled={isSubmitting || isLoading}
                className="w-full sm:w-auto px-8 py-3 bg-[var(--kPrimaryButtonColor)] text-black font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                style={{ fontFamily: "var(--font-lato)" }}
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </div>
      </div>
      {isMobile && <BottomBar />}
    </div>
  );
}

