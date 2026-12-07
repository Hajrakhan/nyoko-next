"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Calendar, User, Upload, Loader2 } from "lucide-react";
import { ProfileModel } from "@/lib/models/profile-model";
import { UserService } from "@/lib/services/user-apis";
import InputField from "@/lib/components/common-components/InputField";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/lib/components/common-components/select";
import { toast } from "sonner";

interface EditProfileProps {
  profile: ProfileModel;
  onProfileUpdate: () => void;
  onBack: () => void;
}

// Helper function to validate and compress image
const validateAndCompressImage = (
  file: File,
  maxSizeMB: number = 10,
  maxWidth: number = 600,
  maxHeight: number = 600,
  quality: number = 0.8
): Promise<File> => {
  return new Promise((resolve, reject) => {
    // Check file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      reject(new Error(`Image size must be less than ${maxSizeMB}MB`));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          } else {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to create canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to compress image"));
              return;
            }
            const compressedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          file.type,
          quality
        );
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
};

// Helper function to check if user is adult (18+)
const isAdult = (dateBirth: string): boolean => {
  if (!dateBirth) return false;
  const selectedDate = new Date(dateBirth);
  const today = new Date();
  const age = today.getFullYear() - selectedDate.getFullYear();
  const monthDiff = today.getMonth() - selectedDate.getMonth();
  
  if (age < 18) return false;
  if (age === 18 && monthDiff < 0) return false;
  if (age === 18 && monthDiff === 0) {
    const dayDiff = today.getDate() - selectedDate.getDate();
    if (dayDiff < 0) return false;
  }
  return true;
};

