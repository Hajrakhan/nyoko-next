"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Check, Clock } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { useRouter } from "next/navigation";
import { AuthService } from "@/lib/services/auth-apis";
import {
  validateEmail,
  validateName,
  validatePhone,
} from "@/lib/utils/validation";
import { showToast } from "@/lib/utils/toast";
import InputField from "@/lib/components/common-components/InputField";
import { useAuth } from "@/lib/services/auth-hook";
import { AuthTokenService } from "@/lib/services/auth_service";
import ItineraryConsts, {
  getMoodIcon,
} from "@/lib/utils/constants/itinerary-consts";
import { trackFacebookPixelEvent } from "@/lib/utils/facebookPixelTracking";

export default function CreateItineraryPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // New step data
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedBudget, setSelectedBudget] = useState<string | null>(null);
  const [selectedCompanion, setSelectedCompanion] = useState<string | null>(
    null
  );
  const [selectedHours, setSelectedHours] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [specificRequests, setSpecificRequests] = useState("");
  const [avoidRequests, setAvoidRequests] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [formErrors, setFormErrors] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // OTP verification data
  const [otpCode, setOtpCode] = useState("");

  // Track step changes (page view is handled globally in AnalyticsProvider)
  useEffect(() => {
    const stepNames: Record<number, string> = {
      1: "Mood Selection",
      2: "Budget Selection",
      3: "Companion Selection",
      4: "Duration Selection",
      5: "Specifics",
      6: "Sign Up",
      7: "OTP Verification",
      8: "Success",
    };

    if (currentStep <= 8) {
      trackFacebookPixelEvent.trackStepProgress(
        currentStep,
        stepNames[currentStep] || `Step ${currentStep}`,
        {
          mood: selectedMood,
          budget: selectedBudget,
          companion: selectedCompanion,
          hours: selectedHours,
          is_authenticated: isAuthenticated,
        }
      );
    }
  }, [
    currentStep,
    selectedMood,
    selectedBudget,
    selectedCompanion,
    selectedHours,
    isAuthenticated,
  ]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (formErrors[field as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = (): boolean => {
    const errors = {
      name: validateName(formData.name),
      email: validateEmail(formData.email),
      phone: formData.phone.trim() ? validatePhone(formData.phone) : "", // Optional phone
    };

    // At least email or phone must be provided
    if (!formData.email.trim() && !formData.phone.trim()) {
      errors.email = "Please provide either email or phone number";
    }

    setFormErrors(errors);
    return !errors.name && !errors.email && !errors.phone;
  };

  const validateCurrentStep = (): string | null => {
    switch (currentStep) {
      case 1:
        if (!selectedMood) return "Please select what you'd like to do";
        break;
      case 2:
        if (!selectedBudget) return "Please select your budget range";
        break;
      case 3:
        if (!selectedCompanion) return "Please select who you're with";
        break;
      case 4:
        if (!selectedHours) return "Please select how many hours you have";
        if (!startTime) return "Please select your start time";
        break;
      case 5:
        // Optional step, no validation required
        break;

      case 6:
        // Skip validation for authenticated users
        if (!isAuthenticated) {
          if (!formData.email.trim() && !formData.phone.trim()) {
            return "Please provide either an email or phone number";
          }
        }
        break;
    }
    return null;
  };

  const handleNext = () => {
    const validationError = validateCurrentStep();
    if (validationError) {
      showToast.error(validationError);
      return;
    }

    // Track button click
    trackFacebookPixelEvent.trackButtonClick("Continue", {
      step: currentStep,
      step_name: getStepTitle(),
    });

    // Skip to success step for authenticated users after step 6
    if (isAuthenticated && currentStep === 5) {
      handleAuthenticatedUserSubmit();
      return;
    }

    if (currentStep < 8) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleAuthenticatedUserSubmit = async () => {
    setIsLoading(true);

    try {
      const email = AuthTokenService.getEmail();
      const name = AuthTokenService.getName();
      // Prepare onboarding data for authenticated users
      const onboardingData = {
        customer_email: email || "", // Will be filled from authenticated user
        name: name || "",
        category: "1",
        action: selectedMood || undefined,
        budget: selectedBudget || undefined,
        spacific_instructions: specificRequests || undefined,
        caution: avoidRequests || undefined,
        with_who: selectedCompanion || undefined,
        start_time: startTime || undefined,
        end_time: endTime || undefined,
        duration: selectedHours || undefined,
      };

      // Track lead event before submission
      trackFacebookPixelEvent.trackLead({
        mood: selectedMood,
        budget: selectedBudget,
        companion: selectedCompanion,
        hours: selectedHours,
        user_type: "authenticated",
      });

      await AuthService.onboarding(onboardingData);

      // Track successful itinerary creation
      trackFacebookPixelEvent.trackItineraryCreated({
        mood: selectedMood,
        budget: selectedBudget,
        companion: selectedCompanion,
        hours: selectedHours,
        user_type: "authenticated",
      });

      setCurrentStep(8); // Success step
      showToast.success("Preferences updated successfully!");

      // Navigate after a brief delay to show success
      setTimeout(() => {
        router.push("/my-itineraries?reload=" + Date.now());
      }, 2000);
    } catch (error) {
      console.error("Error updating preferences:", error);
      showToast.error(
        "An error occurred. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const calculateEndTime = (start: string, hours: number): string => {
    if (!start || !hours) return "";

    const [startHour, startMinute] = start.split(":").map(Number);
    const startTotalMinutes = startHour * 60 + startMinute;
    const endTotalMinutes = startTotalMinutes + hours * 60;

    const endHour = Math.floor(endTotalMinutes / 60) % 24;
    const endMinute = endTotalMinutes % 60;

    return `${endHour.toString().padStart(2, "0")}:${endMinute
      .toString()
      .padStart(2, "0")}`;
  };

  const handleTimeChange = (time: string) => {
    setStartTime(time);
    if (selectedHours) {
      setEndTime(calculateEndTime(time, selectedHours));
    }
  };

  const handleHoursChange = (hours: number) => {
    setSelectedHours(hours);
    if (startTime) {
      setEndTime(calculateEndTime(startTime, hours));
    }
  };

  const handleSignUp = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Prepare onboarding data
      const onboardingData = {
        customer_email: formData.email.trim(),
        name: formData.name.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        category: "1",
        action: selectedMood || undefined,
        budget: selectedBudget || undefined,
        spacific_instructions: specificRequests || undefined,
        caution: avoidRequests || undefined,
        with_who: selectedCompanion || undefined,
        start_time: startTime || undefined,
        end_time: endTime || undefined,
        duration: selectedHours || undefined,
      };

      // Track lead event before submission
      trackFacebookPixelEvent.trackLead({
        mood: selectedMood,
        budget: selectedBudget,
        companion: selectedCompanion,
        hours: selectedHours,
        user_type: "new_user",
        has_email: !!formData.email.trim(),
        has_phone: !!formData.phone.trim(),
      });

      const response = await AuthService.onboarding(onboardingData);

      if (response.new_user || (response.user && !response.user.is_active)) {
        // New user or existing user who hasn't verified email - needs OTP verification
        setCurrentStep(8); // Move to OTP verification step
        if (response.new_user) {
          showToast.success(
            "Account created! Please verify your email with the OTP sent."
          );
        } else {
          showToast.success("Please verify your email with the OTP sent.");
        }
      } else {
        // Existing verified user - has immediate tokens
        if (response.tokens) {
          await AuthService.autoLogin(
            response.tokens.access,
            response.tokens.refresh
          );

          // Track successful itinerary creation for existing user
          trackFacebookPixelEvent.trackItineraryCreated({
            mood: selectedMood,
            budget: selectedBudget,
            companion: selectedCompanion,
            hours: selectedHours,
            user_type: "existing_user",
          });

          setCurrentStep(8); // Success step
          showToast.success("Preferences updated successfully!");

          // Navigate after a brief delay to show success
          setTimeout(() => {
            router.push("/my-itineraries?reload=" + Date.now());
          }, 2000);
        }
      }
    } catch (error) {
      console.error("Error during onboarding:", error);
      showToast.error(
        "An error occurred. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    try {
      const email = formData.email.trim();
      if (email) {
        await AuthService.resendOtp(email);
        showToast.success("Verification code resent");
      }
    } catch (error) {
      console.error("Error resending OTP:", error);
      showToast.error("Failed to resend verification code");
    }
  };

  const handleSubmit = async () => {
    if (!otpCode.trim()) {
      showToast.error("Please enter the verification code");
      return;
    }

    setIsLoading(true);

    try {
      // Verify OTP for new users
      const email = formData.email.trim();
      if (email) {
        const otpResponse = await AuthService.verifyEmail(email, otpCode);

        // Track OTP verification
        trackFacebookPixelEvent.trackOTPVerification({
          verification_method: "email",
        });

        // Auto-login with received tokens
        if (otpResponse.tokens) {
          await AuthService.autoLogin(
            otpResponse.tokens.access,
            otpResponse.tokens.refresh
          );
        }

        // Track complete registration
        trackFacebookPixelEvent.trackCompleteRegistration({
          registration_method: "email",
        });

        // Track successful itinerary creation
        trackFacebookPixelEvent.trackItineraryCreated({
          mood: selectedMood,
          budget: selectedBudget,
          companion: selectedCompanion,
          hours: selectedHours,
          user_type: "new_user",
          registration_completed: true,
        });

        setCurrentStep(9); // Success step
        showToast.success(
          "Email verified successfully! Your preferences have been saved."
        );

        // Navigate after a brief delay to show success
        setTimeout(() => {
          router.push("/my-itineraries?reload=" + Date.now());
        }, 2000);
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      showToast.error("Invalid verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return "What would you like to do?";
      case 2:
        return "What's your budget?";
      case 3:
        return "Who are you with?";
      case 4:
        return "How many hours?";
      case 5:
        return "Add any specifics";

      case 6:
        return "Sign Up to Save Your Preferences";
      case 7:
        return "Verify Your Contact";
      case 8:
        return "";
      default:
        return "";
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 1:
        return "This determines your mood";
      case 2:
        return "How much are you looking to spend?";
      case 3:
        return "Who will be joining you?";
      case 4:
        return "This will determine if you want to do 1 thing or multiple";

      case 5:
        return "Place to eat, place to view, or anything you'd like us to skip";
      case 6:
        return "Enter your details to save your preferences";
      case 7:
        return "We'll send you a verification code";
      case 8:
        return "";
      default:
        return "";
    }
  };

  const getContactMethod = () => {
    const email = formData.email.trim();
    const phone = formData.phone.trim();

    if (email) return email;
    if (phone) return phone;
    return "";
  };

  return (
    <div className="min-h-screen  ">
      {/* Navigation */}
      <NavBar />
      <div
        className="sm:px-[20%] sm:py-12 px-[22px] pt-8 pb-20
           
       "
      >
        {/* Step Indicator */}
        {currentStep <= (isAuthenticated ? 6 : 7) && (
          <div className="flex items-center mb-8">
            {/* Back button */}
            {currentStep > 1 && (
              <button
                onClick={handlePrevious}
                className="mr-4 p-2 text-white hover:text-gray-300 transition-colors"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
            )}

            {/* Progress indicators */}
            <div className="flex-1 flex justify-center">
              <div className="flex items-center space-x-1">
                {Array.from({ length: isAuthenticated ? 6 : 7 }, (_, index) => (
                  <div
                    key={index}
                    className={`w-6 h-1.5 rounded-full transition-colors ${
                      currentStep > index ? "bg-blue-500" : "bg-gray-600"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Spacer */}
            <div className="w-10" />
          </div>
        )}

        {/* Header */}
        {currentStep < 8 && (
          <div className="text-left mb-8">
            <h1 className="sm:text-2xl text-xl font-bold text-white mb-2">
              {getStepTitle()}
            </h1>
            <p className="sm:text-base text-sm text-gray-400">
              {getStepDescription()}
            </p>
          </div>
        )}

        {/* Step Content */}
        <div className="flex-1 flex flex-col">
          {currentStep === 1 && (
            <MoodStep
              moods={ItineraryConsts.moods}
              selectedMood={selectedMood}
              onMoodSelect={setSelectedMood}
              onNext={handleNext}
              getMoodIcon={getMoodIcon}
            />
          )}

          {currentStep === 2 && (
            <BudgetStep
              budgets={ItineraryConsts.budgets}
              selectedBudget={selectedBudget}
              onBudgetSelect={setSelectedBudget}
              onNext={handleNext}
            />
          )}

          {currentStep === 3 && (
            <CompanionStep
              companions={ItineraryConsts.companions}
              selectedCompanion={selectedCompanion}
              onCompanionSelect={setSelectedCompanion}
              onNext={handleNext}
            />
          )}

          {currentStep === 4 && (
            <DurationStep
              hourOptions={ItineraryConsts.hourOptions}
              selectedHours={selectedHours}
              startTime={startTime}
              endTime={endTime}
              onHoursChange={handleHoursChange}
              onTimeChange={handleTimeChange}
              onNext={handleNext}
            />
          )}

          {currentStep === 5 && (
            <SpecificsStep
              specificRequests={specificRequests}
              avoidRequests={avoidRequests}
              onSpecificRequestsChange={setSpecificRequests}
              onAvoidRequestsChange={setAvoidRequests}
              onNext={handleNext}
            />
          )}

          {currentStep === 6 && !isAuthenticated && (
            <FormStep
              formData={formData}
              formErrors={formErrors}
              onInputChange={handleInputChange}
              onSubmit={handleSignUp}
              isLoading={isLoading}
            />
          )}

          {currentStep === 7 && !isAuthenticated && (
            <OtpVerificationStep
              otpCode={otpCode}
              onOtpChange={setOtpCode}
              onResendOtp={resendOtp}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              contactMethod={getContactMethod()}
            />
          )}

          {currentStep === 8 && (
            <SuccessStep onDone={() => router.push("/home")} />
          )}
        </div>
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomBar />
    </div>
  );
}

// Mood Selection Step Component
interface MoodStepProps {
  moods: string[];
  selectedMood: string | null;
  onMoodSelect: (mood: string) => void;
  onNext: () => void;
  getMoodIcon: (mood: string) => React.ReactElement;
}

function MoodStep({
  moods,
  selectedMood,
  onMoodSelect,
  onNext,
  getMoodIcon,
}: MoodStepProps) {
  const handleMoodSelect = (mood: string) => {
    onMoodSelect(mood);
    trackFacebookPixelEvent.trackButtonClick("Mood Selected", {
      mood: mood,
      step: 1,
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-2 gap-3 mb-8">
        {moods.map((mood) => {
          const isSelected = selectedMood === mood;
          return (
            <button
              key={mood}
              onClick={() => handleMoodSelect(mood)}
              className={`
                sm:p-3 p-2 rounded-xl border transition-all
                ${
                  isSelected
                    ? "bg-white text-black border-white"
                    : "bg-[var(--kCardsColor)] text-white border-[0.04px] border-[var(--kBodyTextColor)] hover:border-gray-500"
                }
              `}
            >
              <div className="flex flex-col items-center space-y-2">
                <div
                  className={
                    isSelected ? "text-black" : "text-[var(--kBodyTextColor)]"
                  }
                >
                  {getMoodIcon(mood)}
                </div>
                <span className="text-sm font-medium">{mood}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-auto">
        <Button
          onClick={onNext}
          disabled={!selectedMood}
          className="w-full bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl py-3 disabled:opacity-50"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

// Budget Selection Step Component
interface BudgetStepProps {
  budgets: { label: string; value: string; dollarSigns: string }[];
  selectedBudget: string | null;
  onBudgetSelect: (budget: string) => void;
  onNext: () => void;
}

function BudgetStep({
  budgets,
  selectedBudget,
  onBudgetSelect,
  onNext,
}: BudgetStepProps) {
  const handleBudgetSelect = (budget: string) => {
    onBudgetSelect(budget);
    trackFacebookPixelEvent.trackButtonClick("Budget Selected", {
      budget: budget,
      step: 2,
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-3 gap-3 mb-8">
        {budgets.map((budget) => {
          const isSelected = selectedBudget === budget.value;
          return (
            <button
              key={budget.value}
              onClick={() => handleBudgetSelect(budget.value)}
              className={`
                sm:p-4 p-3 rounded-xl border transition-all
                ${
                  isSelected
                    ? "bg-white text-black border-white"
                    : "bg-[var(--kCardsColor)] text-white border-[0.04px] border-[var(--kBodyTextColor)] hover:border-gray-500"
                }
              `}
            >
              <div className="flex flex-col items-center space-y-3">
                <div className="text-2xl font-bold">{budget.dollarSigns}</div>
                <span className="text-sm font-medium">{budget.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-auto">
        <Button
          onClick={onNext}
          disabled={!selectedBudget}
          className="w-full bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl py-3 disabled:opacity-50"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

// Companion Selection Step Component
interface CompanionStepProps {
  companions: string[];
  selectedCompanion: string | null;
  onCompanionSelect: (companion: string) => void;
  onNext: () => void;
}

function CompanionStep({
  companions,
  selectedCompanion,
  onCompanionSelect,
  onNext,
}: CompanionStepProps) {
  const handleCompanionSelect = (companion: string) => {
    onCompanionSelect(companion);
    trackFacebookPixelEvent.trackButtonClick("Companion Selected", {
      companion: companion,
      step: 3,
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="space-y-3 mb-8">
        {companions.map((companion) => {
          const isSelected = selectedCompanion === companion;
          return (
            <button
              key={companion}
              onClick={() => handleCompanionSelect(companion)}
              className={`
                w-full sm:p-4 p-3 rounded-lg border transition-all text-left
                ${
                  isSelected
                    ? "bg-white text-black border-white"
                    : "bg-[var(--kCardsColor)] text-white border-[0.04px] border-[var(--kBodyTextColor)] hover:border-gray-500"
                }
              `}
            >
              <span className="font-medium text-[14px] sm:text-[16px]">
                {companion}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto">
        <Button
          onClick={onNext}
          disabled={!selectedCompanion}
          className="w-full bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl py-3 disabled:opacity-50"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

// Duration Selection Step Component
interface DurationStepProps {
  hourOptions: number[];
  selectedHours: number | null;
  startTime: string;
  endTime: string;
  onHoursChange: (hours: number) => void;
  onTimeChange: (time: string) => void;
  onNext: () => void;
}

function DurationStep({
  hourOptions,
  selectedHours,
  startTime,
  endTime,
  onHoursChange,
  onTimeChange,
  onNext,
}: DurationStepProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="space-y-6 mb-8">
        {/* Hours Selection */}
        <div>
          <label className="block text-white text-sm font-medium mb-3">
            How many hours do you have?
          </label>
          <select
            value={selectedHours || ""}
            onChange={(e) => onHoursChange(Number(e.target.value))}
            className="sm:text-[16px] text-[14px] pl-2 pr-2 w-full sm:p-4  p-4 bg-[var(--kCardsColor)] border border-[var(--kBodyTextColor)] border-[0.04px] rounded-lg text-white focus:outline-none focus:ring-[0.5px] focus:ring-white focus:border-transparent"
          >
            <option value="">Select hours</option>
            {hourOptions.map((hours) => (
              <option key={hours} value={hours}>
                {hours} {hours === 1 ? "hour" : "hours"}
              </option>
            ))}
          </select>
        </div>

        {/* Start Time */}
        <div>
          <label className="block text-white text-sm font-medium mb-3">
            What time do you want to start?
          </label>
          <div className="relative">
            <input
              type="time"
              value={startTime}
              onChange={(e) => onTimeChange(e.target.value)}
              className="sm:text-[16px] text-[14px] w-full  p-4  bg-[var(--kCardsColor)] border border-[var(--kBodyTextColor)] border-[0.04px] rounded-lg text-white focus:outline-none focus:ring-[0.5px] focus:ring-white focus:border-transparent cursor-pointer"
              style={{
                colorScheme: "dark",
              }}
            />
            {/* <Clock className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" /> */}
          </div>
        </div>

        {/* End Time (calculated automatically) */}
        {startTime && selectedHours && (
          <div className="sm:text-[16px] text-[14px] p-4 bg-[var(--kCardsColor)] border border-[var(--kBodyTextColor)] border-[0.04px] rounded-lg">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-gray-400 mr-3" />
              <span className="text-gray-300">End time: {endTime}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto">
        <Button
          onClick={onNext}
          disabled={!selectedHours || !startTime}
          className="w-full bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl py-3 disabled:opacity-50"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

// Specifics Step Component
interface SpecificsStepProps {
  specificRequests: string;
  avoidRequests: string;
  onSpecificRequestsChange: (value: string) => void;
  onAvoidRequestsChange: (value: string) => void;
  onNext: () => void;
}

function SpecificsStep({
  specificRequests,
  avoidRequests,
  onSpecificRequestsChange,
  onAvoidRequestsChange,
  onNext,
}: SpecificsStepProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="space-y-6 mb-8">
        {/* Specific Requests */}
        <div>
          <label className="block text-white text-sm font-medium mb-3">
            Anything specific you&apos;d like to include?
          </label>
          <textarea
            rows={3}
            value={specificRequests}
            onChange={(e) => onSpecificRequestsChange(e.target.value)}
            placeholder="e.g., museums, restaurants, outdoor activities..."
            className="w-full sm:text-[16px] text-[14px] sm:p-4 p-3 bg-[var(--kCardsColor)] border border-[var(--kBodyTextColor)] border-[0.04px] rounded-lg text-white placeholder-[var(--kBodyTextColor)] focus:outline-none focus:ring-[0.5px] focus:ring-white focus:border-transparent resize-none"
          />
        </div>

        {/* Avoid Requests */}
        <div>
          <label className="block text-white text-sm font-medium mb-3">
            Anything you&apos;d like to avoid?
          </label>
          <textarea
            rows={3}
            value={avoidRequests}
            onChange={(e) => onAvoidRequestsChange(e.target.value)}
            placeholder="e.g., loud places, car-only spots, crowded areas..."
            className="w-full sm:text-[16px] text-[14px] sm:p-4 p-3 bg-[var(--kCardsColor)] border border-[var(--kBodyTextColor)] border-[0.04px] rounded-lg focus:outline-none focus:ring-[0.5px] focus:ring-white focus:border-transparent resize-none"
          />
        </div>
      </div>

      <div className="mt-auto">
        <Button
          onClick={onNext}
          className="w-full bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl py-3"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

// Category Selection Step Component

// Form Step Component
interface FormStepProps {
  formData: { name: string; email: string; phone: string };
  formErrors: { name: string; email: string; phone: string };
  onInputChange: (field: string, value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

function FormStep({
  formData,
  formErrors,
  onInputChange,
  onSubmit,
  isLoading,
}: FormStepProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Form Fields */}
      <div className="space-y-4 mb-8">
        <InputField
          type="text"
          label="Name"
          value={formData.name}
          onChange={(value) => onInputChange("name", value)}
          required
          errorText={formErrors.name}
        />

        <InputField
          type="email"
          label="Email Address"
          value={formData.email}
          onChange={(value) => onInputChange("email", value)}
          required
          errorText={formErrors.email}
        />

        <div>
          <label className="block text-white text-sm font-medium mb-2">
            Phone Number (Optional)
          </label>
          <div className="md:col-span-2">
            <InputField
              type="text"
              label="Phone Number"
              value={formData.phone}
              onChange={(value) => onInputChange("phone", value)}
              errorText={formErrors.phone}
              prefix="+974 "
            />
          </div>
          {formErrors.phone && (
            <p className="text-red-400 text-sm mt-1">{formErrors.phone}</p>
          )}
        </div>
      </div>

      <div className="mt-auto">
        <Button
          onClick={onSubmit}
          disabled={isLoading}
          className="w-full bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl py-3 disabled:opacity-50"
        >
          {isLoading ? "Processing..." : "Continue"}
        </Button>
      </div>
    </div>
  );
}

// OTP Verification Step Component
interface OtpVerificationStepProps {
  otpCode: string;
  onOtpChange: (value: string) => void;
  onResendOtp: () => void;
  onSubmit: () => void;
  isLoading: boolean;
  contactMethod: string;
}

function OtpVerificationStep({
  otpCode,
  onOtpChange,
  onResendOtp,
  onSubmit,
  isLoading,
  contactMethod,
}: OtpVerificationStepProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-8">
        <div className="space-y-6">
          <p className="text-gray-400">
            Enter the verification code sent to {contactMethod}
          </p>
          <div>
            <input
              type="text"
              value={otpCode}
              onChange={(e) => onOtpChange(e.target.value)}
              placeholder="Enter verification code"
              className="w-full sm:p-4  p-3 bg-[var(--kCardsColor)] border border-[var(--kBodyTextColor)] border-[0.04px] rounded-lg text-white focus:outline-none focus:ring-[0.5px] focus:ring-white focus:border-transparent text-center text-[16px] tracking-wider"
              maxLength={6}
            />
          </div>
          <button
            onClick={onResendOtp}
            className="text-blue-400 hover:text-blue-300 text-sm"
          >
            Didn&apos;t receive the code? Resend
          </button>
        </div>
      </div>

      <div className="mt-auto">
        <Button
          onClick={onSubmit}
          disabled={isLoading || !otpCode.trim()}
          className="w-full bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl py-3 disabled:opacity-50"
        >
          {isLoading ? "Verifying..." : "Verify & Save"}
        </Button>
      </div>
    </div>
  );
}

// Success Step Component
interface SuccessStepProps {
  onDone: () => void;
}

function SuccessStep({ onDone }: SuccessStepProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center space-y-8">
      {/* Success Icon */}
      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
        <Check className="h-8 w-8 text-white" />
      </div>

      {/* Success Message */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white">
          Itinerary Created Successfully
        </h2>
        <p className="text-gray-400 max-w-md mx-auto">
          Your itinerary have been saved successfully. You&apos;ll now receive
          personalized recommendations based on your itinerary.
        </p>
      </div>

      {/* Done Button */}
      <Button
        onClick={onDone}
        className="bg-gray-300 hover:bg-gray-200 text-black font-medium rounded-xl px-8 py-3"
      >
        Done
      </Button>
    </div>
  );
}
