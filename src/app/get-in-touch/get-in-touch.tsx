"use client";

import { useState, Suspense } from "react";
import { Button } from "@/lib/components/ui/button";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { ArrowBackIos } from "@mui/icons-material";
import InputField from "@/lib/components/common-components/InputField";
import { useRouter } from "next/navigation";
import AppIcons from "@/lib/utils/constants/icons";
import Image from "next/image";
import { AddService } from "@/lib/services/add-apis";
import { showToast } from "@/lib/utils/toast";

export default function GetInTouchPage() {
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    businessName: "",
    email: "",
    phone: "",
    description: "",
  });

  const [errors, setErrors] = useState({
    businessName: "",
    email: "",
    phone: "",
    description: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      businessName: "",
      email: "",
      phone: "",
      description: "",
    };

    // Business Name validation
    if (!formData.businessName.trim()) {
      newErrors.businessName = "Business name is required";
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Phone validation
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9]{8}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid 8-digit phone number";
    }

    // Description validation
    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (formData.description.length<10) {
      newErrors.description = "Description must be at least 10 characters long";
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== "");
  };

  const handleSubmit = async(e: React.FormEvent) => {

    e.preventDefault();
    
    if (validateForm()) {
      console.log("Form submitted:", formData);
      try {
        // Prepare the data to send
        const dataToSend ={
          business_name: formData.businessName,
          email: formData.email,
          phone: formData.phone,
          description: formData.description
        };
  
        // If user came from location page, add location_id to the data (number or null)
        
        const status = await AddService.getInTouch(dataToSend);
  
        if (status === 201) {
          setSuccess(true);
        } else {
          throw new Error("Failed to create proposal");
        }
      } catch (error: unknown) {
        console.error("Error getting in touch:", error);
        showToast.error(
          error instanceof Error ? error.message : "Failed to send your quote. Try again later"
        );
      } finally {
      }
      setSuccess(true);
    }
  };

  const handleClose = () => {
    router.back();
  };

  return (
    <div style={{ fontFamily: 'var(--font-lato)' }}>
      <NavBar />
      {success ? (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 md:px-8 lg:px-16">
          <div className="max-w-md w-full text-center">
            {/* Success Icon */}
            <div className="flex items-center justify-center mb-6">
              <Image src={AppIcons.successTick} alt="Success" width={48} height={48} />
            </div>          
            
            {/* Success Title */}
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-4 text-center">
              Quote Submitted
            </h1>
            
            {/* Success Message */}
            <p className="text-[var(--kBodyTextColor)] text-center text-base leading-relaxed mb-2">
              Your quote was submitted successfully. 
            </p>
            <p className="text-[var(--kBodyTextColor)] text-center mb-8 text-base leading-relaxed">
              We&apos;ll get back to you as soon as possible.
            </p>
            
            {/* Done Button */}
            <Button
              onClick={() => router.push("/")}
              className="w-full max-w-sm bg-[var(--kHeadingsAndLogosColor)] rounded-[15px] border text-black font-bold py-4 hover:bg-gray-400 transition-colors"
            >
              Done
            </Button>
          </div>
        </div>
      ) : (
        <div className="min-h-screen bg-black text-white py-8 px-4 md:px-8 lg:px-16" style={{ fontFamily: "var(--font-lato)" }}>
          <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={handleClose}
                className="mb-6 p-2 hover:bg-gray-800 rounded-lg transition-colors md:hidden ">
                <ArrowBackIos className="h-4 w-4 text-[var(--kBodyTextColor)]" />
              </button>
              
              <h1 className="text-2xl md:text-3xl font-bold mb-3" style={{letterSpacing: "0.05em"}}>
                Business? Get in touch
              </h1>
              <p className="text-[var(--kBodyTextColor)] text-lg">
                Provide your details
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Business Name */}
              <div>
                <InputField
                  type="text"
                  label="Business Name"
                  value={formData.businessName}
                  onChange={(value) => handleInputChange("businessName", value)}
                  required
                  errorText={errors.businessName}
                />
              </div>

              {/* Email Address */}
              <div>
                <InputField
                  type="email"
                  label="Email Address"
                  value={formData.email}
                  onChange={(value) => handleInputChange("email", value)}
                  required
                  errorText={errors.email}
                />
                <p className="text-sm text-[var(--kBodyTextColor)] mt-2 ml-3">
                  Note: Enter your email address e.g example@email.com
                </p>
              </div>

              {/* Phone Number */}
              <div>
                <InputField
                  type="tel"
                  label="Phone Number"
                  value={formData.phone}
                  onChange={(value) => handleInputChange("phone", value)}
                  required
                  errorText={errors.phone}
                  prefix="+974 "
                />
                <p className="text-sm text-[var(--kBodyTextColor)] mt-2 ml-3">
                  Note: Enter your 8-digit phone number e.g (56789012)
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Description
                </label>
                <textarea
                  placeholder="Tell us about your business and what you're looking for..."
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  rows={6}
                  className={`w-full px-5 py-4 bg-[var(--kCardsColor)] border rounded-lg text-white placeholder-[var(--kBodyTextColor)] focus:outline-none resize-none text-base ${
                    errors.description ? 'border-red-500' : 'border-white/10 focus:border-[var(--kInputFieldColor)]'
                  }`}
                  style={{fontFamily: 'var(--font-lato)'}}
                />
                {errors.description && (
                  <p className="text-sm text-red-500 mt-2 ml-3 leading-tight font-semibold" style={{fontFamily: 'var(--font-lato)'}}>
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-gray-300 text-black font-bold py-4 rounded-lg hover:bg-gray-400 transition-colors text-lg"
              >
                Submit
              </Button>
            </form>
          </div>
        </div>
      )}
      <Suspense fallback={null}>
        <BottomBar />
      </Suspense>
    </div>
  );
}