export default function EditProfile({ profile, onProfileUpdate, onBack }: EditProfileProps) {
  const [formData, setFormData] = useState({
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
    gender: profile.gender || "",
    homeLocation: profile.home_location || "",
    dateBirth: profile.dateBirth ? new Date(profile.dateBirth).toISOString().split("T")[0] : "",
    phone: profile.phone || "",
    languages: profile.languages || "",
    about: profile.about || "",
  });

  const [profileImage, setProfileImage] = useState<string | null>(profile.profile_photo || null);
  const [coverImage, setCoverImage] = useState<string | null>(profile.cover_photo || null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingProfile, setIsUploadingProfile] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string>("");
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const coverImageInputRef = useRef<HTMLInputElement>(null);

  const genderOptions = ["Male", "Female", "Other"];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Check required images
    if (!profileImage || profileImage === "") {
      newErrors.profileImage = "Please upload profile photo";
    }

    if (!coverImage || coverImage === "") {
      newErrors.coverImage = "Please upload cover photo";
    }

    // Check age
    if (formData.dateBirth && !isAdult(formData.dateBirth)) {
      newErrors.dateBirth = "Age must be greater than 18";
    }

    // Validate other fields
    if (!formData.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }

    
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9+\-\s()]+$/.test(formData.phone)) {
      newErrors.phone = "Invalid phone number format";
    }

    if (formData.about && formData.about.length > 500) {
      newErrors.about = "About section must be less than 500 characters";
    }

    setErrors(newErrors);
    setGeneralError("");
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleImageUpload = async (file: File, type: "profile" | "cover") => {
    const setIsUploading = type === "profile" ? setIsUploadingProfile : setIsUploadingCover;
    
    try {
      setIsUploading(true);
      setGeneralError("");
      
      // Validate and compress image
      let processedFile = file;
      
      if (type === "profile") {
        // Profile image: maxSizeMB: 10, maxWidth: 600, maxHeight: 600, quality: 80%
        processedFile = await validateAndCompressImage(file, 10, 600, 600, 0.8);
      } else {
        // Cover photo: maxSizeMB: 10, no dimension restrictions
        if (file.size > 10 * 1024 * 1024) {
          throw new Error("Image size must be less than 10MB");
        }
        processedFile = file;
      }

      // Upload image
      if (type === "profile") {
        const imageUrl = await UserService.uploadProfilePhoto(processedFile);
        setProfileImage(imageUrl);
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.profileImage;
          return newErrors;
        });
        toast.success("Profile photo updated successfully");
      } else {
        const imageUrl = await UserService.uploadCoverPhoto(processedFile);
        setCoverImage(imageUrl);
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.coverImage;
          return newErrors;
        });
        toast.success("Cover photo updated successfully");
      }

      // Refresh profile after successful upload
      await onProfileUpdate();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to upload image";
      setGeneralError(errorMessage);
      toast.error(errorMessage);
      
      if (type === "profile") {
        setErrors((prev) => ({ ...prev, profileImage: errorMessage }));
      } else {
        setErrors((prev) => ({ ...prev, coverImage: errorMessage }));
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>, type: "profile" | "cover") => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input
    e.target.value = "";

    // Check file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    await handleImageUpload(file, type);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value;
    
    if (dateValue && !isAdult(dateValue)) {
      setErrors((prev) => ({ ...prev, dateBirth: "Age must be greater than 18" }));
      return;
    }

    handleInputChange("dateBirth", dateValue);
    // Clear error if date is valid
    if (dateValue && isAdult(dateValue)) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.dateBirth;
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous errors
    setGeneralError("");
    
    // Validate form (includes image and age checks)
    if (!validateForm()) {
      const firstError = Object.values(errors)[0];
      if (firstError) {
        setGeneralError(firstError);
        toast.error(firstError);
      }
      return;
    }

    setIsSubmitting(true);
    console.log("njhbgvfcvghjkjhg",formData.homeLocation);
    try {
      const updateData: Partial<ProfileModel> = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        gender: formData.gender || undefined,
        home_location: formData.homeLocation,
        dateBirth: formData.dateBirth || undefined,
        phone: formData.phone,
        languages: formData.languages,
        about: formData.about ,
      };

      await UserService.updateProfile(updateData);
      toast.success("Profile updated successfully");
      setGeneralError("");
      
      // Refresh profile and go back to first tab
      await onProfileUpdate();
      onBack();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update profile";
      setGeneralError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* General Error Message */}
        {generalError && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
            <p className="text-red-400 text-sm" style={{ fontFamily: 'var(--font-lato)' }}>
              {generalError}
            </p>
          </div>
        )}

        {/* Images Section */}
        <div className="bg-[var(--kCardsColor)] rounded-2xl p-6 md:p-8 shadow-lg border border-white/5">
          <h2 className="text-lg md:text-xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-6" style={{ fontFamily: 'var(--font-lato)' }}>
            Profile Images
          </h2>
          
          <div className="space-y-6">
            {/* Cover Photo */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm md:text-base font-semibold text-[var(--kBodyTextColor)]" style={{ fontFamily: 'var(--font-lato)' }}>
                  Cover Photo <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => coverImageInputRef.current?.click()}
                  disabled={isUploadingCover}
                  className="text-sm md:text-base px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  style={{ fontFamily: 'var(--font-lato)' }}
                >
                  {isUploadingCover ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Edit Photo"
                  )}
                </button>
              </div>
              <input
                ref={coverImageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageSelect(e, "cover")}
                className="hidden"
                disabled={isUploadingCover}
              />
              <div 
                className={`w-full h-40 md:h-48 rounded-xl overflow-hidden border-2 ${errors.coverImage ? 'border-red-500' : 'border-[var(--kInputFieldColor)]'} flex items-center justify-center bg-gradient-to-br from-[var(--kCardsColor)] to-[var(--kBackgroundColor)] hover:border-[var(--kHeadingsAndLogosColor)]/50 transition-colors ${isUploadingCover ? 'opacity-50 cursor-wait' : 'cursor-pointer group'}`}
                onClick={() => !isUploadingCover && coverImageInputRef.current?.click()}
              >
                {isUploadingCover ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-10 w-10 md:h-12 md:w-12 text-[var(--kHeadingsAndLogosColor)] animate-spin" />
                    <span className="text-sm text-[var(--kBodyTextColor)]">Uploading...</span>
                  </div>
                ) : coverImage ? (
                  <Image
                    src={coverImage}
                    alt="Cover"
                    width={800}
                    height={200}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-10 w-10 md:h-12 md:w-12 text-[var(--kBodyTextColor)] group-hover:text-[var(--kHeadingsAndLogosColor)] transition-colors" />
                    <span className="text-sm text-[var(--kBodyTextColor)]">Click to upload cover photo</span>
                  </div>
                )}
              </div>
              {errors.coverImage && (
                <p className="text-red-500 text-xs mt-1">{errors.coverImage}</p>
              )}
            </div>

            {/* Profile Photo */}
            <div className="flex items-center gap-6">
              <div className="flex-shrink-0">
                <label className="block text-sm md:text-base font-semibold text-[var(--kBodyTextColor)] mb-3" style={{ fontFamily: 'var(--font-lato)' }}>
                  Profile Photo <span className="text-red-500">*</span>
                </label>
                <input
                  ref={profileImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageSelect(e, "profile")}
                  className="hidden"
                  disabled={isUploadingProfile}
                />
                <div 
                  className={`w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-3 ${errors.profileImage ? 'border-red-500' : 'border-[var(--kInputFieldColor)]'} flex items-center justify-center bg-[var(--kCardsColor)] hover:border-[var(--kHeadingsAndLogosColor)]/50 transition-all ${isUploadingProfile ? 'opacity-50 cursor-wait' : 'cursor-pointer group'} shadow-lg`}
                  onClick={() => !isUploadingProfile && profileImageInputRef.current?.click()}
                >
                  {isUploadingProfile ? (
                    <Loader2 className="h-8 w-8 md:h-12 md:w-12 text-[var(--kHeadingsAndLogosColor)] animate-spin" />
                  ) : profileImage ? (
                    <Image
                      src={profileImage}
                      alt="Profile"
                      width={128}
                      height={128}
                      className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <User className="h-12 w-12 md:h-16 md:w-16 text-[var(--kBodyTextColor)] group-hover:text-[var(--kHeadingsAndLogosColor)] transition-colors" />
                  )}
                </div>
                {errors.profileImage && (
                  <p className="text-red-500 text-xs mt-1">{errors.profileImage}</p>
                )}
              </div>
              <div className="flex-1 pt-8">
                <button
                  type="button"
                  onClick={() => profileImageInputRef.current?.click()}
                  disabled={isUploadingProfile}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  style={{ fontFamily: 'var(--font-lato)' }}
                >
                  {isUploadingProfile ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Change Profile Photo"
                  )}
                </button>
                <p className="text-xs md:text-sm text-[var(--kBodyTextColor)] mt-2">
                  Recommended: Square image, max 600x600px, less than 10MB
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="bg-[var(--kCardsColor)] rounded-2xl p-6 md:p-8 shadow-lg border border-white/5">
          <h2 className="text-lg md:text-xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-6" style={{ fontFamily: 'var(--font-lato)' }}>
            Personal Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {/* First Name */}
            <div>
              <InputField
                type="text"
                label="First Name"
                value={formData.first_name}
                onChange={(value) => handleInputChange("first_name", value)}
                required
                errorText={errors.first_name}
                maxLength={30}
                showCounter
              />
            </div>

            {/* Last Name */}
            <div>
              <InputField
                type="text"
                label="Last Name"
                value={formData.last_name}
                onChange={(value) => handleInputChange("last_name", value)}
                maxLength={30}
                showCounter
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-[var(--kBodyTextColor)] mb-2" style={{ fontFamily: 'var(--font-lato)' }}>
                Gender
              </label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                <SelectTrigger className="w-full bg-[var(--kCardsColor)] border-[var(--kInputFieldColor)] text-[var(--kHeadingsAndLogosColor)] h-[46px]">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--kCardsColor)]">
                  {genderOptions.map((option) => (
                    <SelectItem key={option} value={option} className="text-white hover:bg-[var(--kCardHoverColor)]">
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-[var(--kBodyTextColor)] mb-2" style={{ fontFamily: 'var(--font-lato)' }}>
                Date of Birth
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={formData.dateBirth}
                  onChange={handleDateChange}
                  max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split("T")[0]}
                  min={new Date(1920, 0, 1).toISOString().split("T")[0]}
                  className="w-full px-5 py-[13px] bg-[var(--kCardsColor)] text-[16px] font-semibold border rounded-[7px] border-[var(--kInputFieldColor)] text-[var(--kHeadingsAndLogosColor)] focus:outline-none focus:border-[var(--kBodyTextColor)] transition-all h-[46px]"
                  style={{ fontFamily: 'var(--font-lato)' }}
                  onClick={(e) => {
                    const input = e.target as HTMLInputElement;
                    input.showPicker();
                  }}
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--kBodyTextColor)] pointer-events-none" />
              </div>
              {errors.dateBirth && (
                <p className="text-red-500 text-xs mt-1">{errors.dateBirth}</p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information Section */}
        <div className="bg-[var(--kCardsColor)] rounded-2xl p-6 md:p-8 shadow-lg border border-white/5">
          <h2 className="text-lg md:text-xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-6" style={{ fontFamily: 'var(--font-lato)' }}>
            Contact Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {/* Phone Number */}
            <div>
              <InputField
                type="tel"
                label="Phone Number"
                value={formData.phone}
                onChange={(value) => handleInputChange("phone", value)}
                required
                errorText={errors.phone}
                maxLength={15}
              />
            </div>

            {/* Preferred Languages */}
            <div>
              <InputField
                type="text"
                label="Preferred Languages"
                value={formData.languages}
                onChange={(value) => handleInputChange("languages", value)}
              />
            </div>

            {/* Home Address - Full Width */}
            <div className="md:col-span-2">
              <InputField
                type="text"
                label="City"
                value={formData.homeLocation}
                onChange={(value) =>{ 
                console.log("Home Location Changed:", value);
                  handleInputChange("homeLocation", value)}}
                errorText={errors.homeLocation}
                maxLength={100}
                showCounter
              />
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-[var(--kCardsColor)] rounded-2xl p-6 md:p-8 shadow-lg border border-white/5">
          <h2 className="text-lg md:text-xl font-bold text-[var(--kHeadingsAndLogosColor)] mb-6" style={{ fontFamily: 'var(--font-lato)' }}>
            About You
          </h2>
          
          <div>
            <textarea
              value={formData.about}
              onChange={(e) => handleInputChange("about", e.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Tell us about yourself..."
              className="w-full px-5 py-[13px] bg-[var(--kCardsColor)] text-[16px] font-semibold border rounded-[7px] border-[var(--kInputFieldColor)] text-[var(--kHeadingsAndLogosColor)] focus:outline-none focus:border-[var(--kBodyTextColor)] transition-all resize-none placeholder:text-[var(--kBodyTextColor)]/50"
              style={{ fontFamily: 'var(--font-lato)' }}
            />
            <div className="flex justify-between items-center mt-2">
              {errors.about && (
                <p className="text-red-500 text-xs">{errors.about}</p>
              )}
              <p className="text-xs text-[var(--kBodyTextColor)] ml-auto" style={{ fontFamily: 'var(--font-lato)' }}>
                {formData.about.length}/500
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex flex-col sm:flex-row gap-4 sm:justify-end pt-4">
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-6 py-3 border border-white/20 hover:bg-white/10 text-white rounded-lg transition-colors font-semibold"
            style={{ fontFamily: 'var(--font-lato)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3 bg-[var(--kPrimaryButtonColor)] text-black font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            style={{ fontFamily: 'var(--font-lato)' }}
          >
            {isSubmitting ? "Submitting..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

