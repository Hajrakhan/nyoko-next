"use client";

import { useState, useEffect, useRef } from "react";
import {  MapPin, Plus, Check, Video, Play, Pause, X } from "lucide-react";
import Image from "next/image";
import { Button } from "@/lib/components/ui/button";
import NavBar from "@/lib/components/navigation/desktop/navbar";
import BottomBar from "@/lib/components/navigation/mobile/bottombar";
import { useRouter } from "next/navigation";
import { LocationPickerModal } from "@/lib/components/location/location-picker-model";
import { ArrowBackIos, ArrowForwardIos } from "@mui/icons-material";
import { UploadQueueItem } from "../location/[slug]/submit-images/page";
import { AuthTokenService } from "@/lib/services/auth_service";
import envConsts from "@/lib/utils/constants/env";
import { showToast } from "@/lib/utils/toast";

/////

interface FormDataState {
    location?: string;
    lat?: string,
    lng?: string,
    email?: string,
}

interface Location {
  id: string;
  address: string;
  lat: number;
  lng: number;
}

export default function AddPhotoPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [locationError,setLocationError] = useState<string>("");
  const [emailError, setEmailError] = useState<string>("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [formData, setFormData] = useState<FormDataState>({
    location: "",
    
    lat: "",
    lng: "",
    email: "",
  });
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  
  // Video state
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [videoThumbnailUrl, setVideoThumbnailUrl] = useState<string | null>(null);
  const [videoThumbnailBlob, setVideoThumbnailBlob] = useState<Blob | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoError, setVideoError] = useState<string>("");
  const videoRef = useRef<HTMLVideoElement>(null);
  
  
  const MAX_FILES = 5;
  const MAX_VIDEO_SIZE_MB = 100; // 100 MB max
  const MAX_VIDEO_DURATION_SECONDS = 30; // 30 seconds max
  const ALLOWED_VIDEO_FORMATS = ['mp4', 'mov', 'avi', 'mkv', 'webm'];
  const MAX_STEPS = isAuthenticated ? 3 : 4;
  
  const hasSelectedMedia = uploadQueue.length > 0 || selectedVideo !== null;
  const hasImages = uploadQueue.length > 0;
  const hasVideo = selectedVideo !== null;

  // Check authentication on component mount
  useEffect(() => {
    const token = AuthTokenService.getToken();
    setIsAuthenticated(!!token);
  }, []);

  // Cleanup video preview URL and thumbnail on unmount
  useEffect(() => {
    return () => {
      if (videoPreviewUrl) {
        URL.revokeObjectURL(videoPreviewUrl);
      }
      if (videoThumbnailUrl) {
        URL.revokeObjectURL(videoThumbnailUrl);
      }
    };
  }, [videoPreviewUrl, videoThumbnailUrl]);

  const handleNext = () => {
    console.log("jnhbgvjk")
    console.log(currentStep)
    if (currentStep == 1) {
      if(formData.location==""){
        setLocationError("Please select a location on the map");
        return;
      }else{
        setLocationError("");
      }
    }
    console.log("kmjnhbgvfcghj")
    console.log("isAuthenticated",isAuthenticated)
    console.log("currentstep",currentStep)
   
    console.log("2121212121")
    if (currentStep < MAX_STEPS) {
      setCurrentStep(currentStep + 1);
    }
    
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    // Clear video if selecting images
    if (hasVideo) {
      removeSelectedVideo();
    }
    
    // Check if adding these files would exceed the limit
    if (uploadQueue.length + files.length > MAX_FILES) {
      showToast.error(`You can only select up to ${MAX_FILES} images. You currently have ${uploadQueue.length} and are trying to add ${files.length}.`);
      return;
    }

    const newItems: UploadQueueItem[] = files.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: "pending",
      progress: 0,
    }));

    setUploadQueue((prev) => [...prev, ...newItems]);
    // Reset file input
    event.target.value = '';
  };

  const handleVideoSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Clear images if selecting video
    if (hasImages) {
      setUploadQueue([]);
    }

    setVideoError("");

    // Check file type
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !ALLOWED_VIDEO_FORMATS.includes(extension)) {
      setVideoError(`Unsupported format. Allowed: ${ALLOWED_VIDEO_FORMATS.join(', ').toUpperCase()}`);
      event.target.value = '';
      return;
    }

    // Check file size (100 MB max)
    const sizeInMB = file.size / (1024 * 1024);
    if (sizeInMB > MAX_VIDEO_SIZE_MB) {
      setVideoError(`Video must be smaller than ${MAX_VIDEO_SIZE_MB} MB.`);
      event.target.value = '';
      return;
    }

    // Check video duration
    try {
      const video = document.createElement('video');
      video.preload = 'metadata';
      const videoUrl = URL.createObjectURL(file);
      
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          URL.revokeObjectURL(videoUrl);
          reject(new Error('Video validation timeout'));
        }, 10000); // 10 second timeout
        
        video.onloadedmetadata = () => {
          clearTimeout(timeout);
          URL.revokeObjectURL(videoUrl);
          const duration = video.duration;
          if (isNaN(duration) || !isFinite(duration)) {
            reject(new Error('Invalid video duration'));
          } else if (duration > MAX_VIDEO_DURATION_SECONDS) {
            reject(new Error(`Video must be shorter than ${MAX_VIDEO_DURATION_SECONDS} seconds.`));
          } else {
            resolve();
          }
        };
        video.onerror = () => {
          clearTimeout(timeout);
          URL.revokeObjectURL(videoUrl);
          reject(new Error('Failed to load video metadata'));
        };
        video.src = videoUrl;
      });

      // Generate thumbnail from video
      const { url: thumbnailUrl, blob: thumbnailBlob } = await generateVideoThumbnail(file);
      
      // Video is valid
      setSelectedVideo(file);
      const previewUrl = URL.createObjectURL(file);
      setVideoPreviewUrl(previewUrl);
      setVideoThumbnailUrl(thumbnailUrl);
      setVideoThumbnailBlob(thumbnailBlob);
      setIsVideoPlaying(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to validate video';
      setVideoError(errorMessage);
      event.target.value = '';
    }
  };

  const generateVideoThumbnail = (file: File): Promise<{ url: string; blob: Blob }> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      const videoUrl = URL.createObjectURL(file);
      video.src = videoUrl;
      video.currentTime = 0.5; // Capture frame at 0.5 seconds

      video.onloadedmetadata = () => {
        // Set canvas dimensions to video dimensions
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      };

      video.onseeked = () => {
        try {
          // Draw video frame to canvas
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          // Convert canvas to blob
          canvas.toBlob((blob) => {
            URL.revokeObjectURL(videoUrl);
            if (blob) {
              const thumbnailUrl = URL.createObjectURL(blob);
              resolve({ url: thumbnailUrl, blob });
            } else {
              reject(new Error('Failed to generate thumbnail blob'));
            }
          }, 'image/jpeg', 0.8);
        } catch (error) {
          URL.revokeObjectURL(videoUrl);
          reject(error);
        }
      };

      video.onerror = () => {
        URL.revokeObjectURL(videoUrl);
        reject(new Error('Failed to load video for thumbnail generation'));
      };
    });
  };

  const removeFromQueue = (id: string) => {
    setUploadQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const removeSelectedVideo = () => {
    // Revoke blob URLs
    console.log("mknjbhhhhhbhhh")
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    if (videoThumbnailUrl) {
      URL.revokeObjectURL(videoThumbnailUrl);
    }
    
    // Reset video element
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.src = '';
      videoRef.current.load(); // Reset the video element
    }
    
    // Clear file input
    const videoInput = document.getElementById('video-upload') as HTMLInputElement;
    if (videoInput) {
      videoInput.value = '';
    }
    
    // Clear all state
    setSelectedVideo(null);
    setVideoPreviewUrl(null);
    setVideoThumbnailUrl(null);
    setVideoThumbnailBlob(null);
    setIsVideoPlaying(false);
    setVideoError("");
  };

  const toggleVideoPlayback = () => {
    if (!videoRef.current) return;
    
    if (isVideoPlaying) {
      videoRef.current.pause();
      setIsVideoPlaying(false);
    } else {
      videoRef.current.play();
      setIsVideoPlaying(true);
    }
  };

  const handleVideoEnded = () => {
    setIsVideoPlaying(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  };

  function formatCoordinate(value?: number): string {
    if (value === undefined || value === null) return "";
  
    // Convert to string with up to 8 decimals
    let str = value.toString();
  
    // Ensure max 9 digits total (ignores minus sign and decimal point)
    const digitsOnly = str.replace("-", "").replace(".", "");
    if (digitsOnly.length > 9) {
      // Truncate decimals so total length is ≤ 9
      const [intPart = ""] = str.split(".");
      const allowedDecimals = Math.max(0, 9 - intPart.replace("-", "").length);
      str = Number(value).toFixed(allowedDecimals);
    }
  
    return str;
  }

  
  

  const handleSubmit = async () => {
    // Validate authentication for video uploads
    if (hasVideo && !isAuthenticated) {
      showToast.error("Video upload requires authentication. Please log in.");
      return;
    }

    if (!isAuthenticated) {
      // Validate email for unauthenticated users
      if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
        setEmailError("Please enter a valid email address");
        return;
      } else {
        setEmailError("");
      }
    }

    if (!hasSelectedMedia) {
      showToast.error("Please select at least one image or video to upload.");
      return;
    }

    setIsUploading(true);

    try {
      if (hasVideo && selectedVideo) {
        // Upload video using Videos API
        const requestFormData = new FormData();
        requestFormData.append("video_file", selectedVideo);
        requestFormData.append("location_name", selectedLocation?.address || "");
        requestFormData.append("location_latitude", formatCoordinate(selectedLocation?.lat));
        requestFormData.append("location_longitude", formatCoordinate(selectedLocation?.lng));
        
        // Append thumbnail as a file if available
        if (videoThumbnailBlob) {
          const thumbnailFile = new File([videoThumbnailBlob], 'thumbnail.jpg', { type: 'image/jpeg' });
          requestFormData.append("thumbnail", thumbnailFile);
        }

        // Add customer_email
        const userEmail = isAuthenticated ? AuthTokenService.getEmail() : formData.email;
        if (userEmail) {
          requestFormData.append("customer_email", userEmail);
        }

        // Add location_id if available
        if (selectedLocation?.id) {
          requestFormData.append("location_id", selectedLocation.id);
        }

        const token = AuthTokenService.getToken();
        if (!token) {
          throw new Error("Authentication required for video upload");
        }

        const response = await fetch(
          `${envConsts.BASE_URL}v1/videos/upload/`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: requestFormData,
          }
        );
        console.log("response",response)
        console.log("njbhvgcfgvhjkbhhh",response.ok)

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.log("errorData",errorData)
          const errorMessage = errorData.video_file || errorData.error || "Failed to upload video";
          throw new Error(errorMessage);
        }

        // Move to success step
        setCurrentStep(isAuthenticated ? 4 : 5);
      } else if (hasImages) {
        // Upload images using map location images API
        const requestFormData = new FormData();
        
        // Add all files to formFormData
        uploadQueue.forEach((item) => {
          requestFormData.append("files", item.file);
        });
        requestFormData.append("location_name", selectedLocation?.address || "");
        requestFormData.append("location_latitude", formatCoordinate(selectedLocation?.lat));
        requestFormData.append("location_longitude", formatCoordinate(selectedLocation?.lng));

        // Add customer_email (required for unauthenticated users)
        const userEmail = isAuthenticated ? AuthTokenService.getEmail() : formData.email;
        
        if (userEmail) {
          requestFormData.append("customer_email", userEmail);
        }

        // Add location_id if available
        if (selectedLocation?.id) {
          requestFormData.append("location_id", selectedLocation.id);
        }

        const response = await fetch(
          `${envConsts.BASE_URL}v1/files/map-location-image-submission/upload/`,
          {
            method: "POST",
            headers: {
              // Authorization: `Bearer ${AuthTokenService.getToken()}`,
            },
            body: requestFormData,
          }
        );

        if (!response.ok) {
          throw new Error("Failed to submit images");
        }

        // Move to success step
        setCurrentStep(isAuthenticated ? 4 : 5);
      }
    } catch (error) {
      console.log("response",error)
      console.log("njbhvgcfgvhjkbhhh",)
      const errorMessage = error instanceof Error ? error.message : "Failed to upload media. Please try again.";
      showToast.error(errorMessage);
      console.error("Upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleViewLocation = () => {
    router.push("/home");
  };

  const handleBack = () => {
    router.back();
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="flex flex-col items-center justify-center flex-1 px-4">
            {/* Location Picker */}
            <div className="w-full max-w-md lg:max-w-lg">
              <div
                className={`bg-[var(--kCardsColor)] rounded-xl  p-3 lg:p-3 flex items-center space-x-4 
                ${locationError ? "border-red-500" : "border-white/10"}
                border hover:border-white/20 transition-colors cursor-pointer`}
                onClick={() => setIsLocationModalOpen(true)}
              >
                <MapPin className="h-5 w-5 lg:h-6 lg:w-6 text-[var(--kBodyTextColor)] flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Click to select location on map"
                  className={`flex-1 bg-transparent text-[var(--kHeadingsAndLogosColor)] placeholder-[var(--kBodyTextColor)] text-[14px] lg:text-[16px] focus:outline-none cursor-pointer`}
                  value={formData.location}
                  readOnly
                  required
                />
                <ArrowForwardIos className="h-3 w-3 text-[var(--kBodyTextColor)]" />
              </div>
              {locationError && <p className="lg:mt-2 mt-1 text-red-500 text-sm">{locationError}</p>}
            </div>
           

        
            {/* Modal */}
            <LocationPickerModal
              open={isLocationModalOpen}
              onOpenChange={setIsLocationModalOpen}
              value={{
                address: formData.location || "",
                lat: Number(formData.lat) || 25.2854,
                lng: Number(formData.lng) || 51.531,
              }}
              onSelect={({ address, lat, lng })=> {
                setLocationError("");
                setFormData({
                  ...formData,
                  location: address,
                  lat: lat.toFixed(6),
                  lng: lng.toFixed(6),
                });
                // Store location data for API call
                setSelectedLocation({
                  id: `${lat}-${lng}`, // Generate a temporary ID
                  address,
                  lat,
                  lng,
                });
              }
              }
            />
        
            {/* Selected Location Preview */}
            {formData.location && (
              <div className="w-full max-w-md lg:max-w-lg p-4 lg:p-5 rounded-xl bg-[#242424]/50 border border-white/5 mt-6">
                <p className="text-[14px] lg:text-[16px] text-[var(--kBodyTextColor)]/70">
                  Selected Location: {formData.location}
                </p>
              </div>
            )}
        
            {/* Next Button */}
            <Button
              onClick={handleNext}
              className="w-full max-w-md lg:max-w-lg mt-8 bg-gray-300 text-black  py-4 lg:py-5 text-lg rounded-xl hover:bg-gray-400 transition-colors"
            >
              Next
            </Button>
          </div>
        );
        

      case 2:
        return (
          <div className="flex flex-col items-center justify-start flex-1 mb-10 px-4">
            {/* Video Upload Section - Show if no images selected */}
            {!hasImages && !hasVideo && (
              <div className="w-full max-w-md lg:max-w-lg mb-6">
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoSelect}
                  className="hidden"
                  id="video-upload"
                  disabled={isUploading || hasImages || !isAuthenticated}
                />
                <label
                  htmlFor="video-upload"
                  className={`block ${hasImages || isUploading || !isAuthenticated ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  onClick={(e) => {
                    if (!isAuthenticated) {
                      e.preventDefault();
                      showToast.error("Please log in to upload videos");
                    }
                  }}
                >
                  <div className={`bg-[var(--kCardsColor)] rounded-xl p-4 lg:p-6 flex flex-col items-center justify-center border border-white/10 ${!isAuthenticated ? '' : 'hover:border-white/20'} transition-colors`}>
                    <div className="rounded-full p-2 lg:p-3 border-2 border-[var(--kBodyTextColor)] mb-3">
                      <Video className="h-5 w-5 lg:h-6 lg:w-6 text-[var(--kBodyTextColor)]" />
                    </div>
                    <p className="text-[var(--kBodyTextColor)] text-[12px] lg:text-[14px] text-center font-medium mb-1">
                      {!isAuthenticated
                        ? "Log in to upload videos"
                        : hasImages 
                        ? "Remove photos first to upload video"
                        : "Upload a short video (max 30 seconds)"
                      }
                    </p>
                    <p className="text-[10px] lg:text-[11px] text-gray-400 text-center">
                      Supported formats: MP4, MOV, AVI, MKV, WebM (max {MAX_VIDEO_SIZE_MB}MB)
                    </p>
                  </div>
                </label>
                {videoError && (
                  <p className="mt-2 text-red-500 text-sm">{videoError}</p>
                )}
              </div>
            )}

            {/* Video Preview */}
            {hasVideo && videoPreviewUrl && (
              <div className="w-full max-w-md lg:max-w-lg mb-6">
                <div className="relative bg-black rounded-xl overflow-hidden border border-white/10">
                  <video
                    ref={videoRef}
                    src={videoPreviewUrl}
                    className="w-full max-h-[400px] object-contain"
                    onEnded={handleVideoEnded}
                    onPlay={() => setIsVideoPlaying(true)}
                    onPause={() => setIsVideoPlaying(false)}
                    poster={videoThumbnailUrl || undefined}
                  />
                  {/* Remove button */}
                  <button
                    onClick={() => {
                       console.log("dsdsdsdsd")
                       removeSelectedVideo()
                      }}
                    className="absolute top-2 right-2 w-6 h-6 lg:w-7 lg:h-7 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors z-20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  {/* Play/Pause overlay */}
                  <button
                    onClick={toggleVideoPlayback}
                    className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors z-10"
                  >
                    {isVideoPlaying ? (
                      <Pause className="h-12 w-12 lg:h-16 lg:w-16 text-white" />
                    ) : (
                      <Play className="h-12 w-12 lg:h-16 lg:w-16 text-white ml-1" />
                    )}
                  </button>
                </div>
                {/* Thumbnail Preview */}
                {videoThumbnailUrl && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-white/10">
                      <Image
                        src={videoThumbnailUrl}
                        alt="Video thumbnail"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-400">Video thumbnail</p>
                      <p className="text-xs text-gray-500">{selectedVideo?.name}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Image Upload Section - Show if no video selected */}
            {!hasVideo && (
              <div className={`w-full max-w-3xl mb-8 ${uploadQueue.length === 0 ? 'block' : 'grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-2'}`}>
                {/* Upload Button - Always First */}
                <div className={`bg-[var(--kCardsColor)] rounded-xl p-2 lg:p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-[#242424]/50  transition-colors ${uploadQueue.length === 0 ? 'w-full py-16 lg:py-20' : 'aspect-square'}`}>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                    disabled={isUploading || uploadQueue.length >= MAX_FILES || hasVideo}
                  />
                  <label
                    htmlFor="file-upload"
                    className={`cursor-pointer flex flex-col items-center justify-center h-full w-full ${uploadQueue.length >= MAX_FILES || hasVideo ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="rounded-full p-1 lg:p-2 border-2 border-[var(--kBodyTextColor)] mb-1">
                      <Plus className="h-4 w-4 lg:h-5 lg:w-5 text-[var(--kBodyTextColor)]" />
                    </div>
                    <div className="text-center">
                      <p className="text-[var(--kBodyTextColor)] text-[12px] lg:text-[14px] text-center font-medium">
                        {uploadQueue.length >= MAX_FILES 
                          ? `Maximum ${MAX_FILES} images reached`
                          : hasVideo
                          ? "Remove video first to upload photos"
                          : isUploading 
                          ? "Uploading..." 
                          : "Upload Pictures by clicking here"
                        }
                      </p>
                      <p className="text-[12px] lg:text-[12px] text-white mt-2 text-center">
                        {uploadQueue.length}/{MAX_FILES} images selected
                      </p>
                      <p className="text-[10px] lg:text-[11px] text-gray-400 mt-1 text-center">
                        Supported formats: JPG, PNG, WebP
                      </p>
                    </div>
                  </label>
                </div>
                
                {/* Uploaded Images */}
                {uploadQueue.map((item) => (
                  <div key={item.id} className="aspect-square bg-gray-700 rounded-xl flex items-center justify-center relative">
                    {item.status === "pending" && (
                      <div className="w-full h-full relative">
                        {item.file && (
                          <Image 
                            src={URL.createObjectURL(item.file)} 
                            alt="Uploaded preview" 
                            fill
                            className="object-cover rounded-xl"
                          />
                        )}
                      </div>
                    )}
                    
                    {/* Remove button */}
                    <button
                      onClick={() => removeFromQueue(item.id)}
                      className="absolute top-2 right-2 w-4 h-4 lg:w-5 lg:h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-sm lg:text-base hover:bg-red-600 transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Navigation Buttons */}
            <div className="w-full max-w-2xl flex space-x-4 lg:space-x-6 mt-auto pt-8">
              <Button
                onClick={handlePrevious}
                variant="outline"
                className="flex-1 border-[var(--kBodyTextColor)]  border-2 rounded-xl text-white bg-transparent hover:bg-gray-100 py-4 lg:py-5 text-lg "
              >
                Previous
              </Button>
              {isAuthenticated ? (
                <Button
                  onClick={handleSubmit}
                  disabled={isUploading || !hasSelectedMedia}
                  className="flex-1 bg-gray-300 text-black font-semibold hover:bg-gray-400 transition-colors border rounded-xl disabled:opacity-50 disabled:cursor-not-allowed py-4 lg:py-5 text-[16px]"
                >
                  {isUploading ? "Uploading..." : "Submit"}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={!hasSelectedMedia}
                  className="flex-1 bg-gray-300 text-black font-bold hover:bg-gray-400 transition-colors border rounded-xl disabled:opacity-50 disabled:cursor-not-allowed py-4 lg:py-5 text-lg"
                >
                  Next
                </Button>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="flex flex-col items-center justify-center flex-1 px-4">
            {/* Email Input */}
            <div className="w-full max-w-md lg:max-w-lg">
              <div
                className={`bg-[var(--kCardsColor)] rounded-xl p-3  flex items-center space-x-4 
                ${emailError ? "border-red-500" : "border-white/10"}
                border hover:border-white/20 transition-colors`}
              >
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className={`flex-1 bg-transparent text-[var(--kHeadingsAndLogosColor)] placeholder-[var(--kBodyTextColor)] text-[14px] lg:text-[16px] focus:outline-none`}
                  value={formData.email}
                  onChange={(e) => {
                    setEmailError("");
                    setFormData({
                      ...formData,
                      email: e.target.value,
                    });
                  }}
                  required
                />
              </div>
              {emailError && <p className="mt-2 text-red-500 text-sm">{emailError}</p>}
            </div>

            {/* Submit Button */}
            <div className="w-full max-w-md lg:max-w-lg flex space-x-4 lg:space-x-6 mt-8">
              <Button
                onClick={handlePrevious}
                variant="outline"
                className="flex-1 border-[var(--kBodyTextColor)]  border-2 rounded-xl text-white bg-transparent hover:bg-gray-100 py-4 lg:py-5 text-lg"
              >
                Previous
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isUploading}
                className="flex-1 bg-gray-300 text-black hover:bg-gray-400 transition-colors border rounded-xl disabled:opacity-50 disabled:cursor-not-allowed py-4 lg:py-5 text-lg"
              >
                {isUploading ? "Uploading..." : "Submit"}
              </Button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="flex flex-col items-center justify-center flex-1 px-4">
            <Check className="h-20 w-20 lg:h-24 lg:w-24 text-green-500 mb-8" />
            <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4">Submitted Successfully</h2>
            <p className="text-gray-400 text-center mb-12 max-w-md lg:max-w-lg text-lg">
              Your media was submitted successfully. We&apos;ll get back to you as soon as possible.
            </p>
            
            <Button
              onClick={handleViewLocation}
              className="w-full max-w-md lg:max-w-lg bg-gray-300 text-black font-semibold py-4 lg:py-5 text-lg rounded-xl hover:bg-gray-400 transition-colors"
            >
              Done
            </Button>
          </div>
        );

      case 5:
        return (
          <div className="flex flex-col items-center justify-center flex-1 px-4">
            <Check className="h-20 w-20 lg:h-24 lg:w-24 text-green-500 mb-8" />
            <h2 className="text-2xl lg:text-3xl font-bold text-white mb-4">Submitted Successfully</h2>
            <p className="text-gray-400 text-center mb-12 max-w-md lg:max-w-lg text-lg">
              Your media was submitted successfully. We&apos;ll get back to you as soon as possible.
            </p>
            
            <Button
              onClick={handleViewLocation}
              className="w-full max-w-md lg:max-w-lg bg-gray-300 text-black font-semibold py-4 lg:py-5 text-lg rounded-xl hover:bg-gray-400 transition-colors"
            >
              Done
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return "Choose a location on map";
      case 2:
        return "Upload Media (Photo or Video) of that location";
      case 3:
        return isAuthenticated ? "" : "Enter your email address";
      case 4:
        return "";
      default:
        return "";
    }
  };

  return (
    <div>
      <NavBar />
      
      <div className="min-h-screen bg-black text-white px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        {/* Step Indicator Header */}
        <div className="max-w-4xl mx-auto w-full">
          <div className="flex items-center justify-between mb-8">
            <button onClick={handleBack} className="p-2 hover:bg-gray-800 rounded-lg transition-colors ">
              <ArrowBackIos className="h-5 w-5 text-white md:text-black" />
            </button>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2">
                <div 
                  className={`w-12 h-3 rounded-full transition-all duration-300 ${
                    currentStep >= 1 ? 'bg-[var(--kBlueColor)]' : 'bg-gray-600'
                  }`}
                />
                <div 
                  className={`w-12 h-3 rounded-full transition-all duration-300 ${
                    currentStep >= 2 ? 'bg-[var(--kBlueColor)]' : 'bg-gray-600'
                  }`}
                />
                {!isAuthenticated && (
                  <div 
                    className={`w-12 h-3 rounded-full transition-all duration-300 ${
                      currentStep >= 3 ? 'bg-[var(--kBlueColor)]' : 'bg-gray-600'
                    }`}
                  />
                )}
              </div>
            </div>
            
            <div className="w-10" /> {/* Spacer for centering */}
          </div>

          {/* Header */}
          <div className=" mb-8 px-4">
            {currentStep <= 3  && (
              <h1 className="text-[20px] lg:text-[24px] font-bold mb-2">Post a Media (Photo or Video) on the Map</h1>
            )}
            {currentStep <= 3 && (
              <>
                <p className="text[var(--kBodyTextColor)] text-[14px] lg:text-[16px] mb-6">{getStepTitle()}</p>
              </>
            )}
          </div>
        </div>
        {/* Step Content */}
        <div className="flex-1 overflow-hidden">
          <div className="max-w-full mx-auto">
            {renderStepContent()}
          </div>
        </div>
      </div>

      <BottomBar />
    </div>
  );
}
